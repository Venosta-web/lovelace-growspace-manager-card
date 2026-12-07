import { describe, it, expect } from 'vitest';
import { atom } from 'nanostores';
import { createDayTimelineViewModel, type DayTimelineViewModel } from './day-timeline.viewmodel';
import type { ZoneText } from './zone-scope.viewmodel';
import { createGrowspaceDevice } from '../../../services/types';
import type {
  GrowspaceDevice,
  IrrigationStrategy,
  SerializedIrrigationSupply,
  SerializedIrrigationZone,
} from '../../../services/types';
import {
  DeliveryAttemptsDaySchema,
  type DeliveryAttemptsDay,
} from '../../../slices/irrigation/delivery-attempts';
import { token } from '../../../styles/variables';

// Deterministic formatting: the real dialog formats with the HA locale.
const TEXT: ZoneText = {
  label: (entityId, name) => name ?? entityId,
  time: (iso) => iso.slice(11, 16),
  day: (isoDate) => `day ${isoDate}`,
};

const DATE = '2026-12-04';
const at = (hhmmss: string) => `${DATE}T${hhmmss}+01:00`;
/** Percent of the fixture's 24-hour day at a wall-clock time. */
const pct = (h: number, m = 0, s = 0) =>
  Number((((h * 3600 + m * 60 + s) / 86400) * 100).toFixed(2));
const NOW = Date.parse(at('12:30:00'));

const IDLE: SerializedIrrigationSupply = { open_zone_id: null, claims: [] };

function zone(id: string, order: number, extra: Partial<SerializedIrrigationZone> = {}) {
  return { id, name: `Zone ${order + 1}`, order, ...extra } satisfies SerializedIrrigationZone;
}

const STEERING = { enabled: true } as SerializedIrrigationZone['irrigation_strategy'];
const ZONES = [zone('z1', 0), zone('z2', 1)];

function device(overrides: Partial<GrowspaceDevice> = {}): GrowspaceDevice {
  return createGrowspaceDevice({
    deviceId: 'gs1',
    name: 'Tent',
    irrigationZones: ZONES,
    irrigationSupply: IDLE,
    irrigationConfig: {
      irrigationPumpEntity: 'switch.pump',
      dailyVolumeCapLiters: 3,
      maxCyclesPerDay: 12,
      resolvedDayHours: 12,
    } as GrowspaceDevice['irrigationConfig'],
    irrigationStrategy: {
      enabled: true,
      lightsOnTime: '06:00',
      p0DurationMinutes: 60,
      p2StopBeforeLightsOffMinutes: 120,
      maintenanceDrybackPercent: 3,
    } as IrrigationStrategy,
    ...overrides,
  });
}

type Row = Record<string, unknown>;

/** One attempt in ADR-0055's wire form; every row starts as a clean, closed shot. */
function attempt(id: string, zoneId: string | null, hhmm: string, extra: Row = {}): Row {
  return {
    attempt_id: id,
    growspace_id: 'gs1',
    zone_id: zoneId,
    output: 'switch.pump',
    trigger: 'steering',
    trigger_evidence: {},
    planned_s: 40,
    flow_rate_ml_per_sec: 12.5,
    requested_at: at(`${hhmm}:00`),
    due_at: null,
    on_commanded_at: at(`${hhmm}:00`),
    on_confirmed_at: at(`${hhmm}:01`),
    off_commanded_at: at(`${hhmm}:41`),
    off_confirmed_at: at(`${hhmm}:42`),
    charge_date: DATE,
    state: 'closed',
    outcome: 'completed',
    reason: null,
    abort_cause: null,
    charged_l: 0.5,
    estimated_l: 0.5,
    evidence: 'estimated',
    metered_l: null,
    meter: null,
    supply_metered_l: null,
    supply_meter: null,
    departure: null,
    not_delivered_window: null,
    suppressed_count: 0,
    last_requested_at: null,
    ended_at: null,
    valves: [],
    ...extra,
  };
}

const NOT_SENT = {
  on_commanded_at: null,
  on_confirmed_at: null,
  off_commanded_at: null,
  off_confirmed_at: null,
  charge_date: null,
  charged_l: 0,
  estimated_l: null,
  evidence: null,
};

/**
 * The fixture day: two zones, every kind of mark, and a 3 L cap the charges
 * cross at 12:00:01 — by Zone 1's running shot.
 */
