/**
 * Which [[Flow Meter]]s read a rate, and in what unit.
 *
 * `environment.flow_meters` holds two kinds of instrument (growspace_manager
 * ADR-0064): rate meters and cumulative ones. The payload does not say which is
 * which — the kind is Home Assistant's own metadata — so a surface that shows a
 * *flow* has to ask here first. A running total read as a rate is not a rough
 * answer but a wrong one, and so is an average of the two.
 */

type MeterStates = Record<string, { attributes?: Record<string, unknown> } | undefined>;

/**
 * The unit a rate meter reports in, or null when the entity is not one.
 *
 * `volume_flow_rate` is the only device class the backend meters as a rate.
 * Everything else, an entity Home Assistant does not report included, is null:
 * a reading of unknown kind is never claimed to be a flow.
 */
export function flowRateUnit(states: MeterStates, entityId: string): string | null {
  const attributes = states[entityId]?.attributes;
  const unit = attributes?.unit_of_measurement;
  return attributes?.device_class === 'volume_flow_rate' && typeof unit === 'string' && unit
    ? unit
    : null;
}

/** The meters of `entityIds` that read a rate, in the given order. */
export function rateMeterIds(states: MeterStates, entityIds: string[]): string[] {
  return entityIds.filter((id) => flowRateUnit(states, id) !== null);
}
