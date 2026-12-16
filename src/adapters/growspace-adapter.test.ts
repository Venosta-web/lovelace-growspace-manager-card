/**
 * GrowspaceAdapter — irrigation strategy deserialization.
 *
 * Focused on the per-phase shot fields, Shot Sizing Mode, and declared Steering
 * Mode added in #443/#448, including the legacy shared-shot fallback.
 */

import { describe, it, expect } from 'vitest';
import { GrowspaceAdapter } from './growspace-adapter';
import type { GrowspaceAPIResponse } from '../services/types';
import { GrowspaceAPIResponseSchema } from '../slices/growspace/schema';

function wsWithStrategy(strategy: Record<string, unknown>): GrowspaceAPIResponse {
  return {
    identity: { growspace_id: 'gs1', name: 'Tent', overview_entity_id: 'sensor.gs1' },
    irrigation: { irrigation_strategy: strategy },
  } as unknown as GrowspaceAPIResponse;
}

describe('GrowspaceAdapter irrigation strategy', () => {
  it('carries the parsed light leak settings into device attributes', () => {
    const saved = {
      enabled: true,
      illuminance_sensor: 'sensor.tent_lux',
      threshold_lux: 3,
      debounce_seconds: 60,
      switch_off_lights: false,
      all_stages: true,
    };
    const device = GrowspaceAdapter.transformGrowspace(null, {
      identity: { growspace_id: 'gs1', name: 'Tent', overview_entity_id: 'sensor.gs1' },
      environment: { light_leak_config: saved },
    } as unknown as GrowspaceAPIResponse);
    expect(device?.environmentAttributes.lightLeakConfig).toEqual(saved);
  });
  it('deserializes the pump flow rate from irrigation config', () => {
    const device = GrowspaceAdapter.transformGrowspace(null, {
      identity: { growspace_id: 'gs1', name: 'Tent', overview_entity_id: 'sensor.gs1' },
      irrigation: { irrigation_config: { pump_flow_rate_ml_per_sec: 12.5 } },
    } as unknown as GrowspaceAPIResponse);

    expect(device?.irrigationConfig.pumpFlowRateMlPerSec).toBe(12.5);
  });

  it('deserializes the Tank Grace Period, and leaves it undefined on an older backend', () => {
    const reported = GrowspaceAdapter.transformGrowspace(null, {
      identity: { growspace_id: 'gs1', name: 'Tent', overview_entity_id: 'sensor.gs1' },
      irrigation: { irrigation_config: { tank_unknown_grace_minutes: 0 } },
    } as unknown as GrowspaceAPIResponse);
    const older = GrowspaceAdapter.transformGrowspace(null, {
      identity: { growspace_id: 'gs1', name: 'Tent', overview_entity_id: 'sensor.gs1' },
      irrigation: { irrigation_config: {} },
    } as unknown as GrowspaceAPIResponse);

    expect(reported?.irrigationConfig.tankUnknownGraceMinutes).toBe(0);
    expect(older?.irrigationConfig.tankUnknownGraceMinutes).toBeUndefined();
  });

  it('deserializes per-phase shot, sizing-mode, and declared-mode fields', () => {
    const device = GrowspaceAdapter.transformGrowspace(
      null,
      wsWithStrategy({
        enabled: true,
        lights_on_time: '06:00:00',
        p0_duration_minutes: 60,
        p2_stop_before_lights_off_minutes: 120,
        target_vwc_percent: 55,
        maintenance_dryback_percent: 2,
        shot_duration_seconds: 10,
        shot_interval_minutes: 15,
        p1_shot_duration_seconds: 12,
        p1_shot_interval_minutes: 20,
        p2_shot_duration_seconds: 18,
        p2_shot_interval_minutes: 30,
        p1_shot_volume_percent: 4,
        p2_shot_volume_percent: 6,
        shot_sizing_mode: 'volume',
        declared_steering_mode: 'generative',
        dynamic_shot_enabled: false,
        dynamic_aggressiveness: 1.5,
        dynamic_recovery: 0.2,
        dynamic_shot_size_floor: 0.4,
        dynamic_interval_ceiling: 2.0,
      })
    );

    const strat = device?.irrigationStrategy;
    expect(strat?.p1ShotDurationSeconds).toBe(12);
    expect(strat?.p1ShotIntervalMinutes).toBe(20);
    expect(strat?.p2ShotDurationSeconds).toBe(18);
    expect(strat?.p2ShotIntervalMinutes).toBe(30);
    expect(strat?.p1ShotVolumePercent).toBe(4);
    expect(strat?.p2ShotVolumePercent).toBe(6);
    expect(strat?.shotSizingMode).toBe('volume');
    expect(strat?.declaredSteeringMode).toBe('generative');
    expect(strat?.dynamicShotEnabled).toBe(false);
    expect(strat?.dynamicAggressiveness).toBe(1.5);
    expect(strat?.dynamicRecovery).toBe(0.2);
    expect(strat?.dynamicShotSizeFloor).toBe(0.4);
    expect(strat?.dynamicIntervalCeiling).toBe(2.0);
  });

  it('falls back to legacy shared shot values when per-phase fields are absent', () => {
    const device = GrowspaceAdapter.transformGrowspace(
      null,
      wsWithStrategy({
        enabled: true,
        lights_on_time: '06:00:00',
        p0_duration_minutes: 60,
        p2_stop_before_lights_off_minutes: 120,
        target_vwc_percent: 55,
        maintenance_dryback_percent: 2,
        shot_duration_seconds: 25,
        shot_interval_minutes: 18,
      })
    );

    const strat = device?.irrigationStrategy;
    expect(strat?.p1ShotDurationSeconds).toBe(25);
    expect(strat?.p1ShotIntervalMinutes).toBe(18);
    expect(strat?.p2ShotDurationSeconds).toBe(25);
    expect(strat?.p2ShotIntervalMinutes).toBe(18);
    expect(strat?.shotSizingMode).toBe('seconds');
    expect(strat?.declaredSteeringMode ?? null).toBeNull();
    // Adaptive Shot Control defaults on when the backend omits the field, matching
    // the previously always-on size feedback.
    expect(strat?.dynamicShotEnabled).toBe(true);
  });

  it('deserializes substrate profile, pore-EC band, and EC modulation', () => {
    const device = GrowspaceAdapter.transformGrowspace(
      null,
      wsWithStrategy({
        enabled: true,
        substrate_profile: { media_type: 'rockwool', liters_per_pot: 6.5 },
        pore_ec_target_min: 2.5,
        pore_ec_target_max: 4.0,
        ec_modulation_enabled: true,
      })
    );

    const strat = device?.irrigationStrategy;
    expect(strat?.substrateProfile).toEqual({ mediaType: 'rockwool', litersPerPot: 6.5 });
    expect(strat?.poreEcTargetMin).toBe(2.5);
    expect(strat?.poreEcTargetMax).toBe(4.0);
    expect(strat?.ecModulationEnabled).toBe(true);
  });

  // The shape the shipped GSM release emits. Current backends always serialize
  // substrate_profile (default_factory), so the undefined case below only
  // occurs against that older payload.
  it('defaults band to null and modulation to false when absent', () => {
    const device = GrowspaceAdapter.transformGrowspace(null, wsWithStrategy({ enabled: true }));
    const strat = device?.irrigationStrategy;
    expect(strat?.poreEcTargetMin ?? null).toBeNull();
    expect(strat?.poreEcTargetMax ?? null).toBeNull();
    expect(strat?.ecModulationEnabled).toBe(false);
    expect(strat?.substrateProfile).toBeUndefined();
  });

  it('reads volume_mode_capable from the irrigation payload onto the device', () => {
    const capable = GrowspaceAdapter.transformGrowspace(null, {
      identity: { growspace_id: 'gs1', name: 'Tent', overview_entity_id: 'sensor.gs1' },
      irrigation: { irrigation_strategy: { enabled: true }, volume_mode_capable: true },
    } as unknown as GrowspaceAPIResponse);
    expect(capable?.volumeModeCapable).toBe(true);

    const notCapable = GrowspaceAdapter.transformGrowspace(null, wsWithStrategy({ enabled: true }));
    expect(notCapable?.volumeModeCapable).toBe(false);
  });
});

