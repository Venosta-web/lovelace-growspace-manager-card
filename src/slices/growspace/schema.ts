import { z } from 'zod';
import { VisionCheckupConfigSchema } from '../camera/schema';
import { GridApiSchema } from '../grid/schema';
import {
  AppliedRecipeSchema,
  GrowspaceProgramStateSchema,
  IrrigationProgramSchema,
  IrrigationRecipeSchema,
  SteeringModeSchema,
  DegradedFallbackSchema,
  ZoneCellSchema,
  ZoneProbeSchema,
} from '../irrigation/schema';
import { TimedNotificationSchema } from '../notification/schema';
import { SafetyReasonSchema } from '../safety/schema';
import { CalibrationSchema, FlowMeterSchema } from '../irrigation/calibration';
import {
  ClimateFailSafeConfigSchema,
  LightLeakConfigSchema,
  SubareaSchema,
} from '../subarea/schema';

const IrrigationScheduleItemSchema = z
  .object({
    time: z.string().optional(),
    start_time: z.string().optional(),
    duration: z.number().nullable().optional(),
    duration_seconds: z.number().nullable().optional(),
  })
  .transform((data) => ({
    time: data.time || data.start_time || '',
    duration: data.duration ?? data.duration_seconds ?? undefined,
  }))
  .refine((data) => data.time !== '', { message: 'Time is required' });

/**
 * The Irrigation Strategy as the backend emits it (ADR 0031: declare every
 * field, strip unknown keys). Everything past the original eight is
 * `.optional()` — the shipped GSM release still serializes only the legacy
 * shape, so the card must parse both it and `prerelease`'s full strategy.
 *
 * `shot_duration_seconds` / `shot_interval_minutes` are the deprecated shared
 * fields; current backends mirror P1 onto them in `__post_serialize__`.
 */
const IrrigationStrategySchema = z.object({
  enabled: z.boolean(),
  lights_on_time: z.string(),
  p0_duration_minutes: z.number(),
  p2_stop_before_lights_off_minutes: z.number(),
  target_vwc_percent: z.number(),
  maintenance_dryback_percent: z.number(),
  shot_duration_seconds: z.number(),
  shot_interval_minutes: z.number(),
  auto_light_tracking: z.boolean().default(false),
  detected_lights_on_time: z.string().nullable().default(null),
  // Planned main lights-on, in force while the growspace allows Supplemental
  // Light Windows outside the main-light cycle; absent before #963.
  planned_lights_on_time: z.string().nullable().optional(),
  // Per-phase shot pairs (P1 ramp-up / P2 maintenance). Absent on the legacy
  // shape, where the adapter seeds them from the shared fields above.
  p1_shot_duration_seconds: z.number().optional(),
  p1_shot_interval_minutes: z.number().optional(),
  p2_shot_duration_seconds: z.number().optional(),
  p2_shot_interval_minutes: z.number().optional(),
  // [[Skip P2]] (#131): optional, because a backend predating it omits the key
  // and the card must read that as the default-off progression.
  skip_p2_after_p1: z.boolean().optional(),
  // Volume Mode (ADR-0011): shot sizes as a percent of substrate volume.
  p1_shot_volume_percent: z.number().optional(),
  p2_shot_volume_percent: z.number().optional(),
  shot_sizing_mode: z.enum(['seconds', 'volume']).optional(),
  substrate_profile: z
    .object({
      media_type: z.enum(['coco', 'rockwool', 'soil']),
      liters_per_pot: z.number(),
    })
    .optional(),
  // Pore EC Target Band + EC Modulation. Both null => no band configured.
  pore_ec_target_min: z.number().nullable().optional(),
  pore_ec_target_max: z.number().nullable().optional(),
  ec_modulation_enabled: z.boolean().optional(),
  // Declared steering intent (ADR-0012). null means never stamped.
  declared_steering_mode: SteeringModeSchema.nullable().optional(),
  // [[Recipe Stamp]] provenance (ADR-0045): which grower-authored Irrigation
  // Recipe was last stamped into the fields above, and when. Both null means
  // "never applied" — a real third state, exactly as the declared steering mode
  // is undeclared until its first stamp. The card never reads them to drive
  // behaviour; they name what the Recipe tab reports.
  applied_recipe_id: z.string().nullable().optional(),
  recipe_applied_at: z.string().nullable().optional(),
  // The [[Irrigation Program]] this growspace is bound to, or null for none.
  // Binding is explicit and writes no setpoint; it may name a program the
  // library no longer holds, which the read path reports as no current slot.
  irrigation_program_id: z.string().nullable().optional(),
  // Adaptive Shot Control (ADR-0014).
  dynamic_shot_enabled: z.boolean().optional(),
  dynamic_aggressiveness: z.number().optional(),
  dynamic_recovery: z.number().optional(),
  dynamic_shot_size_floor: z.number().optional(),
  dynamic_interval_ceiling: z.number().optional(),
});

