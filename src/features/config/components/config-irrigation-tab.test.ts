import { describe, it, expect, afterEach } from 'vitest';
import './config-irrigation-tab';
import type { ConfigIrrigationTab } from './config-irrigation-tab';
import type {
  FlowMetersVM,
  IrrigationTabViewModel,
  IrrigationFieldVM,
  IrrigationFieldKey,
} from '../viewmodels/irrigation-tab.viewmodel';
import type { EnvironmentDraft } from '../../../dialogs/config-dialog-sm';
import {
  hassWithEntities,
  mountWithHass,
  pickEntity,
  pickerOptions,
} from '../../../../tests/harness/entity-picker';

const HASS = hassWithEntities({
  'sensor.a': 'Bulk EC A',
  'sensor.b': 'Bulk EC B',
  'sensor.c': 'Bulk EC C',
  'sensor.ph1': 'pH Probe',
  'sensor.supply_flow': 'Supply meter',
  'sensor.north_flow': 'North meter',
});

const NO_METERS: FlowMetersVM = {
  rows: [],
  addOptions: [],
  nextPlacement: 'supply',
  refusal: null,
};

/** The multi-select whose label matches the field key (the VM labels them so). */
function multiSelect(el: HTMLElement, label: string) {
  const found = [...el.shadowRoot!.querySelectorAll('config-entity-multi-select')].find(
    (candidate) => candidate.label === label
  );
  if (!found) throw new Error(`No multi-select labelled ${label}`);
  return found;
}

function field(key: IrrigationFieldKey, over: Partial<IrrigationFieldVM> = {}): IrrigationFieldVM {
  return { key, label: key, value: [], options: [], ...over };
}

function makeVm(over: Partial<IrrigationTabViewModel> = {}): IrrigationTabViewModel {
  return {
    monitoring: [
      field('phSensors'),
      field('feedEcSensors'),
      field('runoffEcSensors'),
      field('drainVolumeSensors'),
      field('powerSensors'),
      field('energySensors'),
    ],
    substrate: [field('bulkEcSensors'), field('poreEcSensors')],
    flowMeters: NO_METERS,
    ...over,
  };
}

async function mount(vm: IrrigationTabViewModel): Promise<ConfigIrrigationTab> {
  const el = document.createElement('config-irrigation-tab') as ConfigIrrigationTab;
  el.vm = vm;
  return mountWithHass(el, HASS);
}

