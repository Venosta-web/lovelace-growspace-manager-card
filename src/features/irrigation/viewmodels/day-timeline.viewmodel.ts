/**
 * Day Timeline ViewModel (ADR-0019; growspace_manager ADR-0066 items 2–4)
 *
 * A zone's day is a swimlane timeline over the day's Delivery Attempts
 * (`get_delivery_attempts`, ADR-0055). **Whole tent** draws one lane per zone
 * plus a **cap lane**: the cumulative charge against a dashed cap line, with
 * "cap reached HH:MM". A **zone's scope** draws its own lane, the cap lane with
 * the whole tent's charge and this zone's share in its colour, and its shot
 * list underneath.
 *
 * Each attempt is a mark. Its height is the litres charged, on one scale for
 * every lane; a hollow dashed bar is queued, a white outline running, a red
 * outline aborted (or otherwise cut short), × suppressed, a stripe a replay
 * shot and "M" a [[Manual Run]]. A dashed underline is the wait from `due_at`
 * to the gate (ADR-0061). A lane is hatched while its zone holds and tinted
 * while it replays; P3 is shaded, and a line marks now.
 *
 * Selecting a mark details the attempt; with nothing selected, the line under
 * the timeline says who spent the cap — "Cap so far: Zone 1 x L · …". That is
 * the answer to "why was I capped?": the cap lane shows when, the line who.
 *
 * Positions are percents of the day the backend bounded, which is 23 or 25
 * hours across a clock change; times of day (P3, ticks) are offsets from its
 * local midnight.
 */

import { computed, type ReadableAtom } from 'nanostores';
import type { GrowspaceDevice } from '../../../services/types';
import { computePhases } from '../../environment/crop-steering-model';
import {
  chargedByZone,
  type DeliveryAttemptsDay,
  type ZoneCharge,
} from '../../../slices/irrigation/delivery-attempts';
import {
  deriveZoneHeadline,
  orderedZones,
  type OrderedZone,
  type ZoneText,
} from './zone-scope.viewmodel';
import { cycles, liters } from './whole-tent.viewmodel';

type Attempt = DeliveryAttemptsDay['attempts'][number];

type MarkStatus = 'queued' | 'running' | 'delivered' | 'aborted' | 'suppressed';

/** A stretch of the day, in percent of it. */
interface Span {
  from: number;
  to: number;
}

export interface TimelineMark {
  /** Unique in the timeline: the attempt's id, or a queued claim's. */
  id: string;
  /** The attempt this mark selects; null for a claim not yet at the gate. */
  attemptId: string | null;
  /** Where the mark starts, in percent of the day. */
  at: number;
  /** How long the pump ran, in percent of the day; the element keeps a floor. */
  width: number;
  /** The litres charged, in percent of the timeline's tallest mark. */
  height: number;
  status: MarkStatus;
  replay: boolean;
  manual: boolean;
  /** The wait from `due_at` to the gate, or to now while queued. */
  wait: Span | null;
  label: string;
  selected: boolean;
}

export interface TimelineLane {
  zoneId: string;
  name: string;
  color: string;
  marks: TimelineMark[];
  /** Hatched while the zone holds, tinted while it replays. */
  band: ({ kind: 'holding' | 'replaying' } & Span) | null;
}

/** A point of a cumulative line: `y` is a share of the cap lane's scale (0–1). */
export interface CapPoint {
  at: number;
  y: number;
}

export interface CapLane {
  /** The whole tent's cumulative charge, stepping at each charge. */
  total: CapPoint[];
  /** On a zone's scope: that zone's share of it, in its colour. */
  share: { color: string; points: CapPoint[] } | null;
  line: { y: number; label: string } | null;
  reached: { at: number; label: string } | null;
}

interface AttemptDetail {
  attemptId: string;
  title: string;
  status: string;
  facts: { label: string; value: string }[];
}

export interface ShotRow {
  attemptId: string;
  time: string;
  kind: string;
  status: string;
  liters: string;
  selected: boolean;
}

export interface DayTimelineViewModel {
  lanes: TimelineLane[];
  cap: CapLane;
  p3: Span[];
  now: number | null;
  ticks: { at: number; label: string }[];
  /** The selected attempt; null with nothing selected. */
  detail: AttemptDetail | null;
  /** Who spent the cap, said while nothing is selected. */
  capSoFar: string;
  /** A zone's scope lists its shots; Whole tent has none. */
  shots: ShotRow[] | null;
}

