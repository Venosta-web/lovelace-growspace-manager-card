import { z } from 'zod';
import { hassCall } from '../../services/hass-call';

const anchorSchema = z.enum(['lights_on', 'lights_off']);
const endpointSchema = z.object({ anchor: anchorSchema, offset_minutes: z.number().int() });
const windowSchema = z.object({ start: endpointSchema, end: endpointSchema });
const lightSchema = z.object({
  entity_id: z.string(),
  enabled: z.boolean(),
  windows: z.array(windowSchema),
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
  lights: z.array(
    z.object({
      light: lightSchema,
      state: z.string(),
      active: z.boolean(),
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
      ...(light && { light }),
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
