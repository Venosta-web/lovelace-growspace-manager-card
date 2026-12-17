import {
  mdiThermometer,
  mdiWaterPercent,
  mdiCloudOutline,
  mdiWeatherCloudy,
  mdiLightbulbOn,
  mdiWater,
  mdiFan,
  mdiAirHumidifier,
  mdiAirHumidifierOff,
  mdiRadioboxMarked,
  mdiMagnify,
  mdiCalculator,
  mdiAirFilter,
  mdiBarrel,
  mdiFlash,
  mdiSprout,
  mdiWeatherSunny,
  mdiWaterMinus,
  mdiPh,
  mdiLightningBolt,
  mdiWaterPump,
  mdiCheckCircleOutline,
  mdiAlert,
  mdiAlertOctagon,
} from '@mdi/js';
import { token } from '../../styles/variables';
import type { GrowspaceDevice } from '../../services/types';

export enum MetricKey {
  TEMPERATURE = 'temperature',
  HUMIDITY = 'humidity',
  VPD = 'vpd',
  CO2 = 'co2',
  IRRIGATION_TANK_LEVEL = 'irrigation_tank_level',
  SOIL_MOISTURE = 'soil_moisture',
  IRRIGATION = 'irrigation',
  DRAIN = 'drain',
  OPTIMAL = 'optimal',
  LIGHT = 'light',
  EXHAUST = 'exhaust',
  CIRCULATION_FAN = 'circulation_fan',
  HUMIDIFIER = 'humidifier',
  DEHUMIDIFIER = 'dehumidifier',
  IRRIGATION_PUMP = 'irrigation_pump',
  DRAIN_PUMP = 'drain_pump',
  CALCULATED_VPD = 'calculated_vpd',
  AIR_EXCHANGE = 'air_exchange',
  DLI = 'dli',
  SUBSTRATE_TEMPERATURE = 'substrate_temperature',
  CROP_STEERING = 'crop_steering',
  ENERGY = 'energy',
  WATER = 'water',
  PH = 'ph',
  FEED_EC = 'feed_ec',
  BULK_EC = 'bulk_ec',
  PORE_EC = 'pore_ec',
  RUNOFF_EC = 'runoff_ec',
  DRAIN_VOLUME = 'drain_volume',
  IRRIGATION_FLOW = 'irrigation_flow',
  POWER = 'power',
  STEERING_PHASE = 'steering_phase',
}

export const METRIC_SORT_ORDER = [
  MetricKey.TEMPERATURE,
  MetricKey.HUMIDITY,
  MetricKey.VPD,
  MetricKey.CO2,
  MetricKey.IRRIGATION_TANK_LEVEL,
  MetricKey.SOIL_MOISTURE,
  MetricKey.IRRIGATION,
  MetricKey.DRAIN,
  MetricKey.OPTIMAL,
  MetricKey.LIGHT,
  MetricKey.EXHAUST,
  MetricKey.CIRCULATION_FAN,
  MetricKey.HUMIDIFIER,
  MetricKey.DEHUMIDIFIER,
  MetricKey.IRRIGATION_PUMP,
  MetricKey.DRAIN_PUMP,
  MetricKey.DLI,
  MetricKey.SUBSTRATE_TEMPERATURE,
  MetricKey.CROP_STEERING,
  MetricKey.ENERGY,
  MetricKey.WATER,
  MetricKey.PH,
  MetricKey.FEED_EC,
  MetricKey.BULK_EC,
  MetricKey.PORE_EC,
  MetricKey.RUNOFF_EC,
  MetricKey.DRAIN_VOLUME,
  MetricKey.IRRIGATION_FLOW,
  MetricKey.POWER,
  MetricKey.STEERING_PHASE,
];

export enum ChartType {
  LINE = 'line',
  STEP = 'step',
}

export interface MetricConfigItem {
  color: string;
  title: string;
  unit: string;
  icon: string;
  /** Smallest data range that still communicates meaningful variation on an auto axis. */
  minimumSpan: number;
  type?: ChartType;
}