const ratio = (value: number, scale: number): number => Number((value / scale).toFixed(4));
const ms = (iso: string): number => Date.parse(iso);
/** A wire code as words: `emergency_stop` reads "emergency stop". */
const words = (code: string): string => code.replace(/_/g, ' ');

const TRIGGER_KINDS: Record<string, string> = {
  steering: 'steering shot',
  schedule: 'scheduled shot',
  fallback: 'replay shot',
  manual: 'Manual Run',
  drain: 'drain',
};
const kindOf = (trigger: string): string => TRIGGER_KINDS[trigger] ?? `${words(trigger)} shot`;

const REASONS: Record<string, string> = {
  cap_volume: 'daily volume cap',
  cap_cycles: 'daily cycle cap',
};

const STATUS_LABELS: Record<MarkStatus, string> = {
  queued: 'Queued',
  running: 'Running',
  delivered: 'Delivered',
  aborted: 'Aborted',
  suppressed: 'Suppressed',
};

/** Outcomes that cut a shot short read as aborted; the detail names which. */
const CUT_SHORT: Record<string, string> = {
  aborted: 'Aborted',
  interrupted: 'Interrupted',
  not_delivered: 'Not delivered',
};

/**
 * An attempt has left the supply queue: `requested` is past the gate with its
 * ON not yet confirmed, so it is starting, drawn as running. Queued is a
 * [[Supply Claim]] still waiting for the pump, which has no attempt yet.
 */
function statusOf(attempt: Attempt): MarkStatus {
  if (attempt.state === 'requested' || attempt.state === 'actuated') return 'running';
  if (attempt.outcome === 'suppressed') return 'suppressed';
  if (attempt.outcome && attempt.outcome in CUT_SHORT) return 'aborted';
  // A newer backend's outcome still reads as a closed shot.
  return 'delivered';
}

/** The short status: the shot list's, and the first half of the detail's. */
function statusLabel(attempt: Attempt): string {
  if (attempt.state === 'requested') return 'Starting';
  const status = statusOf(attempt);
  if (status === 'suppressed' && attempt.suppressed_count > 1) {
    return `Suppressed ×${attempt.suppressed_count}`;
  }
  if (status === 'aborted') return CUT_SHORT[attempt.outcome ?? ''] ?? 'Aborted';
  return STATUS_LABELS[status];
}

const plannedLiters = (attempt: Attempt): number =>
  (attempt.planned_s * attempt.flow_rate_ml_per_sec) / 1000;

/** When the pump charged an attempt; the cap's cumulative steps there. */
const chargedAt = (attempt: Attempt): string =>
  attempt.on_confirmed_at ?? attempt.on_commanded_at ?? attempt.requested_at;

interface Day {
  start: number;
  span: number;
  now: number;
  /** An instant as a clamped percent of the day. */
  pos(instant: number): number;
}

function dayOf(day: DeliveryAttemptsDay, now: number): Day {
  const start = ms(day.starts_at);
  const span = ms(day.ends_at) - start;
  return {
    start,
    span,
    now,
    pos: (instant) =>
      Number(((Math.min(Math.max(instant - start, 0), span) / span) * 100).toFixed(2)),
  };
}

const within = (d: Day, instant: number) => instant >= d.start && instant <= d.start + d.span;

/** The wait from due to the gate; a request gated before it fell due waited for nothing. */
function waitOf(due: string | null, gate: number, d: Day): Span | null {
  if (!due || gate <= ms(due)) return null;
  return { from: d.pos(ms(due)), to: d.pos(gate) };
}

function attemptMark(
  attempt: Attempt,
  zoneName: string,
  d: Day,
  scale: number,
  selected: string | null,
  text: ZoneText
): TimelineMark {
  const status = statusOf(attempt);
  const startIso = status === 'suppressed' ? attempt.requested_at : chargedAt(attempt);
  const start = ms(startIso);
  const endIso = attempt.off_confirmed_at ?? attempt.off_commanded_at ?? attempt.ended_at;
  const end = endIso ? ms(endIso) : status === 'running' ? d.now : start;
  const at = d.pos(start);
  const spokenStatus = statusLabel(attempt).toLowerCase();
  return {
    id: attempt.attempt_id,
    attemptId: attempt.attempt_id,
    at,
    width: Math.max(0, Number((d.pos(end) - at).toFixed(2))),
    height: scale > 0 ? Number(((attempt.charged_l / scale) * 100).toFixed(2)) : 0,
    status,
    replay: attempt.trigger === 'fallback',
    manual: attempt.trigger === 'manual',
    wait: waitOf(attempt.due_at, ms(attempt.requested_at), d),
    label:
      `${zoneName}, ${text.time(attempt.requested_at)}, ${kindOf(attempt.trigger)}, ` +
      `${spokenStatus}, ${liters(attempt.charged_l)}`,
    selected: attempt.attempt_id === selected,
  };
}

