/**
 * Zone Scope ViewModel (ADR-0019; growspace_manager ADR-0066 items 1, 4, 5, 6, 8)
 *
 * Irrigation Zones are a scope over the irrigation dialog, not a new place.
 * This is the pure derivation behind that scope: the **Whole tent · Zone 1 · …**
 * control in the content header, the one-sentence banner each troubled zone
 * carries, and the status card a zone's scope shows on Overview.
 *
 * The [[Zone Headline]] is derived here and stored nowhere. It reads only the
 * zone's own facts, with one precedence: holding or replaying, then
 * substituting, then watering, then queued, then the schedule mode. Holds that stop the
 * whole growspace (the cap, a Fault, the emergency stop, an operator hold) are
 * never read off a zone — they show once, on the safety chip — because stamping
 * the cap on every zone hid the one that was also replaying on a failed probe.
 *
 * A single-zone grower sees nothing new, except the one zone hold they can
 * newly meet: `probe_unresponsive`.
 */

import { computed, type ReadableAtom } from 'nanostores';
import type { CalibrationZone } from '../../../slices/irrigation/calibration';
import { token } from '../../../styles/variables';
import type {
  GrowspaceDevice,
  SerializedIrrigationSupply,
  SerializedIrrigationZone,
} from '../../../services/types';

type ZoneHeadlineKind =
  | 'holding'
  | 'replaying'
  | 'substituting'
  | 'watering'
  | 'queued'
  | 'steering'
  | 'timed';

export type ZoneTone = 'error' | 'warning' | 'info';

/** One zone's headline: what it is doing, as one status. */
export interface ZoneHeadline {
  kind: ZoneHeadlineKind;
  label: string;
  /** ▲ for a warning or fault, ● for watering or queued, nothing for the schedule mode. */
  glyph: '▲' | '●' | null;
  tone: ZoneTone | null;
}

/** How names, times and days read; the dialog binds these to the HA locale. */
export interface ZoneText {
  /** A probe's or valve's display name. `name` is the zone's own label for it. */
  label(entityId: string, name?: string | null): string;
  /** An ISO instant as a wall-clock time ("09:10"). */
  time(iso: string): string;
  /** An ISO local date ("2026-09-25") as a short day ("25 Sep"). */
  day(isoDate: string): string;
}

/** The one-sentence banner of a zone in trouble. */
export interface ZoneBanner {
  zoneId: string;
  zoneName: string;
  tone: ZoneTone;
  title: string;
  sentence: string;
  /** The "turn on replay" link of a holding zone with a Reference Day to repeat. */
  replay: { zoneId: string; label: string } | null;
}

/** One segment of the scope control. `id` null is Whole tent. */
interface ZoneScopeOption {
  id: string | null;
  label: string;
  color: string | null;
  glyph: ZoneHeadline['glyph'];
  tone: ZoneTone | null;
  /** The zone's headline, for its accessible name; null for Whole tent. */
  status: string | null;
}

export interface ZoneTiming {
  /** A timed zone can still report a default P2 and target. Neither is active. */
  phase: string | null;
  timedCount?: number;
}

export interface ZoneStatusCard extends ZoneTiming {
  zoneId: string;
  zoneName: string;
  color: string;
  headline: ZoneHeadline;
  vwc: string;
  /** Which probe the VWC came from, naming a standing-in witness. */
  vwcSource: string | null;
  target: string;
  calibration: string;
  recipe: {
    name: string;
    revision: number;
    /** The recipe was edited in the library since it was stamped (ADR-0065). */
    updated: boolean;
    /** That newer revision, when the library still holds the recipe. */
    updatedTo: number | null;
    /** The zone's settings were hand-tuned away from the stamped recipe. */
    handTuned: boolean;
  } | null;
}

export interface ZoneScopeViewModel {
  /** The scope control shows only with two or more zones. */
  visible: boolean;
  /** The chosen zone, or null for Whole tent. */
  selected: string | null;
  options: ZoneScopeOption[];
  /** Whole tent: one per troubled zone. A zone's scope: that zone's only. */
  banners: ZoneBanner[];
  /** The chosen zone's status card; null on Whole tent. */
  statusCard: ZoneStatusCard | null;
  /**
   * The growspace's own diagnostics on Overview are its default zone's mirrors,
   * so a zone's scope hides them: they would describe another zone.
   */
  hidesGrowspaceDiagnostics: boolean;
  /**
   * The zones carry their runtime facts, so their banners speak for every
   * control-probe hold. Overview then drops the safety chip's
   * `probe_unresponsive` banner, which would say the same thing twice and, in a
   * zone's scope, would show another zone's hold.
   */
  ownsProbeBanners: boolean;
}

