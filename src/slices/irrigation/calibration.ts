/**
 * The growspace's `calibration` block (growspace_manager ADR-0064 item 13) and
 * its flow meters (ADR-0064 items 1–2).
 *
 * Every value here is evidence about the configured flow rate, never a control
 * input: Calibration Confidence per zone, the [[Tank–Pump Disagreement]] and
 * each meter's [[Unattributed Flow]]. A fix to apply is a Calibration Proposal,
 * which lives in Home Assistant's Repairs and is never read here.
 *
 * Stages, states and verdicts stay open strings, as the day read's stage does:
 * a backend that names a new one must not fail the whole growspace parse.
 */

import { z } from 'zod';

/** A flow meter as configured: its sensor, on the supply or on one zone. */
export const FlowMeterSchema = z.object({
  entity_id: z.string(),
  /** `supply`, or the ID of the irrigation zone it sits on. */
  placement: z.string(),
});

/** One zone's Calibration Confidence: `verified`, `disputed` or `unverified`. */
export const CalibrationZoneSchema = z.object({
  zone_id: z.string(),
  stage: z.string(),
  /** The shots the stage was judged from. */
  evidence_count: z.number(),
  /** Metered over estimated litres, the median of that evidence. */
  median_ratio: z.number().nullable(),
  /** The meter whose readings are the evidence; null when none sees the zone. */
  meter: z.string().nullable(),
});

export type CalibrationZone = z.infer<typeof CalibrationZoneSchema>;

/** One judged day: `agrees`, `disagrees`, `no_attempt` or `tank_unknown`. */
const DisagreementDaySchema = z.object({
  date: z.string(),
  tank_drop_l: z.number(),
  hand_watering_l: z.number(),
  pump_l: z.number(),
  verdict: z.string(),
});

export type DisagreementDay = z.infer<typeof DisagreementDaySchema>;

const TankPumpDisagreementSchema = z.object({
  /** `no_tank`, `clear` or `raised`. */
  state: z.string(),
  raised_on: z.string().nullable(),
  /** The latest disagreeing day as one sentence; null while nothing is raised. */
  message: z.string().nullable(),
  /** The last judged days, oldest first. */
  days: z.array(DisagreementDaySchema),
});

export type TankPumpDisagreement = z.infer<typeof TankPumpDisagreementSchema>;

const UnattributedFlowSchema = z.object({
  entity_id: z.string(),
  placement: z.string(),
  /** A day appears once the meter was read on it outside a window, even at 0 L. */
  days: z.array(z.object({ date: z.string(), unattributed_l: z.number() })),
});

export type UnattributedFlow = z.infer<typeof UnattributedFlowSchema>;

/**
 * Each part is optional because each landed on its own: the disagreement
 * (GSM#889), then the zones (GSM#904), then Unattributed Flow (GSM#906).
 */
export const CalibrationSchema = z.object({
  zones: z.array(CalibrationZoneSchema).optional(),
  tank_pump_disagreement: TankPumpDisagreementSchema.optional(),
  unattributed_flow: z.array(UnattributedFlowSchema).optional(),
});

export type Calibration = z.infer<typeof CalibrationSchema>;
