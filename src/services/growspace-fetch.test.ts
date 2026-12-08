import { describe, expect, it, test, vi, beforeEach } from 'vitest';

import { fetchGrowspacePayload, fetchGrowspaces, fetchLatest } from './growspace-fetch';
import { hassCall } from './hass-call';
import { fetchRawCollection } from '../slices/growspace';
import type { GrowspaceAPIResponse } from '../types';

const { fetchOneMock } = vi.hoisted(() => ({
  fetchOneMock: vi.fn<(id: string) => Promise<GrowspaceAPIResponse>>(),
}));

vi.mock('./hass-call', () => ({
  hassCall: vi.fn((_type: string, payload: { growspace_id: string }) =>
    fetchOneMock(payload.growspace_id)
  ),
}));
vi.mock('../slices/growspace', () => ({ fetchRawCollection: vi.fn() }));

const fetchAllMock = vi.mocked(fetchRawCollection);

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

test('fetchLatest patches what moved into the cached collection', async () => {
  const cached = { a: payload('old-a'), b: payload('b') };

  await expect(fetchLatest(cached, new Set(['a']))).resolves.toEqual({
    a: payload('a'),
    b: payload('b'),
  });
});

test('fetchLatest falls back to the whole collection when one read fails', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  fetchOneMock.mockRejectedValueOnce(new Error('growspace removed'));
  fetchAllMock.mockResolvedValueOnce({ b: payload('b') });

  await expect(fetchLatest({ a: payload('a') }, new Set(['a']))).resolves.toEqual({
    b: payload('b'),
  });
  warn.mockRestore();
});

test('fetchLatest lets a failed whole-collection fetch reject', async () => {
  fetchAllMock.mockRejectedValueOnce(new Error('offline'));

  await expect(fetchLatest({}, 'all')).rejects.toThrow('offline');
});

describe('fetchGrowspacePayload', () => {
  it('asks get_data for the one growspace', async () => {
    await expect(fetchGrowspacePayload('gs-1')).resolves.toEqual(payload('gs-1'));
    expect(hassCall).toHaveBeenCalledWith(
      'growspace_manager/get_data',
      { growspace_id: 'gs-1' },
      expect.anything()
    );
  });

  // The backend answers `{}` for a growspace it no longer has, and the schema's
  // identity default turns that into an anonymous growspace with an empty id.
  it.each([
    ['the parsed empty answer', { identity: { growspace_id: '', name: '', type: 'normal' } }],
    ['an answer with no identity', {}],
  ])('refuses %s', async (_, answer) => {
    fetchOneMock.mockResolvedValueOnce(answer as unknown as GrowspaceAPIResponse);

    await expect(fetchGrowspacePayload('gone')).rejects.toThrow('gone');
  });
});
