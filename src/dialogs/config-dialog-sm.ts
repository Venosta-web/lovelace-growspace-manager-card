/**
 * Config Dialog State Machine
 *
 * Pure module — no Lit, no DOM. All interaction state for ConfigDialog lives here.
 * The component calls `transition(sm, event)` and replaces its single `@state() _sm`.
 *
 * Structure:
 *   ConfigDialogSM
 *     .activeTab          — which tab is visible
 *     .status             — root-level tab-switch confirm overlay
 *     .toast              — transient message
 *     .environment        — shared draft state for environment tabs
 *     .tabs               — per-tab sub-state
 */

import type { DialogStateMachine } from './dialog-sm';
import type { GrowspaceDevice, SensorGroup } from '../types';
import type {
  ExternalMainLightScheduleEdit,
  SupplementalLightEdit,
} from '../slices/growspace/supplemental-lights';
import type { Subarea } from '../slices/subarea/schema';
import type { TimedNotificationTriggerValue } from '../slices/notification/triggers';
import {
  createEnvironmentDraftState,
  editEnvironmentDraft,
  hasEnvironmentDraftDiverged,
  reseedEnvironmentDraftState,
  type EnvironmentDraft,
  type EnvironmentDraftState,
} from '../features/config/environment-draft';
export type { EnvironmentDraft } from '../features/config/environment-draft';
import { DEFAULT_TANK_STALE_AFTER_MINUTES } from '../slices/irrigation/tank-staleness';

// ─── Tab ID ───────────────────────────────────────────────────────────────────

export type ConfigTabId =
  | 'growspaces'
  | 'notifications'
  | 'sensors'
  | 'climate'
  | 'growlight'
  | 'humidity'
  | 'irrigation'
  | 'tanks'
  | 'vision'
  | 'heatmap'
  | 'subareas'
  | 'vpd_targets';

// ─── Growspaces tab ───────────────────────────────────────────────────────────

export interface EditingGrowspaceSubState {
  kind: 'editing';
  growspaceId: string;
  name: string;
  rows: number;
  plantsPerRow: number;
  notificationService: string;
}

export interface EnvironmentRemovalImpact {
  sensorCount: number;
  controllerCount: number;
}

type GrowspacesSubState =
  | { kind: 'idle' }
  | {
      kind: 'adding';
      name: string;
      rows: number;
      plantsPerRow: number;
      notificationService: string;
    }
  | EditingGrowspaceSubState
  | { kind: 'confirm-delete'; growspaceId: string; name: string }
  | ({
      kind: 'confirm-remove-environment';
      editing: EditingGrowspaceSubState;
    } & EnvironmentRemovalImpact)
  | ({
      kind: 'removing-environment';
      editing: EditingGrowspaceSubState;
    } & EnvironmentRemovalImpact);

interface GrowspacesTabState {
  sub: GrowspacesSubState;
}

// ─── Notifications tab ────────────────────────────────────────────────────────

// The trigger vocabulary lives in the notification slice, next to the wire
// schema; re-exported here because the tab types and ViewModel read it from the
// SM. A stored trigger outside the vocabulary arrives as `UnrecognisedTrigger`
// and stays that way until the user picks a stage.
export type { TimedNotificationTrigger } from '../slices/notification/triggers';

export interface TimedNotification {
  id: string;
  message: string;
  triggerType: TimedNotificationTriggerValue;
  day: number;
  growspaceIds: string[];
}

export interface TimedNotificationDraft {
  message: string;
  triggerType: TimedNotificationTriggerValue;
  day: number;
  growspaceIds: string[];
}

export interface NotificationsDraft {
  criticalCooldownMinutes: number;
  warningCooldownMinutes: number;
  recoveryCooldownMinutes: number;
  escalationDelayMinutes: number;
  minStressDurationSeconds: number;
  warningPersistenceMinutes: number;
  aiAutoAlerts: boolean;
}

export type NotificationsTabSub =
  | { kind: 'idle' }
  | { kind: 'adding'; draft: TimedNotificationDraft }
  | { kind: 'editing'; id: string; draft: TimedNotificationDraft }
  | { kind: 'confirm-delete'; id: string };

interface NotificationsTabState {
  draft: NotificationsDraft;
  timedNotifications: TimedNotification[];
  sub: NotificationsTabSub;
}

// ─── Env-group tabs (sensors / climate / humidity / irrigation / vision) ──────
// These tabs project the shared Environment Draft state at the SM root.