export const METRIC_CONFIG: Record<string, MetricConfigItem> = {
  [MetricKey.TEMPERATURE]: {
    color: token['--danger-chip'],
    title: 'Temperature',
    unit: '°C',
    icon: mdiThermometer,
    minimumSpan: 4,
  },
  [MetricKey.HUMIDITY]: {
    color: token['--metric-humidity'],
    title: 'Humidity',
    unit: '%',
    icon: mdiWaterPercent,
    minimumSpan: 20,
  },
  [MetricKey.VPD]: {
    color: token['--metric-vpd'],
    title: 'VPD',
    unit: 'kPa',
    icon: mdiCloudOutline,
    minimumSpan: 0.6,
  },
  [MetricKey.CALCULATED_VPD]: {
    color: token['--metric-calculated-vpd'],
    title: 'Calc. VPD',
    unit: 'kPa',
    icon: mdiCalculator,
    minimumSpan: 0.6,
  },
  [MetricKey.CO2]: {
    color: token['--metric-co2'],
    title: 'CO2',
    unit: 'ppm',
    icon: mdiWeatherCloudy,
    minimumSpan: 400,
  },
  [MetricKey.AIR_EXCHANGE]: {
    color: token['--metric-air-exchange'],
    title: 'Air Exchange',
    unit: 'm³/h',
    icon: mdiAirFilter,
    minimumSpan: 100,
  },
  [MetricKey.IRRIGATION_TANK_LEVEL]: {
    color: token['--metric-tank-level'],
    title: 'Tank Level',
    unit: '%',
    icon: mdiBarrel,
    minimumSpan: 20,
  },
  [MetricKey.SOIL_MOISTURE]: {
    color: token['--metric-soil-moisture'],
    title: 'Soil Moisture',
    unit: '%',
    icon: mdiWaterPercent,
    minimumSpan: 20,
  },
  [MetricKey.LIGHT]: {
    color: token['--metric-light'],
    title: 'Light',
    unit: 'state',
    icon: mdiLightbulbOn,
    minimumSpan: 1,
    type: ChartType.STEP,
  },
  [MetricKey.IRRIGATION]: {
    color: token['--metric-irrigation'],
    title: 'Irrigation',
    unit: 'state',
    icon: mdiWater,
    minimumSpan: 1,
    type: ChartType.STEP,
  },
  [MetricKey.DRAIN]: {
    color: token['--metric-drain'],
    title: 'Drain',
    unit: 'state',
    icon: mdiWater,
    minimumSpan: 1,
    type: ChartType.STEP,
  },
  [MetricKey.EXHAUST]: {
    color: token['--metric-exhaust'],
    title: 'Exhaust',
    unit: '',
    icon: mdiFan,
    minimumSpan: 10,
  },
  [MetricKey.CIRCULATION_FAN]: {
    color: token['--metric-circulation-fan'],
    title: 'Circulation Fan',
    unit: '',
    icon: mdiFan,
    minimumSpan: 10,
  },
  [MetricKey.HUMIDIFIER]: {
    color: token['--metric-humidifier'],
    title: 'Humidifier',
    unit: '',
    icon: mdiAirHumidifier,
    minimumSpan: 10,
  },
  [MetricKey.DEHUMIDIFIER]: {
    color: token['--metric-dehumidifier'],
    title: 'Dehumidifier',
    unit: 'state',
    icon: mdiAirHumidifierOff,
    minimumSpan: 1,
    type: ChartType.STEP,
  },
  // The pump chips graph the same entities as the Irrigation and Drain schedule
  // chips, so they share those metrics' colours.
  [MetricKey.IRRIGATION_PUMP]: {
    color: token['--metric-irrigation'],
    title: 'Irrigation Pump',
    unit: 'state',
    icon: mdiWaterPump,
    minimumSpan: 1,
    type: ChartType.STEP,
  },
  [MetricKey.DRAIN_PUMP]: {
    color: token['--metric-drain'],
    title: 'Drain Pump',
    unit: 'state',
    icon: mdiWaterPump,
    minimumSpan: 1,
    type: ChartType.STEP,
  },
  [MetricKey.OPTIMAL]: {
    color: token['--metric-optimal'],
    title: 'Optimal Conditions',
    unit: 'state',
    icon: mdiRadioboxMarked,
    minimumSpan: 1,
    type: ChartType.STEP,
  },
  [MetricKey.DLI]: {
    color: token['--metric-dli'],
    title: 'DLI',
    unit: 'mol/m²/d',
    icon: mdiWeatherSunny,
    minimumSpan: 10,
  },
  [MetricKey.SUBSTRATE_TEMPERATURE]: {
    color: token['--danger-chip'],
    title: 'Substrate Temp',
    unit: '°C',
    icon: mdiThermometer,
    minimumSpan: 4,
  },
  [MetricKey.CROP_STEERING]: {
    color: token['--metric-crop-steering'],
    title: 'Crop Steering',
    unit: '',
    icon: mdiSprout,
    minimumSpan: 1,
  },
  [MetricKey.ENERGY]: {
    color: token['--metric-energy'],
    title: 'Energy',
    unit: 'kWh',
    icon: mdiFlash,
    minimumSpan: 5,
  },
  [MetricKey.WATER]: {
    color: token['--metric-water'],
    title: 'Water Usage',
    unit: 'L/d',
    icon: mdiWaterMinus,
    minimumSpan: 5,
  },
  [MetricKey.PH]: {
    color: token['--metric-ph'],
    title: 'pH',
    unit: '',
    icon: mdiPh,
    minimumSpan: 1,
  },
  [MetricKey.FEED_EC]: {
    color: token['--metric-feed-ec'],
    title: 'Feed EC',
    unit: 'mS/cm',
    icon: mdiLightningBolt,
    minimumSpan: 1,
  },
  [MetricKey.BULK_EC]: {
    color: token['--metric-bulk-ec'],
    title: 'Bulk EC',
    unit: 'mS/cm',
    icon: mdiLightningBolt,
    minimumSpan: 1,
  },
  [MetricKey.PORE_EC]: {
    color: token['--danger-chip'],
    title: 'Pore EC',
    unit: 'mS/cm',
    icon: mdiLightningBolt,
    minimumSpan: 1,
  },
  [MetricKey.RUNOFF_EC]: {
    color: token['--danger-chip'],
    title: 'Runoff EC',
    unit: 'mS/cm',
    icon: mdiLightningBolt,
    minimumSpan: 1,
  },
  [MetricKey.DRAIN_VOLUME]: {
    color: token['--metric-drain-volume'],
    title: 'Drain Volume',
    unit: 'L',
    icon: mdiWaterMinus,
    minimumSpan: 5,
  },
  [MetricKey.IRRIGATION_FLOW]: {
    color: token['--metric-irrigation-flow'],
    title: 'Flow Rate',
    // Only a fallback: the Metric Descriptor carries each rate meter's own unit.
    unit: 'L/h',
    icon: mdiWaterPump,
    minimumSpan: 10,
  },
  [MetricKey.POWER]: {
    color: token['--metric-power'],
    title: 'Power',
    unit: 'W',
    icon: mdiFlash,
    minimumSpan: 500,
  },
};

