import { describe, it, expect } from 'vitest';
import { createIrrigationTabViewModel, type IrrigationTabDeps } from './irrigation-tab.viewmodel';
import { createInitialSM, transition } from '../../../dialogs/config-dialog-sm';
import type { ConfigDialogSM } from '../../../dialogs/config-dialog-sm';

const noDeps: IrrigationTabDeps = { entityOptions: () => [], placements: [], meterRefusal: null };

const ZONES = [
  { id: 'north', name: 'North bench' },
  { id: 'south', name: 'South bench' },
];

function withMeters(meters: Array<{ entityId: string; placement: string }>): ConfigDialogSM {
  return transition(sm(), { type: 'UPDATE_ENV_DRAFT', partial: { flowMeters: meters } });
}

function sm(): ConfigDialogSM {
  return createInitialSM();
}

describe('createIrrigationTabViewModel', () => {
  it('projects the six monitoring fields and two substrate fields in order', () => {
    const vm = createIrrigationTabViewModel(sm(), noDeps);
    expect(vm.monitoring.map((f) => f.key)).toEqual([
      'phSensors',
      'feedEcSensors',
      'runoffEcSensors',
      'drainVolumeSensors',
      'powerSensors',
      'energySensors',
    ]);
    expect(vm.substrate.map((f) => f.key)).toEqual(['bulkEcSensors', 'poreEcSensors']);
  });

  it('projects each field value from the environment draft', () => {
    const s = transition(sm(), {
      type: 'UPDATE_ENV_DRAFT',
      partial: { phSensors: ['sensor.ph'], bulkEcSensors: ['sensor.bulk'] },
    });
    const vm = createIrrigationTabViewModel(s, noDeps);
    expect(vm.monitoring.find((f) => f.key === 'phSensors')!.value).toEqual(['sensor.ph']);
    expect(vm.substrate.find((f) => f.key === 'bulkEcSensors')!.value).toEqual(['sensor.bulk']);
  });

  it('requests the power/energy device classes for those fields and null for the rest', () => {
    const calls: Array<string | null> = [];
    const deps: IrrigationTabDeps = {
      ...noDeps,
      entityOptions: (_domains, dc) => {
        calls.push(dc);
        return dc ? [`x.${dc}`] : ['x.generic'];
      },
    };
    const vm = createIrrigationTabViewModel(sm(), deps);
    expect(vm.monitoring.find((f) => f.key === 'powerSensors')!.options).toEqual(['x.power']);
    expect(vm.monitoring.find((f) => f.key === 'energySensors')!.options).toEqual(['x.energy']);
    expect(vm.monitoring.find((f) => f.key === 'phSensors')!.options).toEqual(['x.generic']);
    expect(calls).toContain('power');
    expect(calls).toContain('energy');
  });
});

describe('createIrrigationTabViewModel — flow meters', () => {
  const deps = (over: Partial<IrrigationTabDeps> = {}): IrrigationTabDeps => ({
    ...noDeps,
    placements: ZONES,
    entityOptions: (domains) =>
      domains.includes('sensor') ? ['sensor.supply_flow', 'sensor.north_flow', 'sensor.spare'] : [],
    ...over,
  });

  it('offers the supply and every zone to a growspace with no meter', () => {
    const vm = createIrrigationTabViewModel(sm(), deps()).flowMeters;
    expect(vm.rows).toEqual([]);
    expect(vm.nextPlacement).toBe('supply');
    expect(vm.addOptions).toEqual(['sensor.supply_flow', 'sensor.north_flow', 'sensor.spare']);
  });

  it('asks only for sensors, the one domain a flow meter can be', () => {
    const domains: string[][] = [];
    createIrrigationTabViewModel(
      sm(),
      deps({
        entityOptions: (d) => {
          domains.push(d);
          return [];
        },
      })
    );
    expect(domains).toContainEqual(['sensor']);
  });

  it('gives each meter its own placement and the ones no other meter holds', () => {
    const vm = createIrrigationTabViewModel(
      withMeters([
        { entityId: 'sensor.supply_flow', placement: 'supply' },
        { entityId: 'sensor.north_flow', placement: 'north' },
      ]),
      deps()
    ).flowMeters;
    expect(vm.rows).toEqual([
      {
        entityId: 'sensor.supply_flow',
        placement: 'supply',
        placementOptions: [
          { value: 'supply', label: 'Supply' },
          { value: 'south', label: 'South bench' },
        ],
      },
      {
        entityId: 'sensor.north_flow',
        placement: 'north',
        placementOptions: [
          { value: 'north', label: 'North bench' },
          { value: 'south', label: 'South bench' },
        ],
      },
    ]);
    expect(vm.nextPlacement).toBe('south');
    expect(vm.addOptions).toEqual(['sensor.spare']);
  });

  it('has no placement left once the supply and every zone hold a meter', () => {
    const vm = createIrrigationTabViewModel(
      withMeters([
        { entityId: 'sensor.a', placement: 'supply' },
        { entityId: 'sensor.b', placement: 'north' },
        { entityId: 'sensor.c', placement: 'south' },
      ]),
      deps()
    ).flowMeters;
    expect(vm.nextPlacement).toBeNull();
  });

  it('keeps a placement whose zone was removed, named as such, for the backend to refuse', () => {
    const vm = createIrrigationTabViewModel(
      withMeters([{ entityId: 'sensor.a', placement: 'east' }]),
      deps()
    ).flowMeters;
    expect(vm.rows[0].placementOptions[0]).toEqual({
      value: 'east',
      label: 'east (no such zone)',
    });
  });

  it("carries the backend's refusal of the last save", () => {
    const refusal =
      'Flow meter sensor.spare needs water/volume with total/total_increasing, or volume_flow_rate.';
    const vm = createIrrigationTabViewModel(sm(), deps({ meterRefusal: refusal }));
    expect(vm.flowMeters.refusal).toBe(refusal);
  });
});