/**
 * The hydration path as it actually runs: the backend payload is parsed by the
 * slice schema at the hassCall seam *before* the adapter sees it. Feeding the
 * adapter a hand-built object (as the tests above do) skips the seam, so it
 * cannot catch a field the schema strips — these tests go through both.
 */
describe('GrowspaceAdapter irrigation strategy through the wire schema', () => {
  function hydrate(strategy: Record<string, unknown>) {
    const parsed = GrowspaceAPIResponseSchema.parse({
      identity: {
        growspace_id: 'gs1',
        name: 'Tent',
        overview_entity_id: 'sensor.gs1',
        type: 'normal',
      },
      irrigation: { irrigation_strategy: strategy },
    });
    return GrowspaceAdapter.transformGrowspace(null, parsed as unknown as GrowspaceAPIResponse)
      ?.irrigationStrategy;
  }

  it('surfaces the server-resolved photoperiod without schema stripping', () => {
    const parsed = GrowspaceAPIResponseSchema.parse({
      identity: {
        growspace_id: 'gs1',
        name: 'Tent',
        overview_entity_id: 'sensor.gs1',
        type: 'normal',
      },
      irrigation: { irrigation_config: { resolved_day_hours: 11 } },
    });

    const device = GrowspaceAdapter.transformGrowspace(
      null,
      parsed as unknown as GrowspaceAPIResponse
    );
    expect(device?.irrigationConfig.resolvedDayHours).toBe(11);
  });

  it('matches the backend fallback while hydrating an older payload', () => {
    const parsed = GrowspaceAPIResponseSchema.parse({
      identity: {
        growspace_id: 'gs1',
        name: 'Tent',
        overview_entity_id: 'sensor.gs1',
        type: 'normal',
      },
      irrigation: { irrigation_config: {} },
    });

    const device = GrowspaceAdapter.transformGrowspace(
      null,
      parsed as unknown as GrowspaceAPIResponse
    );
    expect(device?.irrigationConfig.resolvedDayHours).toBe(12);
  });

  const fullStrategy = {
    enabled: true,
    lights_on_time: '07:30:00',
    p0_duration_minutes: 45,
    p2_stop_before_lights_off_minutes: 90,
    target_vwc_percent: 62,
    maintenance_dryback_percent: 3.5,
    // Legacy mirror of P1 (__post_serialize__) — the value a stripped p1_* would
    // silently fall back to.
    shot_duration_seconds: 8,
    shot_interval_minutes: 12,
    p1_shot_duration_seconds: 8,
    p1_shot_interval_minutes: 12,
    p2_shot_duration_seconds: 14,
    p2_shot_interval_minutes: 25,
    p1_shot_volume_percent: 5.5,
    p2_shot_volume_percent: 2.5,
    shot_sizing_mode: 'volume',
    substrate_profile: { media_type: 'rockwool', liters_per_pot: 6.5 },
    pore_ec_target_min: 4.2,
    pore_ec_target_max: 7.8,
    ec_modulation_enabled: true,
    auto_light_tracking: true,
    detected_lights_on_time: '07:28:00',
    planned_lights_on_time: '07:00:00',
    declared_steering_mode: 'generative',
    dynamic_shot_enabled: false,
    dynamic_aggressiveness: 1.4,
    dynamic_recovery: 0.25,
    dynamic_shot_size_floor: 0.35,
    dynamic_interval_ceiling: 1.9,
  };

  it('survives a Pore EC band, Substrate Profile, sizing mode, and declared mode', () => {
    const strat = hydrate(fullStrategy);

    expect(strat?.poreEcTargetMin).toBe(4.2);
    expect(strat?.poreEcTargetMax).toBe(7.8);
    expect(strat?.ecModulationEnabled).toBe(true);
    expect(strat?.substrateProfile).toEqual({ mediaType: 'rockwool', litersPerPot: 6.5 });
    expect(strat?.shotSizingMode).toBe('volume');
    expect(strat?.declaredSteeringMode).toBe('generative');
  });

  it('survives the detected and planned lights-on that anchor the steering day', () => {
    const strat = hydrate(fullStrategy);

    expect(strat?.detectedLightsOnTime).toBe('07:28:00');
    expect(strat?.plannedLightsOnTime).toBe('07:00:00');
  });

  it('survives the dynamic_* tunables, including a disabled master toggle', () => {
    const strat = hydrate(fullStrategy);

    expect(strat?.dynamicShotEnabled).toBe(false);
    expect(strat?.dynamicAggressiveness).toBe(1.4);
    expect(strat?.dynamicRecovery).toBe(0.25);
    expect(strat?.dynamicShotSizeFloor).toBe(0.35);
    expect(strat?.dynamicIntervalCeiling).toBe(1.9);
  });

  it('keeps a per-phase shot duration that a stripped field would fake via the legacy value', () => {
    // P2 differs from the legacy mirror; if the schema strips p2_*, the adapter
    // reports the plausible legacy 8/12 instead of the stored 14/25.
    const strat = hydrate(fullStrategy);

    expect(strat?.p2ShotDurationSeconds).toBe(14);
    expect(strat?.p2ShotIntervalMinutes).toBe(25);
    expect(strat?.p1ShotDurationSeconds).toBe(8);
    expect(strat?.p1ShotIntervalMinutes).toBe(12);
  });

  it('still seeds both phases from the legacy fields when the backend omits per-phase keys', () => {
    const strat = hydrate({
      enabled: true,
      lights_on_time: '06:00:00',
      p0_duration_minutes: 60,
      p2_stop_before_lights_off_minutes: 120,
      target_vwc_percent: 55,
      maintenance_dryback_percent: 2,
      shot_duration_seconds: 25,
      shot_interval_minutes: 18,
    });

    expect(strat?.p1ShotDurationSeconds).toBe(25);
    expect(strat?.p2ShotDurationSeconds).toBe(25);
    expect(strat?.p1ShotIntervalMinutes).toBe(18);
    expect(strat?.p2ShotIntervalMinutes).toBe(18);
  });
});