/**
 * One subordinate pane of a [[Curated Combo]].
 *
 * A pane usually reports one [[Interval Metric]]. Where the *difference*
 * between two is the diagnostic — feed EC against runoff EC says whether the
 * substrate is accumulating salt, which neither absolute trace says alone — the
 * pane reports `metric` minus `relativeTo`. That is still one pane of bars under
 * a cap; what changes is what a bar is, not how it is drawn.
 */
export interface ComboSecondary {
  metric: MetricKey;
  /** When set, the pane reports `metric` minus this one. */
  relativeTo?: MetricKey;
  /**
   * The configured value the pane is read against, resolved from the growspace.
   *
   * A limit is device configuration rather than a constant, so the table names
   * *where it comes from* and never the number. It is a function so the renderer
   * needs no per-recipe knowledge: a second pane with a threshold adds a line
   * here and no branch there.
   */
  limitOf?: (device: GrowspaceDevice) => number | undefined;
}

/**
 * One [[Curated Combo]]: the pairing the card asserts, and which side of it is
 * the primary metric.
 */
export interface MetricComboRecipe {
  primary: MetricKey;
  /**
   * The subordinate contexts that give the primary meaning, in render order.
   *
   * A list rather than one metric because some questions have two halves that
   * do not collapse into each other: humidity drifting with the humidifier idle
   * and humidity drifting with the dehumidifier pinned are different readings of
   * the same trace. The recipe's shape decides whether they become panes or
   * faint overlays; the list itself only names the context.
   */
  secondaries: ComboSecondary[];
  /** The fact ADR-0049 uses to choose overlay or two-pane geometry. */
  secondaryShape: 'instantaneous' | 'interval';
}