const FIXTURE_ROWS: Row[] = [
  attempt('steer', 'z1', '06:00', {
    due_at: at('05:55:00'),
    charged_l: 0.74,
    estimated_l: 0.6,
    evidence: 'metered',
    metered_l: 0.74,
    meter: { entity_id: 'sensor.z1_total', kind: 'cumulative_total', unit: 'L', absence: null },
    planned_s: 48,
  }),
  attempt('replay', 'z2', '07:00', {
    trigger: 'fallback',
    trigger_evidence: { reference_day: '2026-12-03', reference_attempt_id: 'ref' },
    charged_l: 0.48,
    meter: { entity_id: 'sensor.z2_total', kind: null, unit: null, absence: 'meter_stale' },
  }),
  attempt('manual', 'z1', '08:00', { trigger: 'manual', trigger_evidence: { user_id: 'u' } }),
  attempt('aborted', 'z2', '09:00', {
    outcome: 'aborted',
    abort_cause: 'emergency_stop',
    charged_l: 0.25,
    off_commanded_at: at('09:00:20'),
    off_confirmed_at: at('09:00:21'),
  }),
  attempt('late', 'z2', '10:00', { due_at: at('09:30:00') }),
  attempt('running', 'z1', '12:00', {
    state: 'actuated',
    outcome: null,
    off_commanded_at: null,
    off_confirmed_at: null,
    charged_l: 0.6,
  }),
  // Past the gate, its ON command not yet confirmed: starting, not queued.
  attempt('starting', 'z2', '12:05', {
    state: 'requested',
    outcome: null,
    due_at: at('12:00:00'),
    ...NOT_SENT,
    planned_s: 80,
  }),
  attempt('suppressed', 'z2', '12:20', {
    trigger: 'schedule',
    outcome: 'suppressed',
    reason: 'cap_volume',
    suppressed_count: 3,
    last_requested_at: at('12:25:00'),
    ...NOT_SENT,
  }),
  attempt('drain', null, '11:00', { trigger: 'drain', charged_l: 0, charge_date: null }),
];

function fixtureDay(rows: Row[] = FIXTURE_ROWS, extra: Row = {}): DeliveryAttemptsDay {
  // Parsed through the real schema so the fixture is the wire form (ADR 0031).
  return DeliveryAttemptsDaySchema.parse({
    growspace_id: 'gs1',
    date: DATE,
    starts_at: at('00:00:00'),
    ends_at: '2026-12-05T00:00:00+01:00',
    attempts: rows,
    calibration: {
      zones: [
        { zone_id: 'z1', stage: 'unverified', evidence_count: 1, median_ratio: 1.2, meter: null },
      ],
    },
    ...extra,
  });
}

function vm(
  d: GrowspaceDevice | undefined,
  opts: {
    scope?: string | null;
    day?: DeliveryAttemptsDay | null;
    selected?: string | null;
    now?: number;
  } = {}
): DayTimelineViewModel | null {
  return createDayTimelineViewModel(
    atom(d),
    atom(opts.scope ?? null),
    atom(opts.day === undefined ? fixtureDay() : opts.day),
    atom(opts.selected ?? null),
    atom(opts.now ?? NOW),
    TEXT
  ).get();
}

const marksOf = (model: DayTimelineViewModel, zoneId: string) =>
  model.lanes.find((lane) => lane.zoneId === zoneId)!.marks;
const mark = (model: DayTimelineViewModel, id: string) =>
  model.lanes.flatMap((lane) => lane.marks).find((m) => m.id === id)!;

