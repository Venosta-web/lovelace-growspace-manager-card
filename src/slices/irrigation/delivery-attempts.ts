/**
 * Delivery Attempts — one growspace's pump requests on one local day
 * (growspace_manager ADR-0055, read through `get_delivery_attempts`, ADR-0066).
 *
 * Every request the pump was asked for is one durable attempt: queued, sent,
 * suppressed, aborted, completed. The card reads a day of them to say who
 * spent the daily cap. Every wire field is declared (ADR 0031) though the
 * Whole-tent Pump card reads only the charges; the day timeline reads the rest.
 * Trigger, state and outcome codes stay strings so a code a newer backend adds
 * still parses.
 *
 * Fields are required, not `.optional()`: ADR 0031's backward-safety rule is
 * for fields added to a payload an older release already sends, and no release
 * sends a partial form of this command — its first wire form is the contract
 * fixture's. A refused parse costs only the itemising: the Pump card's meter
 * then shows the payload's totals unattributed, and nothing else on the card
 * depends on this read.
 */

import { z } from 'zod';
import { hassCall } from '../../services/hass-call';

const instant = z.string().nullable();

/** A meter the attempt was read against, or why it could not be. */
const MeterEvidenceSchema = z.object({
  entity_id: z.string(),
  kind: z.string().nullable(),
  unit: z.string().nullable(),
  absence: z.string().nullable(),
});

/** Why the trigger asked, in its own terms; each trigger sends only its own fields. */
const TriggerEvidenceSchema = z.object({
  reference_day: z.string().optional(),
  reference_attempt_id: z.string().optional(),
  slot: z.string().optional(),
  phase: z.string().optional(),
  user_id: z.string().optional(),
  vwc: z.number().optional(),
  base_s: z.number().optional(),
  vwc_factor: z.number().optional(),
  ec_factor: z.number().optional(),
});

const ValveReadbackSchema = z.object({
  output: z.string(),
  on_commanded_at: z.string(),
  on_confirmed_at: instant,
  off_commanded_at: instant,
  off_confirmed_at: instant,
});

const DeliveryAttemptSchema = z.object({
  attempt_id: z.string(),
  growspace_id: z.string(),
  // Null for a drain, which belongs to no zone.
  zone_id: z.string().nullable(),
  output: z.string(),
  trigger: z.string(),
  trigger_evidence: TriggerEvidenceSchema,
  planned_s: z.number(),
  flow_rate_ml_per_sec: z.number(),
  requested_at: z.string(),
  due_at: instant,
  on_commanded_at: instant,
  on_confirmed_at: instant,
  off_commanded_at: instant,
  off_confirmed_at: instant,
  // The local day the pump confirmed ON; the cap charges that day alone.
  charge_date: z.string().nullable(),
  state: z.string(),
  outcome: z.string().nullable(),
  reason: z.string().nullable(),
  abort_cause: z.string().nullable(),
  charged_l: z.number(),
  estimated_l: z.number().nullable(),
  evidence: z.string().nullable(),
  metered_l: z.number().nullable(),
  meter: MeterEvidenceSchema.nullable(),
  supply_metered_l: z.number().nullable(),
  supply_meter: MeterEvidenceSchema.nullable(),
  departure: z.string().nullable(),
  not_delivered_window: z.object({ start: z.string(), end: instant }).nullable(),
  suppressed_count: z.number(),
  last_requested_at: instant,
  ended_at: instant,
  valves: z.array(ValveReadbackSchema),
});

export const DeliveryAttemptsDaySchema = z.object({
  growspace_id: z.string(),
  /** The local day asked for; its bounds run midnight to midnight, 23–25 h. */
  date: z.string(),
  starts_at: z.string(),
  ends_at: z.string(),
  attempts: z.array(DeliveryAttemptSchema),
  // Each zone's Calibration Confidence as it stands now (ADR-0064 item 13).
  calibration: z.object({
    zones: z.array(
      z.object({
        zone_id: z.string(),
        stage: z.string(),
        evidence_count: z.number(),
        median_ratio: z.number().nullable(),
        meter: z.string().nullable(),
      })
    ),
  }),
});

export type DeliveryAttemptsDay = z.infer<typeof DeliveryAttemptsDaySchema>;

/** One zone's share of the day's [[Dispensed Volume]]. */
export interface ZoneCharge {
  liters: number;
  cycles: number;
}

/**
 * The day's Dispensed Volume by zone: one cycle and its litres per attempt
 * charged on the day, as the backend's own cap sums them. A suppressed request
 * is never charged, and a shot that ran over midnight belongs to the day its
 * pump confirmed ON. Keyed by `zone_id`; null holds anything charged to no zone.
 */
export function chargedByZone(day: DeliveryAttemptsDay): Map<string | null, ZoneCharge> {
  const charged = new Map<string | null, ZoneCharge>();
  for (const attempt of day.attempts) {
    if (attempt.charge_date !== day.date) continue;
    const zone = charged.get(attempt.zone_id) ?? { liters: 0, cycles: 0 };
    charged.set(attempt.zone_id, {
      liters: zone.liters + attempt.charged_l,
      cycles: zone.cycles + 1,
    });
  }
  return charged;
}

/** Today's Delivery Attempts for one growspace, in the backend's local day. */
export function fetchDeliveryAttemptsDay(growspaceId: string): Promise<DeliveryAttemptsDay> {
  return hassCall(
    'growspace_manager/get_delivery_attempts',
    { growspace_id: growspaceId },
    DeliveryAttemptsDaySchema
  );
}