/**
 * The combo recipes, keyed by their primary metric.
 *
 * Hard-coded beside `METRIC_CONFIG`, where the pairing sits next to the colour,
 * unit and icon facts it depends on, and deliberately **not** card YAML: the
 * editorial claim is the whole value of a combo, and a `combos:` key would have
 * growers curating before there is an established sense of what a good one is
 * (ADR-0051). The recipe records the secondary data shape that selects its
 * geometry, so the renderer applies ADR-0049 without metric-specific branches.
 */
export const METRIC_COMBOS: Record<string, MetricComboRecipe> = {
  [MetricKey.TEMPERATURE]: {
    primary: MetricKey.TEMPERATURE,
    secondaries: [{ metric: MetricKey.EXHAUST }],
    secondaryShape: 'interval',
  },
  // The same actuator-effort reading as temperature, in both directions: the
  // {on, off} thresholds already render as setpoint pairs on the primary pane.
  [MetricKey.HUMIDITY]: {
    primary: MetricKey.HUMIDITY,
    secondaries: [{ metric: MetricKey.HUMIDIFIER }, { metric: MetricKey.DEHUMIDIFIER }],
    secondaryShape: 'interval',
  },
  // Exhaust dumps CO2, so the anticorrelation is the whole story — and it is
  // invisible while the two are separate charts.
  [MetricKey.CO2]: {
    primary: MetricKey.CO2,
    secondaries: [{ metric: MetricKey.EXHAUST }],
    secondaryShape: 'interval',
  },
  // The literal stock-and-flow case: substrate water content over the shots
  // that fill it.
  [MetricKey.SOIL_MOISTURE]: {
    primary: MetricKey.SOIL_MOISTURE,
    secondaries: [{ metric: MetricKey.IRRIGATION }],
    secondaryShape: 'interval',
  },
  // The delta between feed and runoff is the diagnostic, and the configured
  // maximum EC delta is the mark to read it against.
  [MetricKey.PORE_EC]: {
    primary: MetricKey.PORE_EC,
    secondaries: [
      {
        metric: MetricKey.RUNOFF_EC,
        relativeTo: MetricKey.FEED_EC,
        limitOf: (device) => device.drainConfig?.maxEcDelta,
      },
    ],
    secondaryShape: 'interval',
  },
  // The tank pattern in another unit: an instantaneous draw over the
  // accumulated consumption.
  [MetricKey.ENERGY]: {
    primary: MetricKey.ENERGY,
    secondaries: [{ metric: MetricKey.POWER }],
    secondaryShape: 'interval',
  },
  [MetricKey.VPD]: {
    primary: MetricKey.VPD,
    secondaries: [{ metric: MetricKey.TEMPERATURE }, { metric: MetricKey.HUMIDITY }],
    secondaryShape: 'instantaneous',
  },
};

