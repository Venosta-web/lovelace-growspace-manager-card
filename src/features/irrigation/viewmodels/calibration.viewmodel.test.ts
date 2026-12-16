import { describe, it, expect } from 'vitest';
import { atom } from 'nanostores';
import { createCalibrationViewModel } from './calibration.viewmodel';
import { confidenceLabel, type ZoneText } from './zone-scope.viewmodel';
import { createGrowspaceDevice } from '../../../services/types';
import type { GrowspaceDevice, SerializedIrrigationZone } from '../../../services/types';
import type {
  Calibration,
  CalibrationZone,
  TankPumpDisagreement,
} from '../../../slices/irrigation/calibration';

// Deterministic formatting: the real dialog formats with the HA locale.
const TEXT: ZoneText = {
  label: (entityId, name) => name ?? entityId.replace('sensor.', 'Meter '),
  time: (iso) => iso.slice(11, 16),
  day: (isoDate) => `day ${isoDate}`,
};

const zone = (id: string, name: string, order: number): SerializedIrrigationZone => ({
  id,
  name,
  order,
});

const TWO_ZONES = [zone('north', 'North bench', 0), zone('south', 'South bench', 1)];

function stage(zoneId: string, over: Partial<CalibrationZone> = {}): CalibrationZone {
  return {
    zone_id: zoneId,
    stage: 'verified',
    evidence_count: 5,
    median_ratio: 1.02,
    meter: 'sensor.zone_flow',
    ...over,
  };
}

const NO_TANK: TankPumpDisagreement = {
  state: 'no_tank',
  raised_on: null,
  message: null,
  days: [],
};

function device(calibration: Calibration | undefined, zones = TWO_ZONES): GrowspaceDevice {
  return createGrowspaceDevice({
    deviceId: 'gs1',
    name: 'Tent',
    irrigationZones: zones,
    calibration,
  });
}

function vm(d: GrowspaceDevice | undefined, scope: string | null = null) {
  return createCalibrationViewModel(atom(d), atom(scope), TEXT).get();
}

describe('createCalibrationViewModel — absent and empty', () => {
  it('shows nothing when the backend predates the calibration block', () => {
    expect(vm(device(undefined))).toBeNull();
  });

  it('shows nothing with no meter and no tank to compare against', () => {
    const d = device({
      zones: [
        stage('north', { stage: 'unverified', evidence_count: 0, median_ratio: null, meter: null }),
      ],
      tank_pump_disagreement: NO_TANK,
      unattributed_flow: [],
    });
    expect(vm(d)).toBeNull();
  });

  it("leaves a zone's scope to that zone's own status card", () => {
    const d = device({ zones: [stage('north')], tank_pump_disagreement: NO_TANK });
    expect(vm(d, 'north')).toBeNull();
    expect(vm(d, null)).not.toBeNull();
  });
});

describe('createCalibrationViewModel — Calibration Confidence per zone', () => {
  it('reads a Verified zone with its evidence, its meter and how far the meter sits', () => {
    const view = vm(device({ zones: [stage('north')], tank_pump_disagreement: NO_TANK }))!;
    expect(view.zones).toEqual([
      {
        zoneId: 'north',
        name: 'North bench',
        label: 'Verified · 5 samples',
        tone: null,
        detail: 'Meter zone_flow reads 2% more than the estimate',
      },
    ]);
    expect(view.repairs).toBe(false);
  });

  it('flags a Disputed zone and points to its Calibration Proposal in Repairs', () => {
    const view = vm(
      device({
        zones: [stage('north', { stage: 'disputed', evidence_count: 6, median_ratio: 0.7 })],
      })
    )!;
    expect(view.zones[0]).toMatchObject({
      label: 'Disputed · 6 samples',
      tone: 'warning',
      detail: 'Meter zone_flow reads 30% less than the estimate',
    });
    expect(view.repairs).toBe(true);
  });

  it('says an Unverified zone has no meter when none sees it', () => {
    const view = vm(
      device({
        zones: [
          stage('north'),
          stage('south', {
            stage: 'unverified',
            evidence_count: 0,
            median_ratio: null,
            meter: null,
          }),
        ],
      })
    )!;
    expect(view.zones[1]).toMatchObject({
      label: 'Unverified · 0 samples',
      tone: null,
      detail: 'No meter sees this zone',
    });
  });

  it('says an Unverified zone with a meter is still gathering samples', () => {
    const view = vm(
      device({
        zones: [stage('north', { stage: 'unverified', evidence_count: 2, median_ratio: null })],
      })
    )!;
    expect(view.zones[0]).toMatchObject({
      label: 'Unverified · 2 samples',
      detail: 'Meter zone_flow has read too few shots to judge',
    });
  });

  it('names no zone while the implicit zone is the only one', () => {
    const view = vm(device({ zones: [stage('default')] }, [zone('default', 'Default', 0)]))!;
    expect(view.zones[0].name).toBeNull();
  });

  it('formats a stage the card does not know yet rather than dropping it', () => {
    expect(confidenceLabel(stage('north', { stage: 'under_review', evidence_count: 1 }))).toBe(
      'Under review · 1 sample'
    );
  });
});

