/**
 * #488 asked whether the "field X survives the parse" tests here become
 * redundant once the wire types are derived from these schemas. They do not,
 * and the reason is worth keeping: TypeScript only errors on a key someone
 * *reads*, while ADR 0031 requires declaring every key the backend *emits*.
 *
 * So these stay, each carrying something a type cannot express:
 *
 * - the whole-object `toEqual` round-trips also pin the unread keys
 *   (`max_daily_readings`) and the rows inside an Opaque Region
 *   (`daily_readings`), which no read site would catch
 * - `keeps every field the backend emits` checks all 27 strategy keys at once
 *   — the stand-in for the Contract Fixture until ADR 0029's fixture lands
 * - the collection-schema variants exercise the `z.record` path that hydration
 *   actually takes, not just the response schema
 * - `dynamic_shot_enabled false` and `volume_mode_capable` false-vs-absent
 *   assert a value is not collapsed into a default, which is not a shape claim
 */

import { describe, it, expect } from 'vitest';
import { ZodError } from 'zod';
import {
  GrowspaceAPIResponseSchema,
  GrowspaceAPICollectionSchema,
  CirculationFanConfigSchema,
  GrowLightConfigSchema,
  ExhaustFanConfigSchema,
  SetupModulesSchema,
} from './schema';

describe('CirculationFanConfigSchema', () => {
  it('rejects an unknown regulation_mode', () => {
    expect(() =>
      CirculationFanConfigSchema.parse({
        enabled: false,
        regulation_mode: 'auto',
        min_speed: 0,
        max_speed: 100,
        vpd_target: 1.0,
        vpd_tolerance: 0.2,
        humidity_target: 60.0,
        humidity_tolerance: 5.0,
        temperature_target: 25.0,
        temperature_tolerance: 2.0,
        critical_temp_low: null,
        critical_temp_high: null,
        critical_temp_hysteresis: 1.0,
        wind_enabled: false,
        wind_period_seconds: 60,
        wind_amplitude_pct: 10,
        stage_vpd_enabled: false,
      })
    ).toThrow(ZodError);
  });

  it('parses a full backend payload', () => {
    const result = CirculationFanConfigSchema.parse({
      enabled: true,
      regulation_mode: 'humidity',
      min_speed: 20,
      max_speed: 90,
      vpd_target: 1.2,
      vpd_tolerance: 0.15,
      humidity_target: 65.0,
      humidity_tolerance: 4.0,
      temperature_target: 24.0,
      temperature_tolerance: 1.5,
      critical_temp_low: 18.0,
      critical_temp_high: 32.0,
      critical_temp_hysteresis: 2.0,
      wind_enabled: true,
      wind_period_seconds: 120,
      wind_amplitude_pct: 20,
      stage_vpd_enabled: false,
    });
    expect(result).toEqual({
      enabled: true,
      regulation_mode: 'humidity',
      min_speed: 20,
      max_speed: 90,
      vpd_target: 1.2,
      vpd_tolerance: 0.15,
      humidity_target: 65.0,
      humidity_tolerance: 4.0,
      temperature_target: 24.0,
      temperature_tolerance: 1.5,
      critical_temp_low: 18.0,
      critical_temp_high: 32.0,
      critical_temp_hysteresis: 2.0,
      wind_enabled: true,
      wind_period_seconds: 120,
      wind_amplitude_pct: 20,
      stage_vpd_enabled: false,
      stage_vpd_overrides: {},
    });
  });
});

describe('ExhaustFanConfigSchema', () => {
  it('parses a full backend payload (no regulation_mode/wind, defaults stage_vpd_overrides)', () => {
    const result = ExhaustFanConfigSchema.parse({
      enabled: true,
      min_speed: 15,
      max_speed: 85,
      vpd_target: 1.2,
      vpd_tolerance: 0.3,
      humidity_target: 55.0,
      humidity_tolerance: 6.0,
      temperature_target: 24.0,
      temperature_tolerance: 3.0,
      critical_temp_low: 17.0,
      critical_temp_high: 31.0,
      critical_temp_hysteresis: 1.0,
      stage_vpd_enabled: true,
    });
    expect(result).toEqual({
      enabled: true,
      min_speed: 15,
      max_speed: 85,
      vpd_target: 1.2,
      vpd_tolerance: 0.3,
      humidity_target: 55.0,
      humidity_tolerance: 6.0,
      temperature_target: 24.0,
      temperature_tolerance: 3.0,
      critical_temp_low: 17.0,
      critical_temp_high: 31.0,
      critical_temp_hysteresis: 1.0,
      stage_vpd_enabled: true,
      stage_vpd_overrides: {},
    });
  });

  it('rejects a non-numeric temperature_target', () => {
    expect(() =>
      ExhaustFanConfigSchema.parse({
        enabled: false,
        min_speed: 0,
        max_speed: 100,
        vpd_target: 1.0,
        vpd_tolerance: 0.2,
        humidity_target: 60.0,
        humidity_tolerance: 5.0,
        temperature_target: 'warm',
        temperature_tolerance: 2.0,
        critical_temp_low: null,
        critical_temp_high: null,
        critical_temp_hysteresis: 1.0,
        stage_vpd_enabled: false,
      })
    ).toThrow(ZodError);
  });
});