function wsWithSubstrate(substrate: Record<string, unknown>): GrowspaceAPIResponse {
  return {
    identity: { growspace_id: 'gs1', name: 'Tent', overview_entity_id: 'sensor.gs1' },
    irrigation: { substrate },
  } as unknown as GrowspaceAPIResponse;
}

describe('GrowspaceAdapter substrate steering metrics', () => {
  it('deserializes the measured steering readout from the substrate payload', () => {
    const device = GrowspaceAdapter.transformGrowspace(
      null,
      wsWithSubstrate({
        overnight_dryback: 12.5,
        latest_overnight_event: {
          event_type: 'overnight',
          peak_vwc: 55.2,
          trough_vwc: 42.7,
          dryback: 12.5,
          peak_timestamp: '2026-06-13T06:00:00+00:00',
          trough_timestamp: '2026-06-13T18:00:00+00:00',
        },
        incycle_dryback_count: 4,
        incycle_dryback_avg: 3.1,
        ec_trend: 'rising',
        ec_trend_available: true,
        score: 0.6,
        measured_classification: 'generative',
        intent_deviation: 'more_generative',
        shot_composition: { ec_modulation_enabled: true, last_shot: null },
      })
    );

    const metrics = device?.steeringMetrics;
    expect(metrics?.overnightDryback).toBe(12.5);
    expect(metrics?.latestOvernightEvent?.peakVwc).toBe(55.2);
    expect(metrics?.latestOvernightEvent?.troughVwc).toBe(42.7);
    expect(metrics?.incycleDrybackCount).toBe(4);
    expect(metrics?.incycleDrybackAvg).toBe(3.1);
    expect(metrics?.ecTrend).toBe('rising');
    expect(metrics?.ecTrendAvailable).toBe(true);
    expect(metrics?.score).toBe(0.6);
    expect(metrics?.measuredClassification).toBe('generative');
    expect(metrics?.intentDeviation).toBe('more_generative');
    expect(metrics?.shotComposition).toEqual({
      ec_modulation_enabled: true,
      last_shot: null,
    });
  });

  it('marks EC trend unavailable when the backend reports no pore-EC reading', () => {
    const device = GrowspaceAdapter.transformGrowspace(
      null,
      wsWithSubstrate({
        ec_trend: null,
        ec_trend_available: false,
        score: null,
        measured_classification: null,
        intent_deviation: null,
      })
    );

    const metrics = device?.steeringMetrics;
    expect(metrics?.ecTrend).toBeNull();
    expect(metrics?.ecTrendAvailable).toBe(false);
    expect(metrics?.score).toBeNull();
    expect(metrics?.measuredClassification).toBeNull();
    expect(metrics?.intentDeviation).toBeNull();
  });

  it('leaves steeringMetrics undefined when the payload omits substrate', () => {
    const device = GrowspaceAdapter.transformGrowspace(null, {
      identity: { growspace_id: 'gs1', name: 'Tent' },
      irrigation: {},
    } as unknown as GrowspaceAPIResponse);
    expect(device?.steeringMetrics).toBeUndefined();
  });
});

