/**
 * GrowspaceDialogHost – watering submit handler, IPM apply handler,
 * log-pollination handler, _handleEnvironmentWritePlan handler, and
 * _initControllers idempotency guard.
 */

import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import {
  waterPlant as mockWaterPlant,
  waterGrowspace as mockWaterGrowspace,
} from '../../../slices/plant';
import {
  removeEnvironment as mockRemoveEnvironment,
  updateGrowspace as mockUpdateGrowspace,
} from '../../../slices/growspace';
import { executeEnvironmentWritePlan as mockExecuteEnvironmentWritePlan } from '../../config/environment-change';
import { applyIPM as mockApplyIPM } from '../../../slices/nutrient';
import { saveNotificationSettings as mockSaveNotificationSettings } from '../../../slices/notification';
import { notification$, activeDialog$, pendingDeepLinkPlantId$ } from '../../../slices/ui';
import { tcPresence$ } from '../../../slices/tc';
import { mountedDialogPortals$ } from '../../../slices/ui/dialog-portals';
import './growspace-dialog-host.container';
import { GrowspaceDialogHost } from './growspace-dialog-host.container';
import { portalVariables } from '../../../styles/variables';
import { DIALOG_CHUNKS } from './growspace-dialog-chunks';

// The host loads each dialog the first time it opens (#969). These tests are
// about what it does with a dialog once it is there, so every dialog is loaded
// up front, as on a dashboard that has already opened each one; the loading
// itself is growspace-dialog-host.chunks.test.ts.
beforeAll(() => Promise.all(Object.values(DIALOG_CHUNKS).map(({ load }) => load())));

// Mock slices/plant so no real API calls are made
vi.mock('../../../slices/plant', () => ({
  waterPlant: vi.fn(),
  plants$: { get: vi.fn(() => []), set: vi.fn(), subscribe: vi.fn(() => () => {}) },
  addPlant: vi.fn(),
  addPlants: vi.fn(),
  updatePlant: vi.fn(),
  deletePlant: vi.fn(),
  harvestPlant: vi.fn(),
  takeClone: vi.fn(),
  moveClone: vi.fn(),
  swapPlants: vi.fn(),
  printLabel: vi.fn(),
  scorePlant: vi.fn(),
  saveHarvestMetrics: vi.fn(),
  setHarvestOutcome: vi.fn(),
  logDryingWeight: vi.fn(),
  logMoistureReading: vi.fn(),
  setVisualTag: vi.fn(),
  movePlantToGrowspace: vi.fn(),
  advancePlantStage: vi.fn().mockResolvedValue('dry'),
  waterGrowspace: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../../../slices/growspace', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../slices/growspace')>()),
  removeEnvironment: vi.fn().mockResolvedValue(undefined),
  updateGrowspace: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../../config/environment-change', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../config/environment-change')>()),
  executeEnvironmentWritePlan: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('../../../slices/genetics', () => ({
  seedBatches$: { get: vi.fn(() => []), set: vi.fn(), subscribe: vi.fn(() => () => {}) },
  pollinationEvents$: { get: vi.fn(() => []), set: vi.fn(), subscribe: vi.fn(() => () => {}) },
  fetchGeneticsData: vi.fn(),
  addSeedBatch: vi.fn(),
  updateSeedBatch: vi.fn(),
  removeSeedBatch: vi.fn(),
  logPollinationEvent: vi.fn(),
  updatePollinationEvent: vi.fn(),
  deletePollinationEvent: vi.fn(),
  harvestSeeds: vi.fn(),
  sowSeed: vi.fn(),
  setPlantSex: vi.fn(),
  unlinkSeedBatch: vi.fn(),
  getLineageTree: vi.fn(),
  getStrainLineageTree: vi.fn(),
  updateStrainLineageTree: vi.fn(),
  importStrainLineageTree: vi.fn(),
}));

vi.mock('../../../slices/notification', () => ({
  saveNotificationSettings: vi.fn().mockResolvedValue({ success: true }),
}));

