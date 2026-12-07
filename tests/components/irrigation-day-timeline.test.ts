import { describe, it, expect, afterEach } from 'vitest';
import '../../src/features/irrigation/components/irrigation-day-timeline';
import type { IrrigationDayTimeline } from '../../src/features/irrigation/components/irrigation-day-timeline';
import type {
  DayTimelineViewModel,
  TimelineMark,
} from '../../src/features/irrigation/viewmodels/day-timeline.viewmodel';

function mark(id: string, extra: Partial<TimelineMark> = {}): TimelineMark {
  return {
    id,
    attemptId: id,
    at: 25,
    width: 1,
    height: 50,
    status: 'delivered',
    replay: false,
    manual: false,
    wait: null,
    label: `mark ${id}`,
    selected: false,
    ...extra,
  };
}

function timeline(extra: Partial<DayTimelineViewModel> = {}): DayTimelineViewModel {
  return {
    lanes: [
      {
        zoneId: 'z1',
        name: 'Left',
        color: 'rgb(1, 2, 3)',
        band: { kind: 'holding', from: 30, to: 50 },
        marks: [
          mark('delivered', { wait: { from: 20, to: 25 } }),
          mark('queued', { status: 'queued', at: 40 }),
          mark('running', { status: 'running', at: 45 }),
          mark('manual', { manual: true, at: 46 }),
        ],
      },
      {
        zoneId: 'z2',
        name: 'Right',
        color: 'rgb(4, 5, 6)',
        band: { kind: 'replaying', from: 0, to: 50 },
        marks: [
          mark('aborted', { status: 'aborted' }),
          mark('suppressed', { status: 'suppressed', height: 0, at: 48 }),
          mark('replay', { replay: true, at: 30 }),
          mark('claim:z2:x', { attemptId: null, status: 'queued', at: 49 }),
        ],
      },
    ],
    cap: {
      total: [
        { at: 0, y: 0 },
        { at: 25, y: 0.5 },
        { at: 45, y: 1 },
      ],
      share: null,
      line: { y: 0.8, label: 'Cap 3 L' },
      reached: { at: 45, label: 'cap reached 10:48' },
    },
    p3: [{ from: 66.67, to: 75 }],
    now: 50,
    ticks: [
      { at: 0, label: '00:00' },
      { at: 50, label: '12:00' },
    ],
    detail: null,
    capSoFar: 'Cap so far: Left 1.5 L · Right 1 L',
    shots: null,
    ...extra,
  };
}

const mounted: HTMLElement[] = [];
afterEach(() => mounted.splice(0).forEach((el) => el.remove()));

async function mount(vm: DayTimelineViewModel | null): Promise<IrrigationDayTimeline> {
  const el = document.createElement('irrigation-day-timeline');
  el.vm = vm;
  el.style.width = '600px';
  document.body.appendChild(el);
  mounted.push(el);
  await el.updateComplete;
  return el;
}

const $ = (el: HTMLElement, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);
const $$ = (el: HTMLElement, selector: string) => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>(selector),
];
const text = (node: Element | null) => node?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

function selections(el: HTMLElement): (string | null)[] {
  const seen: (string | null)[] = [];
  el.addEventListener('timeline-select', (e) =>
    seen.push((e as CustomEvent<{ attemptId: string | null }>).detail.attemptId)
  );
  return seen;
}

