import { z } from 'zod';
import { hassCall } from '../../services/hass-call';

const anchorSchema = z.enum(['lights_on', 'lights_off']);
const endpointSchema = z.object({ anchor: anchorSchema, offset_minutes: z.number().int() });
const windowSchema = z.object({ start: endpointSchema, end: endpointSchema });
// Living stages only: dry and cure Plants are harvested and never gate a light.
export const SUPPLEMENTAL_STAGES = ['seedling', 'clone', 'mother', 'veg', 'flower'] as const;
/** The backend refuses stage ages above this. */
const MAX_STAGE_AGE = 3650;
const stageRequirementSchema = z.object({
  stage: z.enum(SUPPLEMENTAL_STAGES),
  unit: z.enum(['days', 'weeks']),
  min_age: z.number().int().nullable(),
  max_age: z.number().int().nullable(),
});
/** An AC Infinity port takes a native intensity in this range. */
const MIN_ON_LEVEL = 1;
const MAX_ON_LEVEL = 10;
const acInfinityPortSchema = z.object({
  power_entity: z.string(),
  on_level: z.number().int(),
});
const lightSchema = z.object({
  // A light or switch, or the Active Mode select of an AC Infinity port.
  entity_id: z.string(),
  enabled: z.boolean(),
  windows: z.array(windowSchema),
  // Optional so a backend from before #961, which never sends it, still parses.
  stage_requirement: stageRequirementSchema.nullable().optional(),
  // Optional so a backend from before #962, which never sends it, still parses.
  ac_infinity_port: acInfinityPortSchema.nullable().optional(),
});
const externalMainLightScheduleSchema = z.object({
  lights_on_time: z.string(),
  lights_off_time: z.string(),
});
const scheduleSchema = z.object({
  cycle: z
    .object({ start_minute: z.number().int(), duration_minutes: z.number().int() })
    .nullable(),
  // Optional so an integration that predates the External Main-Light Schedule
  // still renders its Supplemental Lights; the planned-times editor then hides.
  main_light_managed: z.boolean().optional(),
  external_main_light_schedule: externalMainLightScheduleSchema.nullable().optional(),
  // Absent from a backend before #963, which refuses every outside-cycle window.
  outside_cycle_allowed: z.boolean().optional(),
  steering_lights_on: z
    .object({ time: z.string(), source: z.enum(['planned', 'detected', 'configured']) })
    .optional(),
  lights: z.array(
    z.object({
      light: lightSchema,
      state: z.string(),
      // The intensity an AC Infinity port reports; absent before #962.
      reported_level: z.number().int().nullable().optional(),
      active: z.boolean(),
      // Inside a window but held off; absent from a backend before #961.
      in_window: z.boolean().optional(),
      window: z.object({ start: z.string(), end: z.string() }).nullable(),
      reason: z.string().nullable(),
      warnings: z.array(z.string()),
    })
  ),
});
const saveResultSchema = z.object({
  release_required: z.object({ entity_id: z.string(), reason: z.string() }).nullable(),
});

export type SupplementalLight = z.infer<typeof lightSchema>;
export type StageRequirement = z.infer<typeof stageRequirementSchema>;
export type AcInfinityPortOutput = z.infer<typeof acInfinityPortSchema>;
export type SupplementalLightSchedule = z.infer<typeof scheduleSchema>;
export type ExternalMainLightSchedule = z.infer<typeof externalMainLightScheduleSchema>;

/** A draft of the planned times of a main light that runs on its own timer. */
export interface ExternalMainLightScheduleEdit {
  schedule: ExternalMainLightSchedule;
  saving?: boolean;
  error?: string;
}

export interface SupplementalLightEdit {
  original?: string;
  light: SupplementalLight;
  saving?: boolean;
  error?: string;
  release?: { entityId: string; reason: string; remove: boolean };
}

export function getSupplementalLights(growspaceId: string): Promise<SupplementalLightSchedule> {
  return hassCall(
    'growspace_manager/get_supplemental_lights',
    { growspace_id: growspaceId },
    scheduleSchema
  );
}

export function saveSupplementalLight(
  growspaceId: string,
  originalEntity: string | undefined,
  light: SupplementalLight | undefined,
  releaseAnyway: boolean
) {
  return hassCall(
    'growspace_manager/save_supplemental_light',
    {
      growspace_id: growspaceId,
      ...(originalEntity && { original_entity: originalEntity }),
      ...(light && { light: supplementalLightPayload(light) }),
      release_anyway: releaseAnyway,
    },
    saveResultSchema
  );
}

/**
 * Light and switch entities a Supplemental Light may drive. Growspace
 * Manager's own switches (automation, irrigation armed) are controls rather
 * than outputs, and the backend refuses them, so they are never offered.
 */
export function supplementalOutputOptions(
  entityIds: readonly string[],
  registry: Readonly<Record<string, { platform?: string } | undefined>>
): string[] {
  return entityIds.filter((entityId) => registry[entityId]?.platform !== 'growspace_manager');
}

/** Persist the planned main-light times, or clear them with `null`. */
export function saveExternalMainLightSchedule(
  growspaceId: string,
  schedule: ExternalMainLightSchedule | null
) {
  return hassCall(
    'growspace_manager/save_external_main_light_schedule',
    { growspace_id: growspaceId, schedule },
    z.null()
  );
}