describe('createCalibrationViewModel — Tank–Pump Disagreement', () => {
  const raised: TankPumpDisagreement = {
    state: 'raised',
    raised_on: '2026-08-10',
    message: 'The tank dropped 12.4 L yesterday; the pump delivered 8.1 L (35% less).',
    days: [
      {
        date: '2026-08-07',
        tank_drop_l: 1.2,
        hand_watering_l: 0,
        pump_l: 0,
        verdict: 'no_attempt',
      },
      {
        date: '2026-08-08',
        tank_drop_l: 3.4,
        hand_watering_l: 0,
        pump_l: 8,
        verdict: 'tank_unknown',
      },
      {
        date: '2026-08-09',
        tank_drop_l: 14.4,
        hand_watering_l: 2,
        pump_l: 8.1,
        verdict: 'disagrees',
      },
      { date: '2026-08-10', tank_drop_l: 9.8, hand_watering_l: 0, pump_l: 9.5, verdict: 'agrees' },
    ],
  };

  it('says a raised disagreement with its sentence and its last days, newest first', () => {
    const view = vm(device({ tank_pump_disagreement: raised }))!;
    expect(view.disagreement).toEqual({
      label: 'Raised on day 2026-08-10',
      tone: 'warning',
      sentence: raised.message,
      days: [
        {
          date: '2026-08-10',
          day: 'day 2026-08-10',
          tank: '9.8 L',
          pump: '9.5 L',
          handWatering: null,
          verdict: 'Agrees',
          tone: null,
        },
        {
          date: '2026-08-09',
          day: 'day 2026-08-09',
          tank: '14.4 L',
          pump: '8.1 L',
          handWatering: '2 L',
          verdict: 'Disagrees',
          tone: 'warning',
        },
        {
          date: '2026-08-08',
          day: 'day 2026-08-08',
          tank: '3.4 L',
          pump: '8 L',
          handWatering: null,
          verdict: 'Not counted: tank unread',
          tone: null,
        },
        {
          date: '2026-08-07',
          day: 'day 2026-08-07',
          tank: '1.2 L',
          pump: '0 L',
          handWatering: null,
          verdict: 'Not counted: no pump run',
          tone: null,
        },
      ],
    });
  });

  it('says a clear signal plainly', () => {
    const view = vm(
      device({
        tank_pump_disagreement: { ...raised, state: 'clear', raised_on: null, message: null },
      })
    )!;
    expect(view.disagreement).toMatchObject({ label: 'Clear', tone: null, sentence: null });
  });

  it('has no disagreement to show without a tank that has a volume', () => {
    const view = vm(device({ zones: [stage('north')], tank_pump_disagreement: NO_TANK }))!;
    expect(view.disagreement).toBeNull();
  });

  it('shows the disagreement from a backend that sends no zones yet', () => {
    const view = vm(device({ tank_pump_disagreement: raised }))!;
    expect(view.zones).toEqual([]);
    expect(view.disagreement?.label).toBe('Raised on day 2026-08-10');
  });
});

describe('createCalibrationViewModel — Unattributed Flow', () => {
  it("lists each meter's water outside every window, by day and in total", () => {
    const view = vm(
      device({
        tank_pump_disagreement: NO_TANK,
        unattributed_flow: [
          {
            entity_id: 'sensor.supply_flow',
            placement: 'supply',
            days: [
              { date: '2026-08-10', unattributed_l: 0.84 },
              { date: '2026-08-11', unattributed_l: 0.12 },
            ],
          },
          { entity_id: 'sensor.zone_flow', placement: 'south', days: [] },
        ],
      })
    )!;
    expect(view.unattributed).toEqual([
      {
        entityId: 'sensor.supply_flow',
        meter: 'Meter supply_flow',
        placement: 'Supply',
        total: '0.96 L over 2 days',
        days: [
          { date: '2026-08-11', day: 'day 2026-08-11', amount: '0.12 L' },
          { date: '2026-08-10', day: 'day 2026-08-10', amount: '0.84 L' },
        ],
      },
      {
        entityId: 'sensor.zone_flow',
        meter: 'Meter zone_flow',
        placement: 'South bench',
        total: 'Not read outside a delivery yet',
        days: [],
      },
    ]);
  });
});