describe('Growspace Zod Schemas', () => {
  describe('GrowspaceAPIResponseSchema', () => {
    it('should parse an empty object successfully using default values', () => {
      const parsed = GrowspaceAPIResponseSchema.parse({});
      expect(parsed).toEqual({
        identity: { growspace_id: '', name: '', type: 'normal' },
        grid: {
          rows: 3,
          plants_per_row: 3,
          total_plants: 0,
          grid: {},
        },
        environment: {
          circulation_fan_entities: [],
          exhaust_fan_entities: [],
          humidifier_entities: [],
          dehumidifier_entities: [],
          exhaust_fan_ac_infinity_devices: [],
          circulation_fan_ac_infinity_devices: [],
          humidifier_ac_infinity_devices: [],
          dehumidifier_ac_infinity_devices: [],
          growlight_entities: [],
          growlight_ac_infinity_devices: [],
          light_sensors: [],
          temperature_sensors: [],
          humidity_sensors: [],
          vpd_sensors: [],
          lung_room_temp_sensors: [],
          power_sensors: [],
          ph_sensors: [],
          feed_ec_sensors: [],
          bulk_ec_sensors: [],
          pore_ec_sensors: [],
          runoff_ec_sensors: [],
          drain_volume_sensors: [],
          flow_meters: [],
          humidifier_thresholds: {},
          dehumidifier_thresholds: {},
          vpd_optimal_overrides: {},
          substrate_temperature_sensors: [],
          camera_entities: [],
          energy_sensors: [],
          irrigation_tanks: [],
          active_events: {},
        },
        sensors: {
          sensor_types: {},
          sensor_coordinates: {},
          sensor_groups: [],
        },
        irrigation: {
          irrigation_config: {
            irrigation_times: [],
            drain_times: [],
            ec_target_ranges: [],
          },
          irrigation_strategy: null,
          cycles_today: 0,
          volume_dispensed_today: 0,
        },
        metrics: {
          vpd_status: 'unknown',
          vpd_target_min: 0,
          vpd_target_max: 0,
          vpd_danger_min: 0,
          vpd_danger_max: 0,
          granular_stage: 'unknown',
          is_day: false,
          veg_week: 0,
          flower_week: 0,
          max_veg_days: 0,
          max_flower_days: 0,
          max_dry_days: 0,
          max_cure_days: 0,
          max_stage_summary: '',
        },
      });
    });

    it('parses null vpd metrics and defaults them to 0', () => {
      const parsed = GrowspaceAPIResponseSchema.parse({
        metrics: {
          vpd_target_min: null,
          vpd_target_max: null,
          vpd_danger_min: null,
          vpd_danger_max: null,
        },
      });
      expect(parsed.metrics.vpd_target_min).toBe(0);
      expect(parsed.metrics.vpd_target_max).toBe(0);
      expect(parsed.metrics.vpd_danger_min).toBe(0);
      expect(parsed.metrics.vpd_danger_max).toBe(0);
    });

    it('validates circulation_fan_config when present in the environment block', () => {
      expect(() =>
        GrowspaceAPIResponseSchema.parse({
          environment: {
            circulation_fan_config: {
              enabled: true,
              regulation_mode: 'invalid_mode',
              min_speed: 10,
              max_speed: 95,
              vpd_target: 1.1,
              vpd_tolerance: 0.2,
              humidity_target: 60.0,
              humidity_tolerance: 5.0,
              temperature_target: 25.0,
              temperature_tolerance: 2.0,
              critical_temp_low: null,
              critical_temp_high: null,
              critical_temp_hysteresis: 1.0,
              wind_enabled: false,
              wind_period_seconds: 60,
              wind_amplitude_pct: 10,
              stage_vpd_enabled: false,
            },
          },
        })
      ).toThrow(ZodError);
    });

    it('accepts vpd_optimal_overrides in the environment block and defaults to {} when absent', () => {
      const withOverrides = GrowspaceAPIResponseSchema.parse({
        environment: {
          vpd_optimal_overrides: {
            veg: { day: { low: 0.8, high: 1.2 }, night: { low: 0.6, high: 1.0 } },
          },
        },
      });
      expect(withOverrides.environment.vpd_optimal_overrides).toEqual({
        veg: { day: { low: 0.8, high: 1.2 }, night: { low: 0.6, high: 1.0 } },
      });

      const withoutOverrides = GrowspaceAPIResponseSchema.parse({ environment: {} });
      expect(withoutOverrides.environment.vpd_optimal_overrides).toEqual({});
    });

    it('accepts nullable stress and mold thresholds in the environment block', () => {
      const parsed = GrowspaceAPIResponseSchema.parse({
        environment: { stress_threshold: 0.7, mold_threshold: null },
      });
      expect(parsed.environment.stress_threshold).toBe(0.7);
      expect(parsed.environment.mold_threshold).toBeNull();
    });

    describe('flow meters (GSM#902)', () => {
      it('keeps each meter with its placement', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          environment: {
            flow_meters: [
              { entity_id: 'sensor.supply_flow', placement: 'supply' },
              { entity_id: 'sensor.zone_flow', placement: 'north' },
            ],
          },
        });
        expect(parsed.environment.flow_meters).toEqual([
          { entity_id: 'sensor.supply_flow', placement: 'supply' },
          { entity_id: 'sensor.zone_flow', placement: 'north' },
        ]);
      });

      it('still accepts the retired irrigation_flow_sensors an older backend sends', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          environment: { irrigation_flow_sensors: ['sensor.old_flow'] },
        });
        expect(parsed.environment.flow_meters).toEqual([]);
      });
    });

    describe('calibration (ADR-0064 item 13)', () => {
      const calibration = {
        zones: [
          {
            zone_id: 'default',
            stage: 'verified',
            evidence_count: 5,
            median_ratio: 1.02,
            meter: 'sensor.zone_flow',
          },
          {
            zone_id: 'north',
            stage: 'unverified',
            evidence_count: 0,
            median_ratio: null,
            meter: null,
          },
        ],
        tank_pump_disagreement: {
          state: 'raised',
          raised_on: '2026-08-10',
          message: 'The tank dropped 12.4 L yesterday; the pump delivered 8.1 L (35% less).',
          days: [
            {
              date: '2026-08-10',
              tank_drop_l: 12.4,
              hand_watering_l: 0,
              pump_l: 8.1,
              verdict: 'disagrees',
            },
          ],
        },
        unattributed_flow: [
          {
            entity_id: 'sensor.supply_flow',
            placement: 'supply',
            days: [{ date: '2026-08-10', unattributed_l: 0.84 }],
          },
        ],
      };

      it('keeps every part of the block', () => {
        expect(GrowspaceAPIResponseSchema.parse({ calibration }).calibration).toEqual(calibration);
      });

      it('leaves the block undefined when an older backend omits it', () => {
        expect(GrowspaceAPIResponseSchema.parse({}).calibration).toBeUndefined();
      });

      it('accepts a block from before zones and Unattributed Flow were added', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          calibration: { tank_pump_disagreement: calibration.tank_pump_disagreement },
        });
        expect(parsed.calibration?.zones).toBeUndefined();
        expect(parsed.calibration?.unattributed_flow).toBeUndefined();
      });
    });

    describe('subareas (top-level payload key)', () => {
      it('parses subareas in the get_subareas wire shape', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          subareas: [
            {
              id: 'sa1',
              name: 'Veg Shelf',
              environment_config: {
                temperature_sensors: ['sensor.shelf_temp'],
                humidity_sensors: ['sensor.shelf_hum'],
              },
            },
          ],
        });

        expect(parsed.subareas).toEqual([
          {
            id: 'sa1',
            name: 'Veg Shelf',
            environment_config: {
              temperature_sensors: ['sensor.shelf_temp'],
              humidity_sensors: ['sensor.shelf_hum'],
            },
          },
        ]);
      });

      it('leaves subareas undefined when the key is absent (older backends)', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({});
        expect(parsed.subareas).toBeUndefined();
      });

      it('parses an empty subareas list (new backend, no subareas configured)', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({ subareas: [] });
        expect(parsed.subareas).toEqual([]);
      });

      it('rejects subarea entries missing required fields', () => {
        expect(() =>
          GrowspaceAPIResponseSchema.parse({
            subareas: [{ id: 'sa1', environment_config: {} }],
          })
        ).toThrow(ZodError);
      });
    });

    describe('volume_mode_capable', () => {
      it('survives a parse round-trip on the irrigation wrapper', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: { irrigation_config: {}, volume_mode_capable: true },
        });

        expect(parsed.irrigation.volume_mode_capable).toBe(true);
      });

      it('keeps a reported-false growspace distinct from one that omits the flag', () => {
        const notCapable = GrowspaceAPIResponseSchema.parse({
          irrigation: { irrigation_config: {}, volume_mode_capable: false },
        });
        const older = GrowspaceAPIResponseSchema.parse({
          irrigation: { irrigation_config: {} },
        });

        expect(notCapable.irrigation.volume_mode_capable).toBe(false);
        expect(older.irrigation.volume_mode_capable).toBeUndefined();
      });
    });

    describe('IrrigationScheduleItemSchema & IrrigationConfigSchema', () => {
      it('keeps the configured pump flow rate', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_config: { pump_flow_rate_ml_per_sec: 12.5 },
          },
        });

        expect(parsed.irrigation.irrigation_config.pump_flow_rate_ml_per_sec).toBe(12.5);
      });

      it('keeps the server-resolved crop-steering photoperiod', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_config: { resolved_day_hours: 11 },
          },
        });

        expect(parsed.irrigation.irrigation_config.resolved_day_hours).toBe(11);
      });

      it('keeps the Startup Inhibit grace period', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_config: { startup_grace_minutes: 5 },
          },
        });

        expect(parsed.irrigation.irrigation_config.startup_grace_minutes).toBe(5);
      });

      it('accepts a backend that predates the Startup Inhibit grace period', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_config: { irrigation_duration: 30 },
          },
        });

        expect(parsed.irrigation.irrigation_config.startup_grace_minutes).toBeUndefined();
      });

      it('keeps the Unknown Tank Level grace period', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_config: { tank_unknown_grace_minutes: 10 },
          },
        });

        expect(parsed.irrigation.irrigation_config.tank_unknown_grace_minutes).toBe(10);
      });

      it('accepts a backend that predates the Unknown Tank Level grace period', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_config: { irrigation_duration: 30 },
          },
        });

        expect(parsed.irrigation.irrigation_config.tank_unknown_grace_minutes).toBeUndefined();
      });

      it('keeps the Control Input validity settings', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_config: {
              sensor_stale_after_minutes: 30,
              sensor_alert_delay_minutes: 15,
              moisture_zero_is_implausible: true,
            },
          },
        });

        const config = parsed.irrigation.irrigation_config;
        expect(config.sensor_stale_after_minutes).toBe(30);
        expect(config.sensor_alert_delay_minutes).toBe(15);
        expect(config.moisture_zero_is_implausible).toBe(true);
      });

      it('accepts a backend that predates the Control Input validity settings', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_config: { irrigation_duration: 30 },
          },
        });

        const config = parsed.irrigation.irrigation_config;
        expect(config.sensor_stale_after_minutes).toBeUndefined();
        expect(config.sensor_alert_delay_minutes).toBeUndefined();
        expect(config.moisture_zero_is_implausible).toBeUndefined();
      });

      it('keeps the unexpected ON policy, and one a newer backend adds', () => {
        for (const policy of ['alert', 'enforce_off', 'ask_first']) {
          const parsed = GrowspaceAPIResponseSchema.parse({
            irrigation: { irrigation_config: { unexpected_on_policy: policy } },
          });
          expect(parsed.irrigation.irrigation_config.unexpected_on_policy).toBe(policy);
        }
        const older = GrowspaceAPIResponseSchema.parse({
          irrigation: { irrigation_config: { irrigation_duration: 30 } },
        });
        expect(older.irrigation.irrigation_config.unexpected_on_policy).toBeUndefined();
      });

      it('keeps the pump cycle runtime limits', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_config: { max_cycle_seconds: 600, min_interval_minutes: 5 },
          },
        });

        expect(parsed.irrigation.irrigation_config.max_cycle_seconds).toBe(600);
        expect(parsed.irrigation.irrigation_config.min_interval_minutes).toBe(5);
      });

      it('accepts a backend that predates the pump cycle runtime limits', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_config: { irrigation_duration: 30 },
          },
        });

        expect(parsed.irrigation.irrigation_config.max_cycle_seconds).toBeUndefined();
        expect(parsed.irrigation.irrigation_config.min_interval_minutes).toBeUndefined();
      });

      it('should parse irrigation schedule items using time and duration', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_config: {
              irrigation_times: [{ time: '08:00', duration: 15 }],
            },
          },
        });

        expect(parsed.irrigation.irrigation_config.irrigation_times).toEqual([
          { time: '08:00', duration: 15 },
        ]);
      });

      it('should transform a simple time string to a schedule object', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_config: {
              irrigation_times: ['08:00', '12:00'],
              drain_times: ['18:00'],
            },
          },
        });

        expect(parsed.irrigation.irrigation_config.irrigation_times).toEqual([
          { time: '08:00' },
          { time: '12:00' },
        ]);

        expect(parsed.irrigation.irrigation_config.drain_times).toEqual([{ time: '18:00' }]);
      });

      it('should fallback to start_time and duration_seconds', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_config: {
              irrigation_times: [{ start_time: '09:00', duration_seconds: 60 }],
            },
          },
        });

        expect(parsed.irrigation.irrigation_config.irrigation_times).toEqual([
          { time: '09:00', duration: 60 },
        ]);
      });

      it('should handle falsy/missing duration and duration_seconds', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_config: {
              irrigation_times: [
                { time: '10:00' },
                { start_time: '11:00', duration: null, duration_seconds: null },
              ],
            },
          },
        });

        expect(parsed.irrigation.irrigation_config.irrigation_times).toEqual([
          { time: '10:00', duration: undefined },
          { time: '11:00', duration: undefined },
        ]);
      });

      it('should handle duration fallback when both duration and duration_seconds are provided', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_config: {
              irrigation_times: [{ time: '10:00', duration: 30, duration_seconds: 90 }],
            },
          },
        });

        expect(parsed.irrigation.irrigation_config.irrigation_times).toEqual([
          { time: '10:00', duration: 30 },
        ]);
      });

      it('should fail validation if both time and start_time are missing', () => {
        expect(() => {
          GrowspaceAPIResponseSchema.parse({
            irrigation: {
              irrigation_config: {
                irrigation_times: [{ duration: 45 }],
              },
            },
          });
        }).toThrow(ZodError);

        try {
          GrowspaceAPIResponseSchema.parse({
            irrigation: {
              irrigation_config: {
                irrigation_times: [{ duration: 45 }],
              },
            },
          });
        } catch (error) {
          const err = error as ZodError;
          expect(err.issues[0].message).toBe('Time is required');
        }
      });
    });

    describe('IrrigationStrategySchema', () => {
      it('should parse a complete strategy with default tracking options', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_strategy: {
              enabled: true,
              lights_on_time: '06:00',
              p0_duration_minutes: 120,
              p2_stop_before_lights_off_minutes: 60,
              target_vwc_percent: 45.5,
              maintenance_dryback_percent: 15.0,
              shot_duration_seconds: 5.5,
              shot_interval_minutes: 20,
            },
          },
        });

        expect(parsed.irrigation.irrigation_strategy).toEqual({
          enabled: true,
          lights_on_time: '06:00',
          p0_duration_minutes: 120,
          p2_stop_before_lights_off_minutes: 60,
          target_vwc_percent: 45.5,
          maintenance_dryback_percent: 15.0,
          shot_duration_seconds: 5.5,
          shot_interval_minutes: 20,
          auto_light_tracking: false,
          detected_lights_on_time: null,
        });
      });

      it('should override defaults for tracking options', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            irrigation_strategy: {
              enabled: true,
              lights_on_time: '06:00',
              p0_duration_minutes: 120,
              p2_stop_before_lights_off_minutes: 60,
              target_vwc_percent: 45.5,
              maintenance_dryback_percent: 15.0,
              shot_duration_seconds: 5.5,
              shot_interval_minutes: 20,
              auto_light_tracking: true,
              detected_lights_on_time: '05:45',
            },
          },
        });

        expect(parsed.irrigation.irrigation_strategy?.auto_light_tracking).toBe(true);
        expect(parsed.irrigation.irrigation_strategy?.detected_lights_on_time).toBe('05:45');
      });
    });

    describe('SubstrateMetricsSchema (measured steering readout)', () => {
      it('parses the full measured-metrics substrate block', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            substrate: {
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
            },
          },
        });

        const substrate = parsed.irrigation.substrate;
        expect(substrate?.overnight_dryback).toBe(12.5);
        expect(substrate?.latest_overnight_event?.peak_vwc).toBe(55.2);
        expect(substrate?.incycle_dryback_count).toBe(4);
        expect(substrate?.ec_trend).toBe('rising');
        expect(substrate?.ec_trend_available).toBe(true);
        expect(substrate?.score).toBe(0.6);
        expect(substrate?.measured_classification).toBe('generative');
        expect(substrate?.intent_deviation).toBe('more_generative');
        expect(substrate?.shot_composition).toEqual({
          ec_modulation_enabled: true,
          last_shot: null,
        });
      });

      it('parses the infiltration state and suppression reason on shot_composition', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            substrate: {
              shot_composition: {
                infiltration: 'infiltrating',
                suppressed_by: 'cooldown',
                last_shot: null,
              },
            },
          },
        });

        const composition = parsed.irrigation.substrate?.shot_composition;
        expect(composition?.infiltration).toBe('infiltrating');
        expect(composition?.suppressed_by).toBe('cooldown');
      });

      it('accepts a shot_composition without the infiltration fields (older backend)', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            substrate: { shot_composition: { ec_modulation_enabled: true, last_shot: null } },
          },
        });

        const composition = parsed.irrigation.substrate?.shot_composition;
        expect(composition?.infiltration).toBeUndefined();
        expect(composition?.suppressed_by).toBeUndefined();
      });

      it('accepts a suppression reason it has never seen, rather than rejecting the payload', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            substrate: {
              shot_composition: { infiltration: 'liquefying', suppressed_by: 'tank_empty' },
            },
          },
        });

        const composition = parsed.irrigation.substrate?.shot_composition;
        expect(composition?.suppressed_by).toBe('tank_empty');
      });

      it('accepts null measured fields and defaults ec_trend_available to false', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            substrate: {
              overnight_dryback: null,
              ec_trend: null,
              score: null,
              measured_classification: null,
              intent_deviation: null,
            },
          },
        });

        const substrate = parsed.irrigation.substrate;
        expect(substrate?.overnight_dryback).toBeNull();
        expect(substrate?.ec_trend_available).toBe(false);
        expect(substrate?.score).toBeNull();
        expect(substrate?.measured_classification).toBeNull();
      });

      it('rejects an out-of-vocabulary measured_classification', () => {
        expect(() => {
          GrowspaceAPIResponseSchema.parse({
            irrigation: { substrate: { measured_classification: 'sideways' } },
          });
        }).toThrow(ZodError);
      });
    });

    describe('DrainConfigSchema', () => {
      it('should parse enabled config with readings', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            drain_config: {
              enabled: true,
              max_ec_delta: 0.5,
              target_runoff_percent: 20,
              readings: [
                {
                  timestamp: '2026-05-30T12:00:00Z',
                  feed_ec: 1.8,
                  drain_ec: 2.1,
                  drain_volume_ml: 150,
                  feed_volume_ml: null,
                },
              ],
            },
          },
        });

        expect(parsed.irrigation.drain_config).toEqual({
          enabled: true,
          max_ec_delta: 0.5,
          target_runoff_percent: 20,
          readings: [
            {
              timestamp: '2026-05-30T12:00:00Z',
              feed_ec: 1.8,
              drain_ec: 2.1,
              drain_volume_ml: 150,
              feed_volume_ml: null,
            },
          ],
        });
      });

      it('should default readings to empty array if omitted', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            drain_config: {
              enabled: false,
              max_ec_delta: 0.0,
              target_runoff_percent: 0,
            },
          },
        });

        expect(parsed.irrigation.drain_config?.readings).toEqual([]);
      });
    });

    describe('WaterUsageSchema', () => {
      // Shape emitted by GrowspaceViewModelBuilder.build(): WaterUsageData.to_dict()
      // with liters_today folded in on top (growspace_view_model.py).
      const backendWaterUsage = {
        total_liters: 128.5,
        cycle_start_date: '2026-07-01',
        daily_readings: [
          { date: '2026-08-10', liters: 4.25, source: 'tank' },
          { date: '2026-08-09', liters: 3.75, source: 'pump_estimate' },
        ],
        max_daily_readings: 365,
        monitored_tank_liters: 2.5,
        liters_today: 4.25,
      };

      it('keeps liters_today when parsing a realistic backend payload', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: { water_usage: backendWaterUsage },
        });

        expect(parsed.irrigation.water_usage).toEqual(backendWaterUsage);
      });

      it('parses through the collection schema without stripping liters_today', () => {
        const parsed = GrowspaceAPICollectionSchema.parse({
          tent_a: { irrigation: { water_usage: backendWaterUsage } },
        });

        expect(parsed.tent_a.irrigation.water_usage?.liters_today).toBe(4.25);
      });

      it('accepts a payload omitting liters_today', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: {
            water_usage: { total_liters: 10, cycle_start_date: '2026-07-01', daily_readings: [] },
          },
        });

        expect(parsed.irrigation.water_usage?.liters_today).toBeUndefined();
      });

      it('defaults the whole object away when the backend omits it', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({ irrigation: {} });

        expect(parsed.irrigation.water_usage).toBeUndefined();
      });
    });

    describe('IrrigationStrategySchema', () => {
      // Every key IrrigationStrategy.to_dict() emits on GSM prerelease: the 25
      // model fields plus the two legacy shot keys mirrored from P1 in
      // __post_serialize__. Values are deliberately non-default so a stripped
      // field cannot pass by coincidence.
      const backendStrategy = {
        enabled: true,
        lights_on_time: '07:30:00',
        p0_duration_minutes: 45,
        p2_stop_before_lights_off_minutes: 90,
        target_vwc_percent: 62,
        maintenance_dryback_percent: 3.5,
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

      it('keeps every field the backend emits', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: { irrigation_strategy: backendStrategy },
        });

        expect(parsed.irrigation.irrigation_strategy).toEqual(backendStrategy);
      });

      it('parses through the collection schema without stripping the Pore EC band', () => {
        const parsed = GrowspaceAPICollectionSchema.parse({
          tent_a: { irrigation: { irrigation_strategy: backendStrategy } },
        });

        expect(parsed.tent_a.irrigation.irrigation_strategy?.pore_ec_target_min).toBe(4.2);
        expect(parsed.tent_a.irrigation.irrigation_strategy?.pore_ec_target_max).toBe(7.8);
      });

      it('keeps a P2 shot pair that differs from the mirrored legacy values', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: { irrigation_strategy: backendStrategy },
        });

        expect(parsed.irrigation.irrigation_strategy?.p2_shot_duration_seconds).toBe(14);
        expect(parsed.irrigation.irrigation_strategy?.p2_shot_interval_minutes).toBe(25);
      });

      it('keeps dynamic_shot_enabled false rather than losing it to the default-on read', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: { irrigation_strategy: backendStrategy },
        });

        expect(parsed.irrigation.irrigation_strategy?.dynamic_shot_enabled).toBe(false);
      });

      it('accepts the legacy shape the shipped GSM release still emits', () => {
        const legacyStrategy = {
          enabled: true,
          lights_on_time: '06:00:00',
          p0_duration_minutes: 60,
          p2_stop_before_lights_off_minutes: 120,
          target_vwc_percent: 55,
          maintenance_dryback_percent: 2,
          shot_duration_seconds: 10,
          shot_interval_minutes: 15,
        };

        const parsed = GrowspaceAPIResponseSchema.parse({
          irrigation: { irrigation_strategy: legacyStrategy },
        });

        expect(parsed.irrigation.irrigation_strategy).toEqual({
          ...legacyStrategy,
          auto_light_tracking: false,
          detected_lights_on_time: null,
        });
      });

      it('rejects an unknown steering mode', () => {
        expect(() =>
          GrowspaceAPIResponseSchema.parse({
            irrigation: {
              irrigation_strategy: { ...backendStrategy, declared_steering_mode: 'aggressive' },
            },
          })
        ).toThrow(ZodError);
      });
    });

    describe('Metrics section', () => {
      it('should transform air_exchange from number to string', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          metrics: {
            air_exchange: 4.5,
          },
        });
        expect(parsed.metrics.air_exchange).toBe('4.5');
      });

      it('should handle air_exchange as string', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          metrics: {
            air_exchange: '10.2',
          },
        });
        expect(parsed.metrics.air_exchange).toBe('10.2');
      });

      it('should allow air_exchange to be null/undefined', () => {
        const parsed = GrowspaceAPIResponseSchema.parse({
          metrics: {
            air_exchange: null,
          },
        });
        expect(parsed.metrics.air_exchange).toBeNull();
      });
    });
  });

  describe('GrowspaceAPICollectionSchema', () => {
    it('should parse a record of growspace responses', () => {
      const parsed = GrowspaceAPICollectionSchema.parse({
        growspace_1: {
          identity: { growspace_id: 'gs1', name: 'Tent A', type: 'flower' },
        },
        growspace_2: {
          identity: { growspace_id: 'gs2', name: 'Tent B', type: 'veg' },
        },
      });

      expect(parsed.growspace_1.identity.name).toBe('Tent A');
      expect(parsed.growspace_2.identity.name).toBe('Tent B');
    });
  });
});

