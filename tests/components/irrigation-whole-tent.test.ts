import { describe, it, expect, afterEach } from 'vitest';
import '../../src/features/irrigation/components/irrigation-whole-tent';
import type { IrrigationWholeTent } from '../../src/features/irrigation/components/irrigation-whole-tent';
import type { WholeTentViewModel } from '../../src/features/irrigation/viewmodels/whole-tent.viewmodel';

const WATERING = { kind: 'watering', label: 'Watering now', glyph: '●', tone: 'info' } as const;
const QUEUED = { kind: 'queued', label: 'Waiting for pump', glyph: '●', tone: 'info' } as const;

function wholeTent(pump: Partial<WholeTentViewModel['pump']> = {}): WholeTentViewModel {
  return {
    pump: {
      state: { kind: 'watering', label: 'Watering Left', color: 'rgb(1, 2, 3)' },
      next: { zoneId: 'z2', zoneName: 'Right', color: 'rgb(4, 5, 6)', due: '09:10', manual: false },
      waiting: 1,
      capReached: false,
      meter: {
        label: 'Toward daily cap 2.5 / 10 L · 3 / 12 cycles',
        segments: [
          { key: 'z1', label: 'Left', color: 'rgb(1, 2, 3)', amount: '2 L', width: 20 },
          { key: 'other', label: 'Other', color: null, amount: '0.5 L', width: 5 },
        ],
      },
      ...pump,
    },
    zones: [
      {
        zoneId: 'z1',
        name: 'Left',
        color: 'rgb(1, 2, 3)',
        phase: 'P2',
        vwc: '41.3%',
        litersToday: '2 L',
        headline: WATERING,
      },
      {
        zoneId: 'z2',
        name: 'Right',
        color: 'rgb(4, 5, 6)',
        phase: 'P1',
        vwc: '38%',
        litersToday: '0 L',
        headline: QUEUED,
      },
    ],
  };
}

const mounted: HTMLElement[] = [];
afterEach(() => mounted.splice(0).forEach((el) => el.remove()));

async function mount(vm: WholeTentViewModel | null): Promise<IrrigationWholeTent> {
  const el = document.createElement('irrigation-whole-tent');
  el.vm = vm;
  document.body.appendChild(el);
  mounted.push(el);
  await el.updateComplete;
  return el;
}

const $ = (el: HTMLElement, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);
const text = (node: Element | null) => node?.textContent?.replace(/\s+/g, ' ').trim() ?? '';
/** What assistive technology reads: the text without its aria-hidden glyphs. */
const spoken = (node: Element) => {
  const clone = node.cloneNode(true) as Element;
  clone.querySelectorAll('[aria-hidden="true"]').forEach((hidden) => hidden.remove());
  return text(clone);
};

describe('<irrigation-whole-tent>', () => {
  it('renders nothing without a Whole tent', async () => {
    const el = await mount(null);
    expect(el.shadowRoot!.children).toHaveLength(0);
  });

  describe('Pump card', () => {
    it('names the open zone and the next Supply Claim with its due time', async () => {
      const el = await mount(wholeTent());
      expect(text($(el, '[data-pump="state"]'))).toBe('Watering Left');
      expect(text($(el, '[data-pump="next"]'))).toBe('Next: Right · due 09:10 · 1 more waiting');
    });

    it('says a Manual Run is next', async () => {
      const el = await mount(
        wholeTent({
          next: { zoneId: 'z2', zoneName: 'Right', color: null, due: '09:12', manual: true },
          waiting: 0,
        })
      );
      expect(text($(el, '[data-pump="next"]'))).toBe('Next: Right · Manual Run · due 09:12');
    });

    it('says nothing waits when the pump is idle', async () => {
      const el = await mount(
        wholeTent({ state: { kind: 'idle', label: 'Idle', color: null }, next: null, waiting: 0 })
      );
      expect(text($(el, '[data-pump="state"]'))).toBe('Idle');
      expect(text($(el, '[data-pump="next"]'))).toBe('Nothing waiting');
    });

    it('claims no queue it was not told about', async () => {
      const el = await mount(
        wholeTent({
          state: { kind: 'unknown', label: 'Not reported', color: null },
          next: null,
          waiting: 0,
        })
      );
      expect(text($(el, '[data-pump="state"]'))).toBe('Not reported');
      expect($(el, '[data-pump="next"]')).toBeNull();
    });

    it('says the daily cap is reached, once', async () => {
      const capped = await mount(wholeTent({ capReached: true }));
      expect(text($(capped, '[data-pump="cap"]'))).toBe('Daily cap reached');
      const open = await mount(wholeTent());
      expect($(open, '[data-pump="cap"]')).toBeNull();
    });

    it('stacks the meter by zone colour, the unattributed part neutral', async () => {
      const el = await mount(wholeTent());
      const meter = $(el, '[data-pump="meter"]')!;
      expect(meter.getAttribute('role')).toBe('img');
      expect(meter.getAttribute('aria-label')).toBe(
        'Toward daily cap 2.5 / 10 L · 3 / 12 cycles: Left 2 L, Other 0.5 L'
      );
      const [left, other] = [...meter.querySelectorAll<HTMLElement>('.segment')];
      expect(left.style.width).toBe('20%');
      expect(getComputedStyle(left).backgroundColor).toBe('rgb(1, 2, 3)');
      expect(other.style.width).toBe('5%');
      expect(other.classList.contains('neutral')).toBe(true);
      expect(text($(el, '[data-pump="meter-label"]'))).toBe(
        'Toward daily cap 2.5 / 10 L · 3 / 12 cycles'
      );
    });
  });

  describe('Zones list', () => {
    it('lists each zone with its phase, VWC, litres today and status', async () => {
      const el = await mount(wholeTent());
      const rows = [...el.shadowRoot!.querySelectorAll<HTMLButtonElement>('button.zone-row')];
      expect(rows.map((row) => row.dataset.zone)).toEqual(['z1', 'z2']);
      expect(spoken(rows[0])).toBe('Left Phase P2 VWC 41.3% 2 L today Watering now');
      expect(spoken(rows[1])).toBe('Right Phase P1 VWC 38% 0 L today Waiting for pump');
    });

    it("opens a zone's scope from its row", async () => {
      const el = await mount(wholeTent());
      let asked: unknown;
      el.addEventListener('zone-scope-change', (e) => {
        asked = (e as CustomEvent).detail;
      });
      el.shadowRoot!.querySelector<HTMLButtonElement>('button[data-zone="z2"]')!.click();
      expect(asked).toEqual({ zoneId: 'z2' });
    });
  });
});