const HEADLINES: Record<ZoneHeadlineKind, Omit<ZoneHeadline, 'kind'>> = {
  holding: { label: 'Holding — no trustworthy probe', glyph: '▲', tone: 'error' },
  replaying: { label: 'Replaying a clean day', glyph: '▲', tone: 'warning' },
  substituting: { label: 'Steering on witness', glyph: '▲', tone: 'warning' },
  watering: { label: 'Watering now', glyph: '●', tone: 'info' },
  queued: { label: 'Waiting for pump', glyph: '●', tone: 'info' },
  steering: { label: 'Steering', glyph: null, tone: null },
  timed: { label: 'Timed schedule', glyph: null, tone: null },
};

const UNRESPONSIVE = 'probe_unresponsive';

const CAUSE_TITLES: Record<string, string> = {
  [UNRESPONSIVE]: 'Probe not responding',
  stale: 'Probe stopped reporting',
  unavailable: 'Probe unavailable',
  implausible: 'Probe reading implausible',
};

/**
 * Ordinal, not semantic (ADR 0035 §5): zones take the series accents in order.
 * The palette has four; the envelope allows six zones (ADR-0060), so zones 5
 * and 6 repeat the first two and are told apart by name.
 */
const ZONE_COLORS = [
  token['--series-1'],
  token['--series-2'],
  token['--series-3'],
  token['--series-4'],
];

/** A replay shot is this share of its Reference Day shot (ADR-0062). */
const REPLAY_DOSE = '80%';
/** Flat shots after which a probe counts as unresponsive (ADR-0059). */
const UNRESPONSIVE_SHOTS = 3;

/** Derive one zone's [[Zone Headline]] from its own facts and the supply's. */
export function deriveZoneHeadline(
  zone: SerializedIrrigationZone,
  supply: SerializedIrrigationSupply | null | undefined
): ZoneHeadline {
  const kind = headlineKind(zone, supply);
  return { kind, ...HEADLINES[kind] };
}

function headlineKind(
  zone: SerializedIrrigationZone,
  supply: SerializedIrrigationSupply | null | undefined
): ZoneHeadlineKind {
  if (zone.fallback) return 'replaying';
  // A zone that does not steer on VWC withholds nothing on its probe.
  if (zone.degraded_control && zone.irrigation_strategy?.enabled) return 'holding';
  if (zone.witness_substitution) return 'substituting';
  if (supply?.open_zone_id === zone.id || zone.state === 'running') return 'watering';
  if (supply?.claims.some((claim) => claim.zone_id === zone.id)) return 'queued';
  return isTimedZone(zone) ? 'timed' : 'steering';
}

function controlProbe(zone: SerializedIrrigationZone) {
  return zone.probes?.find((p) => p.role === 'control' && p.quantity === 'moisture');
}

/** A probe's name, from the zone's inventory when it carries one. */
function probeLabel(zone: SerializedIrrigationZone, entityId: string, text: ZoneText): string {
  const named = zone.probes?.find((p) => p.entity_id === entityId);
  return text.label(entityId, named?.name);
}

function controlLabel(zone: SerializedIrrigationZone, text: ZoneText): string {
  const probe = controlProbe(zone);
  return probe ? text.label(probe.entity_id, probe.name) : 'the control probe';
}

type BannerBody = Pick<ZoneBanner, 'tone' | 'title' | 'sentence' | 'replay'>;

/** Why the zone's control probe cannot be trusted, holding or replaying alike. */
const degradedCause = (zone: SerializedIrrigationZone): string =>
  zone.degraded_control?.cause ?? zone.fallback?.cause ?? '';

const causeTitle = (zone: SerializedIrrigationZone): string =>
  CAUSE_TITLES[degradedCause(zone)] ?? 'Probe cannot be trusted';

/** The readings cannot tell a dry pot from a dead probe, so name both (ADR-0062 item 8). */
function checkProbeAndEmitter(zone: SerializedIrrigationZone, text: ZoneText): string {
  const valve = zone.valves?.[0];
  const emitter = valve ? `the emitter on ${text.label(valve)}` : 'the emitter';
  return `check ${controlLabel(zone, text)} is in the pot and ${emitter} is dripping`;
}

const since = (iso: string | undefined, text: ZoneText): string =>
  iso ? ` since ${text.time(iso)}` : '';

/** One sentence per troubled headline; the untroubled kinds have no banner. */
const BANNERS: Partial<
  Record<ZoneHeadlineKind, (zone: SerializedIrrigationZone, text: ZoneText) => BannerBody>