interface EnvTabState {
  sub: { kind: 'idle' };
}

// ─── Tanks tab ────────────────────────────────────────────────────────────────

export type TankDraftFields = {
  sensorEntity: string;
  name: string;
  volumeLiters: number | null;
  warningLevel: number;
  /**
   * The tank's staleness window, `0` for never (GSM#790). `null` when the
   * backend does not report one, which hides the field and leaves it off the
   * save: an older backend would drop it without a word.
   */
  staleAfterMinutes: number | null;
};

type TanksSubState =
  | { kind: 'idle' }
  | ({ kind: 'adding' } & TankDraftFields)
  | ({ kind: 'editing'; index: number } & TankDraftFields);

interface TanksTabState {
  sub: TanksSubState;
}

// ─── Heatmap tab ─────────────────────────────────────────────────────────────

type HeatmapSubState = { kind: 'idle' } | { kind: 'editing-group'; group?: SensorGroup };

interface HeatmapTabState {
  sub: HeatmapSubState;
}

// ─── Subareas tab ─────────────────────────────────────────────────────────────

type SubareasSubState =
  | { kind: 'idle' }
  | { kind: 'adding'; name: string }
  | { kind: 'confirm-delete'; subareaId: string }
  | { kind: 'editing-subarea'; subarea: Subarea };

interface SubareasTabState {
  sub: SubareasSubState;
}

// ─── Root SM ──────────────────────────────────────────────────────────────────

interface ConfigTabStates {
  growspaces: GrowspacesTabState;
  notifications: NotificationsTabState;
  sensors: EnvTabState;
  climate: EnvTabState;
  growlight: EnvTabState;
  humidity: EnvTabState;
  irrigation: EnvTabState;
  tanks: TanksTabState;
  vision: EnvTabState;
  heatmap: HeatmapTabState;
  subareas: SubareasTabState;
  vpd_targets: EnvTabState;
}

type SharedDialogStatus = DialogStateMachine<ConfigTabId, ConfigTabStates>['status'];

type ConfigDialogStatus =
  | SharedDialogStatus
  | { kind: 'confirm-discard'; pendingAction: 'close' }
  | { kind: 'confirm-discard'; pendingAction: 'change-growspace'; growspaceId: string };

export interface ConfigDialogSM extends Omit<
  DialogStateMachine<ConfigTabId, ConfigTabStates>,
  'status'
> {
  status: ConfigDialogStatus;
  environment: EnvironmentDraftState;
  supplementalLightEdit?: SupplementalLightEdit;
  externalScheduleEdit?: ExternalMainLightScheduleEdit;
}

// ─── Events ───────────────────────────────────────────────────────────────────