/**
 * The combo `metric` is the primary of, if any.
 *
 * Matched on the whole key, so a per-sensor graph id (`temperature:sensor.x`)
 * resolves nothing: a combo is a claim about the growspace's temperature, not
 * about one of several probes reporting it.
 */
export function metricComboFor(metric: string): MetricComboRecipe | undefined {
  return METRIC_COMBOS[metric];
}

/**
 * Every metric key a recipe involves, primary first.
 *
 * This is the combo's *identity* — what keys a render list and what a consumer
 * needs history for — and deliberately not its structure: a delta pane
 * contributes both of its metrics here, flattened, because both must be
 * fetched. Whoever draws the panes reads the recipe itself.
 */
export function metricComboKeys(recipe: MetricComboRecipe): string[] {
  return [
    recipe.primary,
    ...recipe.secondaries.flatMap((secondary) =>
      secondary.relativeTo ? [secondary.metric, secondary.relativeTo] : [secondary.metric]
    ),
  ];
}

export enum StatusLevel {
  OPTIMAL = 'optimal',
  WARNING = 'warning',
  DANGER = 'danger',
}

/**
 * Status hues for chart strokes. Token-first, but each keeps the literal fallback
 * chain because charts render in components that do not inherit `statusTokens`.
 */
export const STATUS_COLORS = {
  [StatusLevel.OPTIMAL]: 'var(--gm-status-optimal, var(--success-color, #4caf50))',
  [StatusLevel.WARNING]: 'var(--gm-status-warning, var(--warning-color, #ffa726))',
  [StatusLevel.DANGER]: 'var(--gm-status-danger, var(--error-color, #f44336))',
} as const;

/**
 * The non-color half of a status signal.
 *
 * Every surface that tints itself by `StatusLevel` renders the matching icon, so
 * status survives both colorblindness and a stopped animation. Warning and danger
 * additionally carry a word, because they are the pair a reader must be able to
 * tell apart at a glance; optimal stays icon-only to keep quiet chips quiet.
 */
export const STATUS_CUES: Record<StatusLevel, { icon: string; label: string }> = {
  [StatusLevel.OPTIMAL]: { icon: mdiCheckCircleOutline, label: 'OK' },
  [StatusLevel.WARNING]: { icon: mdiAlert, label: 'Warning' },
  [StatusLevel.DANGER]: { icon: mdiAlertOctagon, label: 'Critical' },
};

/** Narrows a loosely-typed status string to a `StatusLevel`, or `null`. */
export function toStatusLevel(status: string | null | undefined): StatusLevel | null {
  switch (status) {
    case StatusLevel.OPTIMAL:
    case StatusLevel.WARNING:
    case StatusLevel.DANGER:
      return status;
    default:
      return null;
  }
}

export enum ScrollDirection {
  LEFT = 'left',
  RIGHT = 'right',
}

export enum ViewMode {
  STANDARD = 'standard',
  COMPACT = 'compact',
  HEADER = 'header',
  HEATMAP = 'heatmap',
}

export enum GridOverlayMode {
  NONE = 'none',
  TEMPERATURE = 'temperature',
  HUMIDITY = 'humidity',
  VPD = 'vpd',
  BIO_STATUS = 'bio_status',
}

export enum ConfigTab {
  GROWSPACES = 'growspaces',
  NOTIFICATIONS = 'notifications',
  SENSORS = 'sensors',
  CLIMATE = 'climate',
  GROWLIGHT = 'growlight',
  HUMIDITY = 'humidity',
  IRRIGATION = 'irrigation',
  TANKS = 'tanks',
  VISION = 'vision',
  HEATMAP = 'heatmap',
  SUBAREAS = 'subareas',
  VPD_TARGETS = 'vpd_targets',
}