// ─── LST Offset ──────────────────────────────────────────────────────────────

describe('GrowspaceAdapter lst_offset', () => {
  function wsWithEnvironment(env: Record<string, unknown>): GrowspaceAPIResponse {
    return {
      identity: { growspace_id: 'gs1', name: 'Tent', overview_entity_id: 'sensor.gs1' },
      environment: env,
    } as unknown as GrowspaceAPIResponse;
  }

  it('maps environment.lst_offset to environmentAttributes.lstOffset', () => {
    const device = GrowspaceAdapter.transformGrowspace(
      null,
      wsWithEnvironment({ lst_offset: -3.5 })
    );
    expect(device?.environmentAttributes?.lstOffset).toBe(-3.5);
  });

  it('leaves lstOffset undefined when backend omits it', () => {
    const device = GrowspaceAdapter.transformGrowspace(null, wsWithEnvironment({}));
    expect(device?.environmentAttributes?.lstOffset).toBeUndefined();
  });

  it('maps optional stress and mold thresholds', () => {
    const device = GrowspaceAdapter.transformGrowspace(
      null,
      wsWithEnvironment({ stress_threshold: 0.7, mold_threshold: 0.75 })
    );
    expect(device?.environmentAttributes?.stressThreshold).toBe(0.7);
    expect(device?.environmentAttributes?.moldThreshold).toBe(0.75);
  });

  it('uses null thresholds when an older backend omits them', () => {
    const device = GrowspaceAdapter.transformGrowspace(null, wsWithEnvironment({}));
    expect(device?.environmentAttributes?.stressThreshold).toBeNull();
    expect(device?.environmentAttributes?.moldThreshold).toBeNull();
  });
});

// ─── Notification settings (Config Dialog round-trip) ────────────────────────

describe('GrowspaceAdapter notification settings', () => {
  function wsWithNotifications(extra: Partial<GrowspaceAPIResponse>): GrowspaceAPIResponse {
    return {
      identity: { growspace_id: 'gs1', name: 'Tent', overview_entity_id: 'sensor.gs1' },
      ...extra,
    } as unknown as GrowspaceAPIResponse;
  }

  it('maps notification_settings + ai_auto_alerts onto device.notificationSettings', () => {
    const device = GrowspaceAdapter.transformGrowspace(
      null,
      wsWithNotifications({
        notification_settings: { criticalCooldownMinutes: 7, warningCooldownMinutes: 45 },
        ai_auto_alerts: false,
      } as unknown as Partial<GrowspaceAPIResponse>)
    );

    expect(device?.notificationSettings?.criticalCooldownMinutes).toBe(7);
    expect(device?.notificationSettings?.warningCooldownMinutes).toBe(45);
    expect(device?.notificationSettings?.aiAutoAlerts).toBe(false);
  });

  it('leaves notificationSettings undefined when the backend omits the settings', () => {
    const device = GrowspaceAdapter.transformGrowspace(null, wsWithNotifications({}));
    expect(device?.notificationSettings).toBeUndefined();
  });

  it('maps timed_notifications (snake_case) onto device.timedNotifications (camelCase)', () => {
    const device = GrowspaceAdapter.transformGrowspace(
      null,
      wsWithNotifications({
        timed_notifications: [
          { id: 'n1', message: 'Feed me', trigger_type: 'veg', day: 3, growspace_ids: ['gs-1'] },
        ],
      } as unknown as Partial<GrowspaceAPIResponse>)
    );

    expect(device?.timedNotifications).toEqual([
      { id: 'n1', message: 'Feed me', triggerType: 'veg', day: 3, growspaceIds: ['gs-1'] },
    ]);
  });

  it.each([
    { id: 'veg_start', stored: 'veg_start', expected: 'veg' },
    { id: 'flower_start', stored: 'flower_start', expected: 'flower' },
    { id: 'days_since_flip', stored: 'days_since_flip', expected: 'flower' },
    { id: 'bare stage', stored: 'dry', expected: 'dry' },
  ])('normalises the legacy trigger "$id" to the bare stage that fires', ({ stored, expected }) => {
    const device = GrowspaceAdapter.transformGrowspace(
      null,
      wsWithNotifications({
        timed_notifications: [
          { id: 'n1', message: 'Old', trigger_type: stored, day: 3, growspace_ids: [] },
        ],
      } as unknown as Partial<GrowspaceAPIResponse>)
    );

    expect(device?.timedNotifications?.[0].triggerType).toBe(expected);
  });

  it.each([
    { id: 'days_since_germination', stored: 'days_since_germination' },
    { id: 'nonsense', stored: 'whenever_i_feel_like_it' },
  ])('flags the unrecognised trigger "$id" instead of coercing it', ({ stored }) => {
    const device = GrowspaceAdapter.transformGrowspace(
      null,
      wsWithNotifications({
        timed_notifications: [
          { id: 'n1', message: 'Odd', trigger_type: stored, day: 3, growspace_ids: [] },
        ],
      } as unknown as Partial<GrowspaceAPIResponse>)
    );

    expect(device?.timedNotifications?.[0].triggerType).toEqual({ raw: stored });
  });

  it('leaves timedNotifications as an empty list when the backend omits them', () => {
    const device = GrowspaceAdapter.transformGrowspace(null, wsWithNotifications({}));
    expect(device?.timedNotifications).toEqual([]);
  });
});

