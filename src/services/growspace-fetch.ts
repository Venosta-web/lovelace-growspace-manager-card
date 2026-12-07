/**
 * Page-wide `get_data` batcher.
 *
 * Every card on a dashboard has its own Bootstrap controller, and every one of
 * them asks for the same data at the same moment: they all receive the same
 * `hass` in one pass, and a stale signal reaches every card's store at once.
 * Fetched per card, a dashboard of K cards cost K requests for every overview
 * sensor tick.
 *
 * Requests made within one task are therefore one request, sent when the task
 * ends. A request only ever joins a fetch that has not been sent yet, so the
 * fetch that answers it always began after it was made — the guarantee the
 * controller's `refresh()` gives to a mutation awaiting it. A request made
 * once a fetch is on the wire starts the next batch.
 */
import { fetchGrowspacePayload, fetchRawCollection } from '../slices/growspace';
import type { GrowspaceAPIResponse } from '../types';

/** The whole collection, or the collection keys of the growspaces wanted. */
export type GrowspaceFetchScope = 'all' | Set<string>;

export interface GrowspaceFetchResult {
  /**
   * True when `growspaces` is the whole collection. A batch that held one
   * whole-collection request answers every request beside it with that, since
   * it is at least as fresh as what they asked for.
   */
  complete: boolean;
  growspaces: Record<string, GrowspaceAPIResponse>;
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

export function mergeScopes(
  a: GrowspaceFetchScope | null,
  b: GrowspaceFetchScope
): GrowspaceFetchScope {
  if (a === 'all' || b === 'all') return 'all';
  return new Set([...(a ?? []), ...b]);
}
