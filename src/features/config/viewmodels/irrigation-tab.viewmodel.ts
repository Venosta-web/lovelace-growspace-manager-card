/**
 * Irrigation Tab ViewModel (ADR-0019, "Applied to Config Dialog")
 *
 * The pure derivation behind the Config Dialog's Irrigation tab — two sections
 * of monitoring-sensor pickers (Irrigation Monitoring + Substrate EC), each
 * field a multi-entity select projecting its slice of the [[Shared Environment
 * Draft]], and the **Flow meters** editor (growspace_manager ADR-0064 items
 * 1–2).
 *
 * A flow meter is a sensor placed on the supply or on one irrigation zone, at
 * most one per placement. The editor offers each meter only the placements no
 * other meter holds, so a duplicate cannot be drafted. Whether a sensor can be
 * a meter at all — its kind and unit — is Home Assistant metadata that only
 * the backend judges: the card never repeats that rule, and shows the
 * backend's own refusal when a save is refused.
 */

import type { ConfigDialogSM, EnvironmentDraft } from '../../../dialogs/config-dialog-sm';

/** The draft keys the Irrigation tab owns — all `string[]` multi-selects. */
export type IrrigationFieldKey =
  | 'phSensors'
  | 'feedEcSensors'
  | 'runoffEcSensors'
  | 'drainVolumeSensors'
  | 'powerSensors'
  | 'energySensors'
  | 'bulkEcSensors'
  | 'poreEcSensors';

interface FieldDef {
  key: IrrigationFieldKey;
  label: string;
  deviceClass: string | null;
}

const SENSOR_DOMAINS = ['sensor', 'input_number', 'number'];

/** Irrigation Monitoring section fields, in display order. */
const MONITORING_FIELDS: readonly FieldDef[] = [
  { key: 'phSensors', label: 'pH Sensors', deviceClass: null },
  { key: 'feedEcSensors', label: 'Feed EC Sensors', deviceClass: null },
  { key: 'runoffEcSensors', label: 'Runoff EC Sensors', deviceClass: null },
  { key: 'drainVolumeSensors', label: 'Drain Volume Sensors', deviceClass: null },
  { key: 'powerSensors', label: 'Power Sensors', deviceClass: 'power' },
  { key: 'energySensors', label: 'Energy Sensors', deviceClass: 'energy' },
] as const;

/** Substrate EC section fields, in display order. */
const SUBSTRATE_FIELDS: readonly FieldDef[] = [
  { key: 'bulkEcSensors', label: 'Bulk EC Sensors', deviceClass: null },
  { key: 'poreEcSensors', label: 'Pore EC Sensors', deviceClass: null },
] as const;

/** One rendered multi-select picker: identity + current value + option list. */
export interface IrrigationFieldVM {
  key: IrrigationFieldKey;
  label: string;
  value: string[];
  options: string[];
}

/** Where a meter may sit: `supply`, or an irrigation zone's ID. */
interface PlacementOption {
  value: string;
  label: string;
}

/** One configured meter, with the placements it may move to. */
interface FlowMeterRowVM {
  entityId: string;
  placement: string;
  /** Its own placement first, then each one no other meter holds. */
  placementOptions: PlacementOption[];
}

export interface FlowMetersVM {
  rows: FlowMeterRowVM[];
  /** Sensors that may be added: every sensor not already a meter. */
  addOptions: string[];
  /** The placement a newly added meter takes; null once every one holds a meter. */
  nextPlacement: string | null;
  /** The backend's refusal of the last save, in its own words. */
  refusal: string | null;
}

/** Complete render input for `<config-irrigation-tab>`. */
export interface IrrigationTabViewModel {
  monitoring: IrrigationFieldVM[];
  substrate: IrrigationFieldVM[];
  flowMeters: FlowMetersVM;
}

/** Hass adapter the shell injects so the component stays hass-free. */
export interface IrrigationTabDeps {
  entityOptions: (domains: string[], deviceClass: string | null) => string[];
  /** The selected growspace's irrigation zones, in grower order. */
  placements: ReadonlyArray<{ id: string; name: string }>;
  /** The message a refused save came back with, when it was about the meters. */
  meterRefusal: string | null;
}

const SUPPLY: PlacementOption = { value: 'supply', label: 'Supply' };

function flowMeters(draft: EnvironmentDraft, deps: IrrigationTabDeps): FlowMetersVM {
  const all = [SUPPLY, ...deps.placements.map((zone) => ({ value: zone.id, label: zone.name }))];
  const held = new Set(draft.flowMeters.map((meter) => meter.placement));
  const free = all.filter((option) => !held.has(option.value));
  const used = new Set(draft.flowMeters.map((meter) => meter.entityId));
  return {
    rows: draft.flowMeters.map((meter) => ({
      entityId: meter.entityId,
      placement: meter.placement,
      placementOptions: [
        all.find((option) => option.value === meter.placement) ?? {
          value: meter.placement,
          label: `${meter.placement} (no such zone)`,
        },
        ...free,
      ],
    })),
    addOptions: deps.entityOptions(['sensor'], null).filter((id) => !used.has(id)),
    nextPlacement: free[0]?.value ?? null,
    refusal: deps.meterRefusal,
  };
}

function project(
  draft: EnvironmentDraft,
  deps: IrrigationTabDeps,
  fields: readonly FieldDef[]
): IrrigationFieldVM[] {
  return fields.map((f) => ({
    key: f.key,
    label: f.label,
    value: draft[f.key],
    options: deps.entityOptions(SENSOR_DOMAINS, f.deviceClass),
  }));
}

/**
 * Pure factory: the Config Dialog SM + injected hass adapter → one Irrigation
 * tab ViewModel. Testable with no DOM and no host.
 */
export function createIrrigationTabViewModel(
  sm: ConfigDialogSM,
  deps: IrrigationTabDeps
): IrrigationTabViewModel {
  const draft = sm.environment.values;
  return {
    monitoring: project(draft, deps, MONITORING_FIELDS),
    substrate: project(draft, deps, SUBSTRATE_FIELDS),
    flowMeters: flowMeters(draft, deps),
  };
}