export type SerializedIrrigationStrategy = z.infer<typeof IrrigationStrategySchema>;

const IrrigationConfigSchema = z.object({
  irrigation_pump_entity: z.string().nullable().optional(),
  drain_pump_entity: z.string().nullable().optional(),
  irrigation_duration: z.number().nullable().optional(),
  drain_duration: z.number().nullable().optional(),
  irrigation_times: z
    .array(z.union([z.string().transform((t) => ({ time: t })), IrrigationScheduleItemSchema]))
    .optional()
    .default([]),
  drain_times: z
    .array(z.union([z.string().transform((t) => ({ time: t })), IrrigationScheduleItemSchema]))
    .optional()
    .default([]),
  veg_day_hours: z.number().optional(),
  // Server-authoritative crop-steering photoperiod. The integration owns the
  // flower-first resolution rule; consumers must not reconstruct it by stage.
  resolved_day_hours: z.number().optional(),
  // Emitted by IrrigationConfig.to_dict() (ADR 0028 made it model-complete).
  pump_flow_rate_ml_per_sec: z.number().optional(),
  soil_trigger_percent: z.number().nullable().optional(),
  daily_volume_cap_liters: z.number().nullable().optional(),
  max_cycles_per_day: z.number().nullable().optional(),
  // Per-cycle pump runtime ceiling and the minimum gap between automatic
  // cycles (GSM "Enforce pump cycle runtime limits"). Declared for the
  // contract; the card neither shows nor edits them yet. Optional because
  // older backends omit them.
  max_cycle_seconds: z.number().optional(),
  min_interval_minutes: z.number().optional(),
  skip_during_dark: z.boolean().optional(),
  pause_on_low_tank: z.boolean().optional(),
  log_to_logbook: z.boolean().optional(),
  ec_target_ranges: z
    .array(
      z.object({
        stage: z.string(),
        feed_ec_min: z.number(),
        feed_ec_max: z.number(),
      })
    )
    .optional()
    .default([]),
  auto_advance_p1_to_p2: z.boolean().optional(),
  auto_advance_p2_to_p3: z.boolean().optional(),
  // Whether reaching a new week of the bound [[Irrigation Program]] stamps that
  // slot's recipe unattended. Opt-in and defaulting off, exactly as the two
  // phase flags above are — the same kind of consent, given in advance.
  program_auto_advance: z.boolean().optional(),
  halt_on_runoff_ec_threshold: z.number().nullable().optional(),
  // Minutes every automatic cycle is held after a start or reload (the Startup
  // Inhibit, GSM#786). Declared so the contract completeness check passes; the
  // card neither shows nor edits it. Optional because older backends omit it.
  startup_grace_minutes: z.number().optional(),
  // Minutes a tank's level may be unknown (unavailable, stale or implausible)
  // before the Pump Cycle Gate refuses on it and the Tank Offline Alert goes
  // out (GSM#790, ADR-0050). Edited on the Irrigation dialog's Configuration
  // tab. Optional because older backends omit it, and the card then hides the
  // control rather than send a field that backend would refuse.
  tank_unknown_grace_minutes: z.number().optional(),
  // Control Input validity (GSM#789, ADR-0051): the cap on how long the
  // moisture and pore-EC sensors may go without reporting before they are
  // stale (0 is off), how long the moisture sensor may be invalid before its
  // alert goes out, and whether a moisture reading of exactly 0 is
  // implausible. Declared for the contract; the card neither shows nor edits
  // them yet. Optional because older backends omit them.
  sensor_stale_after_minutes: z.number().optional(),
  sensor_alert_delay_minutes: z.number().optional(),
  moisture_zero_is_implausible: z.boolean().optional(),
  // What a pump switched on outside Growspace Manager leads to (GSM#793,
  // ADR-0053): "alert" or "enforce_off". A string rather than an enum so a
  // policy a newer backend adds still parses. Declared for the contract; the
  // card neither shows nor edits it yet. Optional because older backends omit it.
  unexpected_on_policy: z.string().optional(),
  active_steering_phase: z.enum(['p1', 'p2', 'p3']).optional(),
  phase_changed_at: z.string().nullable().optional(),
});

export type SerializedIrrigationConfig = z.infer<typeof IrrigationConfigSchema>;