describe('GrowLightConfigSchema', () => {
  it('parses a full grow light config with sunrise', () => {
    const result = GrowLightConfigSchema.parse({
      enabled: true,
      power: 80,
      sunrise_enabled: true,
      sunrise_minutes: 15,
    });
    expect(result).toEqual({
      enabled: true,
      power: 80,
      sunrise_enabled: true,
      sunrise_minutes: 15,
    });
  });
});

describe('GrowspaceAPIResponseSchema grow light fields', () => {
  it('defaults grow light fields when absent', () => {
    const parsed = GrowspaceAPIResponseSchema.parse({});
    expect(parsed.environment.growlight_entities).toEqual([]);
    expect(parsed.environment.growlight_ac_infinity_devices).toEqual([]);
    expect(parsed.environment.growlight_config).toBeUndefined();
  });

  it('parses grow light entities and an AC Infinity bundle', () => {
    const parsed = GrowspaceAPIResponseSchema.parse({
      environment: {
        growlight_entities: ['switch.grow', 'light.bar'],
        growlight_ac_infinity_devices: [
          {
            mode_entity: 'select.port_mode',
            on_time_entity: 'time.port_on',
            off_time_entity: 'time.port_off',
            power_entity: 'number.port_power',
            sunrise_switch_entity: 'switch.port_sunrise',
            sunrise_duration_entity: 'number.port_sunrise_minutes',
          },
        ],
        growlight_config: { enabled: true, power: 90, sunrise_enabled: false, sunrise_minutes: 0 },
      },
    });
    expect(parsed.environment.growlight_entities).toEqual(['switch.grow', 'light.bar']);
    expect(parsed.environment.growlight_ac_infinity_devices[0].off_time_entity).toBe(
      'time.port_off'
    );
    expect(parsed.environment.growlight_config?.power).toBe(90);
  });
});

