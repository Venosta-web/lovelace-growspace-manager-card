import { LitElement, html, css, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import {
  mdiClose,
  mdiCog,
  mdiViewDashboard,
  mdiThermometer,
  mdiDelete,
  mdiWaterPercent,
  mdiGauge,
  mdiFan,
  mdiWhiteBalanceSunny,
  mdiViewGrid,
  mdiWater,
  mdiCamera,
  mdiBell,
  mdiTune,
  mdiFloorPlan,
} from '@mdi/js';
import { dialogStyles } from '../styles/dialog.styles';
import { HomeAssistant } from 'custom-card-helpers';
import { provide } from '@lit/context';
import { hassContext } from '../lib/context';

import '../features/shared/ui/md3-text-input';
import '../features/shared/ui/md3-number-input';
import '../features/shared/ui/gs-help-tooltip';
import './sensor-group-dialog';
import './subarea-config-dialog';
import {
  VPD_OPTIMAL_STAGE_DEFAULTS,
  type FanVpdStageKey,
  type VpdOptimalOverrides,
} from '../features/environment/constants';
import { GrowspaceDevice } from '../types';
import { ConfigTab } from '../constants';
import { randomId } from '../utils/random-id';
import { triggerRawValue } from '../slices/notification/triggers';
import { setDehumidifierControl, setHumidifierControl } from '../slices/growspace';
import { getSubareas, addSubarea, removeSubarea } from '../slices/subarea';
import type { Subarea } from '../slices/subarea';
import { irrigationStrategies$, updateIrrigationStrategy } from '../slices/irrigation';
import {
  createInitialSM,
  discardAndSwitch,
  isActiveTabDirty,
  requestTabSwitch,
  transition,
  type ConfigDialogSM,
  type ConfigDialogEvent,
  type ConfigTabId,
  type TimedNotificationDraft,
  type EnvironmentDraft,
} from './config-dialog-sm';
import '../features/config/components/config-notifications-tab';
import { createNotificationsTabViewModel } from '../features/config/viewmodels/notifications-tab.viewmodel';
import '../features/config/components/config-sensors-tab';
import { createSensorsTabViewModel } from '../features/config/viewmodels/sensors-tab.viewmodel';
import '../features/config/components/config-climate-tab';
import '../features/config/components/config-growlight-tab';
import '../features/config/components/supplemental-lights-editor';
import {
  getSupplementalLights,
  supplementalOutputOptions,
  saveExternalMainLightSchedule,
  saveOutsideCycleAllowed,
  saveSupplementalLight,
  type ExternalMainLightScheduleEdit,
  type SupplementalLightEdit,
  type SupplementalLightSchedule,
} from '../slices/growspace/supplemental-lights';
import { createGrowlightTabViewModel } from '../features/config/viewmodels/growlight-tab.viewmodel';
import {
  isAutomatedMode,
  type AcInfinityConflict,
} from '../features/config/components/ac-infinity-conflict';
import {
  resolveAcInfinityPort,
  listAcInfinityPortDevices,
  fillAcInfinityActuatorPort,
  fillAcInfinityGrowLightPort,
  deviceIdForModeEntity,
  listSupplementalPorts,
  type EntityRegistrySnapshot,
  type PortDeviceOption,
  type SupplementalPortOption,
} from '../features/config/viewmodels/ac-infinity-port-resolver';

/** The subset of a frontend `hass.devices[id]` entry the dialog reads. */
type DeviceRegistrySnapshot = Record<string, { name_by_user?: string; name?: string }>;
import {
  matchesEntityClass,
  type EntityClassFilter,
} from '../features/config/viewmodels/entity-filter';
import type { AcInfinityDevice, AcInfinityGrowLight } from '../slices/growspace/schema';

/** The env-draft AC Infinity bundle fields a Port Pre-fill pick can target. */
const AC_INFINITY_BUNDLE_FIELDS = [
  'exhaustFanAcInfinityDevices',
  'circulationFanAcInfinityDevices',
  'humidifierAcInfinityDevices',
  'dehumidifierAcInfinityDevices',
  'growlightAcInfinityDevices',
] as const;
import { createClimateTabViewModel } from '../features/config/viewmodels/climate-tab.viewmodel';
import {
  normalizedTemperatureUnit,
  temperatureFromCelsius,
  temperatureToCelsius,
} from '../features/config/critical-temperature';
import '../features/config/components/config-humidity-tab';
import {
  createHumidityTabViewModel,
  type HumidityStageId,
} from '../features/config/viewmodels/humidity-tab.viewmodel';
import '../features/config/components/config-irrigation-tab';
import { createIrrigationTabViewModel } from '../features/config/viewmodels/irrigation-tab.viewmodel';
import { orderedZones } from '../features/irrigation/viewmodels/zone-scope.viewmodel';
import '../features/config/components/config-vision-tab';
import { createVisionTabViewModel } from '../features/config/viewmodels/vision-tab.viewmodel';
import '../features/config/components/config-vpd-targets-tab';
import { createVpdTargetsTabViewModel } from '../features/config/viewmodels/vpd-targets-tab.viewmodel';
import '../features/config/components/config-tanks-tab';
import { createTanksTabViewModel } from '../features/config/viewmodels/tanks-tab.viewmodel';
import '../features/config/components/config-growspaces-tab';
import { createGrowspacesTabViewModel } from '../features/config/viewmodels/growspaces-tab.viewmodel';
import '../features/config/components/config-heatmap-tab';
import { createHeatmapTabViewModel } from '../features/config/viewmodels/heatmap-tab.viewmodel';
import '../features/config/components/config-subareas-tab';
import { createSubareasTabViewModel } from '../features/config/viewmodels/subareas-tab.viewmodel';
import {
  planEnvironmentWrite,
  planVisionWrite,
  transitionEnvironmentDraft,
  type EnvironmentWritePlan,
} from '../features/config/environment-draft';
import {
  deriveConfigDialogCapabilities,
  type ConfigDialogCapabilities,
  type EnvironmentSaveBlockReason,
} from '../features/config/viewmodels/config-dialog-capabilities';
import { localize } from '../localize/localize';

const ENVIRONMENT_SAVE_TABS = new Set<ConfigTab>([
  ConfigTab.SENSORS,
  ConfigTab.CLIMATE,
  ConfigTab.GROWLIGHT,
  ConfigTab.HUMIDITY,
  ConfigTab.IRRIGATION,
  ConfigTab.TANKS,
  ConfigTab.HEATMAP,
  ConfigTab.VPD_TARGETS,
]);

export interface RemoveEnvironmentEventDetail {
  growspace_id: string;
  /** Assigned synchronously by the dialog host to expose mutation + refresh completion. */
  completion?: Promise<GrowspaceDevice | undefined>;
}

@customElement('config-dialog')
export class ConfigDialog extends LitElement {
  @property({ type: Boolean, reflect: true }) open = false;

  /** Provided so the entity pickers in the tabs can reach the entity registry. */
  @provide({ context: hassContext })
  @property({ attribute: false })
  public hass!: HomeAssistant;

  @property({ type: Object })
  growspaceOptions: Record<string, string> = {};

  @property({ attribute: false })
  public devices: GrowspaceDevice[] = [];

  @property({ type: String }) initialTab: ConfigTab = ConfigTab.GROWSPACES;

  /** Deep-link: a `data-scroll-target` value to scroll into view + pulse on open. */
  @property({ type: String }) scrollToField?: string;

  @property({ attribute: false }) allowedTabs?: ConfigTab[];

  /** The growspace to configure. Resolved from `devices` and seeded once per open. */
  @property({ type: String }) growspaceId = '';

  /**
   * Why the backend refused the last environment save, in its own words. A new
   * object per refusal, so the same words refused twice still show again.
   */
  @property({ attribute: false }) environmentRefusal: { message: string } | null = null;

  /** The refusal the grower has since answered by editing the flow meters. */
  @state() private _answeredRefusal: { message: string } | null = null;

  // ── Single SM ────────────────────────────────────────────────────────────
  @state() private _sm: ConfigDialogSM = createInitialSM();

  // ── Async subarea state (outside SM — network dependent) ─────────────────
  @state() private _subareas: Subarea[] = [];
  @state() private _subareasLoading = false;
  private _subareasGrowspaceId = '';

  // ── Humidity accordion (pure UI ephemeral state) ──────────────────────────
  @state() private _openHumidityStageId: HumidityStageId | '' = '';

  // ── VPD targets accordion (pure UI ephemeral state) ───────────────────────
  @state() private _openVpdStageId: FanVpdStageKey | '' = '';

  @state() private _supplementalSchedule?: SupplementalLightSchedule;
  @state() private _supplementalReadError = '';
  @state() private _outsideCycleSaving = false;
  @state() private _outsideCycleError = '';
  @state() private _supplementalUnsupported = false;
  private _supplementalGrowspaceId = '';
  private _supplementalPoll?: number;
  private _supplementalRead?: AbortController;

  private _initialStateApplied = false;

  private _entityOptionsStates?: HomeAssistant['states'];
  private _entityOptionsRegistry?: EntityRegistrySnapshot;
  private _entityOptionsCache = new Map<string, string[]>();
  private _cancelGuardTarget?: HTMLElement;

  disconnectedCallback(): void {
    this._stopSupplementalStatus();
    this._cancelGuardTarget?.removeEventListener('cancel', this._onDialogCancel, true);
    this._cancelGuardTarget = undefined;
    super.disconnectedCallback();
  }

  /** Convenience: dispatch a SM transition and assign the result. */
  private _t(event: ConfigDialogEvent): void {
    this._sm = transition(this._sm, event);
  }

  get currentTab(): ConfigTab {
    return this._sm.activeTab as ConfigTab;
  }

  set currentTab(tab: ConfigTab) {
    this._sm = { ...this._sm, activeTab: tab as ConfigTabId };
  }

  private get _caps(): ConfigDialogCapabilities {
    return deriveConfigDialogCapabilities(this._sm.environment.values, this._sm.environment.dirty);
  }

  private _localize(key: string): string {
    return localize(key, '', '', this.hass?.language ?? 'en');
  }

  private _environmentSaveBlockedMessage(reason: EnvironmentSaveBlockReason): string {
    return this._localize(`config.environment_requires_${reason.replaceAll('-', '_')}`);
  }

  /** Environment tabs share one draft, so corrective navigation must preserve it. */
  private _goToSensors = (): void => {
    this._t({ type: 'SWITCH_TAB', tab: ConfigTab.SENSORS });
  };

  // ── Legacy state accessors (delegate to SM) ───────────────────────────────
  // These allow existing tests and external callers to read/write state
  // through familiar names. The SM is the authoritative source of truth.

  private get _d() {
    return this._sm.environment.values;
  }
  private _setEnv(partial: Partial<typeof this._sm.environment.values>) {
    const { immediate } = transitionEnvironmentDraft(this._sm.environment, partial);
    this._sm = transition(this._sm, { type: 'UPDATE_ENV_DRAFT', partial });
    for (const command of immediate) {
      const run = command.kind === 'humidifier' ? setHumidifierControl : setDehumidifierControl;
      run(command.growspaceId, command.enabled).catch((err: unknown) =>
        console.error(`[set ${command.kind} control failed]`, err)
      );
    }
    // A manual write to an AC Infinity bundle invalidates that field's Port
    // Pre-fill warnings (the pick path re-sets its own key afterwards).
    for (const field of AC_INFINITY_BUNDLE_FIELDS) {
      if (field in partial) this._acInfinityPrefillWarnings = this._clearedPrefillWarnings(field);
    }
  }

  get envSelectedId() {
    return this._d.selectedGrowspaceId;
  }
  set envSelectedId(v: string) {
    this._setEnv({ selectedGrowspaceId: v });
  }

  get envTemperatureSensors() {
    return this._d.temperatureSensors;
  }
  set envTemperatureSensors(v: string[]) {
    this._setEnv({ temperatureSensors: v });
  }

  get envHumiditySensors() {
    return this._d.humiditySensors;
  }
  set envHumiditySensors(v: string[]) {
    this._setEnv({ humiditySensors: v });
  }

  get envVpdSensors() {
    return this._d.vpdSensors;
  }
  set envVpdSensors(v: string[]) {
    this._setEnv({ vpdSensors: v });
  }

  get envCo2Sensor() {
    return this._d.co2Sensor;
  }
  set envCo2Sensor(v: string) {
    this._setEnv({ co2Sensor: v });
  }

  get envLightSensors() {
    return this._d.lightSensors;
  }
  set envLightSensors(v: string[]) {
    this._setEnv({ lightSensors: v });
  }

  get envExhaustFanEntities() {
    return this._d.exhaustFanEntities;
  }
  set envExhaustFanEntities(v: string[]) {
    this._setEnv({ exhaustFanEntities: v });
  }

  get envCirculationFanEntities() {
    return this._d.circulationFanEntities;
  }
  set envCirculationFanEntities(v: string[]) {
    this._setEnv({ circulationFanEntities: v });
  }

  get envHumidifierEntities() {
    return this._d.humidifierEntities;
  }
  set envHumidifierEntities(v: string[]) {
    this._setEnv({ humidifierEntities: v });
  }

  get envDehumidifierEntities() {
    return this._d.dehumidifierEntities;
  }
  set envDehumidifierEntities(v: string[]) {
    this._setEnv({ dehumidifierEntities: v });
  }

  get envSoilMoistureSensor() {
    return this._d.soilMoistureSensor;
  }
  set envSoilMoistureSensor(v: string) {
    this._setEnv({ soilMoistureSensor: v });
  }

  get envDehumidifierControlEnabled() {
    return this._d.dehumidifierControlEnabled;
  }
  set envDehumidifierControlEnabled(v: boolean) {
    this._setEnv({ dehumidifierControlEnabled: v });
  }

  get envHumidifierControlEnabled() {
    return this._d.humidifierControlEnabled;
  }
  set envHumidifierControlEnabled(v: boolean) {
    this._setEnv({ humidifierControlEnabled: v });
  }

  get envDehumidifierThresholds() {
    return this._d.dehumidifierThresholds;
  }
  set envDehumidifierThresholds(v: Record<string, Record<string, { on: number; off: number }>>) {
    this._setEnv({ dehumidifierThresholds: v });
  }

  get envHumidifierThresholds() {
    return this._d.humidifierThresholds;
  }
  set envHumidifierThresholds(v: Record<string, Record<string, { on: number; off: number }>>) {
    this._setEnv({ humidifierThresholds: v });
  }

  get envStressThreshold() {
    return this._d.stressThreshold;
  }
  set envStressThreshold(v: number | null) {
    this._setEnv({ stressThreshold: v });
  }

  get envMoldThreshold() {
    return this._d.moldThreshold;
  }
  set envMoldThreshold(v: number | null) {
    this._setEnv({ moldThreshold: v });
  }

  get envSensorGroups() {
    return this._d.sensorGroups;
  }
  set envSensorGroups(v: import('../types').SensorGroup[]) {
    this._setEnv({ sensorGroups: v });
  }

  get envSensorCoordinates() {
    return this._d.sensorCoordinates;
  }
  set envSensorCoordinates(
    v: Record<string, { x: number; y: number; z: number; rotation?: number }>
  ) {
    this._setEnv({ sensorCoordinates: v });
  }

  get envIrrigationTanks() {
    return this._d.irrigationTanks;
  }
  set envIrrigationTanks(v: any[]) {
    this._setEnv({ irrigationTanks: v });
  }

  get envVisionCameraEntities() {
    return this._d.cameraEntities;
  }
  set envVisionCameraEntities(v: string[]) {
    this._setEnv({ cameraEntities: v });
  }

  get envLungroomTempSensors() {
    return this._d.lungroomTempSensors;
  }
  set envLungroomTempSensors(v: string[]) {
    this._setEnv({ lungroomTempSensors: v });
  }

  get envSubstrateTemperatureSensors() {
    return this._d.substrateTemperatureSensors;
  }
  set envSubstrateTemperatureSensors(v: string[]) {
    this._setEnv({ substrateTemperatureSensors: v });
  }

  get envPhSensors() {
    return this._d.phSensors;
  }
  set envPhSensors(v: string[]) {
    this._setEnv({ phSensors: v });
  }

  get envFeedEcSensors() {
    return this._d.feedEcSensors;
  }
  set envFeedEcSensors(v: string[]) {
    this._setEnv({ feedEcSensors: v });
  }

  get envBulkEcSensors() {
    return this._d.bulkEcSensors;
  }
  set envBulkEcSensors(v: string[]) {
    this._setEnv({ bulkEcSensors: v });
  }

  get envPoreEcSensors() {
    return this._d.poreEcSensors;
  }
  set envPoreEcSensors(v: string[]) {
    this._setEnv({ poreEcSensors: v });
  }

  get envRunoffEcSensors() {
    return this._d.runoffEcSensors;
  }
  set envRunoffEcSensors(v: string[]) {
    this._setEnv({ runoffEcSensors: v });
  }

  get envDrainVolumeSensors() {
    return this._d.drainVolumeSensors;
  }
  set envDrainVolumeSensors(v: string[]) {
    this._setEnv({ drainVolumeSensors: v });
  }

  get envPowerSensors() {
    return this._d.powerSensors;
  }
  set envPowerSensors(v: string[]) {
    this._setEnv({ powerSensors: v });
  }

  get envEnergySensors() {
    return this._d.energySensors;
  }
  set envEnergySensors(v: string[]) {
    this._setEnv({ energySensors: v });
  }

  get envVisionEnabled() {
    return this._d.visionEnabled;
  }
  set envVisionEnabled(v: boolean) {
    this._setEnv({ visionEnabled: v });
  }

  get envVisionEarlyOffset() {
    return this._d.visionEarlyOffset;
  }
  set envVisionEarlyOffset(v: number) {
    this._setEnv({ visionEarlyOffset: v });
  }

  get envVisionMidHours() {
    return this._d.visionMidHours;
  }
  set envVisionMidHours(v: number) {
    this._setEnv({ visionMidHours: v });
  }

  get envVisionLateOffset() {
    return this._d.visionLateOffset;
  }
  set envVisionLateOffset(v: number) {
    this._setEnv({ visionLateOffset: v });
  }

  // Growspaces tab compat accessors

  get _isAddingGrowspace() {
    return this._sm.tabs.growspaces.sub.kind === 'adding';
  }
  set _isAddingGrowspace(v: boolean) {
    if (v) {
      this._t({ type: 'START_ADD_GROWSPACE' });
    } else if (this._sm.tabs.growspaces.sub.kind === 'adding') {
      this._t({ type: 'CANCEL_GROWSPACES' });
    }
  }

  get _showDeleteConfirm() {
    return this._sm.tabs.growspaces.sub.kind === 'confirm-delete';
  }
  set _showDeleteConfirm(v: boolean) {
    if (v) {
      const sub = this._sm.tabs.growspaces.sub;
      if (sub.kind === 'editing') {
        this._t({ type: 'REQUEST_DELETE_GROWSPACE', growspaceId: sub.growspaceId, name: sub.name });
      }
    } else {
      this._t({ type: 'CANCEL_GROWSPACES' });
    }
  }

  get editSelectedId(): string {
    const sub = this._sm.tabs.growspaces.sub;
    return sub.kind === 'editing' ? sub.growspaceId : '';
  }
  set editSelectedId(id: string) {
    if (!id) {
      this._t({ type: 'CANCEL_GROWSPACES' });
      return;
    }
    const device = this.devices?.find((d) => d.deviceId === id);
    this._t({
      type: 'SELECT_GROWSPACE',
      growspaceId: id,
      name: device?.name ?? '',
      rows: device?.rows ?? 4,
      plantsPerRow: device?.plantsPerRow ?? 4,
      notificationService: device?.notificationTarget ?? '',
    });
  }

  get editName(): string {
    const sub = this._sm.tabs.growspaces.sub;
    return sub.kind === 'editing' ? sub.name : '';
  }
  set editName(v: string) {
    this._t({ type: 'UPDATE_EDIT_DRAFT', partial: { name: v } });
  }

  get editRows(): number {
    const sub = this._sm.tabs.growspaces.sub;
    return sub.kind === 'editing' ? sub.rows : 0;
  }
  set editRows(v: number) {
    this._t({ type: 'UPDATE_EDIT_DRAFT', partial: { rows: v } });
  }

  get editPlantsPerRow(): number {
    const sub = this._sm.tabs.growspaces.sub;
    return sub.kind === 'editing' ? sub.plantsPerRow : 0;
  }
  set editPlantsPerRow(v: number) {
    this._t({ type: 'UPDATE_EDIT_DRAFT', partial: { plantsPerRow: v } });
  }

  get editNotificationService(): string {
    const sub = this._sm.tabs.growspaces.sub;
    return sub.kind === 'editing' ? sub.notificationService : '';
  }
  set editNotificationService(v: string) {
    this._t({ type: 'UPDATE_EDIT_DRAFT', partial: { notificationService: v } });
  }

  get addName(): string {
    const sub = this._sm.tabs.growspaces.sub;
    return sub.kind === 'adding' ? sub.name : '';
  }
  set addName(v: string) {
    if (this._sm.tabs.growspaces.sub.kind !== 'adding') this._t({ type: 'START_ADD_GROWSPACE' });
    this._t({ type: 'UPDATE_ADD_DRAFT', partial: { name: v } });
  }

  get addRows(): number {
    const sub = this._sm.tabs.growspaces.sub;
    return sub.kind === 'adding' ? sub.rows : 4;
  }
  set addRows(v: number) {
    if (this._sm.tabs.growspaces.sub.kind !== 'adding') this._t({ type: 'START_ADD_GROWSPACE' });
    this._t({ type: 'UPDATE_ADD_DRAFT', partial: { rows: v } });
  }

  get addPlantsPerRow(): number {
    const sub = this._sm.tabs.growspaces.sub;
    return sub.kind === 'adding' ? sub.plantsPerRow : 4;
  }
  set addPlantsPerRow(v: number) {
    if (this._sm.tabs.growspaces.sub.kind !== 'adding') this._t({ type: 'START_ADD_GROWSPACE' });
    this._t({ type: 'UPDATE_ADD_DRAFT', partial: { plantsPerRow: v } });
  }

  get addNotificationService(): string {
    const sub = this._sm.tabs.growspaces.sub;
    return sub.kind === 'adding' ? sub.notificationService : '';
  }
  set addNotificationService(v: string) {
    if (this._sm.tabs.growspaces.sub.kind !== 'adding') this._t({ type: 'START_ADD_GROWSPACE' });
    this._t({ type: 'UPDATE_ADD_DRAFT', partial: { notificationService: v } });
  }

  // Heatmap / groups compat
  get _showGroupDialog() {
    return this._sm.tabs.heatmap.sub.kind === 'editing-group';
  }
  set _showGroupDialog(v: boolean) {
    if (v) this._t({ type: 'BEGIN_EDIT_GROUP' });
    else this._t({ type: 'CLOSE_GROUP_DIALOG' });
  }

  get _editingGroup(): import('../types').SensorGroup | undefined {
    const sub = this._sm.tabs.heatmap.sub;
    return sub.kind === 'editing-group' ? sub.group : undefined;
  }
  set _editingGroup(g: import('../types').SensorGroup | undefined) {
    this._t({ type: 'BEGIN_EDIT_GROUP', group: g });
  }

  // Subareas compat
  get _showSubareaConfigDialog() {
    return this._sm.tabs.subareas.sub.kind === 'editing-subarea';
  }
  set _showSubareaConfigDialog(v: boolean) {
    if (!v) this._t({ type: 'CLOSE_SUBAREA_DIALOG' });
  }

  get _editingSubarea(): Subarea | undefined {
    const sub = this._sm.tabs.subareas.sub;
    return sub.kind === 'editing-subarea' ? sub.subarea : undefined;
  }
  set _editingSubarea(subarea: Subarea | undefined) {
    if (subarea) this._t({ type: 'BEGIN_EDIT_SUBAREA', subarea });
    else this._t({ type: 'CLOSE_SUBAREA_DIALOG' });
  }

  get _showAddSubarea() {
    return this._sm.tabs.subareas.sub.kind === 'adding';
  }
  set _showAddSubarea(v: boolean) {
    if (v) this._t({ type: 'BEGIN_ADD_SUBAREA' });
    else this._t({ type: 'CANCEL_SUBAREA' });
  }

  get _newSubareaName(): string {
    const sub = this._sm.tabs.subareas.sub;
    return sub.kind === 'adding' ? sub.name : '';
  }
  set _newSubareaName(v: string) {
    if (this._sm.tabs.subareas.sub.kind !== 'adding') this._t({ type: 'BEGIN_ADD_SUBAREA' });
    this._t({ type: 'UPDATE_SUBAREA_NAME', name: v });
  }

  get _deleteConfirmSubareaId(): string {
    const sub = this._sm.tabs.subareas.sub;
    return sub.kind === 'confirm-delete' ? sub.subareaId : '';
  }
  set _deleteConfirmSubareaId(id: string) {
    if (id) this._t({ type: 'REQUEST_DELETE_SUBAREA', subareaId: id });
    else this._t({ type: 'CANCEL_DELETE_SUBAREA' });
  }

  // Tanks compat
  get _showTankForm() {
    return this._sm.tabs.tanks.sub.kind !== 'idle';
  }
  get _editingTankIndex(): number | null {
    const sub = this._sm.tabs.tanks.sub;
    return sub.kind === 'editing' ? sub.index : null;
  }
  get _tankDraft() {
    const sub = this._sm.tabs.tanks.sub;
    if (sub.kind === 'adding' || sub.kind === 'editing') {
      return {
        sensorEntity: sub.sensorEntity,
        name: sub.name,
        volumeLiters: sub.volumeLiters,
        warningLevel: sub.warningLevel,
      };
    }
    return { sensorEntity: '', name: '', volumeLiters: null, warningLevel: 30 };
  }
  set _tankDraft(v: {
    sensorEntity: string;
    name: string;
    volumeLiters: number | null;
    warningLevel: number;
  }) {
    this._t({ type: 'UPDATE_TANK_DRAFT', partial: v });
  }

  static styles = [
    dialogStyles,
    css`
      :host {
        display: block;
      }

      /* ── Rail layout ─────────────────────────────────────── */
      .cfg-body {
        display: flex;
        flex: 1 1 auto;
        overflow: hidden;
        min-height: 0;
      }

      .cfg-rail {
        flex: 0 0 210px;
        background: rgba(0, 0, 0, 0.2);
        border-right: 1px solid var(--divider-color, rgba(255, 255, 255, 0.1));
        display: flex;
        flex-direction: column;
        overflow-y: auto;
        padding: 6px 0 12px;
        scrollbar-width: thin;
        scrollbar-color: rgba(255, 255, 255, 0.1) transparent;
      }

      .cfg-rail-caps {
        font-size: var(--font-size-xs);
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--secondary-text-color, rgba(255, 255, 255, 0.4));
        padding: 14px 16px 4px;
      }

      .cfg-nav-item {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        min-height: 44px;
        box-sizing: border-box;
        padding: 8px 12px 8px 16px;
        border: 0;
        border-left: 2px solid transparent;
        background: transparent;
        font-family: inherit;
        font-size: 1rem;
        text-align: left;
        color: var(--secondary-text-color, rgba(255, 255, 255, 0.6));
        cursor: pointer;
        transition: all 0.15s;
        user-select: none;
      }

      .cfg-nav-item:hover {
        color: var(--primary-text-color, #fff);
        background: rgba(255, 255, 255, 0.04);
      }

      .cfg-nav-item.active {
        color: var(--primary-color, #4caf50);
        background: rgba(76, 175, 80, 0.1);
        border-left-color: var(--primary-color, #4caf50);
        font-weight: 500;
      }

      .cfg-nav-item:focus-visible {
        outline: 2px solid var(--primary-text-color, #fff);
        outline-offset: -3px;
      }

      .cfg-nav-item svg {
        width: 18px;
        height: 18px;
        fill: currentColor;
        flex-shrink: 0;
        opacity: 0.85;
      }

      /* ── Content area ───────────────────────────────────── */
      .cfg-content {
        flex: 1 1 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        min-height: 0;
        min-width: 0;
      }

      .cfg-context-bar {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 20px;
        border-bottom: 1px solid var(--divider-color, rgba(255, 255, 255, 0.1));
        background: rgba(0, 0, 0, 0.1);
        flex-shrink: 0;
      }

      .cfg-context-label {
        font-size: 0.785714rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: var(--secondary-text-color, rgba(255, 255, 255, 0.5));
        white-space: nowrap;
      }

      .cfg-context-select {
        height: 34px;
        padding: 0 10px;
        border-radius: var(--border-radius-sm, 8px);
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.15);
        color: var(--primary-text-color, #fff);
        font-family: inherit;
        font-size: 1rem;
        outline: none;
        min-width: 160px;
      }

      .cfg-scroll {
        flex: 1;
        overflow-y: auto;
        padding: 20px;
        display: flex;
        flex-direction: column;
        gap: 16px;
        min-height: 0;
        scrollbar-width: thin;
        scrollbar-color: rgba(255, 255, 255, 0.1) transparent;
      }

      /* ── Growspaces master/detail ───────────────────────── */
      .cfg-master-detail {
        display: grid;
        grid-template-columns: 220px 1fr;
        gap: 16px;
        flex: 1;
        min-height: 0;
        overflow: hidden;
      }

      .cfg-master-list {
        display: flex;
        flex-direction: column;
        gap: 2px;
        overflow-y: auto;
        padding-right: 2px;
        scrollbar-width: thin;
      }

      .cfg-gs-row {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px;
        border-radius: var(--border-radius-sm, 8px);
        border: 1px solid transparent;
        cursor: pointer;
        transition: all 0.15s;
        font-size: 1rem;
      }

      .cfg-gs-row:hover {
        background: rgba(255, 255, 255, 0.04);
      }

      .cfg-gs-row.active {
        background: rgba(76, 175, 80, 0.08);
        border-color: rgba(76, 175, 80, 0.25);
      }

      .cfg-gs-row .gs-name {
        flex: 1;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .cfg-gs-row .gs-meta {
        font-size: 0.857143rem;
        color: var(--secondary-text-color, rgba(255, 255, 255, 0.5));
        white-space: nowrap;
      }

      .cfg-master-add-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        height: 38px;
        margin-top: 8px;
        border: 1px dashed var(--divider-color, rgba(255, 255, 255, 0.2));
        border-radius: var(--border-radius-sm, 8px);
        background: transparent;
        color: var(--primary-color, #4caf50);
        font-family: inherit;
        font-size: 1rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.15s;
        width: 100%;
      }

      .cfg-master-add-btn:hover {
        background: rgba(76, 175, 80, 0.06);
        border-color: var(--primary-color, #4caf50);
      }

      .cfg-detail-pane {
        overflow-y: auto;
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding-right: 2px;
        scrollbar-width: thin;
      }

      /* ── Accordion (humidity stages) ─────────────────────── */
      .acc-card {
        background: rgba(255, 255, 255, 0.02);
        border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.08));
        border-radius: var(--border-radius-md, 12px);
        overflow: hidden;
      }

      .acc-head {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 13px 16px;
        cursor: pointer;
        user-select: none;
        transition: background 0.15s;
      }

      .acc-head:hover {
        background: rgba(255, 255, 255, 0.03);
      }

      .acc-stage-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        flex-shrink: 0;
      }

      .acc-head-title {
        flex: 1;
        font-size: var(--font-size-sm);
        font-weight: 500;
      }

      .acc-head-desc {
        font-size: 0.857143rem;
        color: var(--secondary-text-color, rgba(255, 255, 255, 0.5));
      }

      .acc-chev {
        width: 20px;
        height: 20px;
        fill: var(--secondary-text-color, rgba(255, 255, 255, 0.5));
        transition: transform 0.2s;
        flex-shrink: 0;
      }

      .acc-chev.open {
        transform: rotate(180deg);
      }

      .acc-body {
        padding: 16px;
        border-top: 1px solid var(--divider-color, rgba(255, 255, 255, 0.06));
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .acc-cycle-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }

      .acc-device-block {
        background: rgba(0, 0, 0, 0.15);
        border-radius: var(--border-radius-md, 12px);
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .acc-device-header {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 1rem;
        font-weight: 500;
        padding-bottom: 8px;
        border-bottom: 1px solid var(--divider-color, rgba(255, 255, 255, 0.06));
      }

      .acc-device-header svg {
        width: 16px;
        height: 16px;
        fill: currentColor;
        opacity: 0.8;
      }

      .acc-cycle-row {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: var(--font-size-supporting);
        color: var(--secondary-text-color, rgba(255, 255, 255, 0.6));
      }

      .acc-cycle-row svg {
        width: 14px;
        height: 14px;
        fill: currentColor;
        flex-shrink: 0;
      }

      /* ── Form utilities ──────────────────────────────────── */
      .form-section {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .row-col-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
      }

      .control-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .checkbox-label {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 1rem;
        color: var(--secondary-text-color, rgba(255, 255, 255, 0.7));
      }

      .checkbox-label input[type='checkbox'] {
        width: 20px;
        height: 20px;
        cursor: pointer;
      }

      /* Matches the feed-and-water discard pattern on the configuration glass sheet. */
      .confirm-discard-overlay {
        position: absolute;
        inset: 0;
        z-index: 20;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
        background: rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(4px);
      }

      .confirm-discard-box {
        width: min(100%, 360px);
        padding: 24px;
        box-sizing: border-box;
        border-radius: var(--border-radius-lg, 16px);
        background: var(--card-background-color, #1e1e1e);
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.37);
      }

      .confirm-discard-box h3 {
        margin: 0 0 8px;
        font-size: 1.142857rem;
        font-weight: 500;
      }

      .confirm-discard-box p {
        margin: 0 0 20px;
        color: var(--secondary-text-color, rgba(255, 255, 255, 0.7));
        font-size: 1rem;
        line-height: 1.5;
      }

      .confirm-discard-actions {
        display: flex;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 8px;
      }

      .save-gate-message {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 4px;
        padding: 12px 24px 0;
        border-top: 1px solid var(--divider-color, rgba(255, 255, 255, 0.1));
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.2));
        color: var(--secondary-text-color, rgba(255, 255, 255, 0.7));
        font-size: 1rem;
        line-height: 1.4;
        flex-wrap: wrap;
      }

      .save-gate-message + .button-group {
        border-top: 0;
        padding-top: 8px;
      }

      .save-gate-message .md3-button {
        flex: 0 0 auto;
      }

      .remove-environment-action {
        min-height: 44px;
      }

      .entity-select-container {
        position: relative;
        z-index: 5;
      }

      .entity-select-container .md3-input-group {
        margin-bottom: 0;
      }

      .form-section .entity-select-container {
        margin-bottom: 0;
      }

      @media (max-width: 500px) {
        .glass-dialog-container {
          width: 100vw;
          max-width: 100%;
          height: 100vh;
          border-radius: 0;
        }
        .cfg-rail {
          flex: 0 0 52px;
        }
        .cfg-nav-item {
          justify-content: center;
          padding: 0;
        }
        .cfg-nav-item span {
          display: none;
        }
        .cfg-rail-caps {
          display: none;
        }
        .cfg-scroll {
          padding: 14px;
        }
        .cfg-master-detail {
          grid-template-columns: 1fr;
        }
        .acc-cycle-grid {
          grid-template-columns: 1fr;
        }
        .row-col-grid {
          grid-template-columns: 1fr;
        }
        .save-gate-message {
          justify-content: flex-start;
          padding-inline: 16px;
        }
      }
    `,
    css`
      .md3-input-group {
        border-radius: 8px 8px 2px 2px;
      }
      .md3-label {
        text-transform: uppercase;
        letter-spacing: 0.4px;
        font-size: 0.785714rem;
      }
      .cfg-context-select {
        border-radius: 8px 8px 2px 2px;
      }
      .cfg-context-select option,
      .md3-input option,
      select option {
        background: var(--card-background-color, #1e1e1e);
        color: var(--primary-text-color, #fff);
      }
    `,
  ];

  protected willUpdate(_changedProperties: Map<string, unknown>) {
    // Seed once per open from the single device→draft seam. Wait until the target
    // device is available, then never re-seed: background refreshes must not
    // clobber in-progress edits.
    if (this._initialStateApplied || !this.open) return;
    const device = this.growspaceId
      ? this.devices.find((candidate) => candidate.deviceId === this.growspaceId)
      : undefined;
    if (this.growspaceId && !device) return;
    if (device) this._seedFromDevice(device);
    this._initialStateApplied = true;
  }

  protected updated(changedProperties: Map<string, unknown>) {
    super.updated(changedProperties);
    if (changedProperties.has('open') && !this.open) {
      this._initialStateApplied = false;
    }
    if (this.open) this._bindDialogCancelGuard();
    this._syncSupplementalStatus();
  }

  private _seedFromDevice(device?: GrowspaceDevice) {
    this._sm = {
      ...createInitialSM(device),
      activeTab: this.initialTab as ConfigTabId,
    };
    if (device) this._populateEditFields(device.deviceId);
    if (this.initialTab === ConfigTab.SUBAREAS) this._loadSubareas();
  }

  private _deviceForDirtyCheck(): GrowspaceDevice | undefined {
    const growspaceSub = this._sm.tabs.growspaces.sub;
    const editingId = growspaceSub.kind === 'editing' ? growspaceSub.growspaceId : '';
    if (this._sm.activeTab === ConfigTab.GROWSPACES) {
      const growspaceId = editingId || this.growspaceId;
      return this.devices.find((device) => device.deviceId === growspaceId) ?? this.devices[0];
    }
    const id = editingId || this._sm.environment.values.selectedGrowspaceId || this.growspaceId;
    return this.devices.find((device) => device.deviceId === id);
  }

  private _close = () => {
    const { heatmap, subareas } = this._sm.tabs;
    if (
      heatmap.sub.kind === 'editing-group' ||
      subareas.sub.kind === 'editing-subarea' ||
      this._growlightsSaving()
    )
      return;
    const device = this._deviceForDirtyCheck();
    if (device && isActiveTabDirty(this._sm, device)) {
      this._t({ type: 'REQUEST_CLOSE' });
      return;
    }
    this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
  };

  /**
   * `ha-dialog` wraps Web Awesome's native `<dialog>`. Its `cancel` event neither bubbles
   * nor crosses shadow roots, so the guard must live on that native element instead of
   * `window` or `<wa-dialog>`. Capture also runs before Web Awesome's own cancel handler.
   */
  private _bindDialogCancelGuard(): void {
    const nativeDialog = this._nativeDialogElement();
    if (!nativeDialog || nativeDialog === this._cancelGuardTarget) return;
    this._cancelGuardTarget?.removeEventListener('cancel', this._onDialogCancel, true);
    nativeDialog.addEventListener('cancel', this._onDialogCancel, true);
    this._cancelGuardTarget = nativeDialog;
  }

  private _nativeDialogElement(): HTMLDialogElement | null {
    const haDialog = this.shadowRoot?.querySelector('ha-dialog');
    const waDialog = haDialog?.shadowRoot?.querySelector<
      HTMLElement & { dialog?: HTMLDialogElement }
    >('wa-dialog');
    return (
      waDialog?.dialog ??
      waDialog?.shadowRoot?.querySelector<HTMLDialogElement>('dialog') ??
      haDialog?.shadowRoot?.querySelector<HTMLDialogElement>('dialog') ??
      null
    );
  }

  private _onDialogCancel = (event: Event): void => {
    if (!this.open) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    this._close();
  };

  private _switchTab(tab: ConfigTab) {
    if (this._growlightsSaving()) return;
    const device = this._deviceForDirtyCheck();
    this._sm = device
      ? requestTabSwitch(this._sm, tab as ConfigTabId, device)
      : transition(this._sm, { type: 'SWITCH_TAB', tab: tab as ConfigTabId });
    if (this._sm.activeTab === tab && tab === ConfigTab.SUBAREAS) {
      this._loadSubareas();
    }
  }

  // ── Submit handlers ─────────────────────────────────────────────────────

  private _submitAddGrowspace() {
    const sub = this._sm.tabs.growspaces.sub;
    if (sub.kind !== 'adding') return;
    this.dispatchEvent(
      new CustomEvent('add-growspace-submit', {
        detail: {
          name: sub.name,
          rows: sub.rows,
          plantsPerRow: sub.plantsPerRow,
          notificationService: sub.notificationService,
        },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _submitEnvironment(includeGrowspace = false) {
    const result = planEnvironmentWrite(this._sm.environment);
    if (!result.ok) return;
    if (includeGrowspace) this._submitEditGrowspace();
    this.dispatchEvent(
      new CustomEvent<EnvironmentWritePlan>('environment-write-plan-requested', {
        detail: result.plan,
        bubbles: true,
        composed: true,
      })
    );
  }

  private _startAddTimedNotification() {
    this._t({ type: 'START_ADD_TIMED_NOTIFICATION' });
  }

  private _startEditTimedNotification(id: string, draft: TimedNotificationDraft) {
    this._t({ type: 'START_EDIT_TIMED_NOTIFICATION', id, draft });
  }

  private _requestDeleteTimedNotification(id: string) {
    this._t({ type: 'DELETE_TIMED_NOTIFICATION', id });
  }

  private _confirmDeleteTimedNotification() {
    this._t({ type: 'CONFIRM_DELETE' });
  }

  private _cancelTimedNotification() {
    this._t({ type: 'CANCEL_TIMED_NOTIFICATION' });
  }

  private _commitAddTimedNotification() {
    this._t({ type: 'ADD_TIMED_NOTIFICATION', id: randomId() });
  }

  private _commitEditTimedNotification() {
    this._t({ type: 'EDIT_TIMED_NOTIFICATION' });
  }

  private _submitNotifications() {
    const draft = this._sm.tabs.notifications.draft;
    // Backend consumers (calendar, notification_manager) read timed notifications
    // in snake_case, so convert the camelCase SM shape at this card→backend boundary.
    const timedNotifications = this._sm.tabs.notifications.timedNotifications.map((n) => ({
      id: n.id,
      message: n.message,
      // An unrecognised trigger is written back verbatim — saving an untouched
      // notification must not rewrite a trigger the card could not interpret.
      trigger_type: triggerRawValue(n.triggerType),
      day: n.day,
      growspace_ids: n.growspaceIds,
    }));
    this.dispatchEvent(
      new CustomEvent('save-notification-settings-submit', {
        detail: {
          notification_settings: {
            criticalCooldownMinutes: draft.criticalCooldownMinutes,
            warningCooldownMinutes: draft.warningCooldownMinutes,
            recoveryCooldownMinutes: draft.recoveryCooldownMinutes,
            escalationDelayMinutes: draft.escalationDelayMinutes,
            minStressDurationSeconds: draft.minStressDurationSeconds,
            warningPersistenceMinutes: draft.warningPersistenceMinutes,
          },
          ai_auto_alerts: draft.aiAutoAlerts,
          timed_notifications: timedNotifications,
        },
        bubbles: true,
        composed: true,
      })
    );
    this._t({ type: 'SAVE_NOTIFICATIONS' });
  }

  private _submitVisionCheckupConfig() {
    const command = planVisionWrite(this._sm.environment);
    if (!command) return;
    this.dispatchEvent(
      new CustomEvent('vision-checkup-config-submit', {
        detail: command,
        bubbles: true,
        composed: true,
      })
    );
  }

  private _submitEditGrowspace() {
    const sub = this._sm.tabs.growspaces.sub;
    if (sub.kind !== 'editing') return;
    this.dispatchEvent(
      new CustomEvent('edit-growspace-submit', {
        detail: {
          growspaceId: sub.growspaceId,
          name: sub.name,
          rows: sub.rows,
          plantsPerRow: sub.plantsPerRow,
          notificationService: sub.notificationService,
        },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _submitGrowspaceAndEnv() {
    this._submitEnvironment(true);
  }

  private _submitDeleteGrowspace() {
    const sub = this._sm.tabs.growspaces.sub;
    if (sub.kind !== 'editing') return;
    this._t({ type: 'REQUEST_DELETE_GROWSPACE', growspaceId: sub.growspaceId, name: sub.name });
  }

  private _confirmDeleteGrowspace() {
    const sub = this._sm.tabs.growspaces.sub;
    if (sub.kind !== 'confirm-delete') return;
    this.dispatchEvent(
      new CustomEvent('delete-growspace-submit', {
        detail: { growspace_id: sub.growspaceId },
        bubbles: true,
        composed: true,
      })
    );
    this._t({ type: 'CANCEL_GROWSPACES' });
  }

  private _cancelDeleteGrowspace() {
    this._t({ type: 'CANCEL_GROWSPACES' });
  }

  private async _requestRemoveEnvironment(event: CustomEvent) {
    this._t({
      type: 'REQUEST_REMOVE_ENVIRONMENT',
      sensorCount: event.detail.sensorCount,
      controllerCount: event.detail.controllerCount,
    });
    await this.updateComplete;
    this.shadowRoot?.querySelector<HTMLButtonElement>('.keep-environment-action')?.focus();
  }

  private async _cancelRemoveEnvironment() {
    this._t({ type: 'CANCEL_REMOVE_ENVIRONMENT' });
    await this.updateComplete;
    const tab = this.shadowRoot?.querySelector('config-growspaces-tab') as
      | (HTMLElement & { updateComplete: Promise<boolean> })
      | null;
    await tab?.updateComplete;
    tab?.shadowRoot?.querySelector<HTMLButtonElement>('.danger-zone .md3-button')?.focus();
  }

  private async _confirmRemoveEnvironment() {
    const sub = this._sm.tabs.growspaces.sub;
    if (sub.kind !== 'confirm-remove-environment') return;
    const growspaceId = sub.editing.growspaceId;
    this._t({ type: 'START_REMOVE_ENVIRONMENT' });
    try {
      const detail: RemoveEnvironmentEventDetail = { growspace_id: growspaceId };
      this.dispatchEvent(
        new CustomEvent<RemoveEnvironmentEventDetail>('remove-environment-submit', {
          detail,
          bubbles: true,
          composed: true,
        })
      );
      if (!detail.completion) {
        throw new Error('Remove environment request was not handled');
      }
      const refreshedDevice = await detail.completion;
      if (!refreshedDevice) {
        throw new Error(`Growspace ${growspaceId} was missing after environment removal`);
      }
      this._t({ type: 'CANCEL_REMOVE_ENVIRONMENT' });
      this._t({ type: 'RESET_FROM_DEVICE', device: refreshedDevice });
    } catch (e) {
      this._t({ type: 'CANCEL_REMOVE_ENVIRONMENT' });
      console.error('Failed to remove environment:', e);
    }
  }

  // ── Growspace data helpers ───────────────────────────────────────────────

  private _populateEditFields(growspaceId: string) {
    if (!growspaceId) {
      this._t({ type: 'CANCEL_GROWSPACES' });
      return;
    }
    if (!this.devices) return;
    const device = this.devices.find((d) => d.deviceId === growspaceId);
    if (device) {
      this._t({
        type: 'SELECT_GROWSPACE',
        growspaceId,
        name: device.name,
        rows: device.rows || 4,
        plantsPerRow: device.plantsPerRow || 4,
        notificationService: device.notificationTarget || '',
      });
    }
  }

  private _handleEditSelection(growspaceId: string) {
    if (!growspaceId) {
      this._t({ type: 'CANCEL_GROWSPACES' });
    } else {
      this._populateEditFields(growspaceId);
    }
    this._handleEnvGrowspaceChange({ target: { value: growspaceId } } as any);
  }

  private _startAddGrowspace() {
    this._t({ type: 'START_ADD_GROWSPACE' });
  }

  private _getMobileAppNotifyServices() {
    if (!this.hass?.services?.notify) return [];
    return Object.keys(this.hass.services.notify)
      .filter((s) => s.startsWith('mobile_app_'))
      .map((s) => ({ label: s.replace('mobile_app_', ''), value: s }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  private _getEntities(
    domains: string[],
    deviceClass: EntityClassFilter,
    platform?: string
  ): string[] {
    if (!this.hass) return [];
    // hass.entities (the entity registry) is present at runtime but not declared
    // on custom-card-helpers' HomeAssistant type; read platform through a cast.
    const registry = (this.hass as unknown as { entities?: EntityRegistrySnapshot }).entities;
    const states = this.hass.states;
    if (states !== this._entityOptionsStates || registry !== this._entityOptionsRegistry) {
      this._entityOptionsStates = states;
      this._entityOptionsRegistry = registry;
      this._entityOptionsCache.clear();
    }

    const cacheKey = JSON.stringify([domains, deviceClass, platform]);
    const cached = this._entityOptionsCache.get(cacheKey);
    if (cached) return cached;

    const entities = Object.keys(states || {})
      .filter((eid) => {
        const state = states[eid];
        if (!state) return false;
        const domain = eid.split('.')[0];
        return (
          domains.includes(domain) &&
          matchesEntityClass(state.attributes, deviceClass) &&
          (!platform || registry?.[eid]?.platform === platform)
        );
      })
      .sort();
    this._entityOptionsCache.set(cacheKey, entities);
    return entities;
  }

  /**
   * Automated Mode Conflict resolver for a bound AC Infinity mode entity. Returns
   * the conflict (device name + current mode) when the port sits in a self-running
   * mode, else null. The reactive read of `hass.states` here is what makes the
   * warning update live and re-appear on dialog reopen.
   */
  private _acInfinityConflict(modeEntity: string): AcInfinityConflict | null {
    if (!modeEntity || !this.hass) return null;
    const state = this.hass.states[modeEntity];
    if (!state || !isAutomatedMode(state.state)) return null;
    return { deviceName: this._deviceNameForEntity(modeEntity), mode: state.state };
  }

  /** Device-registry name for an entity, falling back to friendly name then id. */
  private _deviceNameForEntity(entityId: string): string {
    const hass = this.hass as unknown as {
      entities?: Record<string, { device_id?: string }>;
      devices?: Record<string, { name_by_user?: string; name?: string }>;
    };
    const deviceId = hass.entities?.[entityId]?.device_id;
    const device = deviceId ? hass.devices?.[deviceId] : undefined;
    const deviceName = device?.name_by_user || device?.name;
    if (deviceName) return deviceName;
    return this.hass.states[entityId]?.attributes?.friendly_name || entityId;
  }

  // ── Port Pre-fill (ADR-0028) ─────────────────────────────────────────────

  /**
   * Roles the last device pick failed to resolve, keyed `${field}:${index}`.
   * Ephemeral UI state — never part of the env draft (no seeder). A pick sets
   * one key; any manual write to that field clears the whole field's keys.
   */
  @state() private _acInfinityPrefillWarnings: Record<string, string[]> = {};

  private _supplementalOutputsMemo?: {
    entities: string[];
    registry: EntityRegistrySnapshot;
    outputs: string[];
  };

  /** Supplemental Light outputs, stable while the entity list and registry are. */
  private _supplementalOutputs(entities: string[]): string[] {
    const registry = this._entityRegistry;
    const memo = this._supplementalOutputsMemo;
    if (memo?.entities === entities && memo.registry === registry) return memo.outputs;
    const outputs = supplementalOutputOptions(entities, registry);
    this._supplementalOutputsMemo = { entities, registry, outputs };
    return outputs;
  }

  private _supplementalPortsMemo?: {
    registry: EntityRegistrySnapshot;
    devices: DeviceRegistrySnapshot | undefined;
    ports: SupplementalPortOption[];
  };

  /** AC Infinity ports a Supplemental Light can drive, stable while the registries are. */
  private _supplementalPorts(): SupplementalPortOption[] {
    const registry = this._entityRegistry;
    const devices = this._deviceRegistry;
    const memo = this._supplementalPortsMemo;
    if (memo?.registry === registry && memo.devices === devices) return memo.ports;
    const ports = listSupplementalPorts(registry, (id) => this._deviceNameById(id));
    this._supplementalPortsMemo = { registry, devices, ports };
    return ports;
  }

  /** The frontend device registry (`hass.devices`), untyped on the hass type. */
  private get _deviceRegistry(): DeviceRegistrySnapshot | undefined {
    return (this.hass as unknown as { devices?: DeviceRegistrySnapshot } | undefined)?.devices;
  }

  /** The frontend entity registry (`hass.entities`), untyped on the hass type. */
  private get _entityRegistry(): EntityRegistrySnapshot {
    return (this.hass as unknown as { entities?: EntityRegistrySnapshot }).entities ?? {};
  }

  /** Device-registry name for a device id (`name_by_user || name`), falling back to the id. */
  private _deviceNameById(deviceId: string): string {
    const device = this._deviceRegistry?.[deviceId];
    return device?.name_by_user || device?.name || deviceId;
  }

  private _acInfinityPortDevices(): PortDeviceOption[] {
    if (!this.hass) return [];
    return listAcInfinityPortDevices(this._entityRegistry, (id) => this._deviceNameById(id));
  }

  private _acInfinityPortDeviceId(modeEntity: string): string {
    if (!this.hass) return '';
    return deviceIdForModeEntity(this._entityRegistry, modeEntity);
  }

  /**
   * Apply a Port Pre-fill pick to one actuator bundle: resolve the picked device
   * to its member entities, overwrite the port's role fields (clearing unresolved
   * ones), persist through the normal env-draft path, and record the inline
   * warning naming what wasn't found.
   */
  private _pickAcInfinityPort(field: string, index: number, deviceId: string): void {
    // The picker's blank "Select…" option is not a device — never let a stray
    // click through it wipe a configured bundle.
    if (!deviceId) return;
    const current = (this._sm.environment.values as unknown as Record<string, unknown[]>)[field];
    if (!current?.[index]) return;
    const roles = resolveAcInfinityPort(this._entityRegistry, deviceId);
    // The grow-light bundle fills all six roles; the actuator bundles fill two.
    const { device, missing } =
      field === 'growlightAcInfinityDevices'
        ? fillAcInfinityGrowLightPort(current[index] as AcInfinityGrowLight, roles)
        : fillAcInfinityActuatorPort(current[index] as AcInfinityDevice, roles);
    const next = current.map((d, i) => (i === index ? device : d));
    // _setEnv clears this field's warnings; re-set only the picked port's.
    this._setEnv({ [field]: next } as Partial<EnvironmentDraft>);
    this._acInfinityPrefillWarnings = {
      ...this._acInfinityPrefillWarnings,
      [`${field}:${index}`]: missing,
    };
  }

  /** The warning map with every key for `field` dropped (a manual write invalidates them). */
  private _clearedPrefillWarnings(field: string): Record<string, string[]> {
    const prefix = `${field}:`;
    return Object.fromEntries(
      Object.entries(this._acInfinityPrefillWarnings).filter(([k]) => !k.startsWith(prefix))
    );
  }

  // ── Threshold helpers ────────────────────────────────────────────────────

  private _updateThreshold(stage: string, cycle: string, point: 'on' | 'off', value: number) {
    if (isNaN(value)) return;
    const t = JSON.parse(JSON.stringify(this._sm.environment.values.dehumidifierThresholds || {}));
    if (!t[stage]) t[stage] = {};
    if (!t[stage][cycle]) t[stage][cycle] = { on: 0, off: 0 };
    t[stage][cycle][point] = value;
    this._t({ type: 'UPDATE_ENV_DRAFT', partial: { dehumidifierThresholds: t } });
  }

  private _updateHumidifierThreshold(
    stage: string,
    cycle: string,
    point: 'on' | 'off',
    value: number
  ) {
    if (isNaN(value)) return;
    const t = JSON.parse(JSON.stringify(this._sm.environment.values.humidifierThresholds || {}));
    if (!t[stage]) t[stage] = {};
    if (!t[stage][cycle]) t[stage][cycle] = { on: 0, off: 0 };
    t[stage][cycle][point] = value;
    this._t({ type: 'UPDATE_ENV_DRAFT', partial: { humidifierThresholds: t } });
  }

  // ── Tank methods ─────────────────────────────────────────────────────────

  private _openAddTank() {
    this._t({ type: 'BEGIN_ADD_TANK' });
  }

  private _editTank(index: number) {
    const tank = this._sm.environment.values.irrigationTanks[index];
    this._t({
      type: 'BEGIN_EDIT_TANK',
      index,
      sensorEntity: tank.sensorEntity || '',
      name: tank.name || '',
      volumeLiters: tank.volumeLiters ?? null,
      warningLevel: tank.warningLevel ?? 30,
      staleAfterMinutes: tank.staleAfterMinutes ?? null,
    });
  }

  private _deleteTank(index: number) {
    const updated = this._sm.environment.values.irrigationTanks.filter((_, i) => i !== index);
    this._t({ type: 'UPDATE_ENV_DRAFT', partial: { irrigationTanks: updated } });
  }

  private _saveTank() {
    const sub = this._sm.tabs.tanks.sub;
    if (sub.kind !== 'adding' && sub.kind !== 'editing') return;
    if (!sub.sensorEntity.trim()) return;
    this._t({ type: 'COMMIT_TANK' });
  }

  private _cancelTank() {
    this._t({ type: 'CANCEL_TANK' });
  }

  // ── Sensor group methods ─────────────────────────────────────────────────

  private _openAddGroup() {
    this._t({ type: 'BEGIN_EDIT_GROUP' });
  }

  private _editGroup(group: import('../types').SensorGroup) {
    this._t({ type: 'BEGIN_EDIT_GROUP', group });
  }

  private _deleteGroup(id: string) {
    const updated = this._sm.environment.values.sensorGroups.filter((g) => g.id !== id);
    this._t({ type: 'UPDATE_ENV_DRAFT', partial: { sensorGroups: updated } });
  }

  private _handleSaveGroup(e: CustomEvent) {
    const group = e.detail.group as import('../types').SensorGroup;
    const groups = this._sm.environment.values.sensorGroups;
    const index = groups.findIndex((g) => g.id === group.id);
    const updated =
      index >= 0 ? groups.map((g, i) => (i === index ? group : g)) : [...groups, group];
    this._t({ type: 'UPDATE_ENV_DRAFT', partial: { sensorGroups: updated } });
    this._t({ type: 'CLOSE_GROUP_DIALOG' });
  }

  // ── Subarea methods ──────────────────────────────────────────────────────

  private async _loadSubareas() {
    const envId = this._sm.environment.values.selectedGrowspaceId;
    const gsSub = this._sm.tabs.growspaces.sub;
    const editId = gsSub.kind === 'editing' ? gsSub.growspaceId : '';
    const growspaceId = envId || editId;
    if (!growspaceId) {
      this._subareas = [];
      this._subareasGrowspaceId = '';
      return;
    }
    this._subareasGrowspaceId = growspaceId;
    this._subareasLoading = true;
    try {
      this._subareas = await getSubareas(growspaceId);
    } catch (e) {
      console.error('[ConfigDialog] Failed to load subareas:', e);
      this._subareas = [];
    } finally {
      this._subareasLoading = false;
    }
  }

  private async _handleAddSubarea() {
    const sub = this._sm.tabs.subareas.sub;
    const name = sub.kind === 'adding' ? sub.name.trim() : '';
    if (!name || !this._subareasGrowspaceId) return;
    try {
      await addSubarea(this._subareasGrowspaceId, name);
      this._t({ type: 'CANCEL_SUBAREA' });
      await this._loadSubareas();
    } catch (e) {
      console.error('[ConfigDialog] Failed to add subarea:', e);
    }
  }

  private _handleEditSubarea(subarea: Subarea) {
    this._t({ type: 'BEGIN_EDIT_SUBAREA', subarea });
  }

  private _handleDeleteSubarea(subareaId: string) {
    this._t({ type: 'REQUEST_DELETE_SUBAREA', subareaId });
  }

  private async _confirmDeleteSubarea(subareaId: string) {
    if (!this._subareasGrowspaceId) return;
    try {
      await removeSubarea(this._subareasGrowspaceId, subareaId);
      this._t({ type: 'CANCEL_DELETE_SUBAREA' });
      await this._loadSubareas();
    } catch (e) {
      console.error('[ConfigDialog] Failed to delete subarea:', e);
    }
  }

  private _handleEnvGrowspaceChange(e: Event) {
    if (this._growlightsSaving()) {
      (e.target as HTMLSelectElement).value = this._sm.environment.values.selectedGrowspaceId;
      return;
    }
    const growspaceId = (e.target as HTMLSelectElement).value;
    const currentDevice = this._deviceForDirtyCheck();
    if (currentDevice && isActiveTabDirty(this._sm, currentDevice)) {
      this._t({ type: 'REQUEST_GROWSPACE_CHANGE', growspaceId });
      return;
    }
    this._applyEnvGrowspaceChange(growspaceId);
  }

  private _applyEnvGrowspaceChange(growspaceId: string) {
    this._t({ type: 'SET_SUPPLEMENTAL_LIGHT_EDIT' });
    this._t({ type: 'SET_EXTERNAL_SCHEDULE_EDIT' });
    const device = this.devices.find((d) => d.deviceId === growspaceId);
    if (device) {
      this._t({ type: 'RESET_FROM_DEVICE', device });
    } else {
      this._t({
        type: 'UPDATE_ENV_DRAFT',
        partial: {
          selectedGrowspaceId: growspaceId,
          temperatureSensors: [],
          humiditySensors: [],
          vpdSensors: [],
          co2Sensor: '',
          lightSensors: [],
          exhaustFanEntities: [],
          circulationFanEntities: [],
          humidifierEntities: [],
          dehumidifierEntities: [],
          soilMoistureSensor: '',
          soilMoistureMin: null,
          soilMoistureMax: null,
          dehumidifierThresholds: {},
          humidifierThresholds: {},
          humidifierControlEnabled: false,
          dehumidifierControlEnabled: false,
          visionEnabled: false,
          visionEarlyOffset: 60,
          visionMidHours: 6,
          visionLateOffset: 60,
          cameraEntities: [],
          lungroomTempSensors: [],
          substrateTemperatureSensors: [],
          phSensors: [],
          feedEcSensors: [],
          bulkEcSensors: [],
          poreEcSensors: [],
          runoffEcSensors: [],
          drainVolumeSensors: [],
          flowMeters: [],
          powerSensors: [],
          energySensors: [],
          irrigationTanks: [],
          vpdOptimalOverrides: {},
        },
      });
      this._t({ type: 'CANCEL_TANK' });
    }
  }

  private _cancelDiscard = (): void => {
    this._t({ type: 'CANCEL_TAB_SWITCH' });
  };

  private _confirmDiscard = (): void => {
    const { status } = this._sm;
    if (status.kind !== 'confirm-discard') return;

    if ('pendingTab' in status) {
      const device = this._deviceForDirtyCheck();
      if (!device) return;
      const pendingTab = status.pendingTab;
      this._sm = discardAndSwitch(this._sm, device);
      if (pendingTab === ConfigTab.SUBAREAS) this._loadSubareas();
      return;
    }

    if (status.pendingAction === 'change-growspace') {
      this._sm = { ...this._sm, status: { kind: 'idle' } };
      this._applyEnvGrowspaceChange(status.growspaceId);
      return;
    }

    this._sm = { ...this._sm, status: { kind: 'idle' } };
    this.dispatchEvent(new CustomEvent('close', { bubbles: true, composed: true }));
  };

  private _growspaceName(growspaceId: string): string | undefined {
    return this.growspaceOptions[growspaceId] || undefined;
  }

  /**
   * The growspace whose edits the discard prompt is about. The Growspaces tab
   * hides the context bar and edits its own selection, so the environment
   * draft's growspace is stale there — naming it would be confidently wrong.
   */
  private _dirtyGrowspaceId(): string | undefined {
    if (this._sm.activeTab !== ConfigTab.GROWSPACES) {
      return this._sm.environment.values.selectedGrowspaceId;
    }
    const sub = this._sm.tabs.growspaces.sub;
    return sub.kind === 'editing' ? sub.growspaceId : undefined;
  }

  /**
   * Name the growspace whose edits are at stake — and, when the prompt guards a
   * growspace switch, the one being switched to. Installs routinely run 20+
   * growspaces with repeated labels, so "your unsaved changes" alone leaves the
   * grower guessing which one they are about to discard.
   */
  private _discardDescription() {
    const { status } = this._sm;
    const dirtyId = this._dirtyGrowspaceId();
    const editing = dirtyId ? this._growspaceName(dirtyId) : undefined;
    const generic = 'You have unsaved changes. If you continue now, your edits will be lost.';
    if (!editing) return generic;

    if (status.kind === 'confirm-discard' && !('pendingTab' in status)) {
      if (status.pendingAction === 'change-growspace') {
        const target = this._growspaceName(status.growspaceId);
        if (target) {
          return html`Discard your unsaved changes to <strong>${editing}</strong> and switch to
            <strong>${target}</strong>?`;
        }
      }
    }

    return html`Discard your unsaved changes to <strong>${editing}</strong>? If you continue now,
      your edits will be lost.`;
  }

  private _renderConfirmDiscard() {
    return html`
      <div class="confirm-discard-overlay">
        <div
          class="confirm-discard-box"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="config-discard-title"
          aria-describedby="config-discard-description"
        >
          <h3 id="config-discard-title">Discard changes?</h3>
          <p id="config-discard-description">${this._discardDescription()}</p>
          <div class="confirm-discard-actions">
            <button class="md3-button tonal" @click=${this._cancelDiscard}>Keep editing</button>
            <button class="md3-button danger" @click=${this._confirmDiscard}>Discard</button>
          </div>
        </div>
      </div>
    `;
  }

  // ── Section renderers ────────────────────────────────────────────────────

  private _renderNotificationsTab() {
    return html`
      <config-notifications-tab
        .vm=${createNotificationsTabViewModel(this._sm, this.growspaceOptions)}
        @notif-draft-changed=${(e: CustomEvent) =>
          this._t({ type: 'UPDATE_NOTIFICATIONS_DRAFT', partial: e.detail.partial })}
        @add-timed-requested=${this._startAddTimedNotification}
        @edit-timed-requested=${(e: CustomEvent) =>
          this._startEditTimedNotification(e.detail.id, e.detail.draft)}
        @timed-draft-changed=${(e: CustomEvent) =>
          this._t({ type: 'UPDATE_TIMED_DRAFT', partial: e.detail.partial })}
        @cancel-timed=${this._cancelTimedNotification}
        @commit-add-timed=${this._commitAddTimedNotification}
        @commit-edit-timed=${this._commitEditTimedNotification}
        @request-delete-timed=${(e: CustomEvent) =>
          this._requestDeleteTimedNotification(e.detail.id)}
        @confirm-delete-timed=${this._confirmDeleteTimedNotification}
      ></config-notifications-tab>
    `;
  }

  private _renderGrowspacesTab() {
    const deps = {
      growspaceOptions: this.growspaceOptions,
      notifyServices: this._getMobileAppNotifyServices(),
      entityOptions: (domains: string[], deviceClass: EntityClassFilter, platform?: string) =>
        this._getEntities(domains, deviceClass, platform),
    };
    return html`
      <config-growspaces-tab
        .vm=${createGrowspacesTabViewModel(this._sm, deps)}
        @select-growspace=${(e: CustomEvent) => this._handleEditSelection(e.detail.id)}
        @start-add-growspace=${this._startAddGrowspace}
        @add-draft-changed=${(e: CustomEvent) =>
          this._t({ type: 'UPDATE_ADD_DRAFT', partial: e.detail.partial })}
        @edit-draft-changed=${(e: CustomEvent) =>
          this._t({ type: 'UPDATE_EDIT_DRAFT', partial: e.detail.partial })}
        @env-draft-changed=${(e: CustomEvent) => this._setEnv(e.detail.partial)}
        @remove-environment-requested=${this._requestRemoveEnvironment}
      ></config-growspaces-tab>
    `;
  }

  private _renderSensorsTab() {
    const deps = {
      entityOptions: (domains: string[], deviceClass: EntityClassFilter, platform?: string) =>
        this._getEntities(domains, deviceClass, platform),
      averageSensorValue: (ids: string[]) => this._averageSensorValue(ids),
      sensorReading: (entityId: string) => this._sensorReading(entityId),
    };
    return html`
      <config-sensors-tab
        .vm=${createSensorsTabViewModel(this._sm, deps)}
        @env-draft-changed=${(e: CustomEvent) => this._setEnv(e.detail.partial)}
      ></config-sensors-tab>
    `;
  }

  /**
   * Current state + unit for one entity. The unit is what tells the Moisture
   * Band whether this sensor can be read as a percentage at all; an absent
   * unit is the legacy case and stays supported.
   */
  private _sensorReading(entityId: string): { value: string | null; unit: string | null } | null {
    const state = this.hass?.states?.[entityId];
    if (!state) return null;
    return {
      value: state.state ?? null,
      unit: (state.attributes?.unit_of_measurement as string | undefined) ?? null,
    };
  }

  private _averageSensorValue(entityIds: string[]): number | null {
    if (!entityIds.length || !this.hass) return null;
    let sum = 0;
    let count = 0;
    for (const id of entityIds) {
      const state = this.hass.states[id];
      if (!state || state.state === 'unavailable' || state.state === 'unknown') continue;
      const val = parseFloat(state.state);
      if (!Number.isFinite(val)) continue;
      sum += val;
      count++;
    }
    return count > 0 ? sum / count : null;
  }

  private _averageTemperatureReading(entityIds: string[]): { value: number; unit: string } | null {
    if (!entityIds.length || !this.hass) return null;
    const targetUnit = normalizedTemperatureUnit(this.hass.config?.unit_system?.temperature);
    let sum = 0;
    let count = 0;
    for (const id of entityIds) {
      const state = this.hass.states[id];
      if (!state || state.state === 'unavailable' || state.state === 'unknown') continue;
      const value = Number.parseFloat(state.state);
      if (!Number.isFinite(value)) continue;
      const reportedUnit = state.attributes?.unit_of_measurement;
      const sourceUnit = reportedUnit === '°C' || reportedUnit === '°F' ? reportedUnit : targetUnit;
      sum += temperatureFromCelsius(temperatureToCelsius(value, sourceUnit), targetUnit);
      count++;
    }
    return count ? { value: sum / count, unit: targetUnit } : null;
  }

  @state() private _openClimateStageVpdId: FanVpdStageKey | '' = '';

  // Fan/exhaust edits forward a partial; merge against the live draft so
  // synchronous multi-field edits accumulate (the component never reads the SM).
  private _updateFanConfig(
    partial: Partial<import('../slices/growspace/schema').CirculationFanConfig>
  ) {
    this._t({
      type: 'UPDATE_ENV_DRAFT',
      partial: {
        circulationFanConfig: { ...this._sm.environment.values.circulationFanConfig, ...partial },
      },
    });
  }

  private _updateExhaustFanConfig(
    partial: Partial<import('../slices/growspace/schema').ExhaustFanConfig>
  ) {
    this._t({
      type: 'UPDATE_ENV_DRAFT',
      partial: {
        exhaustFanConfig: { ...this._sm.environment.values.exhaustFanConfig, ...partial },
      },
    });
  }

  private _renderClimateTab() {
    const deps = {
      entityOptions: (domains: string[], deviceClass: EntityClassFilter, platform?: string) =>
        this._getEntities(domains, deviceClass, platform),
      acInfinityConflict: (modeEntity: string) => this._acInfinityConflict(modeEntity),
      acInfinityPortDevices: () => this._acInfinityPortDevices(),
      acInfinityPortDeviceId: (modeEntity: string) => this._acInfinityPortDeviceId(modeEntity),
      acInfinityPrefillWarning: (field: string, index: number) =>
        this._acInfinityPrefillWarnings[`${field}:${index}`] ?? [],
      currentStage: this._deviceForDirtyCheck()?.biologicalMetrics?.granularStage,
      unitSystem: this.hass?.config?.unit_system,
      currentTemperature: this._averageTemperatureReading(
        this._sm.environment.values.temperatureSensors
      ),
      language: this.hass?.language,
    };
    return html`
      <config-climate-tab
        .vm=${createClimateTabViewModel(this._sm, deps, {
          openStageVpdId: this._openClimateStageVpdId,
        })}
        @env-draft-changed=${(e: CustomEvent) => this._setEnv(e.detail.partial)}
        @pick-ac-infinity-device=${(e: CustomEvent) =>
          this._pickAcInfinityPort(e.detail.field, e.detail.index, e.detail.deviceId)}
        @fan-config-changed=${(e: CustomEvent) => this._updateFanConfig(e.detail.partial)}
        @exhaust-config-changed=${(e: CustomEvent) =>
          this._updateExhaustFanConfig(e.detail.partial)}
        @toggle-stage-vpd=${(e: CustomEvent<{ stageId: FanVpdStageKey }>) => {
          this._openClimateStageVpdId =
            this._openClimateStageVpdId === e.detail.stageId ? '' : e.detail.stageId;
        }}
      ></config-climate-tab>
    `;
  }

  /** A Growlights write is in flight, so navigation and re-reads wait for it. */
  private _growlightsSaving(): boolean {
    return Boolean(
      this._sm.supplementalLightEdit?.saving ||
      this._sm.externalScheduleEdit?.saving ||
      this._outsideCycleSaving
    );
  }

  private _stopSupplementalStatus(): void {
    window.clearInterval(this._supplementalPoll);
    this._supplementalRead?.abort();
    this._supplementalRead = undefined;
    this._supplementalGrowspaceId = '';
  }

  private _syncSupplementalStatus(): void {
    const id =
      this.open && this.currentTab === ConfigTab.GROWLIGHT
        ? this._sm.environment.values.selectedGrowspaceId
        : '';
    if (id === this._supplementalGrowspaceId) return;
    this._stopSupplementalStatus();
    this._supplementalSchedule = undefined;
    this._supplementalReadError = '';
    this._outsideCycleError = '';
    this._supplementalUnsupported = false;
    if (!id) return;
    this._supplementalGrowspaceId = id;
    this._supplementalPoll = window.setInterval(() => void this._refreshSupplementalStatus(), 5000);
    void this._refreshSupplementalStatus();
  }

  private async _refreshSupplementalStatus(): Promise<void> {
    const id = this._supplementalGrowspaceId;
    if (!id || this._supplementalUnsupported || this._supplementalRead || this._growlightsSaving())
      return;
    const request = new AbortController();
    this._supplementalRead = request;
    try {
      const schedule = await getSupplementalLights(id);
      if (request.signal.aborted) return;
      this._supplementalSchedule = schedule;
      this._supplementalReadError = '';
    } catch (error) {
      if (request.signal.aborted) return;
      this._supplementalReadError = error instanceof Error ? error.message : String(error);
      this._supplementalUnsupported = /unknown command/i.test(this._supplementalReadError);
    } finally {
      if (this._supplementalRead === request) this._supplementalRead = undefined;
    }
  }

  private async _saveSupplementalLight({
    remove,
    releaseAnyway,
  }: {
    remove: boolean;
    releaseAnyway: boolean;
  }): Promise<void> {
    const edit = this._sm.supplementalLightEdit;
    const id = this._supplementalGrowspaceId;
    if (!id || !edit || edit.saving) return;
    const pending: SupplementalLightEdit = { ...edit, saving: true, error: undefined };
    this._t({ type: 'SET_SUPPLEMENTAL_LIGHT_EDIT', edit: pending });
    this._supplementalRead?.abort();
    this._supplementalRead = undefined;
    try {
      const result = await saveSupplementalLight(
        id,
        edit.original,
        remove ? undefined : edit.light,
        releaseAnyway
      );
      if (this._sm.supplementalLightEdit !== pending) return;
      this._t({
        type: 'SET_SUPPLEMENTAL_LIGHT_EDIT',
        edit: result.release_required
          ? {
              ...edit,
              error: undefined,
              release: {
                entityId: result.release_required.entity_id,
                reason: result.release_required.reason,
                remove,
              },
            }
          : undefined,
      });
    } catch (error) {
      if (this._sm.supplementalLightEdit !== pending) return;
      this._t({
        type: 'SET_SUPPLEMENTAL_LIGHT_EDIT',
        edit: { ...edit, error: error instanceof Error ? error.message : String(error) },
      });
    }
    void this._refreshSupplementalStatus();
  }

  private async _saveExternalSchedule({ clear }: { clear: boolean }): Promise<void> {
    const edit = this._sm.externalScheduleEdit;
    const id = this._supplementalGrowspaceId;
    if (!id || !edit || edit.saving) return;
    const pending: ExternalMainLightScheduleEdit = { ...edit, saving: true, error: undefined };
    this._t({ type: 'SET_EXTERNAL_SCHEDULE_EDIT', edit: pending });
    this._supplementalRead?.abort();
    this._supplementalRead = undefined;
    try {
      await saveExternalMainLightSchedule(id, clear ? null : edit.schedule);
      if (this._sm.externalScheduleEdit !== pending) return;
      this._t({ type: 'SET_EXTERNAL_SCHEDULE_EDIT' });
    } catch (error) {
      if (this._sm.externalScheduleEdit !== pending) return;
      this._t({
        type: 'SET_EXTERNAL_SCHEDULE_EDIT',
        edit: { ...edit, error: error instanceof Error ? error.message : String(error) },
      });
    }
    void this._refreshSupplementalStatus();
  }

  /** The opt-in saves on the gesture, like Lights On Time, not with a draft. */
  private async _saveOutsideCycle(allowed: boolean): Promise<void> {
    const id = this._supplementalGrowspaceId;
    if (!id || this._outsideCycleSaving) return;
    this._outsideCycleSaving = true;
    this._outsideCycleError = '';
    this._supplementalRead?.abort();
    this._supplementalRead = undefined;
    let failure = '';
    try {
      await saveOutsideCycleAllowed(id, allowed);
    } catch (error) {
      failure = error instanceof Error ? error.message : String(error);
    }
    this._outsideCycleSaving = false;
    // The grower may have moved to another growspace while this was in flight.
    if (id === this._supplementalGrowspaceId) this._outsideCycleError = failure;
    void this._refreshSupplementalStatus();
  }

  private _renderGrowlightTab() {
    const growspaceId = this._sm.environment.values.selectedGrowspaceId;
    const deps = {
      entityOptions: (domains: string[], deviceClass: EntityClassFilter, platform?: string) =>
        this._getEntities(domains, deviceClass, platform),
      lightsOnTime: growspaceId
        ? (irrigationStrategies$.get().get(growspaceId)?.lightsOnTime ?? null)
        : null,
      acInfinityPortDevices: () => this._acInfinityPortDevices(),
      acInfinityPortDeviceId: (modeEntity: string) => this._acInfinityPortDeviceId(modeEntity),
      acInfinityPrefillWarning: (field: string, index: number) =>
        this._acInfinityPrefillWarnings[`${field}:${index}`] ?? [],
    };
    return html`
      <config-growlight-tab
        .vm=${createGrowlightTabViewModel(this._sm, deps)}
        .scrollToField=${this.scrollToField}
        @env-draft-changed=${(e: CustomEvent) => this._setEnv(e.detail.partial)}
        @lights-on-changed=${(e: CustomEvent) => this._onLightsOnChanged(e.detail.lightsOnTime)}
        @pick-ac-infinity-device=${(e: CustomEvent) =>
          this._pickAcInfinityPort(e.detail.field, e.detail.index, e.detail.deviceId)}
      >
        ${growspaceId && !this._supplementalUnsupported
          ? html`<supplemental-lights-editor
              slot="supplemental-lights"
              .schedule=${this._supplementalGrowspaceId === growspaceId
                ? this._supplementalSchedule
                : undefined}
              .readError=${this._supplementalReadError}
              .edit=${this._sm.supplementalLightEdit}
              .externalScheduleEdit=${this._sm.externalScheduleEdit}
              .outsideCycleSaving=${this._outsideCycleSaving}
              .outsideCycleError=${this._outsideCycleError}
              .entityOptions=${this._supplementalOutputs(
                deps.entityOptions(['light', 'switch'], null)
              )}
              .portOptions=${this._supplementalPorts()}
              .canEdit=${this.hass?.user?.is_admin ?? false}
              @supplemental-edit-changed=${(
                event: CustomEvent<SupplementalLightEdit | undefined>
              ) => this._t({ type: 'SET_SUPPLEMENTAL_LIGHT_EDIT', edit: event.detail })}
              @supplemental-save-requested=${(
                event: CustomEvent<{ remove: boolean; releaseAnyway: boolean }>
              ) => this._saveSupplementalLight(event.detail)}
              @external-schedule-edit-changed=${(
                event: CustomEvent<ExternalMainLightScheduleEdit | undefined>
              ) => this._t({ type: 'SET_EXTERNAL_SCHEDULE_EDIT', edit: event.detail })}
              @external-schedule-save-requested=${(event: CustomEvent<{ clear: boolean }>) =>
                this._saveExternalSchedule(event.detail)}
              @outside-cycle-changed=${(event: CustomEvent<{ allowed: boolean }>) =>
                this._saveOutsideCycle(event.detail.allowed)}
            ></supplemental-lights-editor>`
          : nothing}
      </config-growlight-tab>
    `;
  }

  /**
   * Lights-on is an `IrrigationStrategy` field (ADR-0026): persist it immediately
   * via the strategy path, not the buffered env-draft Save. Partial merge, so only
   * `lights_on_time` is sent.
   */
  private _onLightsOnChanged(lightsOnTime: string) {
    const growspaceId = this._sm.environment.values.selectedGrowspaceId;
    if (!growspaceId) return;
    void updateIrrigationStrategy(growspaceId, { lightsOnTime });
  }

  private _renderHumidityTab() {
    const deps = {
      entityOptions: (domains: string[], deviceClass: EntityClassFilter, platform?: string) =>
        this._getEntities(domains, deviceClass, platform),
      acInfinityConflict: (modeEntity: string) => this._acInfinityConflict(modeEntity),
      acInfinityPortDevices: () => this._acInfinityPortDevices(),
      acInfinityPortDeviceId: (modeEntity: string) => this._acInfinityPortDeviceId(modeEntity),
      acInfinityPrefillWarning: (field: string, index: number) =>
        this._acInfinityPrefillWarnings[`${field}:${index}`] ?? [],
    };
    return html`
      <config-humidity-tab
        .vm=${createHumidityTabViewModel(this._sm, deps, {
          openStageId: this._openHumidityStageId,
        })}
        @env-draft-changed=${(e: CustomEvent) => this._setEnv(e.detail.partial)}
        @pick-ac-infinity-device=${(e: CustomEvent) =>
          this._pickAcInfinityPort(e.detail.field, e.detail.index, e.detail.deviceId)}
        @set-humidifier-control=${(e: CustomEvent) =>
          this._setEnv({ humidifierControlEnabled: e.detail.enabled })}
        @set-dehumidifier-control=${(e: CustomEvent) =>
          this._setEnv({ dehumidifierControlEnabled: e.detail.enabled })}
        @toggle-stage=${(e: CustomEvent) => {
          this._openHumidityStageId =
            this._openHumidityStageId === e.detail.stageId ? '' : e.detail.stageId;
        }}
        @update-dehum-threshold=${(e: CustomEvent) =>
          this._updateThreshold(e.detail.stage, e.detail.cycle, e.detail.point, e.detail.value)}
        @update-hum-threshold=${(e: CustomEvent) =>
          this._updateHumidifierThreshold(
            e.detail.stage,
            e.detail.cycle,
            e.detail.point,
            e.detail.value
          )}
      ></config-humidity-tab>
    `;
  }

  private _renderIrrigationTab() {
    const device = this.devices?.find((d) => d.deviceId === this._d.selectedGrowspaceId);
    const refusal = this.environmentRefusal;
    const deps = {
      entityOptions: (domains: string[], deviceClass: EntityClassFilter, platform?: string) =>
        this._getEntities(domains, deviceClass, platform),
      placements: orderedZones(device).map(({ zone, name }) => ({ id: zone.id, name })),
      // Every flow meter refusal the backend writes names a flow meter
      // (growspace_manager domain/flow_meter.py); any other refusal is not this
      // editor's to show.
      meterRefusal:
        refusal && refusal !== this._answeredRefusal && /flow meter/i.test(refusal.message)
          ? refusal.message
          : null,
    };
    return html`
      <config-irrigation-tab
        .vm=${createIrrigationTabViewModel(this._sm, deps)}
        @env-draft-changed=${(e: CustomEvent) => {
          if ('flowMeters' in e.detail.partial) this._answeredRefusal = refusal;
          this._setEnv(e.detail.partial);
        }}
      ></config-irrigation-tab>
    `;
  }

  private _renderTanksTab() {
    const deps = {
      entityOptions: (domains: string[], deviceClass: EntityClassFilter, platform?: string) =>
        this._getEntities(domains, deviceClass, platform),
    };
    return html`
      <config-tanks-tab
        .vm=${createTanksTabViewModel(this._sm, deps)}
        @add-tank-requested=${this._openAddTank}
        @edit-tank-requested=${(e: CustomEvent) => this._editTank(e.detail.index)}
        @delete-tank-requested=${(e: CustomEvent) => this._deleteTank(e.detail.index)}
        @tank-draft-changed=${(e: CustomEvent) =>
          this._t({ type: 'UPDATE_TANK_DRAFT', partial: e.detail.partial })}
        @cancel-tank=${this._cancelTank}
        @save-tank-requested=${this._saveTank}
      ></config-tanks-tab>
    `;
  }

  private _renderVisionTab() {
    const deps = {
      entityOptions: (domains: string[], deviceClass: EntityClassFilter, platform?: string) =>
        this._getEntities(domains, deviceClass, platform),
    };
    return html`
      <config-vision-tab
        .vm=${createVisionTabViewModel(this._sm, deps)}
        @env-draft-changed=${(e: CustomEvent) => this._setEnv(e.detail.partial)}
      ></config-vision-tab>
    `;
  }

  private _renderHeatmapTab() {
    return html`
      <config-heatmap-tab
        .vm=${createHeatmapTabViewModel(this._sm)}
        @add-group-requested=${this._openAddGroup}
        @edit-group-requested=${(e: CustomEvent) => this._editGroup(e.detail.group)}
        @delete-group-requested=${(e: CustomEvent) => this._deleteGroup(e.detail.id)}
      ></config-heatmap-tab>
    `;
  }

  private _renderSubareasTab() {
    return html`
      <config-subareas-tab
        .vm=${createSubareasTabViewModel(this._sm, {
          subareas: this._subareas,
          loading: this._subareasLoading,
        })}
        @add-subarea-requested=${() => this._t({ type: 'BEGIN_ADD_SUBAREA' })}
        @subarea-name-changed=${(e: CustomEvent) =>
          this._t({ type: 'UPDATE_SUBAREA_NAME', name: e.detail.name })}
        @commit-add-subarea=${() => this._handleAddSubarea()}
        @cancel-add-subarea=${() => this._t({ type: 'CANCEL_SUBAREA' })}
        @edit-subarea-requested=${(e: CustomEvent) => this._handleEditSubarea(e.detail.subarea)}
        @delete-subarea-requested=${(e: CustomEvent) => this._handleDeleteSubarea(e.detail.id)}
        @confirm-delete-subarea=${(e: CustomEvent) => this._confirmDeleteSubarea(e.detail.id)}
        @cancel-delete-subarea=${() => this._t({ type: 'CANCEL_DELETE_SUBAREA' })}
      ></config-subareas-tab>
    `;
  }

  // ── Main render ──────────────────────────────────────────────────────────

  private _icon(path: string, size = 24) {
    return html`<svg
      style="width:${size}px;height:${size}px;fill:currentColor;"
      viewBox="0 0 24 24"
    >
      <path d="${path}"></path>
    </svg>`;
  }

  private _navItem(tab: ConfigTab, iconPath: string, label: string) {
    if (this.allowedTabs && !this.allowedTabs.includes(tab)) return nothing;
    const active = this.currentTab === tab;
    return html`
      <button
        type="button"
        id="config-tab-${tab}"
        class="cfg-nav-item ${active ? 'active' : ''}"
        role="tab"
        data-tab=${tab}
        aria-controls="config-tabpanel"
        aria-label=${label}
        aria-selected=${active ? 'true' : 'false'}
        title=${label}
        tabindex=${active ? 0 : -1}
        @click=${() => this._switchTab(tab)}
        @keydown=${(event: KeyboardEvent) => this._onNavKeydown(event)}
      >
        ${this._icon(iconPath, 18)}
        <span>${label}</span>
      </button>
    `;
  }

  private _onNavKeydown(event: KeyboardEvent): void {
    const tabs = Array.from(this.renderRoot.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    const currentIndex = tabs.indexOf(event.currentTarget as HTMLButtonElement);
    if (currentIndex < 0 || tabs.length === 0) return;

    let nextIndex: number;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowRight':
        nextIndex = (currentIndex + 1) % tabs.length;
        break;
      case 'ArrowUp':
      case 'ArrowLeft':
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        break;
      case 'Home':
        nextIndex = 0;
        break;
      case 'End':
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    event.stopPropagation();
    const next = tabs[nextIndex];
    const nextTab = next.dataset.tab as ConfigTab;
    this._switchTab(nextTab);
    void this.updateComplete.then(() => {
      if (this.currentTab === nextTab) next.focus();
    });
  }

  private _updateVpdOptimal(
    key: FanVpdStageKey,
    period: 'day' | 'night',
    slot: 'low' | 'high',
    raw: string
  ) {
    const overrides = this._sm.environment.values.vpdOptimalOverrides as VpdOptimalOverrides;
    const parsed = parseFloat(raw);
    const value = isNaN(parsed) ? VPD_OPTIMAL_STAGE_DEFAULTS[key][period][slot] : parsed;
    const existingStage = overrides[key] ?? { ...VPD_OPTIMAL_STAGE_DEFAULTS[key] };
    const existingPeriod = overrides[key]?.[period] ?? {
      ...VPD_OPTIMAL_STAGE_DEFAULTS[key][period],
    };
    const updated: VpdOptimalOverrides = {
      ...overrides,
      [key]: {
        ...existingStage,
        [period]: { ...existingPeriod, [slot]: value },
      },
    };
    this._t({ type: 'UPDATE_ENV_DRAFT', partial: { vpdOptimalOverrides: updated } });
  }

  private _resetVpdOptimal() {
    this._t({ type: 'UPDATE_ENV_DRAFT', partial: { vpdOptimalOverrides: {} } });
  }

  private _renderVpdTargetsTab() {
    return html`
      <config-vpd-targets-tab
        .vm=${createVpdTargetsTabViewModel(this._sm, { openStageId: this._openVpdStageId })}
        @toggle-stage=${(e: CustomEvent) => {
          this._openVpdStageId = this._openVpdStageId === e.detail.key ? '' : e.detail.key;
        }}
        @update-vpd-optimal=${(e: CustomEvent) =>
          this._updateVpdOptimal(e.detail.key, e.detail.period, e.detail.slot, e.detail.value)}
        @reset-vpd-optimal=${this._resetVpdOptimal}
      ></config-vpd-targets-tab>
    `;
  }

  render() {
    if (!this.open) return html``;

    const heatmapSub = this._sm.tabs.heatmap.sub;
    const subareasSub = this._sm.tabs.subareas.sub;

    if (heatmapSub.kind === 'editing-group') {
      return html`
        <sensor-group-dialog
          .open=${true}
          .hass=${this.hass}
          .sensorGroup=${heatmapSub.group}
          @close=${(e: Event) => {
            e.stopPropagation();
            this._t({ type: 'CLOSE_GROUP_DIALOG' });
          }}
          @save-sensor-group=${this._handleSaveGroup}
        ></sensor-group-dialog>
      `;
    }

    if (subareasSub.kind === 'editing-subarea') {
      return html`
        <subarea-config-dialog
          .open=${true}
          .hass=${this.hass}
          .growspaceId=${this._subareasGrowspaceId}
          .subarea=${subareasSub.subarea}
          @close=${(e: Event) => {
            e.stopPropagation();
            this._t({ type: 'CLOSE_SUBAREA_DIALOG' });
          }}
          @subarea-updated=${(e: CustomEvent) => {
            e.stopPropagation();
            this._t({ type: 'CLOSE_SUBAREA_DIALOG' });
            this._loadSubareas();
          }}
        ></subarea-config-dialog>
      `;
    }

    const showContextBar =
      this.currentTab !== ConfigTab.GROWSPACES && this.currentTab !== ConfigTab.NOTIFICATIONS;
    const showRail = !this.allowedTabs || this.allowedTabs.length !== 1;
    const growspaceSub = this._sm.tabs.growspaces.sub;
    const caps = this._caps;
    const environmentSaveVisible = ENVIRONMENT_SAVE_TABS.has(this.currentTab);
    const combinedSaveVisible =
      this.currentTab === ConfigTab.GROWSPACES && growspaceSub.kind === 'editing';
    const showEnvironmentSaveGate =
      !caps.canSaveEnvironment && (environmentSaveVisible || combinedSaveVisible);

    return html`
      <!-- Scrim dismissal stays disabled so an incidental backdrop tap cannot destroy a mobile form. -->
      <ha-dialog
        open
        .preventScrimClose=${true}
        @opened=${this._bindDialogCancelGuard}
        @closed=${this._close}
        without-header
        scrimClickAction=""
        escapeKeyAction=""
        width="large"
      >
        <div class="glass-dialog-container">
          <!-- Header -->
          <div class="dialog-header">
            <div class="dialog-icon">${this._icon(mdiCog, 24)}</div>
            <div class="dialog-title-group">
              <div style="display:flex;align-items:center;gap:6px;">
                <h2 class="dialog-title">Configuration</h2>
                <gs-help-tooltip
                  content="Configure this growspace — sensor assignments, name, and integration settings."
                  placement="bottom"
                  label="Configuration"
                ></gs-help-tooltip>
              </div>
              <div class="dialog-subtitle">Manage growspaces &amp; settings</div>
            </div>
            <button
              class="md3-button text"
              @click=${this._close}
              style="min-width:auto;padding:8px;"
            >
              ${this._icon(mdiClose, 24)}
            </button>
          </div>

          <!-- Body: Rail + Content -->
          <div class="cfg-body">
            <!-- Left Rail -->
            ${showRail
              ? html`
                  <div
                    class="cfg-rail"
                    role="tablist"
                    aria-label="Configuration sections"
                    aria-orientation="vertical"
                  >
                    <div class="cfg-rail-caps" role="presentation">Setup</div>
                    ${this._navItem(ConfigTab.GROWSPACES, mdiViewDashboard, 'Growspaces')}
                    ${this._navItem(ConfigTab.NOTIFICATIONS, mdiBell, 'Notifications')}

                    <div class="cfg-rail-caps" role="presentation">Environment</div>
                    ${this._navItem(ConfigTab.SENSORS, mdiThermometer, 'Sensors')}
                    ${this._navItem(ConfigTab.CLIMATE, mdiFan, 'Climate')}
                    ${this._navItem(ConfigTab.GROWLIGHT, mdiWhiteBalanceSunny, 'Growlights')}
                    ${this._navItem(ConfigTab.HUMIDITY, mdiWaterPercent, 'Humidity')}

                    <div class="cfg-rail-caps" role="presentation">Equipment</div>
                    ${this._navItem(ConfigTab.IRRIGATION, mdiGauge, 'Irrigation')}
                    ${this._navItem(ConfigTab.TANKS, mdiWater, 'Tanks')}

                    <div class="cfg-rail-caps" role="presentation">Advanced</div>
                    ${this._navItem(ConfigTab.VISION, mdiCamera, 'Vision AI')}
                    ${this._navItem(ConfigTab.HEATMAP, mdiViewGrid, '3D Heatmap')}
                    ${this._navItem(ConfigTab.SUBAREAS, mdiFloorPlan, 'Subareas')}
                    ${this._navItem(ConfigTab.VPD_TARGETS, mdiTune, 'VPD Targets')}
                  </div>
                `
              : nothing}

            <!-- Content Area -->
            <div
              id="config-tabpanel"
              class="cfg-content"
              role=${showRail ? 'tabpanel' : nothing}
              aria-labelledby=${showRail ? `config-tab-${this.currentTab}` : nothing}
            >
              <!-- Context bar: growspace selector (all sections except Growspaces) -->
              ${showContextBar
                ? html`
                    <div class="cfg-context-bar">
                      <span class="cfg-context-label">Growspace</span>
                      <!--
                        live(): a refused switch deliberately leaves the draft untouched,
                        so the bound id never changes and a plain .value binding would let
                        the select keep displaying the growspace the user backed out of.
                        Dirty-checking against the live DOM value forces it back. ?selected
                        below still carries first render, where .value commits before the
                        options exist.
                      -->
                      <select
                        class="cfg-context-select"
                        .value=${live(this._sm.environment.values.selectedGrowspaceId)}
                        @change=${this._handleEnvGrowspaceChange}
                      >
                        <option value="">Select...</option>
                        ${Object.entries(this.growspaceOptions).map(
                          ([id, name]) => html`
                            <option
                              value="${id}"
                              ?selected=${id === this._sm.environment.values.selectedGrowspaceId}
                            >
                              ${name}
                            </option>
                          `
                        )}
                      </select>
                    </div>
                  `
                : nothing}

              <!-- Scrollable content -->
              <div class="cfg-scroll">
                ${this.currentTab === ConfigTab.GROWSPACES ? this._renderGrowspacesTab() : nothing}
                ${this.currentTab === ConfigTab.NOTIFICATIONS
                  ? this._renderNotificationsTab()
                  : nothing}
                ${this.currentTab === ConfigTab.SENSORS ? this._renderSensorsTab() : nothing}
                ${this.currentTab === ConfigTab.CLIMATE ? this._renderClimateTab() : nothing}
                ${this.currentTab === ConfigTab.GROWLIGHT ? this._renderGrowlightTab() : nothing}
                ${this.currentTab === ConfigTab.HUMIDITY ? this._renderHumidityTab() : nothing}
                ${this.currentTab === ConfigTab.IRRIGATION ? this._renderIrrigationTab() : nothing}
                ${this.currentTab === ConfigTab.TANKS ? this._renderTanksTab() : nothing}
                ${this.currentTab === ConfigTab.VISION ? this._renderVisionTab() : nothing}
                ${this.currentTab === ConfigTab.HEATMAP ? this._renderHeatmapTab() : nothing}
                ${this.currentTab === ConfigTab.SUBAREAS ? this._renderSubareasTab() : nothing}
                ${this.currentTab === ConfigTab.VPD_TARGETS ? this._renderVpdTargetsTab() : nothing}
              </div>
            </div>
          </div>

          ${showEnvironmentSaveGate && caps.environmentSaveBlockReason
            ? html`
                <div
                  id="environment-save-requirement"
                  class="save-gate-message"
                  role="status"
                  aria-live="polite"
                >
                  <span
                    >${this._environmentSaveBlockedMessage(caps.environmentSaveBlockReason)} ·</span
                  >
                  <button class="md3-button text" type="button" @click=${this._goToSensors}>
                    ${this._localize('config.go_to_sensors')}
                  </button>
                </div>
              `
            : nothing}

          <!-- Footer -->
          <div class="button-group">
            <button class="md3-button tonal" @click=${this._close}>Cancel</button>

            ${(() => {
              if (this.currentTab !== ConfigTab.GROWSPACES) return nothing;
              if (
                growspaceSub.kind === 'confirm-remove-environment' ||
                growspaceSub.kind === 'removing-environment'
              ) {
                const removing = growspaceSub.kind === 'removing-environment';
                return html`
                  <button
                    class="md3-button tonal keep-environment-action remove-environment-action"
                    @click=${this._cancelRemoveEnvironment}
                    ?disabled=${removing}
                  >
                    Keep Environment
                  </button>
                  <button
                    class="md3-button danger remove-environment-action"
                    @click=${this._confirmRemoveEnvironment}
                    ?disabled=${removing}
                    aria-busy=${removing ? 'true' : 'false'}
                  >
                    ${removing ? 'Removing…' : 'Confirm Remove'}
                  </button>
                `;
              }
              if (growspaceSub.kind === 'confirm-delete') {
                return html`
                  <button class="md3-button tonal" @click=${this._cancelDeleteGrowspace}>
                    No, Keep It
                  </button>
                  <button class="md3-button danger" @click=${this._confirmDeleteGrowspace}>
                    Confirm Delete
                  </button>
                `;
              }
              if (growspaceSub.kind === 'adding') {
                return html`
                  <button class="md3-button primary" @click=${this._submitAddGrowspace}>
                    Add Growspace
                  </button>
                `;
              }
              if (growspaceSub.kind === 'editing') {
                return html`
                  <button class="md3-button tonal danger" @click=${this._submitDeleteGrowspace}>
                    ${this._icon(mdiDelete, 18)} Delete
                  </button>
                  <button
                    class="md3-button primary"
                    @click=${this._submitGrowspaceAndEnv}
                    ?disabled=${!caps.canSaveEnvironment}
                    aria-describedby=${!caps.canSaveEnvironment
                      ? 'environment-save-requirement'
                      : nothing}
                  >
                    ${this._localize('config.save_growspace_and_environment')}
                  </button>
                `;
              }
              return nothing;
            })()}
            ${environmentSaveVisible
              ? html`
                  <button
                    class="md3-button primary"
                    @click=${() => this._submitEnvironment()}
                    ?disabled=${!caps.canSaveEnvironment}
                    aria-describedby=${!caps.canSaveEnvironment
                      ? 'environment-save-requirement'
                      : nothing}
                  >
                    ${this._localize('config.save_environment')}
                  </button>
                `
              : nothing}
            ${this.currentTab === ConfigTab.NOTIFICATIONS
              ? html`
                  <button class="md3-button primary" @click=${this._submitNotifications}>
                    Save Notifications
                  </button>
                `
              : nothing}
            ${this.currentTab === ConfigTab.VISION
              ? html`
                  <button class="md3-button primary" @click=${this._submitVisionCheckupConfig}>
                    ${this._localize('config.save_vision_settings')}
                  </button>
                `
              : nothing}
          </div>
          ${this._sm.status.kind === 'confirm-discard' ? this._renderConfirmDiscard() : nothing}
        </div>
      </ha-dialog>
    `;
  }
}
