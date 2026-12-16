import { fixture, html } from '@open-wc/testing-helpers';
import { describe, expect, it } from 'vitest';
import { createGrowspaceDevice, type SerializedIrrigationZone } from '../../src/services/types';
import type { IrrigationDialog } from '../../src/dialogs/irrigation-dialog';
import '../../src/dialogs/irrigation-dialog';

function timedZone(
  id: string,
  name: string,
  time: string,
  duration: number
): SerializedIrrigationZone {
  return {
    id,
    name,
    active_steering_phase: 'p2',
    irrigation_strategy: {
      enabled: false,
      lights_on_time: '06:00',
      p0_duration_minutes: 60,
      p2_stop_before_lights_off_minutes: 120,
      target_vwc_percent: 55,
      maintenance_dryback_percent: 3,
      shot_duration_seconds: 30,
      shot_interval_minutes: 30,
      auto_light_tracking: false,
      detected_lights_on_time: null,
    },
    irrigation_config: {
      irrigation_times: [{ time, duration }],
      drain_times: [],
      ec_target_ranges: [],
    },
  };
}

async function mount(
  configure?: (west: SerializedIrrigationZone, east: SerializedIrrigationZone) => void
) {
  const west = timedZone('default', 'West', '09:00:00', 15);
  const east = timedZone('east', 'East', '10:30:00', 20);
  configure?.(west, east);
  const device = createGrowspaceDevice({
    deviceId: 'tent',
    name: 'Tent',
    irrigationConfig: {
      irrigationPumpEntity: 'switch.pump',
      irrigationTimes: west.irrigation_config!.irrigation_times,
      drainTimes: [],
    },
    irrigationZones: [west, east],
    irrigationSupply: { open_zone_id: null, claims: [] },
  });
  const el = await fixture<IrrigationDialog>(
    html`<irrigation-dialog .open=${true} .device=${device}></irrigation-dialog>`
  );
  const root = el.shadowRoot!;
  const select = async (label: string) => {
    const scope = root.querySelector('irrigation-zone-scope')!;
    await scope.updateComplete;
    [...scope.shadowRoot!.querySelectorAll('button')]
      .find((b) => b.textContent!.trim() === label)!
      .click();
    await el.updateComplete;
  };
  const scheduleRoot = async () => {
    const tab = root.querySelector('irrigation-schedules-tab')!;
    await tab.updateComplete;
    return tab.shadowRoot!;
  };
  const schedules = async () => {
    return [...(await scheduleRoot()).querySelectorAll<HTMLElement>('.timeline-event')].map(
      (e) => e.title
    );
  };
  return { el, root, select, schedules, scheduleRoot };
}

describe('Timed irrigation zones', () => {
  it('lists distinct plans on Whole tent and opens the clicked schedule', async () => {
    const { el, scheduleRoot, schedules, select } = await mount();
    const tab = await scheduleRoot();
    const plans = [...tab.querySelectorAll<HTMLButtonElement>('.zone-plan')];
    expect(plans.map((plan) => plan.textContent!.replace(/\s+/g, ' ').trim())).toEqual([
      'West 09:00 · 15s',
      'East 10:30 · 20s',
    ]);
    expect(tab.querySelector('.btn-add-time')).toBeNull();
    plans[1].click();
    await el.updateComplete;
    expect(await schedules()).toEqual(['10:30 · 20s']);
    expect(tab.querySelector('.irrig-chip')?.textContent).toContain('20s');
    expect(tab.querySelector('.nudge-card')).toBeNull();
    await select('Whole tent');
    expect(tab.querySelectorAll('.zone-plan')).toHaveLength(2);
  });

  it('switches the schedule and duration with the selected zone', async () => {
    const { select, schedules } = await mount();
    await select('East');
    expect(await schedules()).toEqual(['10:30 · 20s']);
    await select('West');
    expect(await schedules()).toEqual(['09:00 · 15s']);
  });

  it('keeps an empty zone empty and clears the previous editor on a switch', async () => {
    const { el, select, schedules, scheduleRoot } = await mount((_west, east) => {
      east.irrigation_config!.irrigation_times = [];
    });
    await select('West');
    const tab = await scheduleRoot();
    tab.querySelector<HTMLElement>('.timeline-event')!.click();
    await el.updateComplete;
    expect((await scheduleRoot()).querySelector('.overlay-backdrop')).not.toBeNull();
    await select('East');
    expect(await schedules()).toEqual([]);
    expect(tab.querySelector('.overlay-backdrop')).toBeNull();
    expect(tab.querySelector('.btn-add-time')).not.toBeNull();
  });

  it('uses the selected zone strategy and duration even with mixed modes', async () => {
    const { select, scheduleRoot, schedules } = await mount((west, east) => {
      west.irrigation_strategy!.enabled = true;
      east.irrigation_config!.irrigation_times = [{ time: '10:30:00' }];
      east.irrigation_config!.irrigation_duration = 42;
    });
    await select('West');
    expect((await scheduleRoot()).querySelector('.crop-steering-schedule')).not.toBeNull();
    await select('East');
    expect(await schedules()).toEqual(['10:30 · 42s']);
    expect((await scheduleRoot()).querySelector('.crop-steering-schedule')).toBeNull();
  });

  it('keeps growspace sensor history off a different zone’s steering chart', async () => {
    const { select, scheduleRoot } = await mount((_west, east) => {
      east.irrigation_strategy!.enabled = true;
    });
    await select('East');
    const chart = (await scheduleRoot()).querySelector('crop-steering-day-chart');
    expect(chart?.hideGrowspaceHistory).toBe(true);
    expect(chart?.strategyOverride?.targetVwcPercent).toBe(55);
  });

  it('returns to the single schedule when the edited zone disappears', async () => {
    const { el, select, schedules, scheduleRoot } = await mount();
    await select('East');
    const tab = await scheduleRoot();
    tab.querySelector<HTMLElement>('.timeline-event')!.click();
    await el.updateComplete;
    el.device = { ...el.device!, irrigationZones: el.device!.irrigationZones!.slice(0, 1) };
    await el.updateComplete;
    expect(await schedules()).toEqual(['09:00 · 15s']);
    expect(tab.querySelector('.overlay-backdrop')).toBeNull();
    expect(tab.querySelector('.nudge-card')).not.toBeNull();
  });

  it('labels timed rows and their selected zone without steering diagnostics', async () => {
    const { el, root, schedules } = await mount();
    root.querySelector<HTMLElement>('[data-tab="overview"]')!.click();
    await el.updateComplete;
    const tab = root.querySelector('irrigation-overview-tab')!;
    await tab.updateComplete;
    const tent = tab.shadowRoot!.querySelector('irrigation-whole-tent')!;
    await tent.updateComplete;
    const east = tent.shadowRoot!.querySelector<HTMLButtonElement>('button[data-zone="east"]')!;
    expect(east.textContent).toContain('Timed');
    expect(east.textContent).not.toMatch(/Steering|P2/);
    east.click();
    await el.updateComplete;
    await tab.updateComplete;
    const panel = tab.shadowRoot!.querySelector('irrigation-zone-panel')!;
    await panel.updateComplete;
    expect(panel.shadowRoot!.textContent).toContain('Timed');
    expect(panel.shadowRoot!.textContent).not.toMatch(/Steering|P2|Target/);
    root.querySelector<HTMLElement>('[data-tab="schedules"]')!.click();
    await el.updateComplete;
    expect(await schedules()).toEqual(['10:30 · 20s']);
  });
});