describe('light_leak_config (Light Leak Guard, GSM#794)', () => {
  // The golden fixture's shape: every key the backend's LightLeakConfig emits.
  const lightLeakConfig = {
    enabled: true,
    illuminance_sensor: null,
    threshold_lux: 1.0,
    debounce_seconds: 120,
    switch_off_lights: false,
    all_stages: false,
  };

  it('keeps every key of the growspace environment config', () => {
    const parsed = GrowspaceAPIResponseSchema.parse({
      environment: {
        light_leak_config: { ...lightLeakConfig, illuminance_sensor: 'sensor.tent_lux' },
      },
    });
    expect(parsed.environment.light_leak_config).toEqual({
      ...lightLeakConfig,
      illuminance_sensor: 'sensor.tent_lux',
    });
  });

  it('keeps every key of a subarea environment config', () => {
    const parsed = GrowspaceAPIResponseSchema.parse({
      subareas: [
        { id: 'sa1', name: 'Left', environment_config: { light_leak_config: lightLeakConfig } },
      ],
    });
    expect(parsed.subareas?.[0]?.environment_config.light_leak_config).toEqual(lightLeakConfig);
  });

  it('leaves it undefined when an older backend does not send it', () => {
    const parsed = GrowspaceAPIResponseSchema.parse({
      environment: {},
      subareas: [{ id: 'sa1', name: 'Left', environment_config: {} }],
    });
    expect(parsed.environment.light_leak_config).toBeUndefined();
    expect(parsed.subareas?.[0]?.environment_config.light_leak_config).toBeUndefined();
  });
});