const DrainConfigSchema = z.object({
  enabled: z.boolean(),
  max_ec_delta: z.number(),
  target_runoff_percent: z.number(),
  max_readings: z.number().optional(),
  readings: z
    .array(
      z.object({
        timestamp: z.string(),
        feed_ec: z.number(),
        drain_ec: z.number(),
        drain_volume_ml: z.number().nullable().optional(),
        feed_volume_ml: z.number().nullable().optional(),
      })
    )
    .optional()
    .default([]),
});

export type SerializedDrainConfig = z.infer<typeof DrainConfigSchema>;

const DrybackEventSchema = z.object({
  event_type: z.string().optional(),
  peak_vwc: z.number(),
  trough_vwc: z.number(),
  dryback: z.number(),
  peak_timestamp: z.string().nullable().optional(),
  trough_timestamp: z.string().nullable().optional(),
});

/**
 * `shot_composition_payload()` — the modulation capability and configured band
 * (always present, so the card can explain modulation before the first shot),
 * plus `last_shot`, which is the ShotComposition dataclass and stays null until
 * a P1/P2 shot fires.
 *
 * `infiltration` and `suppressed_by` are typed as loose strings rather than
 * enums: a backend that predates them omits both, and a newer one may add a
 * reason this card has never heard of — neither may fail validation here. The
 * Overview VM maps known values to labels and falls back for the rest.
 */
const ShotCompositionSchema = z.object({
  infiltration: z.string().nullable().optional(),
  suppressed_by: z.string().nullable().optional(),
  ec_modulation_enabled: z.boolean().optional(),
  ec_modulation_available: z.boolean().optional(),
  pore_ec_target_min: z.number().nullable().optional(),
  pore_ec_target_max: z.number().nullable().optional(),
  current_vwc_factor: z.number().optional(),
  current_interval_factor: z.number().optional(),
  dynamic_shot_enabled: z.boolean().optional(),
  last_shot: z
    .object({
      phase: z.string(),
      base_seconds: z.number(),
      vwc_factor: z.number(),
      ec_factor: z.number(),
      ec_modulation_available: z.boolean(),
      composed_seconds: z.number(),
      effective_seconds: z.number(),
      capped: z.boolean(),
      timestamp: z.string(),
    })
    .nullable()
    .optional(),
});

// Measured steering readout (#444/#445/#448): tracker-derived dryback / EC
// fields plus the injected score, Measured Classification, Intent Deviation,
// and shot composition. Measured fields are nullable (no reading yet); a null
// ec_trend with ec_trend_available=false drives the card's unlock hint.
const SubstrateMetricsSchema = z.object({
  overnight_dryback: z.number().nullable().optional(),
  latest_overnight_event: DrybackEventSchema.nullable().optional(),
  incycle_dryback_count: z.number().optional().default(0),
  incycle_dryback_avg: z.number().nullable().optional(),
  ec_trend: z.enum(['rising', 'stable', 'falling']).nullable().optional(),
  ec_trend_available: z.boolean().optional().default(false),
  ec_trend_detail: z
    .object({
      trend: z.string(),
      day_start_ec: z.number(),
      current_ec: z.number(),
      delta: z.number(),
    })
    .nullable()
    .optional(),
  score: z.number().nullable().optional(),
  measured_classification: z.enum(['vegetative', 'balanced', 'generative']).nullable().optional(),
  intent_deviation: z
    .enum(['on_target', 'more_generative', 'more_vegetative'])
    .nullable()
    .optional(),
  // `infiltration` and `suppressed_by` are typed as loose strings rather than
  // enums: a backend that predates them omits both, and a newer one may add a
  // reason this card has never heard of — neither may fail validation here.
  // The Overview VM maps known values to labels and falls back for the rest.
  shot_composition: ShotCompositionSchema.nullable().optional(),
  // Injected next to the score in view_model_builder.py; unread by the card.
  runoff_score: z.number().nullable().optional(),
});

export type SerializedSubstrateMetrics = z.infer<typeof SubstrateMetricsSchema>;
export type SerializedShotComposition = z.infer<typeof ShotCompositionSchema>;
export type SerializedDrybackEvent = z.infer<typeof DrybackEventSchema>;

/**
 * The reconciled feed/pore EC view (ADR-0015), emitted on the irrigation block
 * by `ec_state_payload()` and null on time-based irrigation. Declared in full
 * though the card reads none of it yet (ADR 0031).
 */
const EcStateSchema = z.object({
  pore_ec: z.number().nullable().optional(),
  recommendation: z.string().optional(),
  active_feed_ec: z.unknown().optional(),
  feed_ec_source: z.string().nullable().optional(),
  runoff_ec: z.number().nullable().optional(),
  feed_to_runoff_delta: z.number().nullable().optional(),
  runoff_percent: z.number().nullable().optional(),
  runoff_pct_target: z.number().nullable().optional(),
  halt_irrigation: z.boolean().optional(),
});

