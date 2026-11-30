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
 * substituting, then watering, then queued, then steering. Holds that stop the
 * whole growspace (the cap, a Fault, the emergency stop, an operator hold) are
 * never read off a zone — they show once, on the safety chip — because stamping
 * the cap on every zone hid the one that was also replaying on a failed probe.
 *
 * A single-zone grower sees nothing new, except the one zone hold they can
 * newly meet: `probe_unresponsive`.
 */

import { computed, type ReadableAtom } from 'nanostores';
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
  | 'steering';

export type ZoneTone = 'error' | 'warning' | 'info';

/** One zone's headline: what it is doing, as one status. */
export interface ZoneHeadline {
  kind: ZoneHeadlineKind;
  label: string;
  /** ▲ for a warning or fault, ● for watering or queued, nothing when steering. */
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

export interface ZoneStatusCard {
  zoneId: string;
  zoneName: string;
  color: string;
  headline: ZoneHeadline;
  phase: string;
  vwc: string;
  /** Which probe the VWC came from, naming a standing-in witness. */
  vwcSource: string | null;
  target: string;
  calibration: string;
  recipe: {
    name: string;
    revision: number;
    /** The library's newer revision when the recipe was edited since (ADR-0065). */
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
}

const HEADLINES: Record<ZoneHeadlineKind, Omit<ZoneHeadline, 'kind'>> = {
  holding: { label: 'Holding — no trustworthy probe', glyph: '▲', tone: 'error' },
  replaying: { label: 'Replaying a clean day', glyph: '▲', tone: 'warning' },
  substituting: { label: 'Steering on witness', glyph: '▲', tone: 'warning' },
  watering: { label: 'Watering now', glyph: '●', tone: 'info' },
  queued: { label: 'Waiting for pump', glyph: '●', tone: 'info' },
  steering: { label: 'Steering', glyph: null, tone: null },
};

const UNRESPONSIVE = 'probe_unresponsive';

const CAUSE_TITLES: Record<string, string> = {
  [UNRESPONSIVE]: 'Probe not responding',
  stale: 'Probe stopped reporting',
  unavailable: 'Probe unavailable',
  implausible: 'Probe reading implausible',
};

/** Ordinal, not semantic (ADR 0035): zones take the series accents in order. */
const ZONE_COLORS = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)', 'var(--series-4)'];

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
  return 'steering';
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

/** What a zone has been doing since its probe stopped being trustworthy. */
function degradedLead(zone: SerializedIrrigationZone, cause: string, text: ZoneText): string {
  if (cause === UNRESPONSIVE) {
    return `VWC on ${controlLabel(zone, text)} stayed flat through 3 shots.`;
  }
  const since = zone.degraded_control?.since;
  return since ? `No trustworthy probe since ${text.time(since)}.` : 'No trustworthy probe.';
}

/** The one sentence a troubled zone reads as, or null for an untroubled zone. */
export function deriveZoneBanner(
  zone: SerializedIrrigationZone,
  supply: SerializedIrrigationSupply | null | undefined,
  text: ZoneText,
  zoneName = zone.name
): ZoneBanner | null {
  const headline = deriveZoneHeadline(zone, supply);
  const base = { zoneId: zone.id, zoneName, replay: null };
  const cause = zone.degraded_control?.cause ?? zone.fallback?.cause ?? '';

  if (headline.kind === 'replaying' && zone.fallback) {
    const left = zone.fallback.shots_left.length;
    return {
      ...base,
      tone: 'warning',
      title: HEADLINES.replaying.label,
      sentence:
        `${degradedLead(zone, cause, text)} Replaying ${text.day(zone.fallback.reference_day)}’s ` +
        `shots at 80% — ${left === 0 ? 'none' : left} left before P2 stop.`,
    };
  }

  if (headline.kind === 'holding') {
    const reference = zone.reference_day ?? null;
    const offerReplay = zone.degraded_fallback !== 'replay' && reference !== null;
    let sentence: string;
    if (cause === UNRESPONSIVE) {
      // The readings cannot tell a dry pot from a dead probe, so name both.
      const valve = zone.valves?.[0];
      const emitter = valve ? `the emitter on ${text.label(valve)}` : 'the emitter';
      const probe = controlLabel(zone, text);
      sentence =
        `${degradedLead(zone, cause, text)} Holding — check ${probe} is in the pot ` +
        `and ${emitter} is dripping.`;
    } else {
      sentence = `${degradedLead(zone, cause, text)} Holding — no VWC shots until it recovers.`;
    }
    if (reference === null) sentence += ' No clean day to replay yet.';
    else if (!offerReplay) sentence += ` Replay will repeat ${text.day(reference)} at 80%.`;
    return {
      ...base,
      tone: 'error',
      title: CAUSE_TITLES[cause] ?? 'Probe cannot be trusted',
      sentence,
      replay: offerReplay
        ? { zoneId: zone.id, label: `Turn on replay to repeat ${text.day(reference)} at 80%` }
        : null,
    };
  }

  if (headline.kind === 'substituting' && zone.witness_substitution) {
    const witness = zone.witness_substitution;
    const offset = `${witness.offset >= 0 ? '+' : ''}${witness.offset.toFixed(1)} pts`;
    return {
      ...base,
      tone: 'warning',
      title: HEADLINES.substituting.label,
      sentence:
        `${controlLabel(zone, text)} cannot be trusted. Steering on witness ` +
        `${probeLabel(zone, witness.entity_id, text)} (offset ${offset}) since ` +
        `${text.time(witness.since)} — learning paused.`,
    };
  }

  return null;
}

const percent = (value: number | null | undefined): string =>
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
  const applied = zone.applied_recipe;
  const library = applied
    ? device.irrigationRecipes?.find((recipe) => recipe.id === applied.id)
    : undefined;
  return {
    zoneId: zone.id,
    zoneName,
    color,
    headline: deriveZoneHeadline(zone, device.irrigationSupply),
    // The wire spells the phase lowercase (`p2`); the card names it P2.
    phase: zone.active_steering_phase?.toUpperCase() ?? '—',
    vwc: percent(zone.vwc),
    vwcSource,
    target: percent(zone.irrigation_strategy?.target_vwc_percent),
    // Calibration Confidence is not on the zones array yet (growspace_manager#904).
    calibration: 'Not reported',
    recipe: applied
      ? {
          name: library?.name ?? applied.id,
          revision: applied.revision,
          updatedTo: zone.recipe_updated ? (library?.revision ?? null) : null,
          handTuned: zone.applied_recipe_drifted === true,
        }
      : null,
  };
}