describe('Day timeline view model', () => {
  it('is absent with one zone, with no day, and with another growspace’s day', () => {
    expect(vm(device({ irrigationZones: [ZONES[0]] }))).toBeNull();
    expect(vm(undefined)).toBeNull();
    expect(vm(device(), { day: null })).toBeNull();
    expect(vm(device(), { day: fixtureDay(FIXTURE_ROWS, { growspace_id: 'other' }) })).toBeNull();
  });

  describe('Whole tent', () => {
    it('draws one lane per zone, in the grower’s order and colours', () => {
      const model = vm(device())!;
      expect(model.lanes.map(({ zoneId, name, color }) => ({ zoneId, name, color }))).toEqual([
        { zoneId: 'z1', name: 'Zone 1', color: token['--series-1'] },
        { zoneId: 'z2', name: 'Zone 2', color: token['--series-2'] },
      ]);
      expect(marksOf(model, 'z1').map((m) => m.id)).toEqual(['steer', 'manual', 'running']);
      expect(marksOf(model, 'z2').map((m) => m.id)).toEqual([
        'replay',
        'aborted',
        'late',
        'starting',
        'suppressed',
      ]);
    });

    it('draws a drain in no lane: it belongs to no zone', () => {
      const model = vm(device())!;
      expect(model.lanes.flatMap((lane) => lane.marks).some((m) => m.id === 'drain')).toBe(false);
    });

    it('has no shot list: that is a zone’s', () => {
      expect(vm(device())!.shots).toBeNull();
    });
  });

  describe('mark encoding', () => {
    const model = vm(device())!;

    it('sizes a bar by the litres charged, on one scale for every lane', () => {
      // The tallest mark is Zone 1's 0.74 L; heights compare across lanes.
      expect(mark(model, 'steer').height).toBe(100);
      expect(mark(model, 'replay').height).toBe(Number(((0.48 / 0.74) * 100).toFixed(2)));
      expect(mark(model, 'aborted').height).toBe(Number(((0.25 / 0.74) * 100).toFixed(2)));
      expect(mark(model, 'starting').height).toBe(0);
      expect(mark(model, 'suppressed').height).toBe(0);
    });

    it('encodes each attempt’s state', () => {
      expect(mark(model, 'steer').status).toBe('delivered');
      // Queued is a Supply Claim waiting for the pump (below); an attempt has left the queue.
      expect(mark(model, 'starting').status).toBe('running');
      expect(mark(model, 'running').status).toBe('running');
      expect(mark(model, 'aborted').status).toBe('aborted');
      expect(mark(model, 'suppressed').status).toBe('suppressed');
    });

    it('reads a shot cut short as aborted, and an unknown outcome as delivered', () => {
      const rows = [
        attempt('interrupted', 'z1', '06:00', { outcome: 'interrupted', ended_at: at('06:00:30') }),
        attempt('not-delivered', 'z1', '07:00', { outcome: 'not_delivered', charged_l: 0 }),
        attempt('future', 'z1', '08:00', { outcome: 'something_new' }),
      ];
      const model2 = vm(device(), { day: fixtureDay(rows) })!;
      expect(marksOf(model2, 'z1').map((m) => m.status)).toEqual([
        'aborted',
        'aborted',
        'delivered',
      ]);
    });

    it('stripes a replay shot and letters a Manual Run', () => {
      expect(mark(model, 'replay')).toMatchObject({ replay: true, manual: false });
      expect(mark(model, 'manual')).toMatchObject({ replay: false, manual: true });
      expect(mark(model, 'steer')).toMatchObject({ replay: false, manual: false });
    });

    it('places a shot where the pump ran, as wide as it ran', () => {
      expect(mark(model, 'steer').at).toBe(pct(6, 0, 1));
      expect(mark(model, 'steer').width).toBeCloseTo(pct(6, 0, 42) - pct(6, 0, 1), 1);
      // A shot still running reaches now.
      expect(mark(model, 'running').width).toBeCloseTo(pct(12, 30) - pct(12, 0, 1), 1);
    });

    it('places a request never sent where it was asked', () => {
      expect(mark(model, 'suppressed').at).toBe(pct(12, 20));
      expect(mark(model, 'starting').at).toBe(pct(12, 5));
    });

    it('underlines the wait from due to the gate', () => {
      expect(mark(model, 'steer').wait).toEqual({ from: pct(5, 55), to: pct(6) });
      expect(mark(model, 'late').wait).toEqual({ from: pct(9, 30), to: pct(10) });
      // A request with no due time waited for nothing.
      expect(mark(model, 'manual').wait).toBeNull();
    });

    it('underlines no wait for a request gated before it fell due', () => {
      const early = [attempt('early', 'z1', '06:00', { due_at: at('06:10:00') })];
      expect(mark(vm(device(), { day: fixtureDay(early) })!, 'early').wait).toBeNull();
    });

    it('names every mark for a screen reader', () => {
      expect(mark(model, 'steer').label).toBe('Zone 1, 06:00, steering shot, delivered, 0.74 L');
      expect(mark(model, 'replay').label).toBe('Zone 2, 07:00, replay shot, delivered, 0.48 L');
      expect(mark(model, 'manual').label).toBe('Zone 1, 08:00, Manual Run, delivered, 0.5 L');
      expect(mark(model, 'suppressed').label).toBe(
        'Zone 2, 12:20, scheduled shot, suppressed ×3, 0 L'
      );
    });
  });

  describe('a queued claim not yet at the gate', () => {
    const waiting = device({
      irrigationSupply: {
        open_zone_id: 'z1',
        claims: [{ zone_id: 'z2', due_at: at('12:10:00'), source: 'manual' }],
      },
    });

    it('waits for nothing before it falls due', () => {
      const ahead = device({
        irrigationSupply: {
          open_zone_id: 'z1',
          claims: [{ zone_id: 'z2', due_at: at('13:00:00'), source: 'steering' }],
        },
      });
      const claim = vm(ahead)!.lanes[1].marks.find((m) => m.attemptId === null)!;
      expect(claim).toMatchObject({ at: pct(13), wait: null, manual: false });
    });

    it('is a hollow mark at its due time, waiting until now', () => {
      const claim = vm(waiting)!.lanes[1].marks.find((m) => m.attemptId === null)!;
      expect(claim).toMatchObject({
        status: 'queued',
        manual: true,
        at: pct(12, 10),
        wait: { from: pct(12, 10), to: pct(12, 30) },
        label: 'Zone 2, 12:10, Manual Run, queued',
      });
    });
  });

  describe('the cap lane', () => {
    it('steps the cumulative charge in the order the pump charged it', () => {
      const { cap } = vm(device())!;
      // 0.74 + 0.48 + 0.5 + 0.25 + 0.5 + 0.6 = 3.07 L, on a 3.07 L scale.
      const scale = 3.07;
      expect(cap.total.map((p) => p.at)).toEqual([
        0,
        pct(6, 0, 1),
        pct(7, 0, 1),
        pct(8, 0, 1),
        pct(9, 0, 1),
        pct(10, 0, 1),
        pct(12, 0, 1),
      ]);
      expect(cap.total.map((p) => p.y)).toEqual(
        [0, 0.74, 1.22, 1.72, 1.97, 2.47, 3.07].map((v) => Number((v / scale).toFixed(4)))
      );
      expect(cap.share).toBeNull();
    });

    it('draws the cap as a line and says when it was reached', () => {
      const { cap } = vm(device())!;
      expect(cap.line).toEqual({ y: Number((3 / 3.07).toFixed(4)), label: 'Cap 3 L' });
      expect(cap.reached).toEqual({ at: pct(12, 0, 1), label: 'cap reached 12:00' });
    });

    it('says when the cycle limit ran out first, with a volume cap too', () => {
      const both = device({
        irrigationConfig: {
          irrigationPumpEntity: 'switch.pump',
          dailyVolumeCapLiters: 10,
          maxCyclesPerDay: 3,
          resolvedDayHours: 12,
        } as GrowspaceDevice['irrigationConfig'],
      });
      // The third charge, Zone 1's Manual Run, uses the last cycle.
      const { cap } = vm(both)!;
      expect(cap.line).toEqual({ y: 1, label: 'Cap 10 L' });
      expect(cap.reached).toEqual({ at: pct(8, 0, 1), label: 'cap reached 08:00' });
    });

    it('takes the earliest cap suppression, whatever the row order', () => {
      const rows = [
        attempt('later', 'z1', '11:00', {
          outcome: 'suppressed',
          reason: 'cap_volume',
          ...NOT_SENT,
        }),
        attempt('earlier', 'z2', '10:00', {
          outcome: 'suppressed',
          reason: 'cap_cycles',
          ...NOT_SENT,
        }),
      ];
      expect(vm(device(), { day: fixtureDay(rows) })!.cap.reached).toEqual({
        at: pct(10),
        label: 'cap reached 10:00',
      });
    });

    it('takes the controller’s own cap suppression when it came first', () => {
      // A shot that would cross the cap is held before the total meets it.
      const rows = FIXTURE_ROWS.map((row) =>
        row.attempt_id === 'suppressed' ? { ...row, requested_at: at('11:00:00') } : row
      ).filter((row) => row.attempt_id !== 'running');
      const { cap } = vm(device(), { day: fixtureDay(rows) })!;
      expect(cap.reached).toEqual({ at: pct(11), label: 'cap reached 11:00' });
    });

    it('is not reached under the cap', () => {
      const rows = FIXTURE_ROWS.filter((r) => r.attempt_id !== 'running' && r.reason === null);
      expect(vm(device(), { day: fixtureDay(rows) })!.cap.reached).toBeNull();
    });

    it('counts cycles when the cycle limit is the only cap', () => {
      const cycles = device({
        irrigationConfig: {
          irrigationPumpEntity: 'switch.pump',
          dailyVolumeCapLiters: null,
          maxCyclesPerDay: 6,
          resolvedDayHours: 12,
        } as GrowspaceDevice['irrigationConfig'],
      });
      const { cap } = vm(cycles)!;
      expect(cap.line).toEqual({ y: 1, label: 'Cap 6 cycles' });
      expect(cap.total.slice(-1)[0].y).toBe(1);
      expect(cap.reached).toEqual({ at: pct(12, 0, 1), label: 'cap reached 12:00' });
    });

    it('has no cap line with no cap, scaled to the day', () => {
      const uncapped = device({
        irrigationConfig: {
          irrigationPumpEntity: 'switch.pump',
          resolvedDayHours: 12,
        } as GrowspaceDevice['irrigationConfig'],
      });
      const { cap } = vm(uncapped)!;
      expect(cap.line).toBeNull();
      expect(cap.total.slice(-1)[0].y).toBe(1);
      // The controller's own cap hold still says when one was reached.
      expect(cap.reached).toEqual({ at: pct(12, 20), label: 'cap reached 12:20' });
      const unheld = FIXTURE_ROWS.filter((row) => row.reason === null);
      expect(vm(uncapped, { day: fixtureDay(unheld) })!.cap.reached).toBeNull();
    });

    it('is flat on a day nothing was charged', () => {
      const { cap } = vm(device(), { day: fixtureDay([]) })!;
      expect(cap.total).toEqual([{ at: 0, y: 0 }]);
      expect(cap.line).toEqual({ y: 1, label: 'Cap 3 L' });
    });
  });

  describe('the day around the marks', () => {
    it('shades P3, from its start to lights-off', () => {
      // Lights 06:00–18:00 with a 120-minute P2 stop: P3 runs 16:00–18:00.
      expect(vm(device())!.p3).toEqual([{ from: pct(16), to: pct(18) }]);
    });

    it('shades a P3 that ran past midnight where it falls in the day', () => {
      const late = device({
        irrigationStrategy: {
          ...device().irrigationStrategy!,
          lightsOnTime: '18:00',
        } as IrrigationStrategy,
      });
      // Lights 18:00–06:00 with a 120-minute P2 stop: last night's P3 ends at 06:00.
      expect(vm(late)!.p3).toEqual([{ from: pct(4), to: pct(6) }]);
    });

    it('shades nothing without crop steering', () => {
      const plain = device({
        irrigationStrategy: { ...device().irrigationStrategy!, enabled: false },
      });
      expect(vm(plain)!.p3).toEqual([]);
    });

    it('marks now, and not on another day', () => {
      expect(vm(device())!.now).toBe(pct(12, 30));
      expect(vm(device(), { now: Date.parse('2026-12-06T10:00:00+01:00') })!.now).toBeNull();
    });

    it('labels the hours of the day', () => {
      expect(vm(device())!.ticks.map((t) => t.at)).toEqual([0, 25, 50, 75]);
    });

    it('hatches a holding lane and tints a replaying one, from since until now', () => {
      const troubled = device({
        irrigationZones: [
          zone('z1', 0, {
            irrigation_strategy: STEERING,
            degraded_control: { cause: 'stale', since: at('09:10:00') },
          }),
          zone('z2', 1, {
            degraded_control: { cause: 'probe_unresponsive', since: '2026-12-03T22:00:00+01:00' },
            fallback: { reference_day: '2026-12-02', cause: 'probe_unresponsive', shots_left: [] },
          }),
        ],
      });
      const model = vm(troubled)!;
      expect(model.lanes[0].band).toEqual({ kind: 'holding', from: pct(9, 10), to: pct(12, 30) });
      // Since yesterday: the band starts with the day.
      expect(model.lanes[1].band).toEqual({ kind: 'replaying', from: 0, to: pct(12, 30) });
      expect(vm(device())!.lanes[0].band).toBeNull();
    });
  });

  describe('selection', () => {
    it('says who spent the cap with nothing selected', () => {
      const model = vm(device())!;
      expect(model.detail).toBeNull();
      expect(model.capSoFar).toBe('Cap so far: Zone 1 1.84 L · Zone 2 1.23 L');
    });

    it('marks the selected attempt and details it', () => {
      const model = vm(device(), { selected: 'steer' })!;
      expect(mark(model, 'steer').selected).toBe(true);
      expect(mark(model, 'replay').selected).toBe(false);
      expect(model.detail).toEqual({
        attemptId: 'steer',
        title: 'Zone 1 · 06:00 · steering shot',
        status: 'Delivered',
        facts: [
          { label: 'Volume', value: '0.74 L metered' },
          { label: 'Charged', value: '0.74 L' },
          { label: 'Wait', value: '5 min after due' },
          { label: 'Planned', value: '48 s at 12.5 mL/s (0.6 L)' },
          { label: 'Calibration', value: 'Unverified · 1 sample' },
        ],
      });
    });

    it('says an estimate is one, and why the meter could not say', () => {
      const facts = vm(device(), { selected: 'replay' })!.detail!.facts;
      expect(facts[0]).toEqual({ label: 'Volume', value: '0.5 L estimated · meter stale' });
      expect(facts[2]).toEqual({ label: 'Wait', value: '—' });
      expect(facts[4]).toEqual({ label: 'Calibration', value: 'Not reported' });
    });

    it('says a shot past the gate is starting', () => {
      const detail = vm(device(), { selected: 'starting' })!.detail!;
      expect(detail.status).toBe('Starting');
      expect(detail.facts[0]).toEqual({ label: 'Volume', value: 'Starting' });
      expect(detail.facts[2]).toEqual({ label: 'Wait', value: '5 min after due' });
    });

    it('names a removed zone’s attempt by its zone', () => {
      const removed = vm(device({ irrigationZones: ZONES }), {
        day: fixtureDay([attempt('old', 'z9', '06:00')]),
        selected: 'old',
      })!;
      expect(removed.detail!.title).toBe('z9 · 06:00 · steering shot');
    });

    it('says why an attempt did not deliver', () => {
      expect(vm(device(), { selected: 'aborted' })!.detail!.status).toBe(
        'Aborted · emergency stop'
      );
      const suppressed = vm(device(), { selected: 'suppressed' })!.detail!;
      expect(suppressed.status).toBe('Suppressed ×3 · daily volume cap');
      expect(suppressed.facts[0]).toEqual({ label: 'Volume', value: 'Not sent' });
    });

    it('selects nothing for an id the day no longer holds', () => {
      const model = vm(device(), { selected: 'gone' })!;
      expect(model.detail).toBeNull();
      expect(model.capSoFar).not.toBeNull();
    });
  });

  describe('a zone’s scope', () => {
    const model = vm(device(), { scope: 'z2' })!;

    it('shows its own lane only', () => {
      expect(model.lanes.map((lane) => lane.zoneId)).toEqual(['z2']);
    });

    it('shows the whole tent’s charge with this zone’s share in its colour', () => {
      expect(model.cap.total.slice(-1)[0].y).toBe(1);
      expect(model.cap.share).toEqual({
        color: token['--series-2'],
        points: [
          { at: 0, y: 0 },
          { at: pct(7, 0, 1), y: Number((0.48 / 3.07).toFixed(4)) },
          { at: pct(9, 0, 1), y: Number((0.73 / 3.07).toFixed(4)) },
          { at: pct(10, 0, 1), y: Number((1.23 / 3.07).toFixed(4)) },
        ],
      });
    });

    it('lists its shots underneath, oldest first', () => {
      const shot = (
        attemptId: string,
        time: string,
        kind: string,
        status: string,
        liters: string
      ) => ({ attemptId, time, kind, status, liters, selected: false });
      expect(model.shots).toEqual([
        shot('replay', '07:00', 'replay shot', 'Delivered', '0.48 L'),
        shot('aborted', '09:00', 'steering shot', 'Aborted', '0.25 L'),
        shot('late', '10:00', 'steering shot', 'Delivered', '0.5 L'),
        shot('starting', '12:05', 'steering shot', 'Starting', '0 L'),
        shot('suppressed', '12:20', 'scheduled shot', 'Suppressed ×3', '0 L'),
      ]);
    });
  });
});