describe('climate_fail_safe_config (Climate Fail-Safe, GSM#792)', () => {
  // The golden fixture's shape: every key the backend's ClimateFailSafeConfig emits.
  const climateFailSafeConfig = {
    sensor_timeout_minutes: 10,
    sensor_stale_after_minutes: 30,
    humidifier_safe_state: 'off',
    dehumidifier_safe_state: 'off',
    exhaust_fallback_speed: 50,
    humidifier_max_runtime_minutes: 0,
    dehumidifier_max_runtime_minutes: 0,
  };

  it('keeps every key of the growspace environment config', () => {
    const parsed = GrowspaceAPIResponseSchema.parse({
      environment: {
        climate_fail_safe_config: { ...climateFailSafeConfig, dehumidifier_safe_state: 'on' },
      },
    });
    expect(parsed.environment.climate_fail_safe_config).toEqual({
      ...climateFailSafeConfig,
      dehumidifier_safe_state: 'on',
    });
  });

  it('keeps every key of a subarea environment config', () => {
    const parsed = GrowspaceAPIResponseSchema.parse({
      subareas: [
        {
          id: 'sa1',
          name: 'Left',
          environment_config: { climate_fail_safe_config: climateFailSafeConfig },
        },
      ],
    });
    expect(parsed.subareas?.[0]?.environment_config.climate_fail_safe_config).toEqual(
      climateFailSafeConfig
    );
  });

  it('leaves it undefined when an older backend does not send it', () => {
    const parsed = GrowspaceAPIResponseSchema.parse({
      environment: {},
      subareas: [{ id: 'sa1', name: 'Left', environment_config: {} }],
    });
    expect(parsed.environment.climate_fail_safe_config).toBeUndefined();
    expect(parsed.subareas?.[0]?.environment_config.climate_fail_safe_config).toBeUndefined();
  });
});

