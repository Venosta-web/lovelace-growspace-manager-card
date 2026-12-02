import { describe, it, expect, afterEach } from 'vitest';
import '../../src/features/irrigation/components/irrigation-zone-scope';
import type {
  IrrigationZoneScope,
  IrrigationZonePanel,
} from '../../src/features/irrigation/components/irrigation-zone-scope';
import type {
  ZoneBanner,
  ZoneScopeViewModel,
  ZoneStatusCard,
} from '../../src/features/irrigation/viewmodels/zone-scope.viewmodel';

const OPTIONS: ZoneScopeViewModel['options'] = [
  { id: null, label: 'Whole tent', color: null, glyph: null, tone: null, status: null },
  {
    id: 'z1',
    label: 'Left',
    color: 'var(--series-1)',
    glyph: '●',
    tone: 'info',
    status: 'Waiting for pump',
  },
  {
    id: 'z2',
    label: 'Right',
    color: 'var(--series-2)',
    glyph: '▲',
    tone: 'warning',
    status: 'Steering on witness',
  },
];

function scopeVm(over: Partial<ZoneScopeViewModel> = {}): ZoneScopeViewModel {
  return {
    visible: true,
    selected: null,
    options: OPTIONS,
    banners: [],
    statusCard: null,
    hidesGrowspaceDiagnostics: false,
    ownsProbeBanners: true,
    ...over,
  };
}

const mounted: HTMLElement[] = [];
afterEach(() => mounted.splice(0).forEach((el) => el.remove()));

async function mount<T extends HTMLElement & { updateComplete: Promise<boolean> }>(
  tag: string,
  vm: ZoneScopeViewModel
): Promise<T> {
  const el = document.createElement(tag) as T & { vm: ZoneScopeViewModel };
  el.vm = vm;
  document.body.appendChild(el);
  mounted.push(el);
  await el.updateComplete;
  return el;
}

const buttons = (el: HTMLElement) => [...el.shadowRoot!.querySelectorAll('button')];

describe('<irrigation-zone-scope>', () => {
  it('renders nothing with fewer than two zones', async () => {
    const el = await mount<IrrigationZoneScope>(
      'irrigation-zone-scope',
      scopeVm({ visible: false })
    );
    expect(buttons(el)).toHaveLength(0);
  });

  it('offers Whole tent and each zone, pressing the chosen scope', async () => {
    const el = await mount<IrrigationZoneScope>(
      'irrigation-zone-scope',
      scopeVm({ selected: 'z2' })
    );
    const group = el.shadowRoot!.querySelector('[role="group"]')!;
    expect(group.getAttribute('aria-label')).toBe('Irrigation scope');
    expect(buttons(el).map((b) => b.textContent!.replace(/\s+/g, ' ').trim())).toEqual([
      'Whole tent',
      'Left●Waiting for pump',
      'Right▲Steering on witness',
    ]);
    expect(buttons(el).map((b) => b.getAttribute('aria-pressed'))).toEqual([
      'false',
      'false',
      'true',
    ]);
  });

  it('hides the glyph from assistive technology, which reads the status instead', async () => {
    const el = await mount<IrrigationZoneScope>('irrigation-zone-scope', scopeVm());
    const glyph = buttons(el)[2].querySelector('.glyph')!;
    expect(glyph.getAttribute('aria-hidden')).toBe('true');
    expect(buttons(el)[2].querySelector('.visually-hidden')!.textContent).toBe(
      'Steering on witness'
    );
  });

  it('asks for a scope change when a segment is clicked', async () => {
    const el = await mount<IrrigationZoneScope>('irrigation-zone-scope', scopeVm());
    const seen: Array<string | null> = [];
    el.addEventListener('zone-scope-change', (e) =>
      seen.push((e as CustomEvent<{ zoneId: string | null }>).detail.zoneId)
    );
    buttons(el)[1].click();
    buttons(el)[0].click();
    expect(seen).toEqual(['z1', null]);
  });
});

const BANNER: ZoneBanner = {
  zoneId: 'z1',
  zoneName: 'Left',
  tone: 'error',
  title: 'Probe stopped reporting',
  sentence: 'No trustworthy probe since 09:10. Holding — no VWC shots until it recovers.',
  replay: { zoneId: 'z1', label: 'Turn on replay to repeat 28 Nov at 80%' },
};