describe('<irrigation-day-timeline>', () => {
  it('renders nothing without a timeline', async () => {
    const el = await mount(null);
    expect(el.shadowRoot!.children).toHaveLength(0);
  });

  it('draws one named lane per zone, plus the cap lane', async () => {
    const el = await mount(timeline());
    expect($$(el, '.lane-name').map(text)).toEqual(['Left', 'Right', 'Cap']);
    expect($$(el, '[data-lane]').map((lane) => lane.dataset.lane)).toEqual(['z1', 'z2', 'cap']);
  });

  describe('marks', () => {
    it('sits each mark where it ran, its height the litres charged', async () => {
      const el = await mount(timeline());
      const delivered = $(el, '[data-mark="delivered"]')!;
      expect(delivered.style.left).toBe('25%');
      expect(delivered.style.height).toContain('50%');
      expect(getComputedStyle(delivered).backgroundColor).toBe('rgb(1, 2, 3)');
    });

    it('draws a queued mark hollow and dashed', async () => {
      const el = await mount(timeline());
      const style = getComputedStyle($(el, '[data-mark="queued"]')!);
      expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
      expect(style.borderTopStyle).toBe('dashed');
      expect(style.borderTopColor).toBe('rgb(1, 2, 3)');
    });

    it('outlines a running mark, and an aborted one in red', async () => {
      const el = await mount(timeline());
      const running = getComputedStyle($(el, '[data-mark="running"]')!);
      expect(running.outlineStyle).toBe('solid');
      const aborted = getComputedStyle($(el, '[data-mark="aborted"]')!);
      expect(aborted.outlineStyle).toBe('solid');
      expect(aborted.outlineColor).not.toBe(running.outlineColor);
    });

    it('crosses out a suppressed request, stripes a replay and letters a Manual Run', async () => {
      const el = await mount(timeline());
      expect(text($(el, '[data-mark="suppressed"]'))).toBe('×');
      expect(getComputedStyle($(el, '[data-mark="replay"]')!).backgroundImage).toContain(
        'repeating-linear-gradient'
      );
      expect(text($(el, '[data-mark="manual"]'))).toBe('M');
    });

    it('underlines the wait in dashes', async () => {
      const el = await mount(timeline());
      const wait = $(el, '[data-lane="z1"] .wait')!;
      expect(wait.style.left).toBe('20%');
      expect(wait.style.width).toBe('5%');
      expect(getComputedStyle(wait).borderBottomStyle).toBe('dashed');
    });

    it('names each mark, a decorative glyph hidden', async () => {
      const el = await mount(timeline());
      const suppressed = $(el, '[data-mark="suppressed"]')!;
      expect(suppressed.getAttribute('aria-label')).toBe('mark suppressed');
      expect(suppressed.getAttribute('aria-pressed')).toBe('false');
    });

    it('keeps a mark too short to see wide enough to click', async () => {
      const el = await mount(timeline());
      expect($(el, '[data-mark="delivered"]')!.getBoundingClientRect().width).toBeGreaterThan(4);
    });
  });

  describe('lanes', () => {
    it('hatches a holding lane and tints a replaying one', async () => {
      const el = await mount(timeline());
      const holding = $(el, '[data-lane="z1"] .band')!;
      expect(holding.classList.contains('holding')).toBe(true);
      expect(holding.style.left).toBe('30%');
      expect(holding.style.width).toBe('20%');
      expect(getComputedStyle(holding).backgroundImage).toContain('repeating-linear-gradient');
      const replaying = $(el, '[data-lane="z2"] .band')!;
      expect(replaying.classList.contains('replaying')).toBe(true);
      expect(getComputedStyle(replaying).backgroundImage).toBe('none');
    });

    it('shades P3 and marks now across every lane', async () => {
      const el = await mount(timeline());
      const p3 = $(el, '.p3')!;
      expect(p3.style.left).toBe('66.67%');
      expect(p3.style.width).toBe('8.33%');
      expect($(el, '.now')!.style.left).toBe('50%');
    });

    it('draws no now line on another day', async () => {
      const el = await mount(timeline({ now: null }));
      expect($(el, '.now')).toBeNull();
    });
  });

  describe('the cap lane', () => {
    it('steps the cumulative charge up to now, under a dashed cap line', async () => {
      const el = await mount(timeline());
      expect($(el, '.cumulative.total')!.getAttribute('d')).toBe('M0 100 H25 V50 H45 V0 H50');
      const line = $(el, '.cap-line')!;
      expect(line.getAttribute('y1')).toBe('20');
      expect(getComputedStyle(line).strokeDasharray).not.toBe('none');
    });

    it('says when the cap was reached', async () => {
      const el = await mount(timeline());
      const reached = $(el, '.reached')!;
      expect(text(reached)).toBe('cap reached 10:48');
      expect(reached.style.left).toBe('45%');
    });

    it('draws a zone’s share in its colour', async () => {
      const el = await mount(
        timeline({
          cap: {
            ...timeline().cap,
            share: {
              color: 'rgb(4, 5, 6)',
              points: [
                { at: 0, y: 0 },
                { at: 25, y: 0.25 },
              ],
            },
          },
        })
      );
      const share = $(el, '.cumulative.share')!;
      expect(share.getAttribute('d')).toBe('M0 100 H25 V75 H50');
      expect(getComputedStyle(share).stroke).toBe('rgb(4, 5, 6)');
    });

    it('has no cap line or marker without a cap', async () => {
      const el = await mount(timeline({ cap: { ...timeline().cap, line: null, reached: null } }));
      expect($(el, '.cap-line')).toBeNull();
      expect($(el, '.reached')).toBeNull();
    });
  });

  describe('selection', () => {
    it('says who spent the cap with nothing selected', async () => {
      const el = await mount(timeline());
      expect(text($(el, '[data-timeline="caption"]'))).toBe('Cap so far: Left 1.5 L · Right 1 L');
    });

    it('asks to select a mark, and to clear it when clicked again', async () => {
      const el = await mount(timeline());
      const seen = selections(el);
      $(el, '[data-mark="delivered"]')!.click();
      const selected = timeline();
      selected.lanes[0].marks[0].selected = true;
      el.vm = selected;
      await el.updateComplete;
      expect($(el, '[data-mark="delivered"]')!.getAttribute('aria-pressed')).toBe('true');
      $(el, '[data-mark="delivered"]')!.click();
      expect(seen).toEqual(['delivered', null]);
    });

    it('offers no selection for a claim not yet at the gate', async () => {
      const el = await mount(timeline());
      const claim = $(el, '[data-mark="claim:z2:x"]')!;
      expect(claim.tagName).toBe('SPAN');
      expect(claim.getAttribute('role')).toBe('img');
    });

    it('details the selected attempt in place of the cap line', async () => {
      const el = await mount(
        timeline({
          detail: {
            attemptId: 'delivered',
            title: 'Left · 06:00 · steering shot',
            status: 'Delivered',
            facts: [
              { label: 'Volume', value: '0.74 L metered' },
              { label: 'Charged', value: '0.74 L' },
            ],
          },
        })
      );
      const caption = $(el, '[data-timeline="caption"]')!;
      expect(text(caption.querySelector('.detail-title'))).toBe(
        'Left · 06:00 · steering shot · Delivered'
      );
      expect([...caption.querySelectorAll('dt')].map(text)).toEqual(['Volume', 'Charged']);
      expect([...caption.querySelectorAll('dd')].map(text)).toEqual(['0.74 L metered', '0.74 L']);
      expect(text(caption)).not.toContain('Cap so far');
    });
  });

  describe('a zone’s shot list', () => {
    const shots = [
      {
        attemptId: 'a1',
        time: '07:00',
        kind: 'replay shot',
        status: 'Delivered',
        liters: '0.48 L',
        selected: false,
      },
      {
        attemptId: 'a2',
        time: '09:00',
        kind: 'steering shot',
        status: 'Aborted',
        liters: '0.25 L',
        selected: true,
      },
    ];

    it('lists the shots, each one selecting its attempt', async () => {
      const el = await mount(timeline({ shots }));
      const rows = $$(el, '[data-shot]');
      expect(rows.map(text)).toEqual([
        '07:00 replay shot Delivered 0.48 L',
        '09:00 steering shot Aborted 0.25 L',
      ]);
      expect(rows[1].getAttribute('aria-pressed')).toBe('true');
      const seen = selections(el);
      rows[0].click();
      rows[1].click();
      expect(seen).toEqual(['a1', null]);
    });

    it('has no shot list on Whole tent', async () => {
      const el = await mount(timeline());
      expect($(el, '[data-timeline="shots"]')).toBeNull();
    });
  });
});