// ─── Grow light (Config Dialog round-trip) ───────────────────────────────────

describe('GrowspaceAdapter grow light', () => {
  function wsWithEnvironment(env: Record<string, unknown>): GrowspaceAPIResponse {
    return {
      identity: { growspace_id: 'gs1', name: 'Tent', overview_entity_id: 'sensor.gs1' },
      environment: env,
    } as unknown as GrowspaceAPIResponse;
  }

  it('maps grow light entities, config, and AC Infinity bundle', () => {
    const device = GrowspaceAdapter.transformGrowspace(
      null,
      wsWithEnvironment({
        growlight_entities: ['switch.grow'],
        growlight_config: { enabled: true, power: 80, sunrise_enabled: false, sunrise_minutes: 0 },
        growlight_ac_infinity_devices: [
          {
            mode_entity: 'select.m',
            on_time_entity: 'time.on',
            off_time_entity: 'time.off',
            power_entity: 'number.p',
            sunrise_switch_entity: '',
            sunrise_duration_entity: '',
          },
        ],
      })
    );
    expect(device?.environmentAttributes?.growlightEntities).toEqual(['switch.grow']);
    expect(device?.environmentAttributes?.growlightConfig?.power).toBe(80);
    expect(device?.environmentAttributes?.growlightAcInfinityDevices?.[0].off_time_entity).toBe(
      'time.off'
    );
  });
});

describe('GrowspaceAdapter irrigation tanks through the wire schema', () => {
  const REAL_TANK = {
    sensor_entity: 'sensor.tank_level',
    name: 'Res A',
    warning_level: 30,
    fill_level: 62.5,
    is_warning: false,
    hours_remaining: 18.25,
    depletion_status: 'depleting',
    volume_liters: 200,
    stale_after_minutes: 0,
    water_history: {
      buckets_24h: [{ ts: '2026-08-11T05:00:00+00:00', liters: 0.4125 }],
      daily_7d: [{ date: '2026-08-10', consumed: 6.125, refilled: 0 }],
      recent_refills: [
        {
          timestamp: '2026-08-09T18:02:11+00:00',
          event_type: 'refill',
          pct_delta: 41.5,
          liters: 83,
        },
      ],
    },
  };

  function hydrate(tanks: unknown[]) {
    const parsed = GrowspaceAPIResponseSchema.parse({
      identity: {
        growspace_id: 'gs1',
        name: 'Tent',
        overview_entity_id: 'sensor.gs1',
        type: 'normal',
      },
      environment: { irrigation_tanks: tanks },
    });
    return GrowspaceAdapter.transformGrowspace(null, parsed as unknown as GrowspaceAPIResponse)
      ?.environmentAttributes?.irrigationTanks;
  }

  it('maps a row the backend really emits, water history included', () => {
    const tanks = hydrate([REAL_TANK]);
    expect(tanks).toHaveLength(1);
    expect(tanks?.[0]).toEqual({
      sensorEntity: 'sensor.tank_level',
      name: 'Res A',
      warningLevel: 30,
      fillLevel: 62.5,
      isWarning: false,
      hoursRemaining: 18.25,
      depletionStatus: 'depleting',
      volumeLiters: 200,
      staleAfterMinutes: 0,
      waterHistory: REAL_TANK.water_history,
    });
  });

  it('reads a missing staleness window as null: that backend would not take one back', () => {
    const { stale_after_minutes: _omitted, ...older } = REAL_TANK;
    expect(hydrate([older])?.[0].staleAfterMinutes).toBeNull();
  });

  it('keeps a null fill_level distinct from a zero reading', () => {
    // The view model emits null when the sensor is missing or unparseable, and
    // is_warning is false in that case rather than "below the warning level".
    const tanks = hydrate([{ ...REAL_TANK, fill_level: null, is_warning: false }]);
    expect(tanks?.[0].fillLevel).toBeNull();
  });

  it('drops only the malformed row, so one bad tank cannot blank the growspace', () => {
    const tanks = hydrate([
      REAL_TANK,
      { name: 'No sensor entity' },
      { ...REAL_TANK, name: 'Res B' },
    ]);
    expect(tanks?.map((t) => t.name)).toEqual(['Res A', 'Res B']);
  });

  it('omits the optional keys the backend leaves off a row', () => {
    const tanks = hydrate([
      {
        sensor_entity: 'sensor.t',
        name: 'Bare',
        warning_level: 30,
        fill_level: 10,
        is_warning: true,
      },
    ]);
    expect(tanks?.[0].hoursRemaining).toBeNull();
    expect(tanks?.[0].depletionStatus).toBeNull();
    expect(tanks?.[0].waterHistory).toBeUndefined();
  });
});

// ─── Acceptable Moisture Band (contract adaptation) ──────────────────────────