/** Allow or refuse windows outside the main-light cycle for the growspace. */
export function saveOutsideCycleAllowed(growspaceId: string, allowed: boolean) {
  return hassCall(
    'growspace_manager/save_supplemental_outside_cycle',
    { growspace_id: growspaceId, allowed },
    z.null()
  );
}

const DAY_MINUTES = 1440;

/** Local clock time of a minute counted from the main cycle's day, with its day. */
export function clockLabel(absolute: number): string {
  const minuteOfDay = ((absolute % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
  const hour = String(Math.floor(minuteOfDay / 60)).padStart(2, '0');
  const minute = String(minuteOfDay % 60).padStart(2, '0');
  const day = Math.floor(absolute / DAY_MINUTES);
  return `${hour}:${minute}${day === 1 ? ' next day' : day === -1 ? ' previous day' : ''}`;
}

/** A window resolved on the main-light cycle it is anchored to. */
export interface ResolvedWindow {
  /** Local start and end, e.g. `05:00–06:30`. */
  range: string;
  /** Where an outside-cycle window sits, e.g. `across main lights-on (06:00)`. */
  transition?: string;
  /** Why the backend would skip the window. */
  problem?: string;
}

/** Resolve a window the way the backend does, or undefined for a partial offset. */
export function resolveWindow(
  window: SupplementalLight['windows'][number],
  cycle: NonNullable<SupplementalLightSchedule['cycle']>,
  outsideAllowed: boolean
): ResolvedWindow | undefined {
  const { start_minute: lightsOn, duration_minutes: duration } = cycle;
  const [start, end] = [window.start, window.end].map(
    ({ anchor, offset_minutes }) => (anchor === 'lights_off' ? duration : 0) + offset_minutes
  );
  if (!Number.isInteger(start) || !Number.isInteger(end)) return undefined;
  const range = `${clockLabel(lightsOn + start)}–${clockLabel(lightsOn + end)}`;
  if (start >= end) return { range, problem: 'End must follow start.' };
  const before = start < 0;
  const after = end > duration;
  if (!before && !after) return { range };
  if (!outsideAllowed) return { range, problem: 'Outside the main-light cycle.' };
  if (start < duration - DAY_MINUTES)
    return { range, problem: 'Reaches into the previous main-light cycle.' };
  if (end > DAY_MINUTES) return { range, problem: 'Reaches into the next main-light cycle.' };
  if (end - start > DAY_MINUTES) return { range, problem: 'Must not be longer than a day.' };
  const on = `main lights-on (${clockLabel(lightsOn)})`;
  const off = `main lights-off (${clockLabel(lightsOn + duration)})`;
  let transition: string;
  if (before && after) transition = `across ${on} and ${off}`;
  else if (before) transition = `${end > 0 ? 'across' : 'before'} ${on}`;
  else transition = `${start < duration ? 'across' : 'after'} ${off}`;
  return { range, transition };
}

/**
 * The light as it is sent: an empty requirement or port is omitted, because a
 * backend from before #961 or #962 refuses the key, and the current one reads
 * its absence as "none".
 */
export function supplementalLightPayload(light: SupplementalLight): SupplementalLight {
  const { stage_requirement, ac_infinity_port, ...rest } = light;
  return {
    ...rest,
    ...(stage_requirement && { stage_requirement }),
    ...(ac_infinity_port && { ac_infinity_port }),
  };
}

/** Why a port on-level cannot be saved, or undefined when it can. */
export function onLevelProblem(level: number): string | undefined {
  return Number.isInteger(level) && level >= MIN_ON_LEVEL && level <= MAX_ON_LEVEL
    ? undefined
    : `The on-level is a whole number from ${MIN_ON_LEVEL} to ${MAX_ON_LEVEL}.`;
}

/**
 * The requirement as the grower wrote it, e.g. `flower weeks 2–6`. Matches the
 * backend's wording so the row and the ineligibility reason read alike.
 */
export function describeStageRequirement(requirement: StageRequirement): string {
  const unit = requirement.unit === 'weeks' ? 'week' : 'day';
  const { min_age: low, max_age: high } = requirement;
  if (low === null && high === null) return requirement.stage;
  let span: string;
  if (low !== null && high !== null)
    span = low === high ? `${unit} ${low}` : `${unit}s ${low}–${high}`;
  else if (low !== null) span = `from ${unit} ${low}`;
  else span = `up to ${unit} ${high}`;
  return `${requirement.stage} ${span}`;
}

/** Why a requirement could never be met, or undefined when it is saveable. */
export function stageRequirementProblem(requirement: StageRequirement): string | undefined {
  const ages = [requirement.min_age, requirement.max_age].filter((age) => age !== null);
  if (ages.some((age) => !Number.isInteger(age) || age < 0 || age > MAX_STAGE_AGE)) {
    return `Stage ages are whole numbers from 0 to ${MAX_STAGE_AGE}.`;
  }
  const { min_age: low, max_age: high } = requirement;
  if (low !== null && high !== null && low > high) {
    return 'The minimum stage age must not exceed the maximum.';
  }
  return undefined;
}
