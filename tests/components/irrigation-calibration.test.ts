import { describe, it, expect, afterEach } from 'vitest';
import '../../src/features/irrigation/components/irrigation-calibration';
import type { IrrigationCalibration } from '../../src/features/irrigation/components/irrigation-calibration';
import type { CalibrationViewModel } from '../../src/features/irrigation/viewmodels/calibration.viewmodel';

function calibration(over: Partial<CalibrationViewModel> = {}): CalibrationViewModel {
  return {
    zones: [
      {
        zoneId: 'north',
        name: 'North bench',
        label: 'Verified · 5 samples',
        tone: null,
        detail: 'Zone meter reads 2% more than the estimate',
      },
      {
        zoneId: 'south',
        name: 'South bench',
        label: 'Disputed · 6 samples',
        tone: 'warning',
        detail: 'Supply meter reads 30% more than the estimate',
      },
    ],
    repairs: true,
    disagreement: {
      label: 'Raised on 10 Aug',
      tone: 'warning',
      sentence: 'The tank dropped 12.4 L yesterday; the pump delivered 8.1 L (35% less).',
      days: [
        {
          date: '2026-08-10',
          day: '10 Aug',
          tank: '12.4 L',
          pump: '8.1 L',
          handWatering: '2 L',
          verdict: 'Disagrees',
          tone: 'warning',
        },
        {
          date: '2026-08-09',
          day: '9 Aug',
          tank: '9.8 L',
          pump: '9.5 L',
          handWatering: null,
          verdict: 'Agrees',
          tone: null,
        },
      ],
    },
    unattributed: [
      {
        entityId: 'sensor.supply_flow',
        meter: 'Supply meter',
        placement: 'Supply',
        total: '0.96 L over 2 days',
        days: [
          { date: '2026-08-11', day: '11 Aug', amount: '0.12 L' },
          { date: '2026-08-10', day: '10 Aug', amount: '0.84 L' },
        ],
      },
    ],
    ...over,
  };
}

const mounted: HTMLElement[] = [];
afterEach(() => mounted.splice(0).forEach((el) => el.remove()));

async function mount(vm: CalibrationViewModel | null): Promise<IrrigationCalibration> {
  const el = document.createElement('irrigation-calibration');
  el.vm = vm;
  document.body.appendChild(el);
  mounted.push(el);
  await el.updateComplete;
  return el;
}

const text = (node: Element | null | undefined) => node?.textContent?.replace(/\s+/g, ' ').trim();

describe('<irrigation-calibration>', () => {
  it('renders nothing without a view model', async () => {
    const el = await mount(null);
    expect(el.shadowRoot!.querySelector('section')).toBeNull();
  });

  it("lists each zone's stage and what its meter says", async () => {
    const el = await mount(calibration());
    const rows = [...el.shadowRoot!.querySelectorAll('[data-calibration-zone]')];
    expect(rows.map(text)).toEqual([
      'North bench Verified · 5 samples Zone meter reads 2% more than the estimate',
      'South bench Disputed · 6 samples Supply meter reads 30% more than the estimate',
    ]);
    expect(rows[1].querySelector('.tone-warning')).not.toBeNull();
  });

  it('points to Repairs for the proposed flow rate only while a zone is Disputed', async () => {
    const disputed = await mount(calibration());
    expect(text(disputed.shadowRoot!.querySelector('[data-calibration="repairs"]'))).toContain(
      'Repairs'
    );
    const settled = await mount(calibration({ repairs: false }));
    expect(settled.shadowRoot!.querySelector('[data-calibration="repairs"]')).toBeNull();
  });

  it('says the disagreement, its sentence and its days', async () => {
    const el = await mount(calibration());
    const section = el.shadowRoot!.querySelector('[data-calibration="disagreement"]')!;
    expect(text(section.querySelector('.state'))).toBe('Raised on 10 Aug');
    expect(text(section.querySelector('.sentence'))).toContain('The tank dropped 12.4 L');
    const days = [...section.querySelectorAll('tbody tr')].map(text);
    expect(days).toEqual(['10 Aug 12.4 L 2 L 8.1 L Disagrees', '9 Aug 9.8 L — 9.5 L Agrees']);
  });

  it("lists each meter's Unattributed Flow", async () => {
    const el = await mount(calibration());
    const meter = el.shadowRoot!.querySelector('[data-unattributed="sensor.supply_flow"]')!;
    expect(text(meter)).toContain('Supply meter');
    expect(text(meter)).toContain('Supply');
    expect(text(meter)).toContain('0.96 L over 2 days');
    expect(text(meter)).toContain('11 Aug 0.12 L');
  });

  it('leaves out the parts that have nothing to say', async () => {
    const el = await mount(calibration({ zones: [], disagreement: null, unattributed: [] }));
    expect(el.shadowRoot!.querySelector('[data-calibration="disagreement"]')).toBeNull();
    expect(el.shadowRoot!.querySelector('[data-calibration="unattributed"]')).toBeNull();
    expect(el.shadowRoot!.querySelector('[data-calibration-zone]')).toBeNull();
  });

  it('shows the single zone without a name', async () => {
    const el = await mount(
      calibration({
        zones: [
          { zoneId: 'default', name: null, label: 'Verified · 5 samples', tone: null, detail: 'x' },
        ],
      })
    );
    expect(text(el.shadowRoot!.querySelector('[data-calibration-zone]'))).toBe(
      'Verified · 5 samples x'
    );
  });
});