const nullableString = z.string().nullable().optional();

/** One replay shot laid onto today's lights-on (ADR-0062). */
const ReplayShotSchema = z.object({
  at: z.string(),
  planned_s: z.number(),
  reference_day: z.string(),
  reference_attempt_id: z.string(),
});

/**
 * One [[Irrigation Zone]] (ADR-0057) with the runtime facts its scope, banner
 * and [[Zone Headline]] read (ADR-0066). Everything past `id`/`name` is
 * optional: the shipped release emits only the recipe facts. Cause and state
 * codes stay strings so a code a newer backend adds still parses.
 */
const IrrigationZoneSchema = z.object({
  id: z.string(),
  name: z.string(),
  order: z.number().optional(),
  // Unread: membership is the Zones editor's (ADR-0066 item 7), not the scope's.
  cells: z.array(ZoneCellSchema).optional(),
  valves: z.array(z.string()).optional(),
  probes: z.array(ZoneProbeSchema).optional(),
  degraded_fallback: DegradedFallbackSchema.optional(),
  // Unread.
  plant_count: z.number().optional(),
  // The zone owns irrigation times and strategy. Drain times remain growspace-wide.
  irrigation_config: IrrigationConfigSchema.optional(),
  irrigation_strategy: IrrigationStrategySchema.optional(),
  program: GrowspaceProgramStateSchema.nullable().optional(),
  applied_recipe: AppliedRecipeSchema.nullable().optional(),
  // Unread.
  recipe_applied_at: nullableString,
  recipe_updated: z.boolean().optional(),
  applied_recipe_drifted: z.boolean().nullable().optional(),
  active_steering_phase: nullableString,
  // Unread.
  phase_changed_at: nullableString,
  vwc: z.number().nullable().optional(),
  control_measurement: z
    .object({
      value: z.number().nullable(),
      observed_at: z.string().nullable(),
      cause: z.string().nullable(),
      invalid_since: z.string().nullable(),
      validity_window_seconds: z.number().nullable(),
      probe: ZoneProbeSchema.nullable(),
      substitute_for: z.string().nullable(),
    })
    .nullable()
    .optional(),
  // [[Degraded Control]]: why the elected probe cannot be trusted, and since when.
  degraded_control: z.object({ cause: z.string(), since: z.string() }).nullable().optional(),
  // The witness steering in its place, with its learned offset (ADR-0059).
  witness_substitution: z
    .object({ entity_id: z.string(), offset: z.number(), since: z.string() })
    .nullable()
    .optional(),
  // An active [[Replay Fallback]]; null whenever the zone is not replaying.
  fallback: z
    .object({
      reference_day: z.string(),
      cause: z.string().nullable(),
      shots_left: z.array(ReplayShotSchema),
    })
    .nullable()
    .optional(),
  // The [[Reference Day]] a replay would repeat, reported even while holding.
  reference_day: nullableString,
  // Unread: the same shots as `fallback.shots_left`, kept for the timeline.
  replay_shots_left: z.array(ReplayShotSchema).optional(),
  state: z.string().optional(),
  // Unread on purpose: these are the growspace's holds as this zone meets them,
  // which the Zone Headline must never stamp on a zone (ADR-0066 item 6).
  reasons: z.array(SafetyReasonSchema).optional(),
  // Unread below: per-zone telemetry for the timeline and the zone's own tabs.
  last_cycle_timestamp: nullableString,
  next_scheduled_cycle: nullableString,
  projected_shot_window: z.object({ start: z.string(), end: z.string() }).nullable().optional(),
  substrate: SubstrateMetricsSchema.nullable().optional(),
  ec_state: EcStateSchema.nullable().optional(),
});

export type SerializedIrrigationZone = z.infer<typeof IrrigationZoneSchema>;

const IrrigationSupplySchema = z.object({
  open_zone_id: z.string().nullable(),
  claims: z.array(z.object({ zone_id: z.string(), due_at: z.string(), source: z.string() })),
});

export type SerializedIrrigationSupply = z.infer<typeof IrrigationSupplySchema>;

export const CirculationFanConfigSchema = z.object({
  enabled: z.boolean(),
  regulation_mode: z.enum(['vpd', 'humidity', 'temperature']),
  min_speed: z.number(),
  max_speed: z.number(),
  vpd_target: z.number(),
  vpd_tolerance: z.number(),
  humidity_target: z.number(),
  humidity_tolerance: z.number(),
  temperature_target: z.number(),
  temperature_tolerance: z.number(),
  critical_temp_low: z.number().nullable(),
  critical_temp_high: z.number().nullable(),
  critical_temp_hysteresis: z.number(),
  wind_enabled: z.boolean(),
  wind_period_seconds: z.number(),
  wind_amplitude_pct: z.number(),
  stage_vpd_enabled: z.boolean(),
  stage_vpd_overrides: z
    .record(z.string(), z.object({ day: z.number(), night: z.number() }))
    .optional()
    .default({}),
});