export type ConfigDialogEvent =
  // ── Navigation ──
  | { type: 'REQUEST_TAB'; tab: ConfigTabId }
  | { type: 'REQUEST_CLOSE' }
  | { type: 'REQUEST_GROWSPACE_CHANGE'; growspaceId: string }
  | { type: 'SWITCH_TAB'; tab: ConfigTabId }
  | { type: 'DISCARD_AND_SWITCH' }
  | { type: 'CANCEL_TAB_SWITCH' }

  // ── Growspaces ──
  | { type: 'START_ADD_GROWSPACE' }
  | {
      type: 'UPDATE_ADD_DRAFT';
      partial: Partial<{
        name: string;
        rows: number;
        plantsPerRow: number;
        notificationService: string;
      }>;
    }
  | {
      type: 'SELECT_GROWSPACE';
      growspaceId: string;
      name: string;
      rows: number;
      plantsPerRow: number;
      notificationService: string;
    }
  | {
      type: 'UPDATE_EDIT_DRAFT';
      partial: Partial<{
        name: string;
        rows: number;
        plantsPerRow: number;
        notificationService: string;
      }>;
    }
  | { type: 'REQUEST_DELETE_GROWSPACE'; growspaceId: string; name: string }
  | ({ type: 'REQUEST_REMOVE_ENVIRONMENT' } & EnvironmentRemovalImpact)
  | { type: 'START_REMOVE_ENVIRONMENT' }
  | { type: 'CANCEL_REMOVE_ENVIRONMENT' }
  | { type: 'CANCEL_GROWSPACES' }

  // ── Notifications ──
  | { type: 'UPDATE_NOTIFICATIONS_DRAFT'; partial: Partial<NotificationsDraft> }
  | { type: 'UPDATE_TIMED_DRAFT'; partial: Partial<TimedNotificationDraft> }
  | { type: 'START_ADD_TIMED_NOTIFICATION' }
  | { type: 'START_EDIT_TIMED_NOTIFICATION'; id: string; draft: TimedNotificationDraft }
  | { type: 'ADD_TIMED_NOTIFICATION'; id: string }
  | { type: 'EDIT_TIMED_NOTIFICATION' }
  | { type: 'DELETE_TIMED_NOTIFICATION'; id: string }
  | { type: 'CONFIRM_DELETE' }
  | { type: 'CANCEL_TIMED_NOTIFICATION' }
  | { type: 'SAVE_NOTIFICATIONS' }

  // ── Environment (shared across env-group tabs) ──
  | { type: 'UPDATE_ENV_DRAFT'; partial: Partial<EnvironmentDraft> }
  | { type: 'SET_SUPPLEMENTAL_LIGHT_EDIT'; edit?: SupplementalLightEdit }
  | { type: 'SET_EXTERNAL_SCHEDULE_EDIT'; edit?: ExternalMainLightScheduleEdit }

  // ── Tanks ──
  | { type: 'BEGIN_ADD_TANK' }
  | {
      type: 'BEGIN_EDIT_TANK';
      index: number;
      sensorEntity: string;
      name: string;
      volumeLiters: number | null;
      warningLevel: number;
      staleAfterMinutes: number | null;
    }
  | { type: 'UPDATE_TANK_DRAFT'; partial: Partial<TankDraftFields> }
  | { type: 'CANCEL_TANK' }
  | { type: 'COMMIT_TANK' }

  // ── Heatmap / sensor groups ──
  | { type: 'BEGIN_EDIT_GROUP'; group?: SensorGroup }
  | { type: 'CLOSE_GROUP_DIALOG' }

  // ── Subareas ──
  | { type: 'BEGIN_ADD_SUBAREA' }
  | { type: 'UPDATE_SUBAREA_NAME'; name: string }
  | { type: 'CANCEL_SUBAREA' }
  | { type: 'REQUEST_DELETE_SUBAREA'; subareaId: string }
  | { type: 'CANCEL_DELETE_SUBAREA' }
  | { type: 'BEGIN_EDIT_SUBAREA'; subarea: Subarea }
  | { type: 'CLOSE_SUBAREA_DIALOG' }

  // ── Global ──
  | { type: 'SET_TOAST'; message: string | undefined }
  | { type: 'RESET_FROM_DEVICE'; device: GrowspaceDevice };

// ─── Default draft ────────────────────────────────────────────────────────────

function defaultNotificationsDraft(): NotificationsDraft {
  return {
    criticalCooldownMinutes: 60,
    warningCooldownMinutes: 30,
    recoveryCooldownMinutes: 15,
    escalationDelayMinutes: 30,
    minStressDurationSeconds: 300,
    warningPersistenceMinutes: 60,
    aiAutoAlerts: true,
  };
}

function defaultTimedNotificationDraft(): TimedNotificationDraft {
  return { message: '', triggerType: 'clone', day: 1, growspaceIds: [] };
}

function defaultNotificationsTabState(): NotificationsTabState {
  return { draft: defaultNotificationsDraft(), timedNotifications: [], sub: { kind: 'idle' } };
}

function defaultTabs(): ConfigTabStates {
  return {
    growspaces: { sub: { kind: 'idle' } },
    notifications: defaultNotificationsTabState(),
    sensors: { sub: { kind: 'idle' } },
    climate: { sub: { kind: 'idle' } },
    growlight: { sub: { kind: 'idle' } },
    humidity: { sub: { kind: 'idle' } },
    irrigation: { sub: { kind: 'idle' } },
    tanks: { sub: { kind: 'idle' } },
    vision: { sub: { kind: 'idle' } },
    heatmap: { sub: { kind: 'idle' } },
    subareas: { sub: { kind: 'idle' } },
    vpd_targets: { sub: { kind: 'idle' } },
  };
}