/**
 * Pure factory: device + chosen scope + text → the zone scope's render input.
 * A scope naming a zone that has gone, or any scope with one zone, reads as
 * Whole tent.
 */
export function createZoneScopeViewModel(
  $device: ReadableAtom<GrowspaceDevice | undefined>,
  $scope: ReadableAtom<string | null>,
  $text: ReadableAtom<ZoneText>
): ReadableAtom<ZoneScopeViewModel> {
  return computed([$device, $scope, $text], (device, scope, text) => {
    const zones = [...(device?.irrigationZones ?? [])]
      .map((zone, index) => ({ zone, position: zone.order ?? index }))
      .sort((a, b) => a.position - b.position)
      .map(({ zone }, index) => ({
        zone,
        name: zone.name || `Zone ${index + 1}`,
        color: ZONE_COLORS[index % ZONE_COLORS.length],
      }));
    const supply = device?.irrigationSupply;

    if (!device || zones.length < 2) {
      // Single zone: probe_unresponsive is the one new thing it can meet.
      const only = zones[0]?.zone;
      const cause = only?.degraded_control?.cause ?? only?.fallback?.cause;
      const banner =
        only && cause === UNRESPONSIVE ? deriveZoneBanner(only, supply, text, only.name) : null;
      return {
        visible: false,
        selected: null,
        options: [],
        banners: banner ? [banner] : [],
        statusCard: null,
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