describe('GrowspaceAdapter acceptable moisture band', () => {
  function wsWithEnv(env: Record<string, unknown>): GrowspaceAPIResponse {
    return {
      identity: { growspace_id: 'gs1', name: 'Tent', overview_entity_id: 'sensor.gs1' },
      environment: env,
    } as unknown as GrowspaceAPIResponse;
  }

  it('maps a stored custom pair and the effective band', () => {
    const device = GrowspaceAdapter.transformGrowspace(
      null,
      wsWithEnv({
        soil_moisture_min: 32.5,
        soil_moisture_max: 54,
        soil_moisture_band: { min: 32.5, max: 54, is_custom: true },
      })
    );
    const attrs = device?.environmentAttributes;
    expect(attrs?.soilMoistureMin).toBe(32.5);
    expect(attrs?.soilMoistureMax).toBe(54);
    expect(attrs?.soilMoistureBand).toEqual({ min: 32.5, max: 54, is_custom: true });
  });

  it('maps an inherited band as null bounds, not as the defaults', () => {
    const device = GrowspaceAdapter.transformGrowspace(
      null,
      wsWithEnv({
        soil_moisture_min: null,
        soil_moisture_max: null,
        soil_moisture_band: { min: 20, max: 60, is_custom: false },
      })
    );
    const attrs = device?.environmentAttributes;
    expect(attrs?.soilMoistureMin).toBeNull();
    expect(attrs?.soilMoistureMax).toBeNull();
    expect(attrs?.soilMoistureBand?.is_custom).toBe(false);
  });

  it('maps sensor unit and compatibility when a sensor is configured', () => {
    const device = GrowspaceAdapter.transformGrowspace(
      null,
      wsWithEnv({
        soil_moisture_sensor: 'sensor.soil',
        soil_moisture_unit: '%',
        soil_moisture_band_compatible: true,
      })
    );
    expect(device?.environmentAttributes?.soilMoistureUnit).toBe('%');
    expect(device?.environmentAttributes?.soilMoistureBandCompatible).toBe(true);
  });

  it('degrades to an inherited band against a backend that predates the field', () => {
    // Card releases can outrun the integration; an absent band must read as
    // inherited rather than throwing or inventing a custom override.
    const device = GrowspaceAdapter.transformGrowspace(null, wsWithEnv({}));
    const attrs = device?.environmentAttributes;
    expect(attrs?.soilMoistureMin).toBeNull();
    expect(attrs?.soilMoistureMax).toBeNull();
    expect(attrs?.soilMoistureBand).toBeUndefined();
    expect(attrs?.soilMoistureBandCompatible).toBeUndefined();
  });
});

describe('GrowspaceAdapter irrigation recipes through the wire schema', () => {
  const STEERING_RECIPE = {
    id: 'contract-recipe-steering',
    name: 'Zulu',
    kind: 'crop_steering',
    provenance: {
      media_type: 'rockwool',
      liters_per_pot: 7.5,
      pump_flow_rate_ml_per_sec: 13.5,
      stage: 'flower',
      week: 3,
    },
    crop_steering: {
      lights_on_time: '06:00:00',
      p0_duration_minutes: 90,
      p2_stop_before_lights_off_minutes: 75,
      target_vwc_percent: 58,
      maintenance_dryback_percent: 3.5,
      p1_shot_volume_percent: 4.5,
      p1_shot_interval_minutes: 20,
      p2_shot_volume_percent: 3,
      p2_shot_interval_minutes: 30,
      auto_light_tracking: true,
      dynamic_shot_enabled: true,
      dynamic_aggressiveness: 1.2,
      dynamic_recovery: 0.15,
      dynamic_shot_size_floor: 0.6,
      dynamic_interval_ceiling: 1.8,
      pore_ec_target_min: 2.1,
      pore_ec_target_max: 2.8,
      ec_modulation_enabled: true,
    },
    schedule: null,
    created_at: '2026-08-04T09:00:00+00:00',
  };

  function hydrate(irrigation: Record<string, unknown>) {
    const parsed = GrowspaceAPIResponseSchema.parse({
      identity: {
        growspace_id: 'gs1',
        name: 'Tent',
        overview_entity_id: 'sensor.gs1',
        type: 'normal',
      },
      irrigation,
    });
    return GrowspaceAdapter.transformGrowspace(null, parsed as unknown as GrowspaceAPIResponse);
  }

  it('reads the library off the payload, name-ordered', () => {
    const device = hydrate({
      recipes: {
        z: STEERING_RECIPE,
        a: { ...STEERING_RECIPE, id: 'a', name: 'Alpha' },
      },
    });

    expect(device?.irrigationRecipes?.map((r) => r.name)).toEqual(['Alpha', 'Zulu']);
  });

  it('carries the provenance the picker sorts and warns on', () => {
    const device = hydrate({ recipes: { z: STEERING_RECIPE } });

    expect(device?.irrigationRecipes?.[0]).toEqual({
      id: 'contract-recipe-steering',
      name: 'Zulu',
      kind: 'crop_steering',
      provenance: {
        mediaType: 'rockwool',
        litersPerPot: 7.5,
        pumpFlowRateMlPerSec: 13.5,
        stage: 'flower',
        week: 3,
      },
      cropSteering: STEERING_RECIPE.crop_steering,
      schedule: null,
      createdAt: '2026-08-04T09:00:00+00:00',
    });
  });

  it('carries the stored setpoints for the library editor to correct', () => {
    // Wire-shaped on purpose: the editor is their only reader and sends the
    // changed ones straight back under these same names.
    const device = hydrate({ recipes: { z: STEERING_RECIPE } });

    expect(device?.irrigationRecipes?.[0].cropSteering?.p1_shot_volume_percent).toBe(4.5);
    expect(device?.irrigationRecipes?.[0].schedule).toBeNull();
  });

  it('carries the schedule half for a schedule recipe', () => {
    const device = hydrate({
      recipes: {
        s: {
          ...STEERING_RECIPE,
          id: 's',
          kind: 'schedule',
          crop_steering: null,
          schedule: {
            irrigation_times: [{ time: '08:00:00', duration: 30 }],
            drain_times: [],
            irrigation_duration: 30,
            drain_duration: null,
            daily_volume_cap_liters: 12.5,
            max_cycles_per_day: 6,
            skip_during_dark: true,
          },
        },
      },
    });

    expect(device?.irrigationRecipes?.[0].cropSteering).toBeNull();
    expect(device?.irrigationRecipes?.[0].schedule?.max_cycles_per_day).toBe(6);
  });

  it('keeps an empty library distinct from a backend that predates the feature', () => {
    expect(hydrate({ recipes: {} })?.irrigationRecipes).toEqual([]);
    expect(hydrate({})?.irrigationRecipes).toBeUndefined();
  });

  it('deserializes the recipe stamp and its drift verdict', () => {
    const device = hydrate({
      irrigation_strategy: {
        enabled: true,
        lights_on_time: '06:00:00',
        p0_duration_minutes: 60,
        p2_stop_before_lights_off_minutes: 120,
        target_vwc_percent: 55,
        maintenance_dryback_percent: 2,
        shot_duration_seconds: 10,
        shot_interval_minutes: 15,
        applied_recipe_id: 'contract-recipe-steering',
        recipe_applied_at: '2026-08-10T07:15:00+00:00',
      },
      applied_recipe_drifted: false,
    });

    expect(device?.irrigationStrategy?.appliedRecipeId).toBe('contract-recipe-steering');
    expect(device?.irrigationStrategy?.recipeAppliedAt).toBe('2026-08-10T07:15:00+00:00');
    expect(device?.appliedRecipeDrifted).toBe(false);
  });

  it('reads an unapplied growspace as the third state, not as false', () => {
    const device = hydrate({
      irrigation_strategy: {
        enabled: true,
        lights_on_time: '06:00:00',
        p0_duration_minutes: 60,
        p2_stop_before_lights_off_minutes: 120,
        target_vwc_percent: 55,
        maintenance_dryback_percent: 2,
        shot_duration_seconds: 10,
        shot_interval_minutes: 15,
      },
    });

    expect(device?.irrigationStrategy?.appliedRecipeId).toBeNull();
    expect(device?.appliedRecipeDrifted).toBeNull();
  });
});

