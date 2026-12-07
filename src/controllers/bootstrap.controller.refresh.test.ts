import { expect, test, vi, beforeEach } from 'vitest';

import { BootstrapController } from './bootstrap.controller';
import { fetchRawCollection } from '../slices/growspace';
import { hydrate } from '../services/hydrate';
import type { GridSliceRef } from '../slices/grid';
import type { GrowspaceManagerCardConfig } from '../lib/types/config';
import type { GrowspaceAPIResponse } from '../types';

// One growspace's payload comes over the hass-call seam; everything else that
// goes through it here (the TC and label probes) is not under test.
const { fetchOneMock } = vi.hoisted(() => ({
  fetchOneMock: vi.fn<(id: string) => Promise<GrowspaceAPIResponse>>(),
}));
vi.mock('../services/hass-call', () => ({
  hassCall: vi.fn((type: string, payload: { growspace_id?: string }) =>
    type === 'growspace_manager/get_data' && payload.growspace_id
      ? fetchOneMock(payload.growspace_id)
      : Promise.reject(new Error('not under test'))
  ),
  callService: vi.fn(),
  callFetch: vi.fn(),
  setHass: vi.fn(),
}));
vi.mock('../slices/growspace', () => ({ fetchRawCollection: vi.fn() }));
vi.mock('../services/hydrate', () => ({ hydrate: vi.fn() }));

const fetchAllMock = vi.mocked(fetchRawCollection);
const hydrateMock = vi.mocked(hydrate);

const TENT = 'sensor.tent_overview';
const VEG = 'sensor.veg_overview';
const SENSOR = 'sensor.tent_temperature';

type Collection = Record<string, GrowspaceAPIResponse>;

const payload = (id: string, overview: string, open: string | null = null) =>
  ({
    identity: { growspace_id: id, overview_entity_id: overview, name: id },
    irrigation: { supply: { open_zone_id: open, claims: [] } },
  }) as unknown as GrowspaceAPIResponse;

const tentAndVeg = (tentOpen: string | null = null): Collection => ({
  tent: payload('tent', TENT, tentOpen),
  veg: payload('veg', VEG),
});

const entity = (id: string, state: string) => ({ entity_id: id, state, attributes: {} });
type States = Record<string, ReturnType<typeof entity>>;
const hass = (states: States) => ({ states }) as never;

const controller = () =>
  new BootstrapController(
    {
      addController: vi.fn(),
      removeController: vi.fn(),
      requestUpdate: vi.fn(),
      updateComplete: Promise.resolve(true),
    },
    { setDevices: vi.fn(), $selectedDevice: { get: () => null } } as unknown as GridSliceRef,
    {} as GrowspaceManagerCardConfig
  );

const tent = entity(TENT, 'ok');
const veg = entity(VEG, 'ok');
const sensor = entity(SENSOR, '21');
/** The states the page loads with. */
const initial = () => hass({ [TENT]: tent, [VEG]: veg, [SENSOR]: sensor });
/** Tent's overview sensor rewritten, as HA does once per coordinator tick. */
const tentMoved = () => hass({ [TENT]: entity(TENT, 'ok'), [VEG]: veg, [SENSOR]: sensor });

beforeEach(() => {
  vi.clearAllMocks();
  hydrateMock.mockReturnValue(new Set([SENSOR]));
});

/**
 * The overview sensor is the entity the backend rewrites whenever a growspace's
 * payload moves on: its attributes are that payload. A new state object for it
 * therefore means that growspace's cached payload is stale, and only a fresh
 * `get_data` carries what changed — the supply, today's cycles and litres exist
 * nowhere in `hass.states` the card could re-hydrate from.
 */
test('an overview sensor update refetches that growspace alone', async () => {
  fetchAllMock.mockResolvedValueOnce(tentAndVeg());
  fetchOneMock.mockResolvedValueOnce(payload('tent', TENT, 'a'));
  const ctrl = controller();

  await ctrl.updateHass(initial());
  await ctrl.updateHass(tentMoved());

  expect(fetchAllMock).toHaveBeenCalledTimes(1);
  expect(fetchOneMock).toHaveBeenCalledExactlyOnceWith('tent');
  expect(hydrateMock).toHaveBeenLastCalledWith(tentAndVeg('a'), expect.anything(), undefined);
});

