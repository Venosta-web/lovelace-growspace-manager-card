import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as hassCall from '../../services/hass-call';
import {
  DeliveryAttemptsDaySchema,
  chargedByZone,
  fetchDeliveryAttemptsDay,
  type DeliveryAttemptsDay,
} from './delivery-attempts';

vi.mock('../../services/hass-call', () => ({ hassCall: vi.fn() }));

/** One attempt in the backend's wire form (ADR-0055), every field present. */
function attempt(overrides: Record<string, unknown> = {}) {
  return {
    attempt_id: 'attempt-1',
    growspace_id: 'gs1',
    zone_id: 'zone-a',
    output: 'switch.irrigation_pump',
    trigger: 'steering',
    trigger_evidence: { phase: 'P1', vwc: 48.5, base_s: 40, vwc_factor: 1.2, ec_factor: 0.9 },
    planned_s: 48,
    flow_rate_ml_per_sec: 12.5,
    requested_at: '2026-09-28T06:00:00+00:00',
    due_at: '2026-09-28T05:55:00+00:00',
    on_commanded_at: '2026-09-28T06:00:00.150000+00:00',
    on_confirmed_at: '2026-09-28T06:00:01+00:00',
    off_commanded_at: '2026-09-28T06:00:50+00:00',
    off_confirmed_at: '2026-09-28T06:00:51+00:00',
    charge_date: '2026-09-28',
    state: 'closed',
    outcome: 'completed',
    reason: null,
    abort_cause: null,
    charged_l: 0.6,
    estimated_l: 0.6,
    evidence: 'metered',
    metered_l: 0.6,
    meter: {
      entity_id: 'sensor.zone_water_total',
      kind: 'cumulative_total',
      unit: 'L',
      absence: null,
    },
    supply_metered_l: null,
    supply_meter: null,
    departure: null,
    not_delivered_window: null,
    suppressed_count: 0,
    last_requested_at: null,
    ended_at: null,
    valves: [
      {
        output: 'switch.zone_valve',
        on_commanded_at: '2026-09-28T06:00:00+00:00',
        on_confirmed_at: '2026-09-28T06:00:00.100000+00:00',
        off_commanded_at: '2026-09-28T06:00:51+00:00',
        off_confirmed_at: '2026-09-28T06:00:52+00:00',
      },
    ],
    ...overrides,
  };
}

function day(attempts: unknown[]): DeliveryAttemptsDay {
  return DeliveryAttemptsDaySchema.parse({
    growspace_id: 'gs1',
    date: '2026-09-28',
    starts_at: '2026-09-28T00:00:00+02:00',
    ends_at: '2026-09-29T00:00:00+02:00',
    attempts,
    calibration: {
      zones: [
        {
          zone_id: 'zone-a',
          stage: 'unverified',
          evidence_count: 1,
          median_ratio: 1.208,
          meter: 'sensor.zone_water_total',
        },
      ],
    },
  });
}

describe('DeliveryAttemptsDaySchema', () => {
  it('parses a day carrying every wire field', () => {
    const parsed = day([attempt()]);
    expect(parsed.attempts[0].charged_l).toBe(0.6);
    expect(parsed.calibration.zones[0].stage).toBe('unverified');
  });

  it('parses a drain, which belongs to no zone and is never charged', () => {
    const parsed = day([
      attempt({ zone_id: null, trigger: 'drain', charge_date: null, charged_l: 0 }),
    ]);
    expect(parsed.attempts[0].zone_id).toBeNull();
  });
});

describe('chargedByZone', () => {
  it('sums one cycle and its litres per attempt charged on the day, by zone', () => {
    const charged = chargedByZone(
      day([
        attempt({ attempt_id: 'a1', zone_id: 'zone-a', charged_l: 0.6 }),
        attempt({ attempt_id: 'a2', zone_id: 'zone-a', charged_l: 0.4 }),
        attempt({ attempt_id: 'b1', zone_id: 'zone-b', charged_l: 0.75 }),
      ])
    );
    expect(charged.get('zone-a')).toEqual({ liters: 1, cycles: 2 });
    expect(charged.get('zone-b')).toEqual({ liters: 0.75, cycles: 1 });
  });

  it('leaves out what was not charged that day, as the cap does', () => {
    const charged = chargedByZone(
      day([
        // Suppressed: requested, never charged.
        attempt({ attempt_id: 's', charge_date: null, charged_l: 0, outcome: 'suppressed' }),
        // Ran over midnight: charged to the day its pump confirmed ON.
        attempt({ attempt_id: 'y', charge_date: '2026-09-27', charged_l: 0.5 }),
      ])
    );
    expect(charged.size).toBe(0);
  });
});

describe('fetchDeliveryAttemptsDay', () => {
  beforeEach(() => {
    vi.mocked(hassCall.hassCall).mockReset();
  });

  it('asks get_delivery_attempts for the growspace', async () => {
    const reply = day([attempt()]);
    vi.mocked(hassCall.hassCall).mockResolvedValueOnce(reply);

    await expect(fetchDeliveryAttemptsDay('gs1')).resolves.toBe(reply);
    expect(hassCall.hassCall).toHaveBeenCalledWith(
      'growspace_manager/get_delivery_attempts',
      { growspace_id: 'gs1' },
      DeliveryAttemptsDaySchema
    );
  });
});