export type CirculationFanConfig = z.infer<typeof CirculationFanConfigSchema>;

// Standalone schema mirroring the backend's independent ExhaustFanConfig dataclass
// (not a subclass of CirculationFanConfig). Exhaust demand is always combined, so
// there is no regulation_mode; exhaust has no wind effect either.
export const ExhaustFanConfigSchema = z.object({
  enabled: z.boolean(),
  min_speed: z.number(),
  max_speed: z.number(),
  vpd_target: z.number(),
  vpd_tolerance: z.number(),
  humidity_target: z.number(),
  humidity_tolerance: z.number(),
  temperature_target: z.number(),
  temperature_tolerance: z.number(),
  critical_temp_low: z.number().nullable(),
  critical_temp_high: z.number().nullable(),
  critical_temp_hysteresis: z.number(),
  stage_vpd_enabled: z.boolean(),
  stage_vpd_overrides: z
    .record(z.string(), z.object({ day: z.number(), night: z.number() }))
    .optional()
    .default({}),
});

export type ExhaustFanConfig = z.infer<typeof ExhaustFanConfigSchema>;

// An AC Infinity actuator bundle (ADR-0022 in the integration). A port exposes no
// `fan` entity, so it is driven via a mode `select` + speed `number`. Keys stay
// snake_case end-to-end to match the backend wire shape (no camelCase conversion).
const AcInfinityDeviceSchema = z.object({
  mode_entity: z.string(),
  speed_entity: z.string(),
  on_speed: z.number().optional().default(10),
});

export type AcInfinityDevice = z.infer<typeof AcInfinityDeviceSchema>;

// Schedule-driven grow light controller config (backend GrowLightConfig). Not
// sensor-regulated: the light holds `power` during the photoperiod.
export const GrowLightConfigSchema = z.object({
  enabled: z.boolean(),
  power: z.number(),
  sunrise_enabled: z.boolean().optional().default(false),
  sunrise_minutes: z.number().optional().default(0),
});

export type GrowLightConfig = z.infer<typeof GrowLightConfigSchema>;

// An AC Infinity grow light port (backend ACInfinityGrowLight). Unlike the fan
// bundle it is a configurator: mode select + on/off `time` entities + on_power,
// plus the native sunrise switch + duration. Keys stay snake_case end-to-end.
const AcInfinityGrowLightSchema = z.object({
  mode_entity: z.string(),
  on_time_entity: z.string(),
  off_time_entity: z.string(),
  power_entity: z.string(),
  sunrise_switch_entity: z.string().optional().default(''),
  sunrise_duration_entity: z.string().optional().default(''),
});

export type AcInfinityGrowLight = z.infer<typeof AcInfinityGrowLightSchema>;

export const LegacyStageThresholdsSchema = z.record(
  z.string(),
  z.record(z.string(), z.object({ on: z.number(), off: z.number() }))
);

const StageTargetThresholdsSchema = z.record(
  z.string(),
  z.object({ target: z.number(), tolerance: z.number() })
);

const EnvironmentThresholdsSchema = z.union([
  StageTargetThresholdsSchema,
  LegacyStageThresholdsSchema,
]);

// Cumulative water usage for a growspace (backend WaterUsageData), plus the
// `liters_today` figure the view model folds in on top of the dataclass. This
// schema is the single description of the shape — the wire type below is
// derived from it, so a field missing here can no longer be "present" in
// TypeScript while zod strips it at runtime.
const WaterUsageSchema = z.object({
  total_liters: z.number().optional().default(0),
  cycle_start_date: z.string().optional().default(''),
  // Deliberately left as unknown elements. A stricter element type would make a
  // single malformed entry fail the whole get_data parse (hassCall throws on
  // schema mismatch), trading one missing field for a blank card; the adapter
  // casts instead. The entries' own shape is out of scope for this seam.
  daily_readings: z.array(z.unknown()).optional().default([]),
  // Rolling-window size the backend enforces on daily_readings. Serialized by
  // the dataclass, unused by the card, declared so the shape stays complete.
  max_daily_readings: z.number().optional(),
  // Backend tracks tank-derived liters separately from the cap's dispensed
  // volume. The card does not display this internal subtotal.
  monitored_tank_liters: z.number().optional(),
  // Aggregate Water Use figure. Omitted by the backend when it can't be
  // computed, so the Today's Usage KPI must treat absent and zero differently.
  liters_today: z.number().nullable().optional(),
});