// Mock slices/nutrient so the IPM handler's slice calls don't hit the backend.
// Spread the real module so every other consumer's imports stay intact.
vi.mock('../../../slices/nutrient', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../slices/nutrient')>()),
  applyIPM: vi.fn().mockResolvedValue(undefined),
  fetchNutrientInventory: vi.fn().mockResolvedValue(undefined),
  fetchIPMPresets: vi.fn().mockResolvedValue(undefined),
  saveIPMPreset: vi.fn().mockResolvedValue(undefined),
  removeIPMPreset: vi.fn().mockResolvedValue(undefined),
}));

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeMockStore() {
  return {
    ui: {
      closeDialog: vi.fn(),
      showToast: vi.fn(),
      setActiveDialog: vi.fn(),
      $activeDialog: { get: vi.fn().mockReturnValue({ type: 'WATERING' }) },
    },
    actions: {
      ui: {
        showToast: vi.fn(),
        setActiveDialog: vi.fn(),
        closeDialog: vi.fn(),
        refreshData: vi.fn(),
      },
      environment: {
        waterGrowspace: vi.fn().mockResolvedValue(undefined),
      },
    },
    $dialogHostState: { subscribe: vi.fn(() => () => {}), get: vi.fn() },
    refreshData: vi.fn(),
  };
}

function createElement(): GrowspaceDialogHost {
  const el = document.createElement('growspace-dialog-host') as GrowspaceDialogHost;
  (el as any).store = makeMockStore();
  return el;
}

function makeSubmitEvent(detail: Record<string, unknown> = {}): CustomEvent {
  return new CustomEvent('submit-watering', {
    detail: {
      volume: 2.0,
      nutrients: [{ name: 'CalMag', concentration: 1.5 }],
      presetId: '',
      ...detail,
    },
  });
}

describe('GrowspaceDialogHost – token scope', () => {
  it('adopts the portal token block, not the card one', () => {
    // The host is portalled to document.body, so it inherits no custom properties
    // from the card. src/styles/portal-token-scope.test.ts guards what the block
    // contains; this guards that the host is the element carrying it. ADR 0036.
    expect(GrowspaceDialogHost.styles).toBe(portalVariables);
  });
});

