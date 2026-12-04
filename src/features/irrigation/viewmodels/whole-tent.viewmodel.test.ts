import { describe, it, expect } from 'vitest';
import { atom } from 'nanostores';
import { createWholeTentViewModel } from './whole-tent.viewmodel';
import type { ZoneText } from './zone-scope.viewmodel';
import { createGrowspaceDevice } from '../../../services/types';
import type {
  GrowspaceDevice,
  SerializedIrrigationSupply,
  SerializedIrrigationZone,
} from '../../../services/types';
import type { DeliveryAttemptsDay } from '../../../slices/irrigation/delivery-attempts';
import { token } from '../../../styles/variables';

// Deterministic formatting: the real dialog formats with the HA locale.
const TEXT: ZoneText = {
  label: (entityId, name) => name ?? entityId,
  time: (iso) => iso.slice(11, 16),
  day: (isoDate) => `day ${isoDate}`,
};

const IDLE: SerializedIrrigationSupply = { open_zone_id: null, claims: [] };

function zone(id: string, order: number, extra: Partial<SerializedIrrigationZone> = {}) {
  return {
    id,
    name: `Zone ${order + 1}`,
    order,
    vwc: 41.25,
    active_steering_phase: 'p2',
    ...extra,
  } satisfies SerializedIrrigationZone;
}

const ZONES = [zone('z1', 0), zone('z2', 1, { vwc: 38, active_steering_phase: 'p1' })];

function device(overrides: Partial<GrowspaceDevice> = {}): GrowspaceDevice {
  return createGrowspaceDevice({
    deviceId: 'gs1',
    name: 'Tent',
    irrigationZones: ZONES,
    irrigationSupply: IDLE,
    volumeDispensedToday: 0,
    cyclesToday: 0,
    irrigationConfig: {
      irrigationPumpEntity: 'switch.pump',
      dailyVolumeCapLiters: 10,
      maxCyclesPerDay: 12,
    } as GrowspaceDevice['irrigationConfig'],
    ...overrides,
  });
}

/** A day of charged attempts: [zone, litres] each, all charged today. */
function day(charges: [string | null, number][], date = '2026-12-04'): DeliveryAttemptsDay {
  return {
    growspace_id: 'gs1',
    date,
    starts_at: `${date}T00:00:00+01:00`,
    ends_at: `${date}T23:59:59+01:00`,
    attempts: charges.map(
      ([zoneId, liters], i) =>
        ({
          attempt_id: `a${i}`,
          zone_id: zoneId,
          charge_date: date,
          charged_l: liters,
        }) as DeliveryAttemptsDay['attempts'][number]
    ),
    calibration: { zones: [] },
  };
}

function vm(
  d: GrowspaceDevice | undefined,
  opts: { scope?: string | null; day?: DeliveryAttemptsDay | null; capHeld?: boolean } = {}
) {
  return createWholeTentViewModel(
    atom(d),
    atom(opts.scope ?? null),
    atom(opts.day ?? null),
    atom(opts.capHeld ?? false),
    TEXT
  ).get();
}