describe('identity setup fields (GSM ADR-0064)', () => {
  const base = { grid: { rows: 2, plants_per_row: 2 } };

  it('keeps the stamped preset and modules', () => {
    const parsed = GrowspaceAPIResponseSchema.parse({
      ...base,
      identity: {
        growspace_id: 'gs1',
        name: 'Tent',
        type: 'normal',
        setup_preset: 'drying_room',
        setup_modules: {
          lights: false,
          air: true,
          climate: true,
          irrigation: false,
          substrate: false,
        },
      },
    });
    expect(parsed.identity.setup_preset).toBe('drying_room');
    expect(parsed.identity.setup_modules).toEqual({
      lights: false,
      air: true,
      climate: true,
      irrigation: false,
      substrate: false,
    });
  });

  it('accepts a backend that sends neither, and one that sends null', () => {
    const absent = GrowspaceAPIResponseSchema.parse({
      ...base,
      identity: { growspace_id: 'gs1', name: 'Tent', type: 'normal' },
    });
    expect(absent.identity.setup_preset).toBeUndefined();
    const unset = GrowspaceAPIResponseSchema.parse({
      ...base,
      identity: {
        growspace_id: 'gs1',
        name: 'Tent',
        type: 'normal',
        setup_preset: null,
        setup_modules: null,
      },
    });
    expect(unset.identity.setup_modules).toBeNull();
  });

  it('does not fail the whole parse on a preset this card has never heard of', () => {
    const parsed = GrowspaceAPIResponseSchema.parse({
      ...base,
      identity: { growspace_id: 'gs1', name: 'Tent', type: 'normal', setup_preset: 'greenhouse' },
    });
    expect(parsed.identity.setup_preset).toBe('greenhouse');
  });

  it('refuses a module flag that is not a boolean', () => {
    expect(() => SetupModulesSchema.parse({ lights: 'yes' })).toThrow(ZodError);
  });
});