/** A [[Supply Claim]] waiting for the pump: there is no attempt until the gate. */
function claimMarks(device: GrowspaceDevice, zone: OrderedZone, d: Day, text: ZoneText) {
  return (device.irrigationSupply?.claims ?? [])
    .filter((claim) => claim.zone_id === zone.zone.id && within(d, ms(claim.due_at)))
    .map((claim): TimelineMark => {
      const manual = claim.source === 'manual';
      const at = d.pos(ms(claim.due_at));
      return {
        id: `claim:${claim.zone_id}:${claim.due_at}`,
        attemptId: null,
        at,
        width: 0,
        height: 0,
        status: 'queued',
        replay: false,
        manual,
        wait: waitOf(claim.due_at, d.now, d),
        label: `${zone.name}, ${text.time(claim.due_at)}, ${manual ? 'Manual Run' : 'shot'}, queued`,
        selected: false,
      };
    });
}

function laneBand(device: GrowspaceDevice, zone: OrderedZone, d: Day): TimelineLane['band'] {
  const kind = deriveZoneHeadline(zone.zone, device.irrigationSupply).kind;
  if ((kind !== 'holding' && kind !== 'replaying') || !within(d, d.now)) return null;
  const since = zone.zone.degraded_control?.since;
  return { kind, from: since ? d.pos(ms(since)) : 0, to: d.pos(d.now) };
}

/** Litres toward the volume cap, or cycles when the cycle limit is the only cap. */
interface CapUnit {
  cap: number | null;
  of(attempt: Attempt): number;
  /** The same measure of a zone's summed charge. */
  ofCharge(charge: ZoneCharge | undefined): number;
  amount(value: number): string;
}

function capUnit(device: GrowspaceDevice): CapUnit {
  const litersCap = device.irrigationConfig?.dailyVolumeCapLiters ?? null;
  const cyclesCap = device.irrigationConfig?.maxCyclesPerDay ?? null;
  return litersCap == null && cyclesCap != null
    ? { cap: cyclesCap, of: () => 1, ofCharge: (c) => c?.cycles ?? 0, amount: cycles }
    : {
        cap: litersCap,
        of: (attempt) => attempt.charged_l,
        ofCharge: (c) => c?.liters ?? 0,
        amount: liters,
      };
}

/** The day's charges in the order the pump made them, as the cap sums them. */
function charges(day: DeliveryAttemptsDay): Attempt[] {
  return day.attempts
    .filter((attempt) => attempt.charge_date === day.date)
    .sort((a, b) => ms(chargedAt(a)) - ms(chargedAt(b)));
}

function cumulative(charged: Attempt[], unit: CapUnit, d: Day, scale: number): CapPoint[] {
  let sum = 0;
  return [
    { at: 0, y: 0 },
    ...charged.map((attempt) => {
      sum += unit.of(attempt);
      return { at: d.pos(ms(chargedAt(attempt))), y: ratio(sum, scale) };
    }),
  ];
}

function capLane(
  device: GrowspaceDevice,
  day: DeliveryAttemptsDay,
  d: Day,
  chosen: OrderedZone | null,
  text: ZoneText
): CapLane {
  const unit = capUnit(device);
  const charged = charges(day);
  const total = charged.reduce((sum, attempt) => sum + unit.of(attempt), 0);
  const scale = Math.max(total, unit.cap ?? 0) || 1;

  const reachedIso = capReachedAt(device, day, charged);

  return {
    total: cumulative(charged, unit, d, scale),
    share: chosen
      ? {
          color: chosen.color,
          points: cumulative(
            charged.filter((attempt) => attempt.zone_id === chosen.zone.id),
            unit,
            d,
            scale
          ),
        }
      : null,
    line:
      unit.cap != null
        ? { y: ratio(unit.cap, scale), label: `Cap ${unit.amount(unit.cap)}` }
        : null,
    reached: reachedIso
      ? { at: d.pos(ms(reachedIso)), label: `cap reached ${text.time(reachedIso)}` }
      : null,
  };
}

