import { expect, test, vi, beforeEach } from 'vitest';

import { fetchGrowspaces } from './growspace-fetch';
import { fetchGrowspacePayload, fetchRawCollection } from '../slices/growspace';
import type { GrowspaceAPIResponse } from '../types';

vi.mock('../slices/growspace', () => ({
  fetchRawCollection: vi.fn(),
  fetchGrowspacePayload: vi.fn(),
}));

const fetchAllMock = vi.mocked(fetchRawCollection);
const fetchOneMock = vi.mocked(fetchGrowspacePayload);

const payload = (id: string) =>
  ({ identity: { growspace_id: id, name: id } }) as unknown as GrowspaceAPIResponse;

beforeEach(() => {
  vi.clearAllMocks();
  fetchOneMock.mockImplementation(async (id) => payload(id));
  fetchAllMock.mockResolvedValue({ a: payload('a'), b: payload('b') });
});

/**
 * Every card on a dashboard receives the same `hass` in one pass, and each
 * card's Bootstrap controller asks for the growspaces that moved. Asked within
 * one task, they are one request.
 */
test('the same growspace asked for twice in one task is fetched once', async () => {
  const [first, second] = await Promise.all([
    fetchGrowspaces(new Set(['a'])),
    fetchGrowspaces(new Set(['a'])),
  ]);

  expect(fetchOneMock).toHaveBeenCalledExactlyOnceWith('a');
  expect(first).toEqual({ complete: false, growspaces: { a: payload('a') } });
  expect(second).toBe(first);
});

test('different growspaces asked for in one task are each fetched once', async () => {
  const [first] = await Promise.all([
    fetchGrowspaces(new Set(['a'])),
    fetchGrowspaces(new Set(['a', 'b'])),
  ]);

  expect(fetchOneMock.mock.calls.map(([id]) => id).sort()).toEqual(['a', 'b']);
  expect(first.growspaces).toEqual({ a: payload('a'), b: payload('b') });
});

test('a whole-collection request answers the single-growspace ones beside it', async () => {
  const [one, all] = await Promise.all([fetchGrowspaces(new Set(['a'])), fetchGrowspaces('all')]);

  expect(fetchAllMock).toHaveBeenCalledOnce();
  expect(fetchOneMock).not.toHaveBeenCalled();
  expect(one).toEqual({ complete: true, growspaces: { a: payload('a'), b: payload('b') } });
  expect(all).toBe(one);
});

/**
 * A request may only join a fetch that has not been sent yet: one already on
 * the wire may have been answered before the change the request is about.
 */
test('a request made after a fetch was sent gets a fetch of its own', async () => {
  let release!: (value: GrowspaceAPIResponse) => void;
  fetchOneMock.mockImplementationOnce(() => new Promise((resolve) => (release = resolve)));

  const first = fetchGrowspaces(new Set(['a']));
  await vi.waitFor(() => expect(fetchOneMock).toHaveBeenCalledTimes(1));
  const second = fetchGrowspaces(new Set(['a']));
  release(payload('a'));
  await Promise.all([first, second]);

  expect(fetchOneMock).toHaveBeenCalledTimes(2);
});

test('a failed fetch rejects every request that shared it', async () => {
  fetchOneMock.mockRejectedValueOnce(new Error('offline'));

  const results = await Promise.allSettled([
    fetchGrowspaces(new Set(['a'])),
    fetchGrowspaces(new Set(['a'])),
  ]);

  expect(results.map((r) => r.status)).toEqual(['rejected', 'rejected']);
  await expect(fetchGrowspaces(new Set(['a']))).resolves.toBeDefined();
});