/** Seed NotificationsTabState from a GrowspaceDevice. */
function notificationsTabFromDevice(device: GrowspaceDevice): NotificationsTabState {
  const ns = device.notificationSettings ?? {};
  const defaults = defaultNotificationsDraft();
  return {
    draft: {
      criticalCooldownMinutes: ns.criticalCooldownMinutes ?? defaults.criticalCooldownMinutes,
      warningCooldownMinutes: ns.warningCooldownMinutes ?? defaults.warningCooldownMinutes,
      recoveryCooldownMinutes: ns.recoveryCooldownMinutes ?? defaults.recoveryCooldownMinutes,
      escalationDelayMinutes: ns.escalationDelayMinutes ?? defaults.escalationDelayMinutes,
      minStressDurationSeconds: ns.minStressDurationSeconds ?? defaults.minStressDurationSeconds,
      warningPersistenceMinutes: ns.warningPersistenceMinutes ?? defaults.warningPersistenceMinutes,
      aiAutoAlerts: ns.aiAutoAlerts ?? defaults.aiAutoAlerts,
    },
    timedNotifications: device.timedNotifications
      ? device.timedNotifications.map((n) => ({
          id: n.id,
          message: n.message,
          triggerType: n.triggerType,
          day: n.day,
          growspaceIds: n.growspaceIds,
        }))
      : [],
    sub: { kind: 'idle' },
  };
}

/** Create the initial SM state, optionally seeded from a device. */
export function createInitialSM(device?: GrowspaceDevice): ConfigDialogSM {
  const sm: ConfigDialogSM = {
    activeTab: 'sensors',
    tabs: defaultTabs(),
    status: { kind: 'idle' },
    toast: undefined,
    environment: createEnvironmentDraftState(),
  };
  if (device) {
    return applyDeviceToSM(sm, device);
  }
  return sm;
}

/** Rebuild draft state and notifications from device data. */
function applyDeviceToSM(sm: ConfigDialogSM, device: GrowspaceDevice): ConfigDialogSM {
  return {
    ...sm,
    environment: reseedEnvironmentDraftState(device),
    supplementalLightEdit: undefined,
    externalScheduleEdit: undefined,
    tabs: { ...sm.tabs, notifications: notificationsTabFromDevice(device) },
  };
}

// ─── Dirty predicates ─────────────────────────────────────────────────────────

/** True if the growspaces tab has unsaved in-progress changes. */
export function isGrowspacesDirty(sm: ConfigDialogSM, device: GrowspaceDevice): boolean {
  const sub = sm.tabs.growspaces.sub;
  if (sub.kind === 'adding') {
    return sub.name.trim() !== '' || sub.rows !== 4 || sub.plantsPerRow !== 4;
  }
  if (sub.kind === 'editing') {
    return (
      sub.name !== (device.name ?? '') ||
      sub.rows !== (device.rows ?? 4) ||
      sub.plantsPerRow !== (device.plantsPerRow ?? 4) ||
      sub.notificationService !== (device.notificationTarget ?? '')
    );
  }
  return false;
}

/** True if the notifications tab has unsaved changes relative to the device. */
export function isNotificationsDirty(sm: ConfigDialogSM, device: GrowspaceDevice): boolean {
  const tab = sm.tabs.notifications;
  const sub = tab.sub;

  if (sub.kind === 'adding') {
    return (
      sub.draft.message.trim() !== '' || sub.draft.day !== 1 || sub.draft.growspaceIds.length > 0
    );
  }

  if (sub.kind === 'editing') {
    const original = tab.timedNotifications.find((n) => n.id === sub.id);
    if (!original) return true;
    return (
      JSON.stringify(sub.draft) !==
      JSON.stringify({
        message: original.message,
        triggerType: original.triggerType,
        day: original.day,
        growspaceIds: original.growspaceIds,
      })
    );
  }

  const seeded = notificationsTabFromDevice(device);
  if (JSON.stringify(tab.draft) !== JSON.stringify(seeded.draft)) return true;
  if (JSON.stringify(tab.timedNotifications) !== JSON.stringify(seeded.timedNotifications))
    return true;
  return false;
}

/**
 * Returns true if the currently-active tab has unsaved changes.
 * Environment tabs share one draft, so navigating from any of them must compare
 * that complete draft with the canonical device seeder.
 */
export function isActiveTabDirty(sm: ConfigDialogSM, device: GrowspaceDevice): boolean {
  if (sm.activeTab === 'growspaces') {
    return isGrowspacesDirty(sm, device);
  }
  if (sm.activeTab === 'notifications') {
    return isNotificationsDirty(sm, device);
  }
  return (
    Boolean(sm.supplementalLightEdit || sm.externalScheduleEdit) ||
    hasEnvironmentDraftDiverged(sm.environment)
  );
}