> = {
  replaying: (zone, text) => {
    const fallback = zone.fallback!;
    const left = fallback.shots_left.length;
    const check =
      degradedCause(zone) === UNRESPONSIVE ? `; ${checkProbeAndEmitter(zone, text)}` : '';
    return {
      tone: 'warning',
      title: causeTitle(zone),
      sentence:
        `Replaying ${text.day(fallback.reference_day)}’s shots at ${REPLAY_DOSE}` +
        `${since(zone.degraded_control?.since, text)} — ${left === 0 ? 'none' : left} ` +
        `left before P2 stop${check}.`,
      replay: null,
    };
  },
  holding: (zone, text) => {
    const reference = zone.reference_day ?? null;
    const offerReplay = zone.degraded_fallback !== 'replay' && reference !== null;
    const lead =
      degradedCause(zone) === UNRESPONSIVE
        ? `VWC on ${controlLabel(zone, text)} stayed flat through ${UNRESPONSIVE_SHOTS} shots ` +
          `— holding; ${checkProbeAndEmitter(zone, text)}`
        : `No trustworthy probe${since(zone.degraded_control?.since, text)} — holding, ` +
          'with no VWC shots until it recovers';
    const replayNote =
      reference === null
        ? '; no clean day to replay yet'
        : offerReplay
          ? ''
          : `; replay will repeat ${text.day(reference)} at ${REPLAY_DOSE}`;
    return {
      tone: 'error',
      title: causeTitle(zone),
      sentence: `${lead}${replayNote}.`,
      replay: offerReplay
        ? {
            zoneId: zone.id,
            label: `Turn on replay to repeat ${text.day(reference)} at ${REPLAY_DOSE}`,
          }
        : null,
    };
  },
  substituting: (zone, text) => {
    const witness = zone.witness_substitution!;
    const offset = `${witness.offset >= 0 ? '+' : ''}${witness.offset.toFixed(1)} pts`;
    return {
      tone: 'warning',
      title: HEADLINES.substituting.label,
      sentence:
        `${controlLabel(zone, text)} cannot be trusted, so the zone has steered on witness ` +
        `${probeLabel(zone, witness.entity_id, text)} (offset ${offset})` +
        `${since(witness.since, text)} — learning paused.`,
      replay: null,
    };
  },
};

/** The one sentence a troubled zone reads as, or null for an untroubled zone. */
export function deriveZoneBanner(
  zone: SerializedIrrigationZone,
  supply: SerializedIrrigationSupply | null | undefined,
  text: ZoneText,
  zoneName = zone.name
): ZoneBanner | null {
  const body = BANNERS[headlineKind(zone, supply)]?.(zone, text);
  return body ? { zoneId: zone.id, zoneName, ...body } : null;
}

/** Older payloads may only identify a timed zone by its saved times. */
function isTimedZone(zone: SerializedIrrigationZone): boolean {
  return zone.irrigation_strategy
    ? !zone.irrigation_strategy.enabled
    : zone.irrigation_config !== undefined;
}

export function zoneTiming(zone: SerializedIrrigationZone): ZoneTiming {
  return isTimedZone(zone)
    ? { phase: null, timedCount: zone.irrigation_config?.irrigation_times.length }
    : { phase: zone.active_steering_phase?.toUpperCase() ?? '—' };
}

/** A zone's Calibration Confidence and its sample count, as every irrigation surface says it. */
export function confidenceLabel(zone: CalibrationZone): string {
  const stage = zone.stage.replace(/_/g, ' ');
  const n = zone.evidence_count;
  return `${stage.charAt(0).toUpperCase()}${stage.slice(1)} · ${n} ${n === 1 ? 'sample' : 'samples'}`;
}

/** A VWC or target as the zone surfaces print it: one decimal, or a dash. */
export const percent = (value: number | null | undefined): string =>
  typeof value === 'number' ? `${Number(value.toFixed(1))}%` : '—';

function deriveStatusCard(
  device: GrowspaceDevice,
  zone: SerializedIrrigationZone,
  zoneName: string,
  color: string,
  text: ZoneText
): ZoneStatusCard {
  const measurement = zone.control_measurement;
  const probe = measurement?.probe ?? controlProbe(zone);
  let vwcSource = probe ? probeLabel(zone, probe.entity_id, text) : null;
  if (vwcSource && measurement?.substitute_for) {
    vwcSource += `, standing in for ${probeLabel(zone, measurement.substitute_for, text)}`;
  }
  // Calibration Confidence rides the growspace's calibration block, not the zone.
  const confidence = device.calibration?.zones?.find((entry) => entry.zone_id === zone.id);
  const applied = zone.applied_recipe;
  const library = applied
    ? device.irrigationRecipes?.find((recipe) => recipe.id === applied.id)
    : undefined;
  return {
    zoneId: zone.id,
    zoneName,
    color,
    headline: deriveZoneHeadline(zone, device.irrigationSupply),
    ...zoneTiming(zone),
    vwc: percent(zone.vwc),
    vwcSource,
    target: percent(zone.irrigation_strategy?.target_vwc_percent),
    calibration: confidence ? confidenceLabel(confidence) : 'Not reported',
    recipe: applied
      ? {
          name: library?.name ?? applied.id,
          revision: applied.revision,
          updated: zone.recipe_updated === true,
          updatedTo: zone.recipe_updated ? (library?.revision ?? null) : null,
          handTuned: zone.applied_recipe_drifted === true,
        }
      : null,
  };
}