test('a growspace that cannot be fetched alone falls back to the whole collection', async () => {
  fetchAllMock
    .mockResolvedValueOnce(tentAndVeg())
    .mockResolvedValueOnce({ veg: payload('veg', VEG) });
  fetchOneMock.mockRejectedValueOnce(new Error('growspace removed'));
  const ctrl = controller();

  await ctrl.updateHass(initial());
  await ctrl.updateHass(tentMoved());

  expect(fetchAllMock).toHaveBeenCalledTimes(2);
  expect(hydrateMock).toHaveBeenLastCalledWith(
    { veg: payload('veg', VEG) },
    expect.anything(),
    undefined
  );
});

test('a watched sensor update re-hydrates from the cached collection', async () => {
  fetchAllMock.mockResolvedValueOnce(tentAndVeg());
  const ctrl = controller();

  await ctrl.updateHass(initial());
  const states = { [TENT]: tent, [VEG]: veg, [SENSOR]: entity(SENSOR, '22') };
  await ctrl.updateHass(hass(states));

  expect(fetchAllMock).toHaveBeenCalledTimes(1);
  expect(fetchOneMock).not.toHaveBeenCalled();
  expect(hydrateMock).toHaveBeenLastCalledWith(tentAndVeg(), states, undefined);
});

test('an unrelated entity update does nothing', async () => {
  fetchAllMock.mockResolvedValueOnce(tentAndVeg());
  const ctrl = controller();

  await ctrl.updateHass(initial());
  await ctrl.updateHass(
    hass({ [TENT]: tent, [VEG]: veg, [SENSOR]: sensor, 'light.x': entity('light.x', 'on') })
  );

  expect(fetchOneMock).not.toHaveBeenCalled();
  expect(hydrateMock).toHaveBeenCalledTimes(1);
});

/**
 * The in-flight guard must not swallow an update: the fetch already under way
 * may have been answered before the change that arrived while it ran.
 */
test('overview updates during a fetch are followed by exactly one more fetch', async () => {
  let release!: (value: GrowspaceAPIResponse) => void;
  fetchAllMock.mockResolvedValueOnce(tentAndVeg());
  fetchOneMock
    .mockImplementationOnce(() => new Promise((resolve) => (release = resolve)))
    .mockResolvedValueOnce(payload('tent', TENT, 'b'));
  const ctrl = controller();

  await ctrl.updateHass(initial());
  const inFlight = ctrl.updateHass(tentMoved());
  await vi.waitFor(() => expect(fetchOneMock).toHaveBeenCalledTimes(1));
  // Each update settles only once a fetch that began after it has landed.
  const queued = [ctrl.updateHass(tentMoved()), ctrl.updateHass(tentMoved())];
  release(payload('tent', TENT, 'a'));
  await Promise.all([inFlight, ...queued]);

  expect(hydrateMock).toHaveBeenLastCalledWith(tentAndVeg('b'), expect.anything(), undefined);
  expect(fetchOneMock).toHaveBeenCalledTimes(2);
});

/**
 * A mutation awaits `refresh()` and then acts on what it reads back — the store
 * prunes its optimistic deletions — so a refresh that arrives mid-fetch must not
 * resolve until a fetch that started after it has landed.
 */
test('a refresh asked for during a fetch resolves once its own fetch has landed', async () => {
  let release!: (value: Collection) => void;
  fetchAllMock
    .mockResolvedValueOnce(tentAndVeg())
    .mockImplementationOnce(() => new Promise((resolve) => (release = resolve)))
    .mockResolvedValueOnce(tentAndVeg('c'));
  const ctrl = controller();

  await ctrl.updateHass(initial());
  const first = ctrl.refresh();
  await vi.waitFor(() => expect(fetchAllMock).toHaveBeenCalledTimes(2));
  let secondSettled = false;
  const second = ctrl.refresh().then(() => (secondSettled = true));
  await Promise.resolve();
  expect(secondSettled).toBe(false);

  release(tentAndVeg());
  await second;

  expect(fetchAllMock).toHaveBeenCalledTimes(3);
  expect(hydrateMock).toHaveBeenLastCalledWith(tentAndVeg('c'), expect.anything(), undefined);
  await first;
});