/**
 * When the day ran out of cap: the charge that met either limit — the cycle
 * limit can run out under a volume cap — or the controller's first hold on
 * one, which it makes on a shot that would cross the cap before the total
 * meets it. Whichever came first.
 */
function capReachedAt(
  device: GrowspaceDevice,
  day: DeliveryAttemptsDay,
  charged: Attempt[]
): string | undefined {
  const litersCap = device.irrigationConfig?.dailyVolumeCapLiters ?? null;
  const cyclesCap = device.irrigationConfig?.maxCyclesPerDay ?? null;
  let total = 0;
  const crossing = charged.find((attempt, index) => {
    total += attempt.charged_l;
    return (
      (litersCap != null && total >= litersCap) || (cyclesCap != null && index + 1 >= cyclesCap)
    );
  });
  const held = day.attempts
    .filter((attempt) => attempt.outcome === 'suppressed' && attempt.reason?.startsWith('cap_'))
    .map((attempt) => attempt.requested_at);
  return [...(crossing ? [chargedAt(crossing)] : []), ...held].sort((a, b) => ms(a) - ms(b))[0];
}

const MINUTE = 60_000;

/** P3 as the steering tab draws it, laid onto this day's local midnight. */
function p3Spans(device: GrowspaceDevice, d: Day): Span[] {
  const strategy = device.irrigationStrategy;
  if (!strategy?.enabled) return [];
  const phases = computePhases(
    strategy,
    device.irrigationConfig?.resolvedDayHours ?? 12,
    device.irrigationConfig
  );
  const p3 = phases?.phases.find((phase) => phase.id === 'p3');
  if (!p3 || p3.end <= p3.start) return [];
  const minutes = d.span / MINUTE;
  // A lit day can cross midnight: last night's P3 tail falls in this day too.
  return [-1440, 0]
    .map((shift) => ({ from: p3.start + shift, to: p3.end + shift }))
    .filter(({ from, to }) => to > 0 && from < minutes)
    .map(({ from, to }) => ({
      from: d.pos(d.start + from * MINUTE),
      to: d.pos(d.start + to * MINUTE),
    }));
}

function ticks(d: Day, text: ZoneText) {
  return [0, 6, 12, 18].map((hour) => {
    const instant = d.start + hour * 60 * MINUTE;
    return { at: d.pos(instant), label: text.time(new Date(instant).toISOString()) };
  });
}

function calibration(day: DeliveryAttemptsDay, zoneId: string | null): string {
  const found = day.calibration.zones.find((zone) => zone.zone_id === zoneId);
  if (!found) return 'Not reported';
  const stage = found.stage.charAt(0).toUpperCase() + words(found.stage.slice(1));
  const n = found.evidence_count;
  return `${stage} · ${n} ${n === 1 ? 'sample' : 'samples'}`;
}

function volume(attempt: Attempt): string {
  const status = statusOf(attempt);
  if (status === 'suppressed') return 'Not sent';
  if (attempt.state === 'requested') return 'Starting';
  if (attempt.metered_l !== null && attempt.evidence === 'metered') {
    return `${liters(attempt.metered_l)} metered`;
  }
  if (attempt.estimated_l === null) return 'Not delivered';
  const absence = attempt.meter?.absence;
  return `${liters(attempt.estimated_l)} estimated${absence ? ` · ${words(absence)}` : ''}`;
}

function waited(attempt: Attempt): string {
  if (!attempt.due_at) return '—';
  const minutes = Math.round((ms(attempt.requested_at) - ms(attempt.due_at)) / MINUTE);
  return minutes <= 0 ? 'None' : `${minutes} min after due`;
}

function detailOf(attempt: Attempt, zoneName: string, day: DeliveryAttemptsDay, text: ZoneText) {
  const why = attempt.abort_cause ?? attempt.reason;
  const flow = attempt.flow_rate_ml_per_sec;
  return {
    attemptId: attempt.attempt_id,
    title: `${zoneName} · ${text.time(attempt.requested_at)} · ${kindOf(attempt.trigger)}`,
    status: `${statusLabel(attempt)}${why ? ` · ${REASONS[why] ?? words(why)}` : ''}`,
    facts: [
      { label: 'Volume', value: volume(attempt) },
      { label: 'Charged', value: liters(attempt.charged_l) },
      { label: 'Wait', value: waited(attempt) },
      {
        label: 'Planned',
        value: `${Number(attempt.planned_s.toFixed(1))} s at ${Number(flow.toFixed(2))} mL/s (${liters(plannedLiters(attempt))})`,
      },
      { label: 'Calibration', value: calibration(day, attempt.zone_id) },
    ],
  } satisfies AttemptDetail;
}

