import type { ReactiveController, ReactiveControllerHost } from 'lit';
import type { HomeAssistant } from 'custom-card-helpers';
import type { GridSliceRef } from '../slices/grid';
import { devices$ } from '../slices/grid';
import type { GrowspaceManagerCardConfig } from '../lib/types/config';
import { fetchRawCollection } from '../slices/growspace';
import { hydrate } from '../services/hydrate';
import { setIsLoading } from '../slices/ui';
import { setHass } from '../services/hass-call';
import type { EntityRegistry } from '../slices/device-state';
import type { GrowspaceAPIResponse } from '../types';
import type { LiveSync } from '../services/growspace-fetch';

/**
 * The entity registry (`hass.entities`) is present at runtime but not declared
 * on custom-card-helpers' HomeAssistant type. Read it through a narrow cast so
 * hydration can resolve AC Infinity read-back sensors.
 */
function entityRegistryOf(hass: HomeAssistant | undefined): EntityRegistry | undefined {
  return (hass as unknown as { entities?: EntityRegistry } | undefined)?.entities;
}

/**
 * Bootstrap controller — ADR-0022.
 *
 * Per-card Lit ReactiveController that owns hydration lifecycle:
 *   - in-flight fetch guard (_isFetching)
 *   - watched-entity optimization (_watchedEntities)
 *   - default-growspace auto-select (_defaultApplied)
 *   - loading flag (isLoading$ store atom — cards gate their spinner on it)
 *
 * Three updateHass() paths:
 *   1. No collection cached → fetchRawCollection() → hydrate → cache collection
 *   2. A growspace's overview sensor changed → LiveSync refetches that
 *      growspace's payload into the cached collection → hydrate
 *   3. Otherwise, a watched entity changed → hydrate(_lastCollection, hass.states)
 *
 * Path 2 is what keeps the payload live: fields that live only in the payload
 * — the shared supply, today's cycles and litres — cannot be recovered by
 * re-hydrating the cache against `hass.states`. Everything after the first
 * collection goes through LiveSync, a lazy chunk loaded once that collection
 * has landed (`services/growspace-fetch.ts`, which says why it is shaped so).
 */
export class BootstrapController implements ReactiveController {
  private _host: ReactiveControllerHost;
  private _grid: GridSliceRef;
  private _config: GrowspaceManagerCardConfig;

  private _lastHassRef: HomeAssistant | undefined;
  private _isFetching = false;
  private _lastCollection: Record<string, GrowspaceAPIResponse> | null = null;
  private _watchedEntities = new Set<string>();
  private _live: Promise<LiveSync> | null = null;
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
   * Fetch the whole collection and hydrate it. Once there is a collection this
   * resolves only after a fetch that began after the call has landed, and
   * rejects if it failed: a mutation awaits it and acts on what it reads back.
   */
  async refresh(): Promise<void> {
    if (this._lastCollection) return (await this._liveSync()).sync('all');
    if (this._isFetching) return;
    this._isFetching = true;
    if (devices$.get().length === 0) {
      setIsLoading(true);
      this._host.requestUpdate();
    }
    try {
      this._hydrate(await fetchRawCollection());
    } finally {
      this._isFetching = false;
      setIsLoading(false);
      this._host.requestUpdate();
    }
    // Load what keeps the collection live while the card renders.
    this._liveSync().catch(() => {});
  }

  private _liveSync(): Promise<LiveSync> {
    return (this._live ??= import('../services/growspace-fetch').then(
      ({ LiveSync }) => new LiveSync(this._lastCollection!, (c) => this._hydrate(c))
    ));
  }

  private _hydrate(collection: Record<string, GrowspaceAPIResponse>): void {
    this._lastCollection = collection;
    this._watchedEntities = hydrate(
      collection,
      this._lastHassRef?.states ?? {},
      entityRegistryOf(this._lastHassRef)
    );
    this._autoSelect();
    this._host.requestUpdate();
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

    if (!this._lastCollection) {
      // During the bootstrap fetch refresh() is a no-op, and that fetch
      // hydrates against the newest states when it lands.
      this._lastHassRef = hass;
      await this.refresh();
      return;
    }

    const previous = this._lastHassRef;
    if (previous) {
      const live = await this._liveSync().catch(() => null);
      const moved = live?.onHass(previous, hass);
      if (moved) {
        this._lastHassRef = hass;
        return moved;
      }
    }

    if (this._watchedEntities.size > 0 && this._lastHassRef) {
      let changed = false;
      for (const entityId of this._watchedEntities) {
        if (hass.states[entityId] !== this._lastHassRef.states[entityId]) {
          changed = true;
          break;
        }
      }
      this._lastHassRef = hass;
      if (!changed) return;
    } else {
      this._lastHassRef = hass;
    }

    this._hydrate(this._lastCollection);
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