describe('GrowspaceAdapter irrigation programs through the wire schema', () => {
  const RECIPE = {
    id: 'r-flower',
    name: 'Flower generative',
    kind: 'crop_steering',
    provenance: {
      media_type: 'coco',
      liters_per_pot: 5,
      pump_flow_rate_ml_per_sec: 11,
      stage: 'flower',
      week: 3,
    },
    crop_steering: {
      lights_on_time: '06:00:00',
      p0_duration_minutes: 90,
      p2_stop_before_lights_off_minutes: 75,
      target_vwc_percent: 58,
      maintenance_dryback_percent: 3.5,
      p1_shot_volume_percent: 4.5,
      p1_shot_interval_minutes: 20,
      p2_shot_volume_percent: 3,
      p2_shot_interval_minutes: 30,
      auto_light_tracking: true,
      dynamic_shot_enabled: true,
      dynamic_aggressiveness: 1.2,
      dynamic_recovery: 0.15,
      dynamic_shot_size_floor: 0.6,
      dynamic_interval_ceiling: 1.8,
      pore_ec_target_min: 2.1,
      pore_ec_target_max: 2.8,
      ec_modulation_enabled: true,
    },
    schedule: null,
    created_at: '2026-08-04T09:00:00+00:00',
  };

  const PROGRAM = {
    id: 'p1',
    name: 'Zulu run',
    slots: [
      { stage: 'veg', week: 1, recipe_id: 'r-veg' },
      { stage: 'flower', week: 3, recipe_id: 'r-flower' },
    ],
    created_at: '2026-08-06T09:00:00+00:00',
  };

  const PROGRAM_STATE = {
    program_id: 'p1',
    name: 'Zulu run',
    stage: 'flower',
    week: 3,
    slot: { stage: 'flower', week: 3, recipe_id: 'r-flower' },
    recipe: RECIPE,
    auto_advance: true,
    progression: {
      state: 'up_to_date',
      hold: null,
      detail: "Irrigation recipe 'Flower generative' is the one this growspace is running.",
    },
  };

  function hydrate(irrigation: Record<string, unknown>) {
    const parsed = GrowspaceAPIResponseSchema.parse({
      identity: {
        growspace_id: 'gs1',
        name: 'Tent',
        overview_entity_id: 'sensor.gs1',
        type: 'normal',
      },
      irrigation,
    });
    return GrowspaceAdapter.transformGrowspace(null, parsed as unknown as GrowspaceAPIResponse);
  }

  it('reads the program library off the payload, name-ordered and camelised', () => {
    const device = hydrate({
      programs: { p1: PROGRAM, a: { ...PROGRAM, id: 'a', name: 'Alpha run' } },
    });

    expect(device?.irrigationPrograms?.map((p) => p.name)).toEqual(['Alpha run', 'Zulu run']);
    expect(device?.irrigationPrograms?.[1].slots).toEqual([
      { stage: 'veg', week: 1, recipeId: 'r-veg' },
      { stage: 'flower', week: 3, recipeId: 'r-flower' },
    ]);
  });

  it('keeps an empty program library distinct from a backend that predates it', () => {
    expect(hydrate({ programs: {} })?.irrigationPrograms).toEqual([]);
    expect(hydrate({})?.irrigationPrograms).toBeUndefined();
  });

  it('deserializes the resolved position, its slot and its recipe', () => {
    const device = hydrate({ program: PROGRAM_STATE });

    expect(device?.irrigationProgram).toMatchObject({
      programId: 'p1',
      name: 'Zulu run',
      stage: 'flower',
      week: 3,
      slot: { stage: 'flower', week: 3, recipeId: 'r-flower' },
      autoAdvance: true,
    });
    // The nested recipe goes through the same mapper as the library's copy.
    expect(device?.irrigationProgram?.recipe?.name).toBe('Flower generative');
    expect(device?.irrigationProgram?.recipe?.provenance.mediaType).toBe('coco');
    expect(device?.irrigationProgram?.recipe?.cropSteering?.p1_shot_volume_percent).toBe(4.5);
  });

  it('carries the progression the card reads and never re-derives', () => {
    const device = hydrate({
      program: {
        ...PROGRAM_STATE,
        progression: { state: 'held', hold: 'no_slot', detail: 'defines no slot' },
      },
    });

    expect(device?.irrigationProgram?.progression).toEqual({
      state: 'held',
      hold: 'no_slot',
      detail: 'defines no slot',
    });
  });

  it('narrows an unrecognised state or hold to null, keeping the sentence', () => {
    // The hold set has grown before. A seventh cause must degrade rather than
    // be mistaken for one of the six, and must never fail the payload parse.
    const device = hydrate({
      program: {
        ...PROGRAM_STATE,
        progression: { state: 'quantum', hold: 'sideways', detail: 'something new' },
      },
    });

    expect(device?.irrigationProgram?.progression).toEqual({
      state: null,
      hold: null,
      detail: 'something new',
    });
  });

  it('reports a slot naming a deleted recipe as a slot with no recipe', () => {
    const device = hydrate({ program: { ...PROGRAM_STATE, recipe: null } });

    expect(device?.irrigationProgram?.slot).not.toBeNull();
    expect(device?.irrigationProgram?.recipe).toBeNull();
  });

  it('collapses an absent block and an explicit null onto "nothing bound"', () => {
    expect(hydrate({ program: null })?.irrigationProgram).toBeNull();
    expect(hydrate({})?.irrigationProgram).toBeNull();
  });

  it('deserializes the binding and the auto-advance opt-in', () => {
    const device = hydrate({
      irrigation_strategy: {
        enabled: true,
        lights_on_time: '06:00:00',
        p0_duration_minutes: 60,
        p2_stop_before_lights_off_minutes: 120,
        target_vwc_percent: 55,
        maintenance_dryback_percent: 2,
        shot_duration_seconds: 10,
        shot_interval_minutes: 15,
        irrigation_program_id: 'p1',
      },
      irrigation_config: { program_auto_advance: true },
    });

    expect(device?.irrigationStrategy?.irrigationProgramId).toBe('p1');
    expect(device?.irrigationConfig?.programAutoAdvance).toBe(true);
  });

  it('reads no binding as null rather than as undefined', () => {
    const device = hydrate({
      irrigation_strategy: {
        enabled: true,
        lights_on_time: '06:00:00',
        p0_duration_minutes: 60,
        p2_stop_before_lights_off_minutes: 120,
        target_vwc_percent: 55,
        maintenance_dryback_percent: 2,
        shot_duration_seconds: 10,
        shot_interval_minutes: 15,
      },
    });

    expect(device?.irrigationStrategy?.irrigationProgramId).toBeNull();
  });
});