function listenPartials(el: HTMLElement): Array<Partial<EnvironmentDraft>> {
  const received: Array<Partial<EnvironmentDraft>> = [];
  el.addEventListener('env-draft-changed', (e: Event) =>
    received.push((e as CustomEvent).detail.partial)
  );
  return received;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('ConfigIrrigationTab — render', () => {
  it('renders three section cards and a picker for every sensor field (6 + 2)', async () => {
    const el = await mount(makeVm());
    expect(el.shadowRoot!.querySelectorAll('.detail-card').length).toBe(3);
    expect(el.shadowRoot!.querySelectorAll('config-entity-multi-select').length).toBe(8);
    const headers = [...el.shadowRoot!.querySelectorAll('config-section-header')].map(
      (header) => header.label
    );
    expect(headers).toEqual(['Irrigation Monitoring', 'Flow meters', 'Substrate EC']);
  });

  it('renders chips for current values and offers the remaining options', async () => {
    const el = await mount(
      makeVm({
        substrate: [
          field('bulkEcSensors', {
            value: ['sensor.a', 'sensor.b'],
            options: ['sensor.a', 'sensor.b', 'sensor.c'],
          }),
          field('poreEcSensors'),
        ],
      })
    );
    const bulk = multiSelect(el, 'bulkEcSensors');
    expect(pickerOptions(bulk.shadowRoot!)).toEqual(['sensor.c']);
    expect(bulk.shadowRoot!.querySelectorAll('.chip').length).toBe(2);
  });
});

describe('ConfigIrrigationTab — intents out', () => {
  it('emits env-draft-changed adding an entity to a monitoring field', async () => {
    const el = await mount(makeVm());
    const received = listenPartials(el);
    pickEntity(multiSelect(el, 'phSensors').shadowRoot!, 'sensor.ph1');
    expect(received).toEqual([{ phSensors: ['sensor.ph1'] }]);
  });

  it('emits env-draft-changed removing a chip from a substrate field', async () => {
    const el = await mount(
      makeVm({
        substrate: [
          field('bulkEcSensors', { value: ['sensor.a', 'sensor.b'] }),
          field('poreEcSensors'),
        ],
      })
    );
    const received = listenPartials(el);
    const bulk = multiSelect(el, 'bulkEcSensors');
    bulk.shadowRoot!.querySelector<HTMLElement>('.chip .chip-remove')!.click();
    expect(received).toEqual([{ bulkEcSensors: ['sensor.b'] }]);
  });
});

describe('ConfigIrrigationTab — flow meters', () => {
  const placed: FlowMetersVM = {
    rows: [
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
    ],
    addOptions: ['sensor.c'],
    nextPlacement: 'south',
    refusal: null,
  };

  const meters = (el: HTMLElement) => el.shadowRoot!.querySelector('[data-section="flow-meters"]')!;

  it('lists each meter by name with its placement chosen', async () => {
    const el = await mount(makeVm({ flowMeters: placed }));
    const rows = [...meters(el).querySelectorAll('[data-meter]')];
    expect(rows.map((row) => row.querySelector('.meter-name')!.textContent!.trim())).toEqual([
      'Supply meter',
      'North meter',
    ]);
    const selects = rows.map((row) => row.querySelector('select')!);
    expect(selects.map((select) => select.value)).toEqual(['supply', 'north']);
    expect([...selects[1].options].map((option) => option.textContent!.trim())).toEqual([
      'North bench',
      'South bench',
    ]);
    expect(selects[0].getAttribute('aria-label')).toBe('Placement of Supply meter');
  });

  it('adds a picked sensor at the next free placement', async () => {
    const el = await mount(makeVm({ flowMeters: placed }));
    const received = listenPartials(el);
    expect(pickerOptions(meters(el))).toEqual(['sensor.c']);
    pickEntity(meters(el), 'sensor.c');
    expect(received).toEqual([
      {
        flowMeters: [
          { entityId: 'sensor.supply_flow', placement: 'supply' },
          { entityId: 'sensor.north_flow', placement: 'north' },
          { entityId: 'sensor.c', placement: 'south' },
        ],
      },
    ]);
  });

  it('moves a meter to another placement', async () => {
    const el = await mount(makeVm({ flowMeters: placed }));
    const received = listenPartials(el);
    const select = meters(el).querySelectorAll('[data-meter] select')[0] as HTMLSelectElement;
    select.value = 'south';
    select.dispatchEvent(new Event('change'));
    expect(received).toEqual([
      {
        flowMeters: [
          { entityId: 'sensor.supply_flow', placement: 'south' },
          { entityId: 'sensor.north_flow', placement: 'north' },
        ],
      },
    ]);
  });

  it('removes a meter', async () => {
    const el = await mount(makeVm({ flowMeters: placed }));
    const received = listenPartials(el);
    const remove = meters(el).querySelector<HTMLButtonElement>(
      '[data-meter="sensor.north_flow"] button'
    )!;
    expect(remove.getAttribute('aria-label')).toBe('Remove North meter');
    remove.click();
    expect(received).toEqual([
      { flowMeters: [{ entityId: 'sensor.supply_flow', placement: 'supply' }] },
    ]);
  });

  it('says every placement holds a meter instead of offering to add another', async () => {
    const el = await mount(makeVm({ flowMeters: { ...placed, nextPlacement: null } }));
    expect(meters(el).querySelector('gm-entity-picker')).toBeNull();
    expect(meters(el).querySelector('[data-meter-full]')!.textContent).toContain(
      'The supply and every zone already have a meter.'
    );
  });

  it("shows the backend's refusal beside the meters", async () => {
    const refusal =
      'Flow meter sensor.c needs water/volume with total/total_increasing, or volume_flow_rate.';
    const el = await mount(makeVm({ flowMeters: { ...placed, refusal } }));
    const alert = meters(el).querySelector('[role="alert"]')!;
    expect(alert.textContent).toContain(refusal);
  });
});