/** A zone as the irrigation surfaces show it: its grower order, name and colour. */
export interface OrderedZone {
  zone: SerializedIrrigationZone;
  name: string;
  color: string;
}

/**
 * The device's zones in the grower's order, each with the name and series
 * colour every zone surface uses — the scope control, the Pump card's meter and
 * the Zones list must agree on which colour is which zone.
 */
export function orderedZones(device: GrowspaceDevice | undefined): OrderedZone[] {
  return [...(device?.irrigationZones ?? [])]
    .map((zone, index) => ({ zone, position: zone.order ?? index }))
    .sort((a, b) => a.position - b.position)
    .map(({ zone }, index) => ({
      zone,
      name: zone.name || `Zone ${index + 1}`,
      color: ZONE_COLORS[index % ZONE_COLORS.length],
    }));
}

/**
 * Pure factory: device + chosen scope + text → the zone scope's render input.
 * A scope naming a zone that has gone, or any scope with one zone, reads as
 * Whole tent.
 */
export function createZoneScopeViewModel(
  $device: ReadableAtom<GrowspaceDevice | undefined>,
  $scope: ReadableAtom<string | null>,
  text: ZoneText
): ReadableAtom<ZoneScopeViewModel> {
  return computed([$device, $scope], (device, scope) => {
    const zones = orderedZones(device);
    const supply = device?.irrigationSupply;
    const ownsProbeBanners = zones.some(({ zone }) => zone.degraded_control !== undefined);

    if (!device || zones.length < 2) {
      // Single zone: probe_unresponsive is the one new thing it can meet.
      const only = zones[0]?.zone;
      const banner =
        only && degradedCause(only) === UNRESPONSIVE
          ? deriveZoneBanner(only, supply, text, only.name)
          : null;
      return {
        visible: false,
        selected: null,
        options: [],
        banners: banner ? [banner] : [],
        statusCard: null,
        hidesGrowspaceDiagnostics: false,
        ownsProbeBanners,
      };
    }

    const chosen = zones.find(({ zone }) => zone.id === scope) ?? null;
    const options: ZoneScopeOption[] = [
      { id: null, label: 'Whole tent', color: null, glyph: null, tone: null, status: null },
      ...zones.map(({ zone, name, color }) => {
        const headline = deriveZoneHeadline(zone, supply);
        return {
          id: zone.id,
          label: name,
          color,
          glyph: headline.glyph,
          tone: headline.tone,
          status: headline.label,
        };
      }),
    ];
    const banners = (chosen ? [chosen] : zones)
      .map(({ zone, name }) => deriveZoneBanner(zone, supply, text, name))
      .filter((banner): banner is ZoneBanner => banner !== null);

    return {
      visible: true,
      selected: chosen?.zone.id ?? null,
      options,
      banners,
      statusCard: chosen
        ? deriveStatusCard(device, chosen.zone, chosen.name, chosen.color, text)
        : null,
      hidesGrowspaceDiagnostics: chosen !== null,
      ownsProbeBanners,
    };
  });
}

/** The slice of Home Assistant the dialog's text reads: names and the locale. */
interface ZoneTextSource {
  states?: Record<string, { attributes?: { friendly_name?: string } }>;
  language?: string;
}

/**
 * The dialog's text: names from the zone or HA, times and days in HA's locale.
 * Reads `hass` through a getter at format time, so one instance stays current
 * however often Home Assistant replaces its `hass` object.
 */
export function createZoneText(getHass: () => ZoneTextSource | undefined): ZoneText {
  return {
    label: (entityId, name) =>
      name || getHass()?.states?.[entityId]?.attributes?.friendly_name || entityId,
    time: (iso) =>
      new Date(iso).toLocaleTimeString(getHass()?.language, { hour: '2-digit', minute: '2-digit' }),
    day: (isoDate) => {
      const [y, m, d] = isoDate.split('-').map(Number);
      // A Reference Day is a local date: build it locally, never through UTC.
      return new Date(y, m - 1, d).toLocaleDateString(getHass()?.language, {
        day: 'numeric',
        month: 'short',
      });
    },
  };
}