describe('GrowspaceAdapter metering through the wire schema', () => {
  function hydrate(payload: Record<string, unknown>) {
    const parsed = GrowspaceAPIResponseSchema.parse({
      identity: {
        growspace_id: 'gs1',
        name: 'Tent',
        overview_entity_id: 'sensor.gs1',
        type: 'normal',
      },
      ...payload,
    });
    return GrowspaceAdapter.transformGrowspace(null, parsed as unknown as GrowspaceAPIResponse);
  }

  it('maps each flow meter to its sensor and placement', () => {
    const device = hydrate({
      environment: {
        flow_meters: [
          { entity_id: 'sensor.supply_flow', placement: 'supply' },
          { entity_id: 'sensor.north_flow', placement: 'north' },
        ],
      },
    });
    expect(device?.environmentAttributes?.flowMeters).toEqual([
      { entityId: 'sensor.supply_flow', placement: 'supply' },
      { entityId: 'sensor.north_flow', placement: 'north' },
    ]);
  });

  it('carries the calibration block, and nothing when a backend predates it', () => {
    const calibration = {
      zones: [
        {
          zone_id: 'default',
          stage: 'disputed',
          evidence_count: 6,
          median_ratio: 1.3,
          meter: 'sensor.supply_flow',
        },
      ],
    };
    expect(hydrate({ calibration })?.calibration).toEqual(calibration);
    expect(hydrate({})?.calibration).toBeUndefined();
  });
});