/**
 * HA delivers state updates while the first collection is still on its way.
 * They say nothing about the payload: the fetch under way is answering for
 * them, and hydrates against the newest states when it lands.
 */
test('hass updates during the bootstrap fetch do not fetch the collection again', async () => {
  let release!: (value: Collection) => void;
  fetchAllMock.mockImplementationOnce(() => new Promise((resolve) => (release = resolve)));
  const ctrl = controller();

  const bootstrap = ctrl.updateHass(initial());
  const latest = { [TENT]: tent, [VEG]: veg, [SENSOR]: entity(SENSOR, '23') };
  await vi.waitFor(() => expect(fetchAllMock).toHaveBeenCalledTimes(1));
  const later = ctrl.updateHass(hass(latest));
  release(tentAndVeg());
  await Promise.all([bootstrap, later]);

  expect(fetchAllMock).toHaveBeenCalledTimes(1);
  expect(hydrateMock).toHaveBeenCalledExactlyOnceWith(tentAndVeg(), latest, undefined);
});

/**
 * Nobody awaits `updateHass`, so a tick whose fetch fails must not reject — that
 * would be an unhandled rejection every time the backend reloads. The next
 * overview update tries again.
 */
test('a failed tick is reported, not thrown, and the next tick fetches again', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  fetchAllMock
    .mockResolvedValueOnce(tentAndVeg())
    .mockRejectedValueOnce(new Error('integration reloading'));
  fetchOneMock
    .mockRejectedValueOnce(new Error('integration reloading'))
    .mockResolvedValueOnce(payload('tent', TENT, 'd'));
  const ctrl = controller();

  await ctrl.updateHass(initial());
  await expect(ctrl.updateHass(tentMoved())).resolves.toBeUndefined();
  expect(warn).toHaveBeenCalled();
  await ctrl.updateHass(tentMoved());

  expect(hydrateMock).toHaveBeenLastCalledWith(tentAndVeg('d'), expect.anything(), undefined);
  warn.mockRestore();
});

test('a refresh that fails still rejects for the caller that awaits it', async () => {
  fetchAllMock.mockResolvedValueOnce(tentAndVeg()).mockRejectedValueOnce(new Error('offline'));
  const ctrl = controller();

  await ctrl.updateHass(initial());

  await expect(ctrl.refresh()).rejects.toThrow('offline');
});

/**
 * Each card has its own controller, and HA hands every card the same `hass` in
 * one pass. After the first collection — which each card fetches for itself,
 * since it does not wait for the shared machinery to load — the cards share
 * one fetch per moved growspace, not one each.
 */
test('cards given the same overview update share one fetch', async () => {
  fetchAllMock.mockResolvedValue(tentAndVeg());
  const cards = [controller(), controller(), controller()];
  const first = initial();
  await Promise.all(cards.map((card) => card.updateHass(first)));
  fetchAllMock.mockClear();
  fetchOneMock.mockResolvedValueOnce(payload('tent', TENT, 'a'));

  const moved = tentMoved();
  await Promise.all(cards.map((card) => card.updateHass(moved)));

  expect(fetchAllMock).not.toHaveBeenCalled();
  expect(fetchOneMock).toHaveBeenCalledExactlyOnceWith('tent');
  expect(hydrateMock).toHaveBeenLastCalledWith(tentAndVeg('a'), expect.anything(), undefined);
});

/** A stale signal reaches every card's store at once, and each asks for a refresh. */
test('cards refreshing together share one fetch of the collection', async () => {
  fetchAllMock.mockResolvedValue(tentAndVeg());
  const cards = [controller(), controller()];
  const first = initial();
  await Promise.all(cards.map((card) => card.updateHass(first)));
  fetchAllMock.mockClear();
  fetchAllMock.mockResolvedValueOnce(tentAndVeg('e'));

  await Promise.all(cards.map((card) => card.refresh()));

  expect(fetchAllMock).toHaveBeenCalledOnce();
  expect(hydrateMock).toHaveBeenLastCalledWith(tentAndVeg('e'), expect.anything(), undefined);
});
