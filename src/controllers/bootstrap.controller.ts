import type { ReactiveController, ReactiveControllerHost } from 'lit';
import type { HomeAssistant } from 'custom-card-helpers';
import type { GridSliceRef } from '../slices/grid';
import { devices$ } from '../slices/grid';
import type { GrowspaceManagerCardConfig } from '../lib/types/config';
import { fetchGrowspacePayload, fetchRawCollection } from '../slices/growspace';
import { hydrate } from '../services/hydrate';
import { setIsLoading } from '../slices/ui';
import { setHass } from '../services/hass-call';
import type { EntityRegistry } from '../slices/device-state';
import type { GrowspaceAPIResponse } from '../types';

/**
 * The entity registry (`hass.entities`) is present at runtime but not declared
 * on custom-card-helpers' HomeAssistant type. Read it through a narrow cast so
 * hydration can resolve AC Infinity read-back sensors.
 */
function entityRegistryOf(hass: HomeAssistant | undefined): EntityRegistry | undefined {
  return (hass as unknown as { entities?: EntityRegistry } | undefined)?.entities;
}

/** The whole collection, or the collection keys of the growspaces to refetch. */
type FetchScope = 'all' | Set<string>;

function mergeScopes(a: FetchScope | null, b: FetchScope): FetchScope {
  if (a === 'all' || b === 'all') return 'all';
  return new Set([...(a ?? []), ...b]);
}

interface Deferred {
  promise: Promise<void>;
  resolve: () => void;
  reject: (error: unknown) => void;
}

/** `Promise.withResolvers`, which the ES2021 target does not have. */
function deferred(): Deferred {
  const done = {} as Deferred;
  done.promise = new Promise<void>((resolve, reject) => {
    done.resolve = resolve;
    done.reject = reject;
  });
  return done;
}

interface PendingFetch {
  scope: FetchScope;
  done: Deferred;
}

/** Each growspace's overview sensor, the entity that carries its payload. */
function overviewEntitiesOf(collection: Record<string, GrowspaceAPIResponse>): Map<string, string> {
  const entities = new Map<string, string>();
  for (const [key, growspace] of Object.entries(collection)) {
    const id = growspace.identity?.overview_entity_id;
    if (id) entities.set(id, key);
  }
  return entities;
}

function anyChanged(ids: Set<string>, before: HomeAssistant, after: HomeAssistant): boolean {
  for (const id of ids) if (after.states[id] !== before.states[id]) return true;
  return false;
}

function movedGrowspaces(
  entities: Map<string, string>,
  before: HomeAssistant,
  after: HomeAssistant
): Set<string> {
  const moved = new Set<string>();
  for (const [id, key] of entities) if (after.states[id] !== before.states[id]) moved.add(key);
  return moved;
}

/**
 * Bootstrap controller — ADR-0022.
 *
 * Per-card Lit ReactiveController that owns hydration lifecycle:
 *   - in-flight fetch guard (_draining), which queues rather than drops
 *   - watched-entity optimization (_watchedEntities)
 *   - default-growspace auto-select (_defaultApplied)
 *   - loading flag (isLoading$ store atom — cards gate their spinner on it)
 *
 * Three updateHass() paths:
 *   1. No collection cached → fetchRawCollection() → hydrate → cache collection
 *   2. A growspace's overview sensor changed → refetch that growspace's payload
 *      into the cached collection → hydrate
 *   3. Otherwise, a watched entity changed → hydrate(_lastCollection, hass.states)
 *
 * Path 2 is what keeps the payload live. The overview sensor's attributes are
 * the growspace payload, so the backend writes it whenever that payload moves
 * on, and a new state object for it means that growspace's cached payload is
 * stale. Fields that live only in the payload — the shared supply, today's
 * cycles and litres — cannot be recovered by re-hydrating the cache against
 * `hass.states`; without the refetch they stayed at whatever the page loaded
 * with. Only the growspaces that moved are fetched: the sensors tick every
 * coordinator update, and the whole collection is twenty times one payload on
 * an instance with twenty growspaces.
 */
export class BootstrapController implements ReactiveController {
  private _host: ReactiveControllerHost;
  private _grid: GridSliceRef;
  private _config: GrowspaceManagerCardConfig;

  private _lastHassRef: HomeAssistant | undefined;
  private _lastCollection: Record<string, GrowspaceAPIResponse> | null = null;
  private _watchedEntities = new Set<string>();
  /** Each growspace's overview sensor → its key in the collection. */
  private _overviewEntities = new Map<string, string>();
  /** What the drain loop fetches next, and whoever is waiting for it. */
  private _pending: PendingFetch | null = null;
  /** The drain loop while it runs: the in-flight guard of ADR-0022. */
  private _draining: Promise<void> | null = null;
  private _defaultApplied = false;

  constructor(
    host: ReactiveControllerHost,
    grid: GridSliceRef,
    config: GrowspaceManagerCardConfig
  ) {
    this._host = host;
    this._grid = grid;
    this._config = config;
    host.addController(this);
  }

  hostConnected(): void {}
  hostDisconnected(): void {}