// ─── Transition helpers ───────────────────────────────────────────────────────

/**
 * Request a tab switch with dirty-state handling.
 * Automatically dispatches REQUEST_TAB or SWITCH_TAB based on dirty state.
 */
export function requestTabSwitch(
  sm: ConfigDialogSM,
  tab: ConfigTabId,
  device: GrowspaceDevice
): ConfigDialogSM {
  if (sm.activeTab === tab) return sm;
  if (isActiveTabDirty(sm, device)) {
    return transition(sm, { type: 'REQUEST_TAB', tab });
  }
  return transition(sm, { type: 'SWITCH_TAB', tab });
}

/**
 * Discard the active tab's draft and switch to the pending tab.
 */
export function discardAndSwitch(sm: ConfigDialogSM, device: GrowspaceDevice): ConfigDialogSM {
  if (sm.status.kind !== 'confirm-discard' || !('pendingTab' in sm.status)) return sm;
  const pendingTab = sm.status.pendingTab;
  const reset = applyDeviceToSM(sm, device);
  return {
    ...reset,
    activeTab: pendingTab,
    status: { kind: 'idle' },
    tabs: {
      ...reset.tabs,
      growspaces: { sub: { kind: 'idle' } },
    },
  };
}

// ─── Transition function ──────────────────────────────────────────────────────