describe('GrowspaceDialogHost – environment removal completion', () => {
  it('resolves with backend state only after the mutation and store refresh finish', async () => {
    const el = createElement();
    const store = (el as any).store as ReturnType<typeof makeMockStore>;
    const refreshedDevice = { deviceId: 'gs-1', environmentAttributes: {} };
    let finishRefresh!: () => void;
    store.refreshData.mockImplementation(
      () => new Promise<void>((resolve) => (finishRefresh = resolve))
    );
    store.$dialogHostState.get.mockReturnValue({ devices: [refreshedDevice] });

    const completion = (el as any)._handleRemoveEnvironment({ growspace_id: 'gs-1' });
    let settled = false;
    void completion.then(() => (settled = true));

    await vi.waitFor(() => expect(store.refreshData).toHaveBeenCalledOnce());
    expect(mockRemoveEnvironment).toHaveBeenCalledWith('gs-1');
    expect(settled).toBe(false);

    finishRefresh();

    await expect(completion).resolves.toBe(refreshedDevice);
  });
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('GrowspaceDialogHost – _handleWateringSubmit', () => {
  let el: GrowspaceDialogHost;
  let store: ReturnType<typeof makeMockStore>;

  beforeEach(() => {
    vi.clearAllMocks();
    el = createElement();
    store = (el as any).store;
    vi.mocked(mockWaterPlant).mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ── Success path ──────────────────────────────────────────────────────────

  it('closes the dialog after a successful plant-mode watering', async () => {
    const payload = { mode: 'plant', plantIds: ['plant-1'], growspaceId: 'gs-1' };
    const event = makeSubmitEvent();

    await (el as any)._handleWateringSubmit(event, payload);

    expect(store.ui.closeDialog).toHaveBeenCalledOnce();
  });

  it('shows a success toast after a successful plant-mode watering', async () => {
    const payload = { mode: 'plant', plantIds: ['plant-1'], growspaceId: 'gs-1' };
    const event = makeSubmitEvent();

    await (el as any)._handleWateringSubmit(event, payload);

    expect(notification$.get()).toEqual({ message: 'Watering recorded', type: 'success' });
  });

  it('calls waterPlant for each plant id in plant mode', async () => {
    const payload = { mode: 'plant', plantIds: ['p1', 'p2'], growspaceId: 'gs-1' };
    const event = makeSubmitEvent({ volume: 1.5, nutrients: [], presetId: 'preset-x' });

    await (el as any)._handleWateringSubmit(event, payload);

    expect(mockWaterPlant).toHaveBeenCalledTimes(2);
  });

  it('forwards the time and tank source for plant and growspace watering', async () => {
    const event = makeSubmitEvent({
      wateredAt: '2026-09-28T12:00:00.000Z',
      fromMonitoredTank: true,
    });
    const options = {
      watered_at: '2026-09-28T12:00:00.000Z',
      from_monitored_tank: true,
    };
    await (el as any)._handleWateringSubmit(event, { mode: 'plant', plantIds: ['p1'] });
    expect(mockWaterPlant).toHaveBeenCalledWith('p1', 2, { CalMag: 1.5 }, '', options);

    await (el as any)._handleWateringSubmit(event, { mode: 'growspace', growspace_id: 'gs-1' });
    expect(mockWaterGrowspace).toHaveBeenCalledWith('gs-1', 2, { CalMag: 1.5 }, '', options);
  });

  it('shows success toast after growspace-mode watering', async () => {
    const payload = { mode: 'growspace', growspaceId: 'gs-1' };
    const event = makeSubmitEvent();

    await (el as any)._handleWateringSubmit(event, payload, 'gs-1');

    expect(notification$.get()).toEqual({ message: 'Watering recorded', type: 'success' });
    expect(store.ui.closeDialog).toHaveBeenCalledOnce();
  });

  // ── Error path ────────────────────────────────────────────────────────────

  it('shows an error toast when watering fails instead of only logging', async () => {
    vi.mocked(mockWaterPlant).mockRejectedValue(new Error('Network timeout'));
    const payload = { mode: 'plant', plantIds: ['plant-1'] };
    const event = makeSubmitEvent();

    await (el as any)._handleWateringSubmit(event, payload);

    expect(notification$.get()?.type).toBe('error');
    expect(notification$.get()?.message).toContain('Network timeout');
  });

  it('does not close the dialog when watering fails', async () => {
    vi.mocked(mockWaterPlant).mockRejectedValue(new Error('Server error'));
    const payload = { mode: 'plant', plantIds: ['plant-1'] };
    const event = makeSubmitEvent();

    await (el as any)._handleWateringSubmit(event, payload);

    expect(store.ui.closeDialog).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// IPM submit handler
// ---------------------------------------------------------------------------

function makeMockStoreWithIPM() {
  return {
    ui: {
      closeDialog: vi.fn(),
      showToast: vi.fn(),
    },
    actions: {
      ui: {
        showToast: vi.fn(),
        closeDialog: vi.fn(),
        refreshData: vi.fn(),
      },
      ipm: {
        apply: vi.fn().mockResolvedValue(undefined),
      },
    },
    $dialogHostState: { subscribe: vi.fn(() => () => {}), get: vi.fn() },
    refreshData: vi.fn(),
  };
}

describe('GrowspaceDialogHost – _handleApplyIPM', () => {
  let el: GrowspaceDialogHost;
  let store: ReturnType<typeof makeMockStoreWithIPM>;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(mockExecuteEnvironmentWritePlan).mockResolvedValue(undefined);
    el = document.createElement('growspace-dialog-host') as GrowspaceDialogHost;
    store = makeMockStoreWithIPM();
    (el as any).store = store;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('calls ipm.apply with preset_id, growspace_id, plant_ids and notes', async () => {
    const event = new CustomEvent('apply-ipm', {
      detail: { presetId: 'preset-1', notes: 'test notes' },
    });

    await (el as any)._handleApplyIPM(event, 'gs-1', ['plant-a', 'plant-b']);

    expect(mockApplyIPM).toHaveBeenCalledWith({
      preset_id: 'preset-1',
      growspace_id: 'gs-1',
      plant_ids: ['plant-a', 'plant-b'],
      notes: 'test notes',
    });
  });

  it('closes the dialog after a successful apply', async () => {
    const event = new CustomEvent('apply-ipm', {
      detail: { presetId: 'preset-1', notes: '' },
    });

    await (el as any)._handleApplyIPM(event, 'gs-1', []);

    expect(store.ui.closeDialog).toHaveBeenCalledOnce();
  });

  it('shows a success toast after a successful apply', async () => {
    const event = new CustomEvent('apply-ipm', {
      detail: { presetId: 'preset-1', notes: '' },
    });

    await (el as any)._handleApplyIPM(event, 'gs-1', []);

    // withToast surfaces success through the real UI slice notification atom.
    expect(notification$.get()).toEqual(
      expect.objectContaining({ message: 'IPM treatment applied', type: 'success' })
    );
  });

  it('shows an error toast when apply fails instead of only logging', async () => {
    vi.mocked(mockApplyIPM).mockRejectedValueOnce(new Error('API down'));
    const event = new CustomEvent('apply-ipm', {
      detail: { presetId: 'preset-1', notes: '' },
    });

    await (el as any)._handleApplyIPM(event, 'gs-1', []);

    expect(notification$.get()).toEqual(
      expect.objectContaining({
        message: expect.stringContaining('API down'),
        type: 'error',
      })
    );
  });

  it('does not close the dialog when apply fails', async () => {
    vi.mocked(mockApplyIPM).mockRejectedValueOnce(new Error('Server error'));
    const event = new CustomEvent('apply-ipm', {
      detail: { presetId: 'preset-1', notes: '' },
    });

    await (el as any)._handleApplyIPM(event, 'gs-1', []);

    expect(store.ui.closeDialog).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// open-log-pollination event handler
// ---------------------------------------------------------------------------

describe('GrowspaceDialogHost – _handleOpenLogPollination', () => {
  let el: GrowspaceDialogHost;
  let store: {
    actions: { ui: { setActiveDialog: ReturnType<typeof vi.fn> } };
    $dialogHostState: { subscribe: ReturnType<typeof vi.fn>; get: ReturnType<typeof vi.fn> };
  };

  beforeEach(() => {
    vi.clearAllMocks();
    el = document.createElement('growspace-dialog-host') as GrowspaceDialogHost;
    store = {
      actions: {
        ui: {
          setActiveDialog: vi.fn(),
        },
      },
      $dialogHostState: { subscribe: vi.fn(() => () => {}), get: vi.fn() },
    };
    (el as any).store = store;
  });

  it('opens STRAIN_LIBRARY dialog with seeds tab and pre-filled receiver ID', () => {
    const event = new CustomEvent('open-log-pollination', {
      detail: { plantId: 'plant-42' },
    });

    (el as any)._handleOpenLogPollination(event);

    expect(activeDialog$.get()).toEqual({
      type: 'STRAIN_LIBRARY',
      payload: {
        initialTab: 'seeds',
        initialSubView: 'log-pollination',
        prefilledReceiverId: 'plant-42',
      },
    });
  });

  it('uses empty string as receiver ID when plantId is missing', () => {
    const event = new CustomEvent('open-log-pollination', {
      detail: {},
    });

    (el as any)._handleOpenLogPollination(event);

    expect(activeDialog$.get()).toEqual({
      type: 'STRAIN_LIBRARY',
      payload: {
        initialTab: 'seeds',
        initialSubView: 'log-pollination',
        prefilledReceiverId: '',
      },
    });
  });
});

// ---------------------------------------------------------------------------
// _initControllers idempotency guard
// ---------------------------------------------------------------------------

function makeMinimalStore() {
  return {
    $dialogHostState: {
      subscribe: vi.fn(() => () => {}),
      get: vi.fn().mockReturnValue({
        activeDialog: { type: 'NONE' },
        devices: [],
        selectedDevice: null,
        strainLibrary: [],
        nutrientPresets: {},
        ipmPresets: {},
        nutrientInventory: null,
      }),
    },
  };
}

describe('GrowspaceDialogHost – _initControllers idempotency', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not replace the controller when _initControllers is called a second time', () => {
    const el = document.createElement('growspace-dialog-host') as GrowspaceDialogHost;
    (el as any).store = makeMinimalStore();

    (el as any)._initControllers();
    const firstController = (el as any)._dialogHostController;

    (el as any)._initControllers();
    const secondController = (el as any)._dialogHostController;

    expect(secondController).toBe(firstController);
  });

  it('does not replace the controller when called three times', () => {
    const el = document.createElement('growspace-dialog-host') as GrowspaceDialogHost;
    (el as any).store = makeMinimalStore();

    (el as any)._initControllers();
    const originalController = (el as any)._dialogHostController;

    (el as any)._initControllers();
    (el as any)._initControllers();

    expect((el as any)._dialogHostController).toBe(originalController);
  });

  it('still initializes the controller on the first call', () => {
    const el = document.createElement('growspace-dialog-host') as GrowspaceDialogHost;
    (el as any).store = makeMinimalStore();

    expect((el as any)._dialogHostController).toBeUndefined();

    (el as any)._initControllers();

    expect((el as any)._dialogHostController).toBeDefined();
  });
});

// ---------------------------------------------------------------------------
// render() — portal identity (#913 / ADR-0055)
// ---------------------------------------------------------------------------

describe('GrowspaceDialogHost – render() portal identity', () => {
  // Two carousel cards on one dashboard: both portals see the same page-global
  // devices, so the device-ownership guard below cannot tell them apart. Only
  // the portal the opener named renders.
  function makePortal(instanceId: string, payload: Record<string, unknown>) {
    const el = document.createElement('growspace-dialog-host') as GrowspaceDialogHost;
    (el as any).store = {
      instanceId,
      $dialogHostState: {
        subscribe: vi.fn(() => () => {}),
        get: vi.fn().mockReturnValue({
          activeDialog: { type: 'IRRIGATION', payload },
          devices: [{ deviceId: 'gs-1', name: 'Tent 1' }],
          selectedDevice: 'gs-1',
          strainLibrary: [],
          nutrientPresets: {},
          ipmPresets: {},
          nutrientInventory: null,
        }),
      },
    };
    (el as any)._initControllers();
    return el;
  }

  async function renderedDialog(el: GrowspaceDialogHost) {
    const container = document.createElement('div');
    const { render } = await import('lit');
    render((el as any).render(), container);
    return container.querySelector('irrigation-dialog');
  }

  beforeEach(() => {
    vi.clearAllMocks();
    mountedDialogPortals$.set([]);
  });

  afterEach(() => {
    mountedDialogPortals$.set([]);
  });

  it('renders the dialog in the portal the payload names', async () => {
    mountedDialogPortals$.set(['portal-a', 'portal-b']);
    const opening = makePortal('portal-a', { growspaceId: 'gs-1', portalId: 'portal-a' });

    expect(await renderedDialog(opening)).not.toBeNull();
  });

  it('renders nothing in the sibling portal the payload does not name', async () => {
    mountedDialogPortals$.set(['portal-a', 'portal-b']);
    const sibling = makePortal('portal-b', { growspaceId: 'gs-1', portalId: 'portal-a' });

    expect(await renderedDialog(sibling)).toBeNull();
  });

  it('renders in every portal when the payload names none', async () => {
    mountedDialogPortals$.set(['portal-a', 'portal-b']);
    const a = makePortal('portal-a', { growspaceId: 'gs-1' });
    const b = makePortal('portal-b', { growspaceId: 'gs-1' });

    expect(await renderedDialog(a)).not.toBeNull();
    expect(await renderedDialog(b)).not.toBeNull();
  });

  // An opener in a card that mounts no portal of its own — the analytics card's
  // crop-steering chip — names a portal that does not exist. Failing open there
  // is deliberate: the dialog must still open somewhere.
  it('renders when the payload names a portal that is not mounted', async () => {
    mountedDialogPortals$.set(['portal-a']);
    const a = makePortal('portal-a', { growspaceId: 'gs-1', portalId: 'portal-nowhere' });

    expect(await renderedDialog(a)).not.toBeNull();
  });

  it('registers its store id while connected and withdraws it on disconnect', () => {
    const el = makePortal('portal-a', { growspaceId: 'gs-1', portalId: 'portal-a' });

    document.body.appendChild(el);
    expect(mountedDialogPortals$.get()).toContain('portal-a');

    el.remove();
    expect(mountedDialogPortals$.get()).not.toContain('portal-a');
  });
});

// ---------------------------------------------------------------------------
// render() — device-ownership guard
// ---------------------------------------------------------------------------

describe('GrowspaceDialogHost – render() device-ownership guard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders nothing when the active dialog targets a growspace not owned by this portal', async () => {
    const el = document.createElement('growspace-dialog-host') as GrowspaceDialogHost;
    (el as any).store = {
      $dialogHostState: {
        subscribe: vi.fn(() => () => {}),
        get: vi.fn().mockReturnValue({
          activeDialog: { type: 'IRRIGATION', payload: { growspaceId: 'other-growspace' } },
          devices: [{ deviceId: 'gs-1', name: 'Tent 1' }],
          selectedDevice: 'gs-1',
          strainLibrary: [],
          nutrientPresets: {},
          ipmPresets: {},
          nutrientInventory: null,
        }),
      },
    };

    (el as any)._initControllers();
    const result = (el as any).render();
    const container = document.createElement('div');
    const { render } = await import('lit');
    render(result, container);

    expect(container.querySelector('error-boundary')).toBeNull();
  });

  it('renders the dialog when the active dialog targets a growspace owned by this portal', async () => {
    const el = document.createElement('growspace-dialog-host') as GrowspaceDialogHost;
    (el as any).store = {
      $dialogHostState: {
        subscribe: vi.fn(() => () => {}),
        get: vi.fn().mockReturnValue({
          activeDialog: { type: 'IRRIGATION', payload: { growspaceId: 'gs-1' } },
          devices: [{ deviceId: 'gs-1', name: 'Tent 1' }],
          selectedDevice: 'gs-1',
          strainLibrary: [],
          nutrientPresets: {},
          ipmPresets: {},
          nutrientInventory: null,
        }),
      },
    };

    (el as any)._initControllers();
    const result = (el as any).render();
    const container = document.createElement('div');
    const { render } = await import('lit');
    render(result, container);

    expect(container.querySelector('irrigation-dialog')).not.toBeNull();
  });
});

// ---------------------------------------------------------------------------
// _handleEnvironmentWritePlan
// ---------------------------------------------------------------------------

describe('GrowspaceDialogHost – _handleEnvironmentWritePlan', () => {
  function makeEnvStore() {
    return {
      ui: { $activeDialog: { get: vi.fn().mockReturnValue({ type: 'NONE' }) } },
      actions: {
        ui: { showToast: vi.fn(), closeDialog: vi.fn() },
        environment: {
          configure: vi.fn().mockResolvedValue(undefined),
          configureFanController: vi.fn().mockResolvedValue(undefined),
        },
      },
      $dialogHostState: { subscribe: vi.fn(() => () => {}), get: vi.fn() },
      refreshData: vi.fn(),
    };
  }

  let el: GrowspaceDialogHost;
  let store: ReturnType<typeof makeEnvStore>;

  beforeEach(() => {
    vi.clearAllMocks();
    el = document.createElement('growspace-dialog-host') as GrowspaceDialogHost;
    store = makeEnvStore();
    (el as any).store = store;
  });

  it('forwards one request to the Environment Change interface', async () => {
    const request = [{ kind: 'configure-environment' as const, growspaceId: 'gs-1', fields: {} }];
    await (el as any)._handleEnvironmentWritePlan(request);

    expect(mockExecuteEnvironmentWritePlan).toHaveBeenCalledWith(request, expect.any(Object));
    expect(store.refreshData).toHaveBeenCalledOnce();
  });

  it('refreshes only after command execution succeeds', async () => {
    const order: string[] = [];
    vi.mocked(mockExecuteEnvironmentWritePlan).mockImplementation(async () => {
      order.push('commands');
    });
    store.refreshData.mockImplementation(async () => {
      order.push('refresh');
    });
    await (el as any)._handleEnvironmentWritePlan([
      { kind: 'configure-environment', growspaceId: 'gs-1', fields: {} },
    ]);
    expect(order).toEqual(['commands', 'refresh']);
  });

  it('suppresses refresh after a failed command', async () => {
    vi.mocked(mockExecuteEnvironmentWritePlan).mockRejectedValueOnce(new Error('exhaust offline'));
    await (el as any)._handleEnvironmentWritePlan([
      { kind: 'configure-environment', growspaceId: 'gs-1', fields: {} },
    ]);
    expect(store.refreshData).not.toHaveBeenCalled();
  });

  it("keeps a refused save's message for the CONFIG dialog until the next save", async () => {
    // Home Assistant rejects a refused service call with a plain object.
    vi.mocked(mockExecuteEnvironmentWritePlan).mockRejectedValueOnce({
      code: 'service_validation_error',
      message: 'At most one flow meter is allowed at supply',
    });
    await (el as any)._handleEnvironmentWritePlan([]);
    expect((el as any)._environmentRefusal).toEqual({
      message: 'At most one flow meter is allowed at supply',
    });

    await (el as any)._handleEnvironmentWritePlan([]);
    expect((el as any)._environmentRefusal).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// save-notification-settings wiring (regression for the dead "Save
// Notifications" button — the host never listened for the dialog's event)
// ---------------------------------------------------------------------------

describe('GrowspaceDialogHost – save-notification-settings wiring', () => {
  const notifDetail = {
    notification_settings: {
      criticalCooldownMinutes: 5,
      warningCooldownMinutes: 30,
      recoveryCooldownMinutes: 15,
      escalationDelayMinutes: 60,
      minStressDurationSeconds: 120,
      warningPersistenceMinutes: 10,
    },
    ai_auto_alerts: true,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(mockSaveNotificationSettings).mockResolvedValue({ success: true });
  });

  async function renderConfigDialog(): Promise<HTMLElement> {
    const el = document.createElement('growspace-dialog-host') as GrowspaceDialogHost;
    (el as any).store = {
      $dialogHostState: {
        subscribe: vi.fn(() => () => {}),
        get: vi.fn().mockReturnValue({
          activeDialog: { type: 'CONFIG', payload: { currentTab: 'notifications' } },
          devices: [{ deviceId: 'gs-1', name: 'Tent 1' }],
          selectedDevice: 'gs-1',
          strainLibrary: [],
          nutrientPresets: {},
          ipmPresets: {},
          nutrientInventory: null,
        }),
      },
      refreshData: vi.fn().mockResolvedValue(undefined),
    };

    (el as any)._initControllers();
    const result = (el as any).render();
    const container = document.createElement('div');
    const { render } = await import('lit');
    render(result, container);

    const dialog = container.querySelector('config-dialog');
    if (!dialog) throw new Error('config-dialog did not render');
    return dialog as HTMLElement;
  }

  function dispatchSave(dialog: HTMLElement): void {
    dialog.dispatchEvent(
      new CustomEvent('save-notification-settings-submit', {
        detail: notifDetail,
        bubbles: true,
        composed: true,
      })
    );
  }

  it('calls saveNotificationSettings when the dialog emits save-notification-settings-submit', async () => {
    const dialog = await renderConfigDialog();

    dispatchSave(dialog);
    await Promise.resolve();

    expect(mockSaveNotificationSettings).toHaveBeenCalledWith(notifDetail);
  });

  it('shows a success toast and closes the dialog after a successful save', async () => {
    activeDialog$.set({ type: 'CONFIG', payload: { currentTab: 'notifications' } } as never);
    const dialog = await renderConfigDialog();

    dispatchSave(dialog);
    await vi.waitFor(() => expect(activeDialog$.get().type).toBe('NONE'));

    expect(notification$.get()?.type).toBe('success');
  });

  it('shows an error toast and keeps the dialog open when the save fails', async () => {
    vi.mocked(mockSaveNotificationSettings).mockRejectedValueOnce(new Error('Backend down'));
    activeDialog$.set({ type: 'CONFIG', payload: { currentTab: 'notifications' } } as never);
    const dialog = await renderConfigDialog();

    dispatchSave(dialog);
    await vi.waitFor(() => expect(notification$.get()?.type).toBe('error'));

    expect(activeDialog$.get().type).toBe('CONFIG');
  });
});

describe('GrowspaceDialogHost – edit-growspace-submit handler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(mockUpdateGrowspace).mockResolvedValue(undefined);
  });

  async function renderConfigDialog(): Promise<HTMLElement> {
    const el = document.createElement('growspace-dialog-host') as GrowspaceDialogHost;
    (el as any).store = {
      $dialogHostState: {
        subscribe: vi.fn(() => () => {}),
        get: vi.fn().mockReturnValue({
          activeDialog: { type: 'CONFIG', payload: { currentTab: 'growspaces' } },
          devices: [{ deviceId: 'gs-1', name: 'Tent 1' }],
          selectedDevice: 'gs-1',
          strainLibrary: [],
          nutrientPresets: {},
          ipmPresets: {},
          nutrientInventory: null,
        }),
      },
      refreshData: vi.fn().mockResolvedValue(undefined),
    };

    (el as any)._initControllers();
    const result = (el as any).render();
    const container = document.createElement('div');
    const { render } = await import('lit');
    render(result, container);

    const dialog = container.querySelector('config-dialog');
    if (!dialog) throw new Error('config-dialog did not render');
    return dialog as HTMLElement;
  }

  it('forwards notificationService from the dialog event to updateGrowspace', async () => {
    const dialog = await renderConfigDialog();

    dialog.dispatchEvent(
      new CustomEvent('edit-growspace-submit', {
        detail: {
          growspaceId: 'gs-1',
          name: 'Tent 1',
          rows: 4,
          plantsPerRow: 4,
          notificationService: 'notify.mobile_app_pixel',
        },
        bubbles: true,
        composed: true,
      })
    );
    await Promise.resolve();

    expect(mockUpdateGrowspace).toHaveBeenCalledWith({
      growspaceId: 'gs-1',
      name: 'Tent 1',
      rows: 4,
      plantsPerRow: 4,
      notificationService: 'notify.mobile_app_pixel',
    });
  });

  it('forwards an emptied notificationService as an explicit clear', async () => {
    const dialog = await renderConfigDialog();

    dialog.dispatchEvent(
      new CustomEvent('edit-growspace-submit', {
        detail: {
          growspaceId: 'gs-1',
          name: 'Tent 1',
          rows: 4,
          plantsPerRow: 4,
          notificationService: '',
        },
        bubbles: true,
        composed: true,
      })
    );
    await Promise.resolve();

    expect(mockUpdateGrowspace).toHaveBeenCalledWith(
      expect.objectContaining({ notificationService: '' })
    );
  });
});

// ---------------------------------------------------------------------------
// render() — the Tissue Culture dialog (workspace #155)
// ---------------------------------------------------------------------------

describe('GrowspaceDialogHost – render() the TC dialog', () => {
  function makeTcPortal(instanceId: string, payload: Record<string, unknown>) {
    const el = document.createElement('growspace-dialog-host') as GrowspaceDialogHost;
    (el as any).store = {
      instanceId,
      $dialogHostState: {
        subscribe: vi.fn(() => () => {}),
        get: vi.fn().mockReturnValue({
          activeDialog: { type: 'TC', payload },
          devices: [{ deviceId: 'gs-1', name: 'Tent 1' }],
          selectedDevice: 'gs-1',
          strainLibrary: [],
          nutrientPresets: {},
          ipmPresets: {},
          nutrientInventory: null,
        }),
      },
    };
    (el as any)._initControllers();
    return el;
  }

  async function renderedTcDialog(el: GrowspaceDialogHost) {
    const container = document.createElement('div');
    const { render } = await import('lit');
    render((el as any).render(), container);
    return container.querySelector('tc-dialog');
  }

  beforeEach(() => {
    vi.clearAllMocks();
    mountedDialogPortals$.set([]);
    tcPresence$.set({
      status: 'present',
      manifest: {
        contract_version: 1,
        integration_version: '0.1.0',
        features: ['culture_lines', 'maintenance', 'culture_media', 'pairings'],
        collections: {},
      },
    });
  });

  afterEach(() => {
    mountedDialogPortals$.set([]);
    tcPresence$.set({ status: 'unknown' });
  });

  it('renders exactly once, in the portal the payload names', async () => {
    mountedDialogPortals$.set(['portal-a', 'portal-b']);
    const opening = makeTcPortal('portal-b', { growspaceId: 'gs-1', portalId: 'portal-b' });
    const sibling = makeTcPortal('portal-a', { growspaceId: 'gs-1', portalId: 'portal-b' });

    expect(await renderedTcDialog(opening)).not.toBeNull();
    expect(await renderedTcDialog(sibling)).toBeNull();
  });

  it('fails open in every portal when the payload names none', async () => {
    mountedDialogPortals$.set(['portal-a', 'portal-b']);

    expect(await renderedTcDialog(makeTcPortal('portal-a', {}))).not.toBeNull();
    expect(await renderedTcDialog(makeTcPortal('portal-b', {}))).not.toBeNull();
  });

  it('reads the manifest off tcPresence$, never off the payload', async () => {
    mountedDialogPortals$.set(['portal-a']);
    const el = makeTcPortal('portal-a', { growspaceId: 'gs-1', portalId: 'portal-a' });

    const dialog = (await renderedTcDialog(el)) as unknown as {
      manifest?: { features: string[] };
    };
    expect(dialog.manifest?.features).toContain('pairings');
  });

  it('leaves the growspace out of everything but the payload it was captured in', async () => {
    mountedDialogPortals$.set(['portal-a']);
    const el = makeTcPortal('portal-a', { growspaceId: 'gs-1', portalId: 'portal-a' });

    // TC is not growspace-scoped: `growspaceId` is carried for Graduation
    // (ADR-0027) and nothing hands it to the dialog to filter by.
    const dialog = (await renderedTcDialog(el)) as unknown as Record<string, unknown>;
    expect(dialog.growspaceId).toBeUndefined();
    expect(dialog.device).toBeUndefined();
  });

  it('hands the requested tab and scroll target through as properties', async () => {
    mountedDialogPortals$.set(['portal-a']);
    const el = makeTcPortal('portal-a', {
      portalId: 'portal-a',
      initialTab: 'media',
      scrollToField: 'medium-1',
    });

    const dialog = (await renderedTcDialog(el)) as unknown as {
      initialTab?: string;
      scrollToField?: string;
    };
    expect(dialog.initialTab).toBe('media');
    expect(dialog.scrollToField).toBe('medium-1');
  });

  it('opens the plant overview in place rather than reloading the page', async () => {
    mountedDialogPortals$.set(['portal-a']);
    pendingDeepLinkPlantId$.set(null);
    const el = makeTcPortal('portal-a', { portalId: 'portal-a' });
    const closed: string[] = [];
    (el as any)._closeDialogIfActive = (type: string) => closed.push(type);

    (el as any)._showPlantFromTc(
      new CustomEvent('plant-view-requested', { detail: { plantId: 'plant / 1' } })
    );

    // No page load: the dialog closes and the deep link is resolved in place.
    // With no hydrated devices in this suite that resolution parks the id,
    // which is `handleDeepLink`'s own documented behaviour and proof it ran.
    expect(closed).toEqual(['TC']);
    expect(pendingDeepLinkPlantId$.get()).toBe('plant / 1');
    pendingDeepLinkPlantId$.set(null);
  });
});