  setCardConfig(config: GrowspaceManagerCardConfig): void {
    const defaultChanged = config.default_growspace !== this._config?.default_growspace;
    this._config = config;
    if (defaultChanged) {
      // Re-arm and re-pick now: the carousel cycles default_growspace without a
      // hass change, so updateHass (which is what normally drives _autoSelect)
      // never fires. _autoSelect is a no-op until devices are hydrated.
      this._defaultApplied = false;
      this._autoSelect();
    }
  }

  /**
   * Fetch the whole collection and hydrate it. Resolves once a fetch that began
   * after this call has landed, and rejects if that fetch failed: a mutation
   * awaits it and then acts on what it reads back.
   */
  async refresh(): Promise<void> {
    await this._sync('all');
  }

  async updateHass(hass: HomeAssistant): Promise<void> {
    if (this._lastHassRef === hass) return;

    // The hydration fetch (fetchRawCollection) and every slice mutation go
    // through the global hass-call seam, so the controller must keep it primed.
    setHass(hass);

    // One probe per page, shared by every card that asks (ADR 0057). It starts
    // here because this is the first moment the transport can answer, and it is
    // deliberately not awaited: it must not wait for the Growspace collection,
    // block ordinary card loading, or repeat on an entity update — the slice
    // deduplicates concurrent and later calls, failed ones included.
    void import('../slices/tc').then(({ detectTc }) => detectTc());
    // The same policy for the Label Template capability, and for the same
    // reasons: one envelope per page, shared, never awaited. Its answer only
    // ever decides whether a menu item and a lazy chunk exist — the Classic
    // print dialogs do not wait for it and are unaffected by it.
    void import('../slices/labels').then(({ detectLabelTemplateSupport }) =>
      detectLabelTemplateSupport()
    );

    const previous = this._lastHassRef;
    this._lastHassRef = hass;

    if (!this._lastCollection) {
      // A bootstrap fetch already under way answers for this update too: the
      // loop hydrates against the newest states when it lands.
      await (this._draining ?? this.refresh());
      return;
    }

    if (previous) {
      const moved = movedGrowspaces(this._overviewEntities, previous, hass);
      if (moved.size > 0) {
        // Nobody awaits updateHass, so a failed tick is reported rather than
        // thrown; the next overview update asks again.
        await this._sync(moved).catch((error: unknown) =>
          console.warn('Growspace Manager: could not refresh growspace data', error)
        );
        return;
      }
      if (this._watchedEntities.size > 0 && !anyChanged(this._watchedEntities, previous, hass)) {
        return;
      }
    }

    this._hydrate(this._lastCollection);
  }

  /**
   * Queue `scope` and settle once it has been fetched. One loop drains the
   * queue: a request that arrives while a fetch is in flight is served by the
   * loop's next pass, never by the fetch already under way, which may have
   * been answered before it.
   */
  private _sync(scope: FetchScope): Promise<void> {
    const request: PendingFetch = this._pending ?? {
      scope,
      done: deferred(),
    };
    request.scope = mergeScopes(this._pending?.scope ?? null, scope);
    this._pending = request;
    this._draining ??= this._drain();
    return request.done.promise;
  }

  private async _drain(): Promise<void> {
    if (devices$.get().length === 0) {
      setIsLoading(true);
      this._host.requestUpdate();
    }
    try {
      while (this._pending) {
        const request = this._pending;
        this._pending = null;
        try {
          this._hydrate(await this._fetch(request.scope));
          request.done.resolve();
        } catch (error) {
          request.done.reject(error);
        }
      }
    } finally {
      this._draining = null;
      setIsLoading(false);
      this._host.requestUpdate();
    }
  }

  private async _fetch(scope: FetchScope): Promise<Record<string, GrowspaceAPIResponse>> {
    const cached = this._lastCollection;
    if (scope === 'all' || !cached) return fetchRawCollection();
    try {
      const keys = [...scope];
      const payloads = await Promise.all(keys.map((key) => fetchGrowspacePayload(key)));
      const patched = { ...cached };
      keys.forEach((key, i) => (patched[key] = payloads[i]));
      return patched;
    } catch (error) {
      // A growspace removed since the collection was fetched, or one read that
      // failed: only the whole collection can say which.
      console.warn('Growspace Manager: refetching every growspace', error);
      return fetchRawCollection();
    }
  }

  private _hydrate(collection: Record<string, GrowspaceAPIResponse>): void {
    this._lastCollection = collection;
    this._overviewEntities = overviewEntitiesOf(collection);
    this._watchedEntities = hydrate(
      collection,
      this._lastHassRef?.states ?? {},
      entityRegistryOf(this._lastHassRef)
    );
    this._autoSelect();
  }

  private _autoSelect(): void {
    if (this._defaultApplied) return;
    const devs = devices$.get();
    if (devs.length === 0) return;

    const currentDevice = this._grid.$selectedDevice.get();
    if (currentDevice && this._defaultApplied) return;

    const defaultId = this._config?.default_growspace;
    const target = defaultId
      ? devs.find((d) => d.deviceId === defaultId || d.name === defaultId)
      : null;

    this._grid.setSelectedDevice(target ? target.deviceId : devs[0].deviceId);
    this._defaultApplied = true;
  }
}