const CARD: ZoneStatusCard = {
  zoneId: 'z2',
  zoneName: 'Right',
  color: 'var(--series-2)',
  headline: { kind: 'steering', label: 'Steering', glyph: null, tone: null },
  phase: 'P2',
  vwc: '41.2%',
  vwcSource: 'TEROS A',
  target: '45%',
  calibration: 'Not reported',
  recipe: { name: 'Coco flower', revision: 3, updated: true, updatedTo: 4, handTuned: true },
};

describe('<irrigation-zone-panel>', () => {
  it('renders each banner as its title and one sentence, naming the zone on Whole tent', async () => {
    const el = await mount<IrrigationZonePanel>(
      'irrigation-zone-panel',
      scopeVm({ banners: [BANNER] })
    );
    const banner = el.shadowRoot!.querySelector('.zone-banner')!;
    expect(banner.getAttribute('role')).toBe('status');
    expect(banner.classList.contains('error')).toBe(true);
    expect(banner.querySelector('strong')!.textContent).toBe('Left: Probe stopped reporting');
    expect(banner.querySelector('p')!.textContent).toContain('No trustworthy probe since 09:10');
  });

  it("drops the zone's name from a single-zone banner", async () => {
    const el = await mount<IrrigationZonePanel>(
      'irrigation-zone-panel',
      scopeVm({ visible: false, options: [], banners: [{ ...BANNER, zoneName: '' }] })
    );
    expect(el.shadowRoot!.querySelector('strong')!.textContent).toBe('Probe stopped reporting');
  });

  it('asks to turn on replay from the banner link', async () => {
    const el = await mount<IrrigationZonePanel>(
      'irrigation-zone-panel',
      scopeVm({ banners: [BANNER] })
    );
    const seen: string[] = [];
    el.addEventListener('zone-replay-request', (e) =>
      seen.push((e as CustomEvent<{ zoneId: string }>).detail.zoneId)
    );
    const link = el.shadowRoot!.querySelector<HTMLButtonElement>('button.replay-link')!;
    expect(link.textContent!.trim()).toBe('Turn on replay to repeat 28 Nov at 80%');
    link.click();
    expect(seen).toEqual(['z1']);
  });

  it('disables the replay link while a request is pending', async () => {
    const el = await mount<IrrigationZonePanel>(
      'irrigation-zone-panel',
      scopeVm({ banners: [BANNER] })
    );
    el.pendingReplay = 'z1';
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector<HTMLButtonElement>('button.replay-link')!.disabled).toBe(
      true
    );
  });

  it("shows a zone's status card: phase, VWC and its probe, target, calibration, recipe", async () => {
    const el = await mount<IrrigationZonePanel>(
      'irrigation-zone-panel',
      scopeVm({ selected: 'z2', statusCard: CARD })
    );
    const card = el.shadowRoot!.querySelector('.zone-card')!;
    const text = card.textContent!.replace(/\s+/g, ' ');
    expect(text).toContain('Right');
    expect(text).toContain('Steering');
    expect(text).toContain('Phase P2');
    expect(text).toContain('VWC (TEROS A) 41.2%');
    expect(text).toContain('Target 45%');
    expect(text).toContain('Calibration Confidence Not reported');
    expect(text).toContain('Coco flower · rev 3');
    expect(text).toContain('Recipe updated to rev 4');
    expect(text).toContain('Hand-tuned');
  });

  it('says the recipe was updated even when the newer revision is unknown', async () => {
    const el = await mount<IrrigationZonePanel>(
      'irrigation-zone-panel',
      scopeVm({
        selected: 'z2',
        statusCard: { ...CARD, recipe: { ...CARD.recipe!, updatedTo: null } },
      })
    );
    const tags = [...el.shadowRoot!.querySelectorAll('.zone-card .tag')].map((t) =>
      t.textContent!.trim()
    );
    expect(tags).toEqual(['Recipe updated', 'Hand-tuned']);
  });

  it('renders nothing when there is neither a banner nor a card', async () => {
    const el = await mount<IrrigationZonePanel>('irrigation-zone-panel', scopeVm());
    expect(el.shadowRoot!.querySelector('.zone-banner, .zone-card')).toBeNull();
  });
});