// The Setup Modules a Setup Preset stamped (GSM ADR-0064): which subsystems the
// setup checklist offers. Absent means the module is offered.
export const SetupModulesSchema = z.object({
  lights: z.boolean().optional(),
  air: z.boolean().optional(),
  climate: z.boolean().optional(),
  irrigation: z.boolean().optional(),
  substrate: z.boolean().optional(),
});
export type SetupModules = z.infer<typeof SetupModulesSchema>;

export const GrowspaceAPIResponseSchema = z.object({
  layout_revision: z.number().int().nonnegative().optional(),
  capabilities: z
    .object({
      atomic_plant_layout: z.boolean().optional().default(false),
    })
    .optional(),
  identity: z
    .object({
      growspace_id: z.string(),
      overview_entity_id: z.string().nullish(),
      name: z.string(),
      type: z.enum(['normal', 'mother', 'clone', 'dry', 'cure', 'flower', 'veg']),
      notification_target: z.string().nullable().optional(),
      // Optional: backends before GSM#873 do not send either. A string rather
      // than an enum, so a preset added upstream cannot fail this parse.
      setup_preset: z.string().nullish(),
      setup_modules: SetupModulesSchema.nullish(),
    })
    .optional()
    .default({ growspace_id: '', name: '', type: 'normal' }),

  grid: GridApiSchema,

  environment: z
    .object({
      temperature_sensor: z.string().optional(),
      humidity_sensor: z.string().optional(),
      vpd_sensor: z.string().optional(),
      co2_sensor: z.string().optional(),
      soil_moisture_sensor: z.string().optional(),
      light_sensor: z.string().optional(),
      exhaust_entity: z.string().optional(),
      humidifier_entity: z.string().optional(),
      humidifier_control_enabled: z.boolean().optional(),
      dehumidifier_entity: z.string().optional(),
      dehumidifier_control_enabled: z.boolean().optional(),
      circulation_fan_entity: z.string().optional(),
      circulation_fan_entities: z.array(z.string()).optional().default([]),
      circulation_fan_config: CirculationFanConfigSchema.optional(),
      exhaust_fan_config: ExhaustFanConfigSchema.optional(),
      exhaust_fan_entities: z.array(z.string()).optional().default([]),
      humidifier_entities: z.array(z.string()).optional().default([]),
      dehumidifier_entities: z.array(z.string()).optional().default([]),
      exhaust_fan_ac_infinity_devices: z.array(AcInfinityDeviceSchema).optional().default([]),
      circulation_fan_ac_infinity_devices: z.array(AcInfinityDeviceSchema).optional().default([]),
      humidifier_ac_infinity_devices: z.array(AcInfinityDeviceSchema).optional().default([]),
      dehumidifier_ac_infinity_devices: z.array(AcInfinityDeviceSchema).optional().default([]),
      growlight_entities: z.array(z.string()).optional().default([]),
      growlight_ac_infinity_devices: z.array(AcInfinityGrowLightSchema).optional().default([]),
      growlight_config: GrowLightConfigSchema.optional(),
      // Optional: backends before GSM#813 do not send it.
      light_leak_config: LightLeakConfigSchema.optional(),
      // Optional: backends before GSM#792 do not send it.
      climate_fail_safe_config: ClimateFailSafeConfigSchema.optional(),
      light_sensors: z.array(z.string()).optional().default([]),
      // Plural sensor lists. The singular *_sensor keys above are the legacy
      // single-entity form; both are emitted.
      temperature_sensors: z.array(z.string()).optional().default([]),
      humidity_sensors: z.array(z.string()).optional().default([]),
      vpd_sensors: z.array(z.string()).optional().default([]),
      lung_room_temp_sensors: z.array(z.string()).optional().default([]),
      power_sensors: z.array(z.string()).optional().default([]),
      // EC / pH / flow sensor lists — the card uses these for capability
      // detection (e.g. the Pore EC controls unlock on pore_ec_sensors).
      ph_sensors: z.array(z.string()).optional().default([]),
      feed_ec_sensors: z.array(z.string()).optional().default([]),
      bulk_ec_sensors: z.array(z.string()).optional().default([]),
      pore_ec_sensors: z.array(z.string()).optional().default([]),
      runoff_ec_sensors: z.array(z.string()).optional().default([]),
      drain_volume_sensors: z.array(z.string()).optional().default([]),
      // Placed flow meters (GSM#902). They replace `irrigation_flow_sensors`,
      // which an older backend still sends and nothing reads.
      flow_meters: z.array(FlowMeterSchema).optional().default([]),
      irrigation_flow_sensors: z.array(z.string()).optional(),
      vision_checkup_config: VisionCheckupConfigSchema.optional(),
      lst_offset: z.number().optional(),
      stress_threshold: z.number().nullable().optional(),
      mold_threshold: z.number().nullable().optional(),
      vpd: z.string().nullable().optional(),
      soil_moisture_value: z.string().nullable().optional(),
      // Acceptable Moisture Band. The raw pair is the stored override (null =
      // inherited) and survives the sensor being replaced or removed, so the
      // backend emits it unconditionally. `soil_moisture_band` is the resolved
      // effective band; unit + compatibility only exist when a sensor is
      // configured, so absent is not the same as incompatible.
      soil_moisture_min: z.number().nullable().optional(),
      soil_moisture_max: z.number().nullable().optional(),
      soil_moisture_band: z
        .object({
          min: z.number(),
          max: z.number(),
          is_custom: z.boolean(),
        })
        .optional(),
      soil_moisture_unit: z.string().nullable().optional(),
      soil_moisture_band_compatible: z.boolean().optional(),
      // Live actuator/sensor states the serializer reads off hass. Only
      // humidifier_state is read by the card today; the rest are declared
      // because the backend emits them (ADR 0031), not because they are used.
      dehumidifier_state: z.string().nullable().optional(),
      humidifier_state: z.string().nullable().optional(),
      exhaust_state: z.string().nullable().optional(),
      circulation_fan_state: z.string().nullable().optional(),
      temperature: z.string().nullable().optional(),
      humidity: z.string().nullable().optional(),
      // Copied straight off the dehumidifier entity's attributes, so their
      // type is the entity's, not ours. Unread by the card.
      dehumidifier_humidity: z.unknown().optional(),
      dehumidifier_current_humidity: z.unknown().optional(),
      dehumidifier_mode: z.unknown().optional(),
      // Derived pore-EC minus bulk-EC average; only present when both read.
      substrate_ec_delta: z.number().optional(),
      humidifier_thresholds: EnvironmentThresholdsSchema.optional().default({}),
      dehumidifier_thresholds: EnvironmentThresholdsSchema.optional().default({}),
      vpd_optimal_overrides: z
        .record(
          z.string(),
          z.object({
            day: z.object({ low: z.number(), high: z.number() }),
            night: z.object({ low: z.number(), high: z.number() }),
          })
        )
        .optional()
        .default({}),
      electricity_cost_per_kwh: z.number().nullable().optional(),
      substrate_temperature_sensors: z.array(z.string()).optional().default([]),
      camera_entities: z.array(z.string()).optional().default([]),
      energy_sensors: z.array(z.string()).optional().default([]),
      irrigation_tanks: z.array(z.unknown()).optional().default([]),
      irrigation_pump_state: z.string().nullable().optional(),
      drain_pump_state: z.string().nullable().optional(),
      active_events: z.record(z.string(), z.unknown()).optional().default({}),
    })
    .prefault({}),

  sensors: z
    .object({
      sensor_types: z.record(z.string(), z.string()).optional().default({}),
      sensor_coordinates: z
        .record(
          z.string(),
          z.object({
            x: z.number(),
            y: z.number(),
            z: z.number(),
            rotation: z.number().optional(),
          })
        )
        .optional()
        .default({}),
      sensor_groups: z.array(z.unknown()).optional().default([]),
    })
    .prefault({}),

  // Same wire shape as get_subareas (SubareaSchema). Optional: older backends
  // don't include the key in the growspace payload.
  subareas: z.array(SubareaSchema).optional(),

  // Calibration evidence (ADR-0064 item 13). Absent from a backend that
  // predates it, which the card shows as nothing to report.
  calibration: CalibrationSchema.optional(),

  irrigation: z
    .object({
      irrigation_config: IrrigationConfigSchema.prefault({}),
      irrigation_strategy: IrrigationStrategySchema.nullable().optional().default(null),
      // Server-authoritative Volume Mode gate (ADR-0017): true only when a
      // substrate profile and a positive pump flow rate are both configured.
      // Left `.optional()` with no default so an older backend that omits it
      // stays distinguishable from one that reports false; the adapter's
      // `?? false` is the single place that collapses absence to locked.
      volume_mode_capable: z.boolean().optional(),
      drain_config: DrainConfigSchema.nullable().optional(),
      substrate: SubstrateMetricsSchema.nullable().optional(),
      ec_state: EcStateSchema.nullable().optional(),
      water_usage: WaterUsageSchema.nullable().optional(),
      last_cycle_timestamp: z.string().nullable().optional(),
      next_scheduled_cycle: z.string().nullable().optional(),
      projected_shot_window: z.object({ start: z.string(), end: z.string() }).nullable().optional(),
      cycles_today: z.number().optional().default(0),
      volume_dispensed_today: z.number().optional().default(0),
      // The global [[Irrigation Recipe]] library, keyed by recipe id. It rides
      // every growspace payload (the same library on each) so the irrigation
      // dialog's Recipe tab seeds from the device it already has.
      recipes: z.record(z.string(), IrrigationRecipeSchema).optional(),
      recipe_updated: z.boolean().optional(),
      zones: z.array(IrrigationZoneSchema).optional(),
      // The shared supply (ADR-0061): the zone the pump is serving and the
      // claims waiting for it, in service order.
      supply: IrrigationSupplySchema.optional(),
      // Default-zone mirror. Drift compares live values with the stamped
      // Applied Recipe copy; a newer library revision is a separate fact.
      applied_recipe_drifted: z.boolean().nullable().optional(),
      // The global [[Irrigation Program]] library, keyed by program id. Rides
      // every payload for the same reason the recipe library above does: the
      // program editor seeds from a device the card already has.
      programs: z.record(z.string(), IrrigationProgramSchema).optional(),
      // Where this growspace sits in the program it is bound to, resolved on
      // read. null when nothing is bound, or the binding names a program the
      // library no longer holds.
      program: GrowspaceProgramStateSchema.nullable().optional(),
    })
    .prefault({}),

  metrics: z
    .object({
      vpd_status: z.string().optional().default('unknown'),
      vpd_target_min: z.preprocess(
        (val) => (val === null ? undefined : val),
        z.number().optional().default(0)
      ),
      vpd_target_max: z.preprocess(
        (val) => (val === null ? undefined : val),
        z.number().optional().default(0)
      ),
      vpd_danger_min: z.preprocess(
        (val) => (val === null ? undefined : val),
        z.number().optional().default(0)
      ),
      vpd_danger_max: z.preprocess(
        (val) => (val === null ? undefined : val),
        z.number().optional().default(0)
      ),
      // Per-period VPD bands the analyzer emits alongside the resolved pair
      // above. The hero and metric descriptors prefer day_* when present.
      day_vpd_target_min: z.number().nullable().optional(),
      day_vpd_target_max: z.number().nullable().optional(),
      day_vpd_danger_min: z.number().nullable().optional(),
      day_vpd_danger_max: z.number().nullable().optional(),
      night_vpd_target_min: z.number().nullable().optional(),
      night_vpd_target_max: z.number().nullable().optional(),
      night_vpd_danger_min: z.number().nullable().optional(),
      night_vpd_danger_max: z.number().nullable().optional(),
      // Bayesian stage blend, emitted with the metrics but unread by the card.
      transition_factor: z.number().optional(),
      transition_stages: z.array(z.string()).optional(),
      granular_stage: z.string().optional().default('unknown'),
      is_day: z.boolean().optional().default(false),
      veg_week: z.number().optional().default(0),
      flower_week: z.number().optional().default(0),
      // Emitted next to veg_week/flower_week; unread by the card, which
      // derives the dry/cure weeks per plant.
      dry_week: z.number().optional(),
      cure_week: z.number().optional(),
      max_veg_days: z.number().optional().default(0),
      max_flower_days: z.number().optional().default(0),
      max_dry_days: z.number().optional().default(0),
      max_cure_days: z.number().optional().default(0),
      max_stage_summary: z.string().optional().default(''),
      air_exchange: z
        .union([z.string(), z.number().transform(String)])
        .nullable()
        .optional(),
      energy_tracking: z
        .object({
          cycle_start_date: z.string().nullable().optional(),
          cycle_start_kwh: z.number().nullable().optional(),
          last_kwh_reading: z.number().nullable().optional(),
        })
        .nullable()
        .optional(),
    })
    .prefault({}),

  // Global notification settings duplicated onto every growspace payload so
  // the Config Dialog can seed/round-trip saved values.
  notification_settings: z.record(z.string(), z.number()).optional(),
  ai_auto_alerts: z.boolean().optional(),
  timed_notifications: z.array(TimedNotificationSchema).optional(),

  _ts: z.number().optional(),
});

export type GrowspaceAPISchemaResponse = z.infer<typeof GrowspaceAPIResponseSchema>;

export const GrowspaceAPICollectionSchema = z.record(z.string(), GrowspaceAPIResponseSchema);
export type GrowspaceAPICollection = z.infer<typeof GrowspaceAPICollectionSchema>;