export const DEFAULT_METRIC_CONFIG: MetricConfigItem = {
  color: token['--metric-unknown'],
  title: 'Unknown',
  unit: '',
  icon: mdiMagnify,
  minimumSpan: 1,
  type: ChartType.LINE,
};

export const SENSOR_CHART_DEFAULTS: Record<
  string,
  { min?: number; max?: number; disablePadding?: boolean; unit?: string; binary?: boolean }
> = {
  exhaust: { min: 0, max: 10, disablePadding: true, unit: 'state' },
  dehumidifier: { min: 0, max: 1, disablePadding: true, binary: true },
  humidifier: { min: 0, max: 10, disablePadding: true, unit: 'state' },
  circulation_fan: { min: 0, max: 10, disablePadding: true, unit: 'state' },
  optimizer: { min: 0, max: 1, disablePadding: true, binary: true, unit: 'state' },
};

/**
 * Maps metric keys to their entity attribute keys in GrowspaceDevice.environment_attributes
 * and GrowspaceDevice.irrigation_config. Used by header chips and history controller.
 */
export const METRIC_ENTITY_KEYS: Record<
  string,
  { primary: string; fallback?: string; source?: 'environment' | 'irrigation' }
> = {
  [MetricKey.TEMPERATURE]: { primary: 'temperatureSensor' },
  [MetricKey.HUMIDITY]: { primary: 'humiditySensor' },
  [MetricKey.VPD]: { primary: 'vpdSensor' },
  [MetricKey.CO2]: { primary: 'co2Sensor' },
  [MetricKey.EXHAUST]: { primary: 'exhaustSensor', fallback: 'exhaustEntity' },
  [MetricKey.HUMIDIFIER]: { primary: 'humidifierSensor', fallback: 'humidifierEntity' },
  [MetricKey.DEHUMIDIFIER]: { primary: 'dehumidifierEntity' },
  [MetricKey.CIRCULATION_FAN]: { primary: 'circulationFanEntity' },
  [MetricKey.LIGHT]: { primary: 'lightSensor' },
  [MetricKey.IRRIGATION_TANK_LEVEL]: { primary: 'irrigationTanks' },
  [MetricKey.SOIL_MOISTURE]: { primary: 'soilMoistureSensor' },
  [MetricKey.IRRIGATION]: { primary: 'irrigationPumpEntity', source: 'irrigation' },
  [MetricKey.DRAIN]: { primary: 'drainPumpEntity', source: 'irrigation' },
  [MetricKey.IRRIGATION_PUMP]: { primary: 'irrigationPumpEntity', source: 'irrigation' },
  [MetricKey.DRAIN_PUMP]: { primary: 'drainPumpEntity', source: 'irrigation' },
  [MetricKey.SUBSTRATE_TEMPERATURE]: { primary: 'substrateTemperatureSensors' },
  [MetricKey.ENERGY]: { primary: 'energySensors' },
  [MetricKey.POWER]: { primary: 'powerSensors' },
  [MetricKey.PH]: { primary: 'phSensors' },
  [MetricKey.FEED_EC]: { primary: 'feedEcSensors' },
  [MetricKey.BULK_EC]: { primary: 'bulkEcSensors' },
  [MetricKey.PORE_EC]: { primary: 'poreEcSensors' },
  [MetricKey.RUNOFF_EC]: { primary: 'runoffEcSensors' },
  [MetricKey.DRAIN_VOLUME]: { primary: 'drainVolumeSensors' },
  [MetricKey.IRRIGATION_FLOW]: { primary: 'flowMeterSensors' },
};

export type HistoryTimeRange = '1h' | '6h' | '24h' | '7d';

