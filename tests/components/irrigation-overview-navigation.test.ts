import { fixture, html } from '@open-wc/testing-helpers';
import { describe, expect, it } from 'vitest';
import { createGrowspaceDevice } from '../../src/services/types';
import type { IrrigationDialog } from '../../src/dialogs/irrigation-dialog';
import '../../src/dialogs/irrigation-dialog';

describe('Irrigation Overview navigation', () => {
  it('opens the shared Pump and Zones list from timed schedules without crop steering', async () => {
    const device = createGrowspaceDevice({
      deviceId: 'tent',
      name: 'Tent',
      irrigationConfig: {
        irrigationPumpEntity: 'switch.pump',
        irrigationTimes: [{ time: '08:00:00', duration: 60 }],
        drainTimes: [],
      },
      irrigationZones: [
        { id: 'left', name: 'Left' },
        { id: 'right', name: 'Right' },
      ],
      irrigationSupply: { open_zone_id: 'left', claims: [] },
    });
    const el = await fixture<IrrigationDialog>(
      html`<irrigation-dialog .open=${true} .device=${device}></irrigation-dialog>`
    );
    const root = el.shadowRoot!;
    expect(root.querySelector('[data-tab="schedules"].active')).not.toBeNull();
    expect(root.querySelector('[data-tab="steering"]')).toBeNull();
    const overview = root.querySelector<HTMLElement>('[data-tab="overview"]');
    expect(overview?.previousElementSibling?.textContent).toBe('Daily Cycle');
    overview!.click();
    await el.updateComplete;

    const tab = root.querySelector('irrigation-overview-tab')!;
    await tab.updateComplete;
    const tent = tab.shadowRoot!.querySelector('irrigation-whole-tent')!;
    await tent.updateComplete;
    expect(tent.shadowRoot!.querySelector('[data-pump="state"]')?.textContent).toContain(
      'Watering Left'
    );
    expect(
      [...tent.shadowRoot!.querySelectorAll('button[data-zone]')].map((row) =>
        row.getAttribute('data-zone')
      )
    ).toEqual(['left', 'right']);
    expect(tab.shadowRoot!.textContent).not.toContain(
      'Crop steering data is currently unavailable'
    );
    expect(tab.shadowRoot!.querySelector('.cs-metric-grid')).toBeNull();
  });
});