/** Pure state machine transition. Returns a new SM without mutating the input. */
export function transition(sm: ConfigDialogSM, event: ConfigDialogEvent): ConfigDialogSM {
  switch (event.type) {
    // ── Navigation ────────────────────────────────────────────────────────────

    case 'REQUEST_TAB':
      return { ...sm, status: { kind: 'confirm-discard', pendingTab: event.tab } };

    case 'REQUEST_CLOSE':
      return { ...sm, status: { kind: 'confirm-discard', pendingAction: 'close' } };

    case 'REQUEST_GROWSPACE_CHANGE':
      return {
        ...sm,
        status: {
          kind: 'confirm-discard',
          pendingAction: 'change-growspace',
          growspaceId: event.growspaceId,
        },
      };

    case 'SWITCH_TAB':
      return { ...sm, activeTab: event.tab, status: { kind: 'idle' } };

    case 'DISCARD_AND_SWITCH': {
      if (sm.status.kind !== 'confirm-discard' || !('pendingTab' in sm.status)) return sm;
      return {
        ...sm,
        activeTab: sm.status.pendingTab,
        status: { kind: 'idle' },
        tabs: { ...sm.tabs, growspaces: { sub: { kind: 'idle' } } },
      };
    }

    case 'CANCEL_TAB_SWITCH':
      return { ...sm, status: { kind: 'idle' } };

    // ── Growspaces ────────────────────────────────────────────────────────────

    case 'START_ADD_GROWSPACE':
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          growspaces: {
            sub: { kind: 'adding', name: '', rows: 4, plantsPerRow: 4, notificationService: '' },
          },
        },
      };

    case 'UPDATE_ADD_DRAFT': {
      const sub = sm.tabs.growspaces.sub;
      if (sub.kind !== 'adding') return sm;
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          growspaces: { sub: { ...sub, ...event.partial } },
        },
      };
    }

    case 'SELECT_GROWSPACE':
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          growspaces: {
            sub: {
              kind: 'editing',
              growspaceId: event.growspaceId,
              name: event.name,
              rows: event.rows,
              plantsPerRow: event.plantsPerRow,
              notificationService: event.notificationService,
            },
          },
        },
      };

    case 'UPDATE_EDIT_DRAFT': {
      const sub = sm.tabs.growspaces.sub;
      if (sub.kind !== 'editing') return sm;
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          growspaces: { sub: { ...sub, ...event.partial } },
        },
      };
    }

    case 'REQUEST_DELETE_GROWSPACE':
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          growspaces: {
            sub: { kind: 'confirm-delete', growspaceId: event.growspaceId, name: event.name },
          },
        },
      };

    case 'REQUEST_REMOVE_ENVIRONMENT': {
      const sub = sm.tabs.growspaces.sub;
      if (sub.kind !== 'editing') return sm;
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          growspaces: {
            sub: {
              kind: 'confirm-remove-environment',
              editing: sub,
              sensorCount: event.sensorCount,
              controllerCount: event.controllerCount,
            },
          },
        },
      };
    }

    case 'START_REMOVE_ENVIRONMENT': {
      const sub = sm.tabs.growspaces.sub;
      if (sub.kind !== 'confirm-remove-environment') return sm;
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          growspaces: { sub: { ...sub, kind: 'removing-environment' } },
        },
      };
    }

    case 'CANCEL_REMOVE_ENVIRONMENT': {
      const sub = sm.tabs.growspaces.sub;
      if (sub.kind !== 'confirm-remove-environment' && sub.kind !== 'removing-environment') {
        return sm;
      }
      return {
        ...sm,
        tabs: { ...sm.tabs, growspaces: { sub: sub.editing } },
      };
    }

    case 'CANCEL_GROWSPACES':
      return {
        ...sm,
        tabs: { ...sm.tabs, growspaces: { sub: { kind: 'idle' } } },
      };

    // ── Notifications ─────────────────────────────────────────────────────────

    case 'UPDATE_NOTIFICATIONS_DRAFT':
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          notifications: {
            ...sm.tabs.notifications,
            draft: { ...sm.tabs.notifications.draft, ...event.partial },
          },
        },
      };

    case 'UPDATE_TIMED_DRAFT': {
      const sub = sm.tabs.notifications.sub;
      if (sub.kind !== 'adding' && sub.kind !== 'editing') return sm;
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          notifications: {
            ...sm.tabs.notifications,
            sub: { ...sub, draft: { ...sub.draft, ...event.partial } },
          },
        },
      };
    }

    case 'START_ADD_TIMED_NOTIFICATION':
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          notifications: {
            ...sm.tabs.notifications,
            sub: { kind: 'adding', draft: defaultTimedNotificationDraft() },
          },
        },
      };

    case 'START_EDIT_TIMED_NOTIFICATION':
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          notifications: {
            ...sm.tabs.notifications,
            sub: { kind: 'editing', id: event.id, draft: { ...event.draft } },
          },
        },
      };

    case 'ADD_TIMED_NOTIFICATION': {
      const sub = sm.tabs.notifications.sub;
      if (sub.kind !== 'adding') return sm;
      const newItem: TimedNotification = { id: event.id, ...sub.draft };
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          notifications: {
            ...sm.tabs.notifications,
            timedNotifications: [...sm.tabs.notifications.timedNotifications, newItem],
            sub: { kind: 'idle' },
          },
        },
      };
    }

    case 'EDIT_TIMED_NOTIFICATION': {
      const sub = sm.tabs.notifications.sub;
      if (sub.kind !== 'editing') return sm;
      const updated = sm.tabs.notifications.timedNotifications.map((n) =>
        n.id === sub.id ? { id: sub.id, ...sub.draft } : n
      );
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          notifications: {
            ...sm.tabs.notifications,
            timedNotifications: updated,
            sub: { kind: 'idle' },
          },
        },
      };
    }

    case 'DELETE_TIMED_NOTIFICATION':
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          notifications: {
            ...sm.tabs.notifications,
            sub: { kind: 'confirm-delete', id: event.id },
          },
        },
      };

    case 'CONFIRM_DELETE': {
      const sub = sm.tabs.notifications.sub;
      if (sub.kind !== 'confirm-delete') return sm;
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          notifications: {
            ...sm.tabs.notifications,
            timedNotifications: sm.tabs.notifications.timedNotifications.filter(
              (n) => n.id !== sub.id
            ),
            sub: { kind: 'idle' },
          },
        },
      };
    }

    case 'CANCEL_TIMED_NOTIFICATION':
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          notifications: { ...sm.tabs.notifications, sub: { kind: 'idle' } },
        },
      };

    case 'SAVE_NOTIFICATIONS':
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          notifications: { ...sm.tabs.notifications, sub: { kind: 'idle' } },
        },
      };

    // ── Environment ───────────────────────────────────────────────────────────

    case 'SET_SUPPLEMENTAL_LIGHT_EDIT':
      return { ...sm, supplementalLightEdit: event.edit };

    case 'SET_EXTERNAL_SCHEDULE_EDIT':
      return { ...sm, externalScheduleEdit: event.edit };

    case 'UPDATE_ENV_DRAFT':
      return { ...sm, environment: editEnvironmentDraft(sm.environment, event.partial) };

    // ── Tanks ─────────────────────────────────────────────────────────────────

    case 'BEGIN_ADD_TANK':
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          tanks: {
            sub: {
              kind: 'adding',
              sensorEntity: '',
              name: '',
              volumeLiters: null,
              warningLevel: 30,
              // A backend that reports a window for any tank takes one for a
              // new tank too; with no tank to ask, the field stays hidden.
              staleAfterMinutes: sm.environment.values.irrigationTanks.some(
                (t) => t.staleAfterMinutes != null
              )
                ? DEFAULT_TANK_STALE_AFTER_MINUTES
                : null,
            },
          },
        },
      };

    case 'BEGIN_EDIT_TANK':
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          tanks: {
            sub: {
              kind: 'editing',
              index: event.index,
              sensorEntity: event.sensorEntity,
              name: event.name,
              volumeLiters: event.volumeLiters,
              warningLevel: event.warningLevel,
              staleAfterMinutes: event.staleAfterMinutes,
            },
          },
        },
      };

    case 'UPDATE_TANK_DRAFT': {
      const sub = sm.tabs.tanks.sub;
      if (sub.kind !== 'adding' && sub.kind !== 'editing') return sm;
      return {
        ...sm,
        tabs: { ...sm.tabs, tanks: { sub: { ...sub, ...event.partial } } },
      };
    }

    case 'CANCEL_TANK':
      return { ...sm, tabs: { ...sm.tabs, tanks: { sub: { kind: 'idle' } } } };

    case 'COMMIT_TANK': {
      const sub = sm.tabs.tanks.sub;
      if (sub.kind !== 'adding' && sub.kind !== 'editing') return sm;
      const tank = {
        sensorEntity: sub.sensorEntity,
        name: sub.name || 'Tank',
        volumeLiters: sub.volumeLiters,
        warningLevel: sub.warningLevel,
        staleAfterMinutes: sub.staleAfterMinutes,
      };
      const existing = sm.environment.values.irrigationTanks;
      const updatedTanks =
        sub.kind === 'editing'
          ? existing.map((t, i) => (i === sub.index ? { ...t, ...tank } : t))
          : [...existing, tank];
      return {
        ...sm,
        environment: editEnvironmentDraft(sm.environment, { irrigationTanks: updatedTanks }),
        tabs: { ...sm.tabs, tanks: { sub: { kind: 'idle' } } },
      };
    }

    // ── Heatmap / sensor groups ───────────────────────────────────────────────

    case 'BEGIN_EDIT_GROUP':
      return {
        ...sm,
        tabs: { ...sm.tabs, heatmap: { sub: { kind: 'editing-group', group: event.group } } },
      };

    case 'CLOSE_GROUP_DIALOG':
      return { ...sm, tabs: { ...sm.tabs, heatmap: { sub: { kind: 'idle' } } } };

    // ── Subareas ──────────────────────────────────────────────────────────────

    case 'BEGIN_ADD_SUBAREA':
      return {
        ...sm,
        tabs: { ...sm.tabs, subareas: { sub: { kind: 'adding', name: '' } } },
      };

    case 'UPDATE_SUBAREA_NAME': {
      const sub = sm.tabs.subareas.sub;
      if (sub.kind !== 'adding') return sm;
      return {
        ...sm,
        tabs: { ...sm.tabs, subareas: { sub: { ...sub, name: event.name } } },
      };
    }

    case 'CANCEL_SUBAREA':
      return { ...sm, tabs: { ...sm.tabs, subareas: { sub: { kind: 'idle' } } } };

    case 'REQUEST_DELETE_SUBAREA':
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          subareas: { sub: { kind: 'confirm-delete', subareaId: event.subareaId } },
        },
      };

    case 'CANCEL_DELETE_SUBAREA':
      return { ...sm, tabs: { ...sm.tabs, subareas: { sub: { kind: 'idle' } } } };

    case 'BEGIN_EDIT_SUBAREA':
      return {
        ...sm,
        tabs: {
          ...sm.tabs,
          subareas: { sub: { kind: 'editing-subarea', subarea: event.subarea } },
        },
      };

    case 'CLOSE_SUBAREA_DIALOG':
      return { ...sm, tabs: { ...sm.tabs, subareas: { sub: { kind: 'idle' } } } };

    // ── Global ────────────────────────────────────────────────────────────────

    case 'SET_TOAST':
      return { ...sm, toast: event.message };

    case 'RESET_FROM_DEVICE':
      return applyDeviceToSM(sm, event.device);

    default:
      return sm;
  }
}