function capSoFar(device: GrowspaceDevice, day: DeliveryAttemptsDay, zones: OrderedZone[]) {
  const unit = capUnit(device);
  const charged = chargedByZone(day);
  const parts = zones.map(
    ({ zone, name }) => `${name} ${unit.amount(unit.ofCharge(charged.get(zone.id)))}`
  );
  // A removed zone's charge, or one charged to no zone, still spent the cap.
  const listed = new Set(zones.map(({ zone }) => zone.id));
  const other = [...charged]
    .filter(([zoneId]) => zoneId === null || !listed.has(zoneId))
    .reduce((sum, [, charge]) => sum + unit.ofCharge(charge), 0);
  if (other > 0) parts.push(`Other ${unit.amount(other)}`);
  return `Cap so far: ${parts.join(' · ')}`;
}

/** Pure derivation; `createDayTimelineViewModel` binds it to the dialog's atoms. */
function deriveDayTimeline(
  device: GrowspaceDevice | undefined,
  scope: string | null,
  day: DeliveryAttemptsDay | null,
  selected: string | null,
  now: number,
  text: ZoneText
): DayTimelineViewModel | null {
  const zones = orderedZones(device);
  if (!device || zones.length < 2 || !day || day.growspace_id !== device.deviceId) return null;

  const d = dayOf(day, now);
  const chosen = zones.find(({ zone }) => zone.id === scope) ?? null;
  const shown = chosen ? [chosen] : zones;
  const named = new Map(zones.map((zone) => [zone.zone.id, zone.name]));
  // One scale for every lane, so a bar in one zone compares with the next.
  const scale = Math.max(0, ...day.attempts.map((attempt) => attempt.charged_l));
  const ofZone = (zoneId: string) => day.attempts.filter((a) => a.zone_id === zoneId);

  const lanes = shown.map((zone): TimelineLane => {
    const marks = [
      ...ofZone(zone.zone.id).map((attempt) =>
        attemptMark(attempt, zone.name, d, scale, selected, text)
      ),
      ...claimMarks(device, zone, d, text),
    ].sort((a, b) => a.at - b.at);
    return {
      zoneId: zone.zone.id,
      name: zone.name,
      color: zone.color,
      marks,
      band: laneBand(device, zone, d),
    };
  });

  const picked = day.attempts.find((attempt) => attempt.attempt_id === selected);
  return {
    lanes,
    cap: capLane(device, day, d, chosen, text),
    p3: p3Spans(device, d),
    now: within(d, now) ? d.pos(now) : null,
    ticks: ticks(d, text),
    detail: picked
      ? detailOf(picked, named.get(picked.zone_id ?? '') ?? picked.zone_id ?? 'Drain', day, text)
      : null,
    capSoFar: capSoFar(device, day, zones),
    shots: chosen
      ? ofZone(chosen.zone.id).map((attempt) => ({
          attemptId: attempt.attempt_id,
          time: text.time(attempt.requested_at),
          kind: kindOf(attempt.trigger),
          status: statusLabel(attempt),
          liters: liters(attempt.charged_l),
          selected: attempt.attempt_id === selected,
        }))
      : null,
  };
}

/**
 * Pure factory: device + chosen scope + the day's attempts + the selected
 * attempt + now → the day timeline's render input, or null when there is no
 * timeline to draw: fewer than two zones (ADR-0066 item 8), or no day read.
 */
export function createDayTimelineViewModel(
  $device: ReadableAtom<GrowspaceDevice | undefined>,
  $scope: ReadableAtom<string | null>,
  $day: ReadableAtom<DeliveryAttemptsDay | null>,
  $selected: ReadableAtom<string | null>,
  $now: ReadableAtom<number>,
  text: ZoneText
): ReadableAtom<DayTimelineViewModel | null> {
  return computed([$device, $scope, $day, $selected, $now], (device, scope, day, selected, now) =>
    deriveDayTimeline(device, scope, day, selected, now, text)
  );
}
