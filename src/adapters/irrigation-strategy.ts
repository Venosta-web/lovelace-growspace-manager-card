import type { IrrigationStrategy, SerializedIrrigationStrategy } from '../services/types';

/** Growspace and zone strategies share the same wire format and legacy shot defaults. */
export function toIrrigationStrategy(raw: SerializedIrrigationStrategy): IrrigationStrategy {
  return {
    enabled: raw.enabled,
    lightsOnTime: raw.lights_on_time,
    p0DurationMinutes: raw.p0_duration_minutes,
    p2StopBeforeLightsOffMinutes: raw.p2_stop_before_lights_off_minutes,
    targetVwcPercent: raw.target_vwc_percent,
    maintenanceDrybackPercent: raw.maintenance_dryback_percent,
    shotDurationSeconds: raw.shot_duration_seconds,
    shotIntervalMinutes: raw.shot_interval_minutes,
    // Per-phase shot fields fall back to the legacy shared values so
    // strategies stored before the per-phase split still populate P1/P2.
    p1ShotDurationSeconds: raw.p1_shot_duration_seconds ?? raw.shot_duration_seconds,
    p1ShotIntervalMinutes: raw.p1_shot_interval_minutes ?? raw.shot_interval_minutes,
    p2ShotDurationSeconds: raw.p2_shot_duration_seconds ?? raw.shot_duration_seconds,
    p2ShotIntervalMinutes: raw.p2_shot_interval_minutes ?? raw.shot_interval_minutes,
    p1ShotVolumePercent: raw.p1_shot_volume_percent,
    p2ShotVolumePercent: raw.p2_shot_volume_percent,
    skipP2AfterP1: raw.skip_p2_after_p1 ?? false,
    shotSizingMode: raw.shot_sizing_mode ?? 'seconds',
    substrateProfile: raw.substrate_profile
      ? {
          mediaType: raw.substrate_profile.media_type,
          litersPerPot: raw.substrate_profile.liters_per_pot,
        }
      : undefined,
    poreEcTargetMin: raw.pore_ec_target_min ?? null,
    poreEcTargetMax: raw.pore_ec_target_max ?? null,
    ecModulationEnabled: raw.ec_modulation_enabled ?? false,
    autoLightTracking: raw.auto_light_tracking,
    detectedLightsOnTime: raw.detected_lights_on_time,
    plannedLightsOnTime: raw.planned_lights_on_time ?? null,
    declaredSteeringMode: raw.declared_steering_mode ?? null,
    // [[Recipe Stamp]] provenance (ADR-0045). `?? null` collapses "the
    // backend omitted the key" onto "never applied" — the same answer for
    // the Recipe tab, which reports both as "no recipe applied yet".
    appliedRecipeId: raw.applied_recipe_id ?? null,
    recipeAppliedAt: raw.recipe_applied_at ?? null,
    // The [[Irrigation Program]] binding, collapsed the same way: an
    // omitted key and an explicit null both mean "bound to nothing".
    irrigationProgramId: raw.irrigation_program_id ?? null,
    // Adaptive Shot Control (ADR-0014). Master toggle defaults on to match
    // the backend default and the previously always-on size feedback.
    dynamicShotEnabled: raw.dynamic_shot_enabled ?? true,
    dynamicAggressiveness: raw.dynamic_aggressiveness,
    dynamicRecovery: raw.dynamic_recovery,
    dynamicShotSizeFloor: raw.dynamic_shot_size_floor,
    dynamicIntervalCeiling: raw.dynamic_interval_ceiling,
  };
}