describe('Whole-tent view model', () => {
  it('is absent with one zone, and on a zone scope', () => {
    expect(vm(device({ irrigationZones: [ZONES[0]] }))).toBeNull();
    expect(vm(device(), { scope: 'z2' })).toBeNull();
    expect(vm(undefined)).toBeNull();
  });

  it('reads as Whole tent when the chosen zone has gone', () => {
    expect(vm(device(), { scope: 'gone' })).not.toBeNull();
  });

  describe('idle', () => {
    it('says the pump is idle with nothing waiting', () => {
      const { pump } = vm(device())!;
      expect(pump.state).toEqual({ kind: 'idle', label: 'Idle', color: null });
      expect(pump.next).toBeNull();
      expect(pump.waiting).toBe(0);
      expect(pump.capReached).toBe(false);
    });

    it('shows the meter toward the cap with nothing dispensed', () => {
      const { pump } = vm(device(), { day: day([]) })!;
      expect(pump.meter.label).toBe('Toward daily cap 0 / 10 L · 0 / 12 cycles');
      expect(pump.meter.segments).toEqual([]);
    });
  });

  describe('running with a queue', () => {
    const running = device({
      irrigationSupply: {
        open_zone_id: 'z1',
        claims: [
          { zone_id: 'z2', due_at: '2026-12-04T09:10:00+01:00', source: 'steering' },
          { zone_id: 'z1', due_at: '2026-12-04T09:40:00+01:00', source: 'schedule' },
        ],
      },
      volumeDispensedToday: 2.5,
      cyclesToday: 3,
    });

    it('names the open zone in its colour', () => {
      expect(vm(running)!.pump.state).toEqual({
        kind: 'watering',
        label: 'Watering Zone 1',
        color: token['--series-1'],
      });
    });

    it('names the next Supply Claim with its due time, and how many wait behind it', () => {
      const { pump } = vm(running)!;
      expect(pump.next).toEqual({
        zoneId: 'z2',
        zoneName: 'Zone 2',
        color: token['--series-2'],
        due: '09:10',
        manual: false,
      });
      expect(pump.waiting).toBe(1);
    });

    it('marks a Manual Run at the front', () => {
      const manual = device({
        irrigationSupply: {
          open_zone_id: null,
          claims: [{ zone_id: 'z2', due_at: '2026-12-04T09:12:00+01:00', source: 'manual' }],
        },
      });
      expect(vm(manual)!.pump.next).toMatchObject({ zoneId: 'z2', manual: true });
    });

    it('stacks the meter by zone colour from the day’s charges', () => {
      const { pump } = vm(running, {
        day: day([
          ['z1', 1.5],
          ['z2', 0.5],
          ['z1', 0.5],
        ]),
      })!;
      expect(pump.meter.label).toBe('Toward daily cap 2.5 / 10 L · 3 / 12 cycles');
      expect(pump.meter.segments).toEqual([
        { key: 'z1', label: 'Zone 1', color: token['--series-1'], amount: '2 L', width: 20 },
        { key: 'z2', label: 'Zone 2', color: token['--series-2'], amount: '0.5 L', width: 5 },
      ]);
    });

    it('lists each zone with its phase, VWC, litres today and status', () => {
      const { zones } = vm(running, {
        day: day([
          ['z1', 2],
          ['z2', 0.5],
        ]),
      })!;
      expect(zones).toEqual([
        {
          zoneId: 'z1',
          name: 'Zone 1',
          color: token['--series-1'],
          phase: 'P2',
          vwc: '41.3%',
          litersToday: '2 L',
          headline: expect.objectContaining({ kind: 'watering', label: 'Watering now' }),
        },
        {
          zoneId: 'z2',
          name: 'Zone 2',
          color: token['--series-2'],
          phase: 'P1',
          vwc: '38%',
          litersToday: '0.5 L',
          headline: expect.objectContaining({ kind: 'queued', label: 'Waiting for pump' }),
        },
      ]);
    });
  });

  describe('cap reached', () => {
    const capped = device({ volumeDispensedToday: 10, cyclesToday: 7 });

    it('says the cap is reached when the dispensed volume meets it', () => {
      const { pump } = vm(capped, {
        day: day([
          ['z1', 6],
          ['z2', 4],
        ]),
      })!;
      expect(pump.capReached).toBe(true);
      expect(pump.meter.label).toBe('Toward daily cap 10 / 10 L · 7 / 12 cycles');
      expect(pump.meter.segments.map((s) => s.width)).toEqual([60, 40]);
    });

    it('says the cap is reached when the cycle limit is', () => {
      expect(vm(device({ cyclesToday: 12 }))!.pump.capReached).toBe(true);
    });

    it('believes the controller holding on the cap below the line', () => {
      // The volume cap holds a shot that would cross it, before the total does.
      const { pump } = vm(device({ volumeDispensedToday: 9.8 }), { capHeld: true })!;
      expect(pump.capReached).toBe(true);
    });

    it('never stamps the cap on a zone', () => {
      const { zones } = vm(capped, { capHeld: true })!;
      expect(zones.map((z) => z.headline.kind)).toEqual(['steering', 'steering']);
    });

    it('keeps the bar within its track when the total overshoots the cap', () => {
      const over = device({ volumeDispensedToday: 12.5 });
      const { pump } = vm(over, {
        day: day([
          ['z1', 10],
          ['z2', 2.5],
        ]),
      })!;
      expect(pump.meter.segments.map((s) => s.width)).toEqual([80, 20]);
    });
  });

  it('reads the supply only from the payload: an older backend’s is unknown, not idle', () => {
    const { pump } = vm(
      device({
        irrigationSupply: undefined,
        irrigationZones: [zone('z1', 0, { state: 'running' }), ZONES[1]],
      })
    )!;
    expect(pump.state).toEqual({ kind: 'unknown', label: 'Not reported', color: null });
    expect(pump.next).toBeNull();
  });

  it('names a zone the supply serves that the zones array does not carry by its id', () => {
    const { pump } = vm(device({ irrigationSupply: { open_zone_id: 'z9', claims: [] } }))!;
    expect(pump.state).toMatchObject({ kind: 'watering', label: 'Watering z9' });
  });

  describe('before the day is read', () => {
    it('shows the total unstacked and no litres per zone', () => {
      const { pump, zones } = vm(device({ volumeDispensedToday: 2.5, cyclesToday: 3 }))!;
      expect(pump.meter.segments).toEqual([
        { key: 'other', label: 'Not itemised', color: null, amount: '2.5 L', width: 25 },
      ]);
      expect(zones.map((z) => z.litersToday)).toEqual(['—', '—']);
    });
  });

  it('keeps a charge no listed zone owns as its own segment', () => {
    const { pump, zones } = vm(device({ volumeDispensedToday: 3 }), {
      day: day([
        ['z1', 2],
        ['removed-zone', 1],
      ]),
    })!;
    expect(pump.meter.segments.map((s) => [s.key, s.amount])).toEqual([
      ['z1', '2 L'],
      ['other', '1 L'],
    ]);
    expect(zones.map((z) => z.litersToday)).toEqual(['2 L', '0 L']);
  });

  it('stacks cycles when only the cycle limit is set', () => {
    const cyclesOnly = device({
      cyclesToday: 3,
      volumeDispensedToday: 1.2,
      irrigationConfig: {
        irrigationPumpEntity: 'switch.pump',
        dailyVolumeCapLiters: null,
        maxCyclesPerDay: 10,
      } as GrowspaceDevice['irrigationConfig'],
    });
    const { pump } = vm(cyclesOnly, {
      day: day([
        ['z1', 0.4],
        ['z1', 0.4],
        ['z2', 0.4],
      ]),
    })!;
    expect(pump.meter.label).toBe('Toward daily cap 3 / 10 cycles');
    expect(pump.meter.segments.map((s) => [s.key, s.amount, s.width])).toEqual([
      ['z1', '2 cycles', 20],
      ['z2', '1 cycle', 10],
    ]);
  });

  it('shares out the day when no cap is set', () => {
    const uncapped = device({
      volumeDispensedToday: 4,
      irrigationConfig: {
        irrigationPumpEntity: 'switch.pump',
        dailyVolumeCapLiters: null,
        maxCyclesPerDay: null,
      } as GrowspaceDevice['irrigationConfig'],
    });
    const { pump } = vm(uncapped, {
      day: day([
        ['z1', 3],
        ['z2', 1],
      ]),
    })!;
    expect(pump.meter.label).toBe('Dispensed today');
    expect(pump.capReached).toBe(false);
    expect(pump.meter.segments.map((s) => s.width)).toEqual([75, 25]);
  });

  it('keeps the stack within its track when the day runs ahead of the totals', () => {
    // A shot charged after the payload was built is in the day, not the total yet.
    const { pump } = vm(device({ volumeDispensedToday: 9 }), {
      day: day([
        ['z1', 8],
        ['z2', 4],
      ]),
    })!;
    const widths = pump.meter.segments.map((s) => s.width);
    expect(widths.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(100);
    expect(widths).toEqual([66.67, 33.33]);
  });

  it('ignores a day read for another growspace', () => {
    const other = { ...day([['z1', 2]]), growspace_id: 'gs2' };
    const { zones } = vm(device({ volumeDispensedToday: 2 }), { day: other })!;
    expect(zones.map((z) => z.litersToday)).toEqual(['—', '—']);
  });
});