export type MetricType =
  | MetricKey.TEMPERATURE
  | MetricKey.HUMIDITY
  | MetricKey.VPD
  | MetricKey.CO2
  | MetricKey.IRRIGATION_TANK_LEVEL
  | MetricKey.SOIL_MOISTURE
  | MetricKey.EXHAUST
  | MetricKey.HUMIDIFIER
  | MetricKey.DEHUMIDIFIER
  | MetricKey.CIRCULATION_FAN
  | MetricKey.LIGHT
  | MetricKey.OPTIMAL
  | MetricKey.DLI
  | MetricKey.SUBSTRATE_TEMPERATURE
  | MetricKey.CROP_STEERING
  | MetricKey.ENERGY
  | MetricKey.WATER;

export const FAN_VPD_STAGE_KEYS = [
  'seedling',
  'clone',
  'mother',
  'veg',
  'flower_early',
  'flower_mid',
  'flower_late',
  'dry',
  'cure',
] as const;

export type FanVpdStageKey = (typeof FAN_VPD_STAGE_KEYS)[number];

export const FAN_VPD_STAGE_LABELS: Record<FanVpdStageKey, string> = {
  seedling: 'Seedling',
  clone: 'Clone',
  mother: 'Mother',
  veg: 'Veg',
  flower_early: 'Flower (Early)',
  flower_mid: 'Flower (Mid)',
  flower_late: 'Flower (Late)',
  dry: 'Dry',
  cure: 'Cure',
};

/** Theme-aware stage identity colours, in the canonical fan VPD stage order. */
export const FAN_VPD_STAGE_COLORS: Record<FanVpdStageKey, string> = {
  seedling: 'var(--stage-seedling, #8bc34a)',
  clone: 'var(--stage-clone, #26c6da)',
  mother: 'var(--stage-mother, #e91e63)',
  veg: 'var(--stage-veg, #4caf50)',
  flower_early: 'var(--stage-flower-early, var(--stage-flower, #ff9800))',
  flower_mid: 'var(--stage-flower-mid, #fb8c00)',
  flower_late: 'var(--stage-flower-late, #ef6c00)',
  dry: 'var(--stage-dry, #9c27b0)',
  cure: 'var(--stage-cure, #2196f3)',
};

export const FAN_VPD_STAGE_DEFAULTS: Record<FanVpdStageKey, { day: number; night: number }> = {
  seedling: { day: 0.6, night: 0.6 },
  clone: { day: 0.5, night: 0.5 },
  mother: { day: 0.7, night: 0.6 },
  veg: { day: 0.7, night: 0.6 },
  flower_early: { day: 1.15, night: 1.0 },
  flower_mid: { day: 1.2, night: 1.0 },
  flower_late: { day: 1.25, night: 1.05 },
  dry: { day: 0.95, night: 0.95 },
  cure: { day: 0.75, night: 0.75 },
};

export type VpdOptimalOverrides = Record<
  string,
  { day: { low: number; high: number }; night: { low: number; high: number } }
>;

export const VPD_OPTIMAL_STAGE_DEFAULTS: Record<
  FanVpdStageKey,
  { day: { low: number; high: number }; night: { low: number; high: number } }
> = {
  seedling: { day: { low: 0.4, high: 0.8 }, night: { low: 0.4, high: 0.8 } },
  clone: { day: { low: 0.3, high: 0.7 }, night: { low: 0.3, high: 0.7 } },
  mother: { day: { low: 0.5, high: 0.9 }, night: { low: 0.4, high: 0.8 } },
  veg: { day: { low: 0.5, high: 0.9 }, night: { low: 0.4, high: 0.8 } },
  flower_early: { day: { low: 0.9, high: 1.4 }, night: { low: 0.8, high: 1.2 } },
  flower_mid: { day: { low: 0.95, high: 1.45 }, night: { low: 0.85, high: 1.2 } },
  flower_late: { day: { low: 1.0, high: 1.5 }, night: { low: 0.9, high: 1.2 } },
  dry: { day: { low: 0.8, high: 1.1 }, night: { low: 0.8, high: 1.1 } },
  cure: { day: { low: 0.6, high: 0.9 }, night: { low: 0.6, high: 0.9 } },
};
