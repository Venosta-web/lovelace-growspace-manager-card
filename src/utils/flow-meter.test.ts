import { describe, expect, it } from 'vitest';
import { flowRateUnit, rateMeterIds } from './flow-meter';

const states = {
  'sensor.rate': {
    attributes: { device_class: 'volume_flow_rate', unit_of_measurement: 'gal/min' },
  },
  'sensor.water_total': {
    attributes: {
      device_class: 'water',
      state_class: 'total_increasing',
      unit_of_measurement: 'L',
    },
  },
  'sensor.volume_total': {
    attributes: { device_class: 'volume', state_class: 'total', unit_of_measurement: 'm³' },
  },
  'sensor.no_class': { attributes: { unit_of_measurement: 'L/h' } },
  'sensor.no_unit': { attributes: { device_class: 'volume_flow_rate' } },
  'sensor.bare': {},
};

describe('flowRateUnit', () => {
  it("gives a rate meter's own unit", () => {
    expect(flowRateUnit(states, 'sensor.rate')).toBe('gal/min');
  });

  it.each([
    'sensor.water_total',
    'sensor.volume_total',
    'sensor.no_class',
    'sensor.no_unit',
    'sensor.bare',
    'sensor.missing',
  ])('gives none for %s', (entityId) => {
    expect(flowRateUnit(states, entityId)).toBeNull();
  });
});

describe('rateMeterIds', () => {
  it('keeps the rate meters and drops the rest', () => {
    expect(rateMeterIds(states, ['sensor.water_total', 'sensor.rate', 'sensor.missing'])).toEqual([
      'sensor.rate',
    ]);
  });
});
