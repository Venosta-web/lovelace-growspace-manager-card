/**
 * Keeping a hydrated growspace collection current — lazy, off the entry bundle.
 *
 * The Bootstrap controller fetches the first collection directly; everything
 * after that comes through its LiveSync: one growspace's payload when its
 * overview sensor moves, the whole collection when a refresh asks for it.
 *
 * The overview sensor is the signal because its attributes are its
 * growspace's payload, so the backend writes it whenever that payload moves
 * on. Only the growspaces that moved are fetched: the sensors tick with every
 * coordinator update, and on an instance with twenty growspaces the collection
 * is twenty payloads.
 *
 * Fetches are page-wide. Every card on a dashboard has its own controller, and
 * they all ask at once: the same `hass` reaches every card in one pass, and a
 * stale signal reaches every card's store together. Requests made within one
 * task are therefore one request, sent when the task ends. A request only ever
 * joins a fetch that has not been sent yet, so the fetch that answers it always
 * began after it was made — the guarantee the controller's `refresh()` gives to
 * a mutation awaiting it. A request made once a fetch is on the wire starts the
 * next batch.
 */
import { hassCall } from './hass-call';
import { fetchRawCollection } from '../slices/growspace';
import { GrowspaceAPIResponseSchema } from '../slices/growspace/schema';
import type { HomeAssistant } from 'custom-card-helpers';
import type { GrowspaceAPIResponse } from '../types';

type Collection = Record<string, GrowspaceAPIResponse>;

/** The whole collection, or the collection keys of the growspaces wanted. */
export type GrowspaceFetchScope = 'all' | Set<string>;

function mergeScopes(a: GrowspaceFetchScope | null, b: GrowspaceFetchScope): GrowspaceFetchScope {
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

/**
 * One controller's queue of fetches. Requests that arrive while a fetch is in
 * flight are served by the next pass of one drain loop, never by the fetch
 * already under way, which may have been answered before them.
 */
export class LiveSync {
  private _pending: { scope: GrowspaceFetchScope; done: Deferred } | null = null;
  private _draining = false;

  /** The collection as last hydrated, which only this LiveSync moves on. */
  constructor(
    private _collection: Collection,
    private readonly _hydrate: (collection: Collection) => void
  ) {}

  /**
   * Refetch the growspaces whose overview sensor moved between two `hass`
   * snapshots; `null` when none did. A failed fetch is reported rather than
   * thrown, since nobody awaits `updateHass`: the next tick asks again.
   */
  onHass(before: HomeAssistant, after: HomeAssistant): Promise<void> | null {
    const moved = new Set<string>();
    for (const [key, growspace] of Object.entries(this._collection)) {
      const id = growspace.identity?.overview_entity_id;
      if (id && after.states[id] !== before.states[id]) moved.add(key);
    }
    if (moved.size === 0) return null;
    return this.sync(moved).catch((error: unknown) =>
      console.warn('Growspace Manager: could not refresh growspace data', error)
    );
  }

  /** Settles once a fetch of `scope` that began after this call has landed. */
  sync(scope: GrowspaceFetchScope): Promise<void> {
    const request = this._pending ?? { scope, done: deferred() };
    request.scope = mergeScopes(this._pending?.scope ?? null, scope);
    this._pending = request;
    if (!this._draining) void this._drain();
    return request.done.promise;
  }

  private async _drain(): Promise<void> {
    this._draining = true;
    try {
      while (this._pending) {
        const request = this._pending;
        this._pending = null;
        try {
          this._collection = await fetchLatest(this._collection, request.scope);
          this._hydrate(this._collection);
          request.done.resolve();
        } catch (error) {
          request.done.reject(error);
        }
      }
    } finally {
      this._draining = false;
    }
  }
}

export interface GrowspaceFetchResult {
  /**
   * True when `growspaces` is the whole collection. A batch that held one
   * whole-collection request answers every request beside it with that, since
   * it is at least as fresh as what they asked for.
   */
  complete: boolean;
  growspaces: Collection;
}

/**
 * The collection with `scope` brought up to date: `cached` with the growspaces
 * in it replaced, or a fresh whole collection. A growspace that cannot be read
 * alone — removed since, or a read that failed — falls back to the whole
 * collection, the only answer that can say which.
 */
export async function fetchLatest(cached: Collection, scope: GrowspaceFetchScope) {
  try {
    const answer = await fetchGrowspaces(scope);
    return answer.complete ? answer.growspaces : { ...cached, ...answer.growspaces };
  } catch (error) {
    if (scope === 'all') throw error;
    console.warn('Growspace Manager: refetching every growspace', error);
    return (await fetchGrowspaces('all')).growspaces;
  }
}

interface Batch {
  scope: GrowspaceFetchScope;
  result: Promise<GrowspaceFetchResult>;
}

let open: Batch | null = null;

export function fetchGrowspaces(scope: GrowspaceFetchScope): Promise<GrowspaceFetchResult> {
  if (open) {
    open.scope = mergeScopes(open.scope, scope);
    return open.result;
  }
  const batch = { scope } as Batch;
  batch.result = new Promise((resolve) => setTimeout(resolve, 0)).then(() => {
    // Closed before sending: whoever asks from here on is asking after it left.
    open = null;
    return send(batch.scope);
  });
  open = batch;
  return batch.result;
}

async function send(scope: GrowspaceFetchScope): Promise<GrowspaceFetchResult> {
  if (scope === 'all') return { complete: true, growspaces: await fetchRawCollection() };
  const keys = [...scope];
  const payloads = await Promise.all(keys.map((key) => fetchGrowspacePayload(key)));
  return { complete: false, growspaces: Object.fromEntries(keys.map((k, i) => [k, payloads[i]])) };
}

/**
 * One growspace's payload — the same shape as an entry of the collection.
 *
 * Throws when the answer names no growspace. The backend answers `{}` for one
 * it no longer has, and the schema's defaults would parse that into an
 * anonymous growspace rather than refuse it.
 */
export async function fetchGrowspacePayload(growspaceId: string): Promise<GrowspaceAPIResponse> {
  const payload = await hassCall(
    'growspace_manager/get_data',
    { growspace_id: growspaceId },
    GrowspaceAPIResponseSchema
  );
  if (!payload.identity?.growspace_id) {
    throw new Error(`Growspace ${growspaceId} is not in the backend's answer`);
  }
  return payload;
}
