import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { fixture, html } from '@open-wc/testing-helpers';
import type { LitElement } from 'lit';
import { atom } from 'nanostores';
import { transition } from './irrigation-dialog-sm';
import {
  cropSteeringHistory$,
  irrigationConfigs$,
  setTankLevels,
  tankLevels$,
} from '../slices/irrigation';
import { createGrowspaceDevice } from '../services/types';
import type { IrrigationDialog } from './irrigation-dialog';
import './irrigation-dialog';
import { hassWithEntities, mountWithHass } from '../../tests/harness/entity-picker';

// Tank edits enter the Environment Change module as a narrow request variant.
vi.mock('../features/config/environment-change', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../features/config/environment-change')>();
  return { ...actual, applyTankConfigChange: vi.fn().mockResolvedValue(undefined) };
});
import { applyTankConfigChange } from '../features/config/environment-change';

// EC ramp fetch/save/remove now go through the Nutrient slice mutators directly.
vi.mock('../slices/nutrient', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../slices/nutrient')>()),
  fetchECRampCurves: vi.fn().mockResolvedValue(undefined),
  saveECRampCurve: vi.fn().mockResolvedValue(undefined),
  removeECRampCurve: vi.fn().mockResolvedValue(undefined),
}));
import { fetchECRampCurves as sliceFetchECRampCurves } from '../slices/nutrient';

// Steering-mode stamp + crop-steering history fetch now go through the Irrigation
// slice mutators directly (dispatcher retirement, #344). Keep the atoms real.
vi.mock('../slices/irrigation', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../slices/irrigation')>()),
  applySteeringMode: vi.fn().mockResolvedValue(undefined),
  fetchCropSteeringHistory: vi.fn().mockResolvedValue(undefined),
  saveIrrigationRecipe: vi.fn().mockResolvedValue(undefined),
  applyIrrigationRecipe: vi.fn().mockResolvedValue({
    growspace_id: 'gs1',
    applied_recipe_id: 'r1',
    recipe_applied_at: '2026-08-10T07:15:00+00:00',
    warning: null,
  }),
  assignIrrigationProgram: vi.fn().mockResolvedValue(undefined),
  setProgramAutoAdvance: vi.fn().mockResolvedValue(undefined),
  turnOnZoneReplay: vi.fn().mockResolvedValue(undefined),
}));
import {
  applySteeringMode as sliceApplySteeringMode,
  fetchCropSteeringHistory as sliceFetchCropSteeringHistory,
  applyIrrigationRecipe as sliceApplyIrrigationRecipe,
  irrigationRecipes$,
  saveIrrigationRecipe as sliceSaveIrrigationRecipe,
  assignIrrigationProgram as sliceAssignIrrigationProgram,
  setProgramAutoAdvance as sliceSetProgramAutoAdvance,
  irrigationPrograms$,
  turnOnZoneReplay as sliceTurnOnZoneReplay,
} from '../slices/irrigation';
import type { SerializedIrrigationZone } from '../services/types';

// The Whole tent's day of Delivery Attempts: who spent the daily cap.
vi.mock('../slices/irrigation/delivery-attempts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../slices/irrigation/delivery-attempts')>()),
  // Unread unless a test says otherwise; a failed read changes nothing else.
  fetchDeliveryAttemptsDay: vi.fn().mockRejectedValue(new Error('not read in this test')),
}));
import {
  fetchDeliveryAttemptsDay as sliceFetchDeliveryAttemptsDay,
  type DeliveryAttemptsDay,
} from '../slices/irrigation/delivery-attempts';

afterEach(() => {
  document.body.innerHTML = '';
  cropSteeringHistory$.set(new Map());
  irrigationConfigs$.set(new Map());
  tankLevels$.set(new Map());
  irrigationRecipes$.set([]);
  vi.restoreAllMocks();
});

// Stub any HA-specific custom elements that are not available in the test environment.
const stubTags = ['ha-dialog', 'ha-svg-icon', 'ha-icon', 'gs-dialog'];
for (const tag of stubTags) {
  if (!customElements.get(tag)) {
    customElements.define(tag, class extends HTMLElement {});
  }
}

function makeDevice(overrides: Partial<Parameters<typeof createGrowspaceDevice>[0]> = {}) {
  return createGrowspaceDevice({ deviceId: 'gs1', name: 'Tent 1', ...overrides });
}

// Footer cycle status, Run Now, Behaviour, and Manual Override are only shown
// once an irrigation or drain pump is configured.
function withPump(overrides: Partial<Parameters<typeof createGrowspaceDevice>[0]> = {}) {
  return makeDevice({
    ...overrides,
    irrigationConfig: {
      irrigationTimes: [],
      drainTimes: [],
      irrigationPumpEntity: 'switch.pump',
      ...overrides.irrigationConfig,
    },
  });
}

// A gravity/manual tank-fed grower: tanks present, no pump configured.
function withTank(overrides: Partial<Parameters<typeof createGrowspaceDevice>[0]> = {}) {
  return makeDevice({
    ...overrides,
    environmentAttributes: {
      irrigationTanks: [
        {
          sensorEntity: 'sensor.tank',
          name: 'Tank',
          warningLevel: 10,
          fillLevel: 53,
          isWarning: false,
        },
      ],
      ...overrides.environmentAttributes,
    },
  });
}

// Collapse all whitespace runs to a single space for text-content assertions.
function normalize(s: string | null | undefined): string {
  return (s ?? '').replace(/\s+/g, ' ').trim();
}

// ---------------------------------------------------------------------------
// Footer meta – timestamps
// ---------------------------------------------------------------------------

describe('IrrigationDialog – footer meta timestamps', () => {
  it('shows a formatted last-cycle time when lastCycleTimestamp is set', async () => {
    const device = withPump({ lastCycleTimestamp: '2026-05-23T14:30:00.000Z' });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device} growspaceName="Tent 1"></irrigation-dialog>
    `);
    await el.updateComplete;

    const meta = el.shadowRoot!.querySelector('.dlg-footer-meta');
    const text = normalize(meta?.textContent);
    // Formatted timestamp includes HH:MM, so a colon should appear after "Last cycle"
    expect(text).toMatch(/Last cycle.+:/);
  });

  it('shows "—" for last-cycle when lastCycleTimestamp is null', async () => {
    const device = withPump({ lastCycleTimestamp: null });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device} growspaceName="Tent 1"></irrigation-dialog>
    `);
    await el.updateComplete;

    const meta = el.shadowRoot!.querySelector('.dlg-footer-meta');
    expect(normalize(meta?.textContent)).toContain('Last cycle —');
  });

  it('shows a formatted next-cycle time when nextScheduledCycle is set', async () => {
    const device = withPump({ nextScheduledCycle: '2026-05-24T06:00:00.000Z' });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device} growspaceName="Tent 1"></irrigation-dialog>
    `);
    await el.updateComplete;

    const meta = el.shadowRoot!.querySelector('.dlg-footer-meta');
    const text = normalize(meta?.textContent);
    expect(text).toMatch(/Next.+:/);
  });

  it('shows "—" for next-cycle when nextScheduledCycle is null', async () => {
    const device = withPump({ nextScheduledCycle: null });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device} growspaceName="Tent 1"></irrigation-dialog>
    `);
    await el.updateComplete;

    const meta = el.shadowRoot!.querySelector('.dlg-footer-meta');
    expect(normalize(meta?.textContent)).toContain('Next —');
  });

  // Under crop steering the "Next" value is the Projected Shot Window, whose
  // bounds are cooldown-derived. While the Infiltration Gate holds a shot those
  // bounds will not fire, so the range must be replaced rather than counted
  // down (growspace_manager ADR-0031).
  function steeringDevice(suppressedBy: string | null) {
    return withPump({
      irrigationStrategy: makeStrategy(),
      projectedShotWindow: { start: '2026-05-24T06:00:00.000Z', end: '2026-05-24T06:30:00.000Z' },
      steeringMetrics: makeMetrics({
        shotComposition: { suppressed_by: suppressedBy, last_shot: null },
      }),
    });
  }

  it.each([
    ['infiltrating', 'Next Held'],
    ['no_pump', 'Next Held'],
    ['zero_volume', 'Next Held'],
  ])(
    'labels the projected shot window as held while suppressed by %s',
    async (reason, expected) => {
      const el = await fixture<IrrigationDialog>(html`
        <irrigation-dialog
          .open=${true}
          .device=${steeringDevice(reason)}
          growspaceName="Tent 1"
        ></irrigation-dialog>
      `);
      await el.updateComplete;

      const meta = el.shadowRoot!.querySelector('.dlg-footer-meta');
      expect(normalize(meta?.textContent)).toContain(expected);
    }
  );

  it.each([
    ['an ordinary cooldown wait', 'cooldown'],
    ['a backend that reports no suppression', null],
  ])('still shows the projected shot window range during %s', async (_case, reason) => {
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${steeringDevice(reason)}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    const text = normalize(el.shadowRoot!.querySelector('.dlg-footer-meta')?.textContent);
    expect(text).not.toContain('Next Held');
    expect(text).toMatch(/Next.+–/);
  });

  it('hides the footer meta block when no irrigation or drain pump is configured', async () => {
    const device = makeDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device} growspaceName="Tent 1"></irrigation-dialog>
    `);
    await el.updateComplete;

    expect(el.shadowRoot!.querySelector('.dlg-footer-meta')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Footer Run Now button
// ---------------------------------------------------------------------------

describe('IrrigationDialog – Run Now button', () => {
  it('clicking Run Now triggers saving state then clears it', async () => {
    const device = withPump();

    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device}></irrigation-dialog>
    `);
    await el.updateComplete;

    const btn = Array.from(el.shadowRoot!.querySelectorAll('button.md3-button')).find(
      (b) => b.textContent?.trim() === 'Run Now'
    ) as HTMLButtonElement | undefined;

    expect(btn).toBeTruthy();
    expect(btn!.disabled).toBe(false);

    // Click and absorb the service error (hass not set in unit tests).
    // The mutation-errors test file verifies the actual callService dispatch.
    btn!.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;

    // After the attempt (success or failure), saving state is cleared.
    expect((el as any)._sm.status.kind).not.toBe('run_now_saving');
  });

  it('shows "Starting…" and disables the button while the request is in flight', async () => {
    const device = withPump();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device}></irrigation-dialog>
    `);

    // ADR-0015: run-now in-flight is now the `applying { action: 'run-now' }`
    // status owned by the MutationRunController.
    (el as any)._sm = transition((el as any)._sm, {
      type: 'SaveRequested',
      action: 'run-now',
      params: null,
    });
    await el.updateComplete;

    const btn = Array.from(el.shadowRoot!.querySelectorAll('button.md3-button')).find((b) =>
      b.textContent?.includes('Starting')
    ) as HTMLButtonElement | undefined;

    expect(btn).toBeTruthy();
    expect(btn!.disabled).toBe(true);
  });

  it('hides the footer Run Now button when no irrigation or drain pump is configured', async () => {
    const device = makeDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device}></irrigation-dialog>
    `);
    await el.updateComplete;

    const btn = Array.from(el.shadowRoot!.querySelectorAll('button.md3-button')).find(
      (b) => b.textContent?.trim() === 'Run Now'
    );

    expect(btn).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// Config tab: Behaviour / Manual Override panels (gated on pump configuration)
// ---------------------------------------------------------------------------

describe('IrrigationDialog – Config tab: pump-gated panels', () => {
  // The Config tab is decomposed (ADR-0019): its panels render in the child
  // <irrigation-config-tab> shadow, so pierce it. When no pump is configured the
  // Config tab is still shown but the child renders only the Pump Configuration
  // card (Behaviour / Manual Override are gated off), so an absent child = no panels.
  function configHeadings(el: IrrigationDialog) {
    const child = el.shadowRoot!.querySelector('irrigation-config-tab');
    if (!child?.shadowRoot) return [];
    return Array.from(child.shadowRoot.querySelectorAll('.detail-card h3')).map((h) =>
      normalize(h.textContent)
    );
  }

  it('shows the Behaviour and Manual Override panels when a pump is configured', async () => {
    const device = withPump();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'config'}
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    const headings = configHeadings(el);
    expect(headings).toContain('Behaviour');
    expect(headings).toContain('Manual Override');
  });

  it('hides the Behaviour and Manual Override panels when no pump is configured', async () => {
    const device = makeDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device}></irrigation-dialog>
    `);
    await el.updateComplete;

    const headings = configHeadings(el);
    expect(headings).not.toContain('Behaviour');
    expect(headings).not.toContain('Manual Override');
  });

  it('shows a setup hint covering Schedules, manual run controls, and behaviour settings when no pump is configured', async () => {
    const device = makeDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device}></irrigation-dialog>
    `);
    await el.updateComplete;

    const hints = Array.from(el.shadowRoot!.querySelectorAll('.setup-hint')).map((h) =>
      normalize(h.textContent)
    );
    expect(
      hints.some((h) =>
        h.includes(
          'Configure an irrigation or drain pump in Irrigation Settings to enable Schedules, manual run controls, and behaviour settings.'
        )
      )
    ).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Tank-based irrigation mode (gravity/manual, no pump)
// ---------------------------------------------------------------------------

describe('IrrigationDialog – tank-based mode recognition', () => {
  function hintTexts(el: IrrigationDialog): string[] {
    return Array.from(el.shadowRoot!.querySelectorAll('.setup-hint')).map((h) =>
      normalize(h.textContent)
    );
  }

  it('acknowledges tank-based mode instead of nagging to configure a pump', async () => {
    const device = withTank();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device}></irrigation-dialog>
    `);
    await el.updateComplete;

    const hints = hintTexts(el);
    expect(hints.some((h) => h.includes('Tank-based irrigation detected'))).toBe(true);
    // The pump-centric crop-steering and schedules nags are suppressed for tank mode.
    expect(hints.some((h) => h.includes('to enable Crop Steering features.'))).toBe(false);
    expect(hints.some((h) => h.includes('to enable Schedules, manual run controls'))).toBe(false);
  });

  it('still nags to configure a pump when neither a pump nor a tank exists', async () => {
    const device = makeDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device}></irrigation-dialog>
    `);
    await el.updateComplete;

    const hints = hintTexts(el);
    expect(hints.some((h) => h.includes('Tank-based irrigation detected'))).toBe(false);
    expect(hints.some((h) => h.includes('to enable Crop Steering features.'))).toBe(true);
  });

  it("hides the Water Analytics 'Today's Usage' block for a pumpless tank grower", async () => {
    // The "Today's Usage" block is a pump-only KPI section (gated on hasPump).
    // A gravity/manual tank-fed grower has no pump, so they rely on the
    // Tank-Derived Water Usage block instead and never see "Today's Usage" (#401).
    const device = withTank();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'water_analytics'}
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    const tab = el.shadowRoot!.querySelector('irrigation-water-analytics-tab') as
      | (HTMLElement & { updateComplete: Promise<unknown> })
      | null;
    expect(tab).not.toBeNull();
    await tab!.updateComplete;
    expect(normalize(tab!.shadowRoot!.textContent)).not.toContain("Today's Usage");
  });

  async function configTabText(device: ReturnType<typeof createGrowspaceDevice>): Promise<string> {
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'config'}
      ></irrigation-dialog>
    `);
    await el.updateComplete;
    const cfg = el.shadowRoot!.querySelector('irrigation-config-tab') as
      | (HTMLElement & { updateComplete: Promise<unknown> })
      | null;
    expect(cfg).not.toBeNull();
    await cfg!.updateComplete;
    return normalize(cfg!.shadowRoot!.textContent);
  }

  it('relabels the Pump Configuration section as optional in tank-based mode', async () => {
    const text = await configTabText(withTank());
    expect(text).toContain('tank-based (gravity or manual)');
    expect(text).toContain('Irrigation Pump (optional)');
  });

  it('keeps the Pump Configuration section unchanged when a pump is configured', async () => {
    const text = await configTabText(withPump());
    expect(text).not.toContain('tank-based (gravity or manual)');
    expect(text).not.toContain('Irrigation Pump (optional)');
  });
});

// ---------------------------------------------------------------------------
// initialTab + scrollToField
// ---------------------------------------------------------------------------

describe('IrrigationDialog – initialTab', () => {
  it('defaults to the config tab when no initialTab is given and no pump is configured', async () => {
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true}></irrigation-dialog>
    `);
    await el.updateComplete;
    expect((el as any)._sm.activeTab).toBe('config');
  });

  it('activates the given initialTab when the dialog opens', async () => {
    // 'config' is always visible regardless of device state
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .initialTab=${'config'}></irrigation-dialog>
    `);
    await el.updateComplete;
    expect((el as any)._sm.activeTab).toBe('config');
  });

  it('activates initialTab when open transitions from false to true', async () => {
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${false} .initialTab=${'config'}></irrigation-dialog>
    `);
    await el.updateComplete;
    expect((el as any)._sm.activeTab).toBe('config');

    el.open = true;
    await el.updateComplete;
    expect((el as any)._sm.activeTab).toBe('config');
  });

  it('does not change tab when initialTab is not a visible tab', async () => {
    // 'steering' requires device with pump + soil moisture sensor; without device it falls back to config
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .initialTab=${'steering'}></irrigation-dialog>
    `);
    await el.updateComplete;
    expect((el as any)._sm.activeTab).toBe('config');
  });
});

// ---------------------------------------------------------------------------
// scrollToField
// ---------------------------------------------------------------------------

describe('IrrigationDialog – scrollToField', () => {
  it('queries for the scrollToField target and adds field-pulse class when the dialog opens', async () => {
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${false} .scrollToField=${'testField'}></irrigation-dialog>
    `);
    await el.updateComplete;

    // Create a target element and stub querySelector to return it
    const target = document.createElement('div');
    target.setAttribute('data-scroll-target', 'testField');
    target.scrollIntoView = vi.fn();

    const querySpy = vi.spyOn(el.shadowRoot!, 'querySelector').mockImplementation((sel: string) => {
      if (sel === '[data-scroll-target="testField"]') return target;
      return null;
    });

    el.open = true;
    await el.updateComplete;

    expect(querySpy).toHaveBeenCalledWith('[data-scroll-target="testField"]');
    expect(target.classList.contains('field-pulse')).toBe(true);

    querySpy.mockRestore();
  });

  it('does nothing when scrollToField matches no element', async () => {
    // Should not throw when the target element does not exist
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${false} .scrollToField=${'nonExistentField'}></irrigation-dialog>
    `);
    await el.updateComplete;

    el.open = true;
    await el.updateComplete;
    // No error thrown and no unexpected side effects — just verify the element is open
    expect((el as any).open).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Steering tab – auto light tracking
// ---------------------------------------------------------------------------

function makeSteeringDevice(overrides: Partial<Parameters<typeof createGrowspaceDevice>[0]> = {}) {
  return createGrowspaceDevice({
    deviceId: 'gs1',
    name: 'Tent 1',
    irrigationConfig: {
      irrigationPumpEntity: 'switch.pump',
      irrigationTimes: [],
      drainTimes: [],
    },
    environmentAttributes: {
      soilMoistureSensor: 'sensor.soil',
    },
    ...overrides,
  });
}

function makeStrategy(
  overrides: Partial<
    NonNullable<Parameters<typeof createGrowspaceDevice>[0]['irrigationStrategy']>
  > = {}
) {
  return {
    enabled: true,
    lightsOnTime: '06:00:00',
    p0DurationMinutes: 60,
    p2StopBeforeLightsOffMinutes: 120,
    targetVwcPercent: 55,
    maintenanceDrybackPercent: 2,
    shotDurationSeconds: 10,
    shotIntervalMinutes: 15,
    ...overrides,
  };
}

function makeMetrics(
  overrides: Partial<
    NonNullable<Parameters<typeof createGrowspaceDevice>[0]['steeringMetrics']>
  > = {}
) {
  return {
    overnightDryback: null,
    latestOvernightEvent: null,
    incycleDrybackCount: 0,
    incycleDrybackAvg: null,
    ecTrend: null,
    ecTrendAvailable: false,
    score: 0,
    measuredClassification: 'balanced' as const,
    intentDeviation: null,
    shotComposition: null,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Overview tab (Crop Steering Command Center)
// ---------------------------------------------------------------------------

// The Overview tab is decomposed (ADR-0019): its content renders inside the
// child `<irrigation-overview-tab>`'s own shadow root, so assertions pierce one
// level deeper than the dialog's shadow root.
async function overviewRoot(el: IrrigationDialog): Promise<ShadowRoot> {
  const tab = el.shadowRoot!.querySelector('irrigation-overview-tab') as LitElement | null;
  if (!tab) throw new Error('irrigation-overview-tab not rendered');
  await tab.updateComplete;
  return tab.shadowRoot!;
}

// The Schedules tab is likewise decomposed (ADR-0019): its content (the
// <crop-steering-day-chart> host + the legend "not configured" notes) renders
// inside the child `<irrigation-schedules-tab>`'s own shadow root.
async function schedulesTabRoot(el: IrrigationDialog): Promise<ShadowRoot> {
  const tab = el.shadowRoot!.querySelector('irrigation-schedules-tab') as LitElement | null;
  if (!tab) throw new Error('irrigation-schedules-tab not rendered');
  await tab.updateComplete;
  return tab.shadowRoot!;
}

describe('IrrigationDialog – Overview tab (Crop Steering Command Center)', () => {
  it('opens on the Overview tab via initialTab when crop steering is available', async () => {
    const device = makeSteeringDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'overview'}
      ></irrigation-dialog>
    `);
    await el.updateComplete;
    expect((el as any)._sm.activeTab).toBe('overview');
  });

  it('shows the data-unavailable placeholder when no steering metrics are in the payload', async () => {
    const device = makeSteeringDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'overview'}
      ></irrigation-dialog>
    `);
    await el.updateComplete;
    expect(normalize((await overviewRoot(el)).textContent)).toContain(
      'Crop steering data is currently unavailable'
    );
  });

  it('renders the measured score, declared mode, and measured classification from the payload', async () => {
    const device = makeSteeringDevice({
      irrigationStrategy: makeStrategy({ declaredSteeringMode: 'generative' }),
      steeringMetrics: makeMetrics({
        score: 0.6,
        measuredClassification: 'generative',
        intentDeviation: 'on_target',
      }),
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'overview'}
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    const text = normalize((await overviewRoot(el)).textContent);
    expect(text).toContain('+0.60');
    expect(text).toContain('GENERATIVE');
    // Measured classification surfaces alongside the declared intent.
    expect(text.toLowerCase()).toContain('measured');
  });

  it('contrasts declared intent against the measured classification on deviation', async () => {
    const device = makeSteeringDevice({
      irrigationStrategy: makeStrategy({ declaredSteeringMode: 'generative' }),
      steeringMetrics: makeMetrics({
        score: -0.5,
        measuredClassification: 'vegetative',
        intentDeviation: 'more_vegetative',
      }),
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'overview'}
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    const text = normalize((await overviewRoot(el)).textContent).toLowerCase();
    // The deviation banner names both the declared intent and what the substrate reads.
    expect(text).toContain('generative');
    expect(text).toContain('vegetative');
    expect(text).toMatch(/intend|declared|reads/);
  });

  it('reads steering metrics from the payload, not hass.states', async () => {
    const device = makeSteeringDevice({
      irrigationStrategy: makeStrategy({ declaredSteeringMode: 'balanced' }),
      steeringMetrics: makeMetrics({ score: 0.1, measuredClassification: 'balanced' }),
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'overview'}
      ></irrigation-dialog>
    `);
    // A contradictory sensor state must be ignored — the payload is the source.
    (el as any).hass = {
      states: { 'sensor.tent_1_crop_steering': { state: '99', attributes: {} } },
    };
    (el as any).requestUpdate('hass');
    await el.updateComplete;

    const text = normalize((await overviewRoot(el)).textContent);
    expect(text).toContain('+0.10');
    expect(text).not.toContain('99');
  });

  it('renders the overnight dryback in absolute VWC points with peak/trough context', async () => {
    const device = makeSteeringDevice({
      irrigationStrategy: makeStrategy(),
      steeringMetrics: makeMetrics({
        overnightDryback: 12.5,
        latestOvernightEvent: {
          peakVwc: 55.2,
          troughVwc: 42.7,
          dryback: 12.5,
          peakTimestamp: '2026-06-13T06:00:00+00:00',
          troughTimestamp: '2026-06-13T18:00:00+00:00',
        },
      }),
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'overview'}
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    const text = normalize((await overviewRoot(el)).textContent);
    expect(text.toLowerCase()).toContain('overnight');
    // Absolute VWC points, not a percent-of-peak.
    expect(text).toContain('12.5');
    // Peak/trough context surfaces.
    expect(text).toContain('55.2');
    expect(text).toContain('42.7');
  });

  it('shows an em dash for overnight dryback when no window has completed', async () => {
    const device = makeSteeringDevice({
      irrigationStrategy: makeStrategy(),
      steeringMetrics: makeMetrics({ overnightDryback: null, latestOvernightEvent: null }),
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'overview'}
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    const card = (await overviewRoot(el)).querySelector('[data-metric="overnight-dryback"]');
    expect(card).not.toBeNull();
    expect(normalize(card!.textContent)).toContain('—');
  });

  it('summarises today’s in-cycle shot count and average P2 dryback', async () => {
    const device = makeSteeringDevice({
      irrigationStrategy: makeStrategy(),
      steeringMetrics: makeMetrics({ incycleDrybackCount: 6, incycleDrybackAvg: 3.4 }),
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'overview'}
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    const card = (await overviewRoot(el)).querySelector('[data-metric="incycle-dryback"]');
    expect(card).not.toBeNull();
    const text = normalize(card!.textContent);
    expect(text).toContain('6');
    expect(text).toContain('3.4');
    expect(text.toLowerCase()).toContain('shot');
  });

  it('shows an em dash for the in-cycle average when no shots have fired today', async () => {
    const device = makeSteeringDevice({
      irrigationStrategy: makeStrategy(),
      steeringMetrics: makeMetrics({ incycleDrybackCount: 0, incycleDrybackAvg: null }),
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'overview'}
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    const card = (await overviewRoot(el)).querySelector('[data-metric="incycle-dryback"]');
    expect(normalize(card!.textContent)).toContain('—');
  });

  it('renders the measured EC trend direction when pore-EC is available', async () => {
    const device = makeSteeringDevice({
      irrigationStrategy: makeStrategy(),
      steeringMetrics: makeMetrics({ ecTrend: 'rising', ecTrendAvailable: true }),
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'overview'}
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    const card = (await overviewRoot(el)).querySelector('[data-metric="ec-trend"]');
    expect(card).not.toBeNull();
    expect(card!.classList.contains('cs-metric-locked')).toBe(false);
    expect(normalize(card!.textContent).toUpperCase()).toContain('RISING');
  });

  it('renders EC trend visible-but-locked with an unlock hint when no pore-EC sensors report', async () => {
    const device = makeSteeringDevice({
      irrigationStrategy: makeStrategy(),
      steeringMetrics: makeMetrics({ ecTrend: null, ecTrendAvailable: false }),
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'overview'}
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    const card = (await overviewRoot(el)).querySelector('[data-metric="ec-trend"]');
    // Visible-but-locked: the card is present (never hidden), flagged locked,
    // with a one-line hint pointing at the missing prerequisite.
    expect(card).not.toBeNull();
    expect(card!.classList.contains('cs-metric-locked')).toBe(true);
    const text = normalize(card!.textContent).toLowerCase();
    expect(text).toContain('pore');
    expect(text).not.toContain('stable');
  });

  it('renders the current phase state and shot composition diagnostics', async () => {
    const device = makeSteeringDevice({
      irrigationConfig: {
        irrigationPumpEntity: 'switch.pump',
        irrigationTimes: [],
        drainTimes: [],
        activeSteeringPhase: 'p2',
      },
      irrigationStrategy: makeStrategy(),
      steeringMetrics: makeMetrics({
        shotComposition: {
          ec_modulation_enabled: true,
          ec_modulation_available: true,
          current_vwc_factor: 1.2,
          last_shot: {
            phase: 'p2',
            base_seconds: 10,
            vwc_factor: 1.2,
            ec_factor: 0.9,
            ec_modulation_available: true,
            composed_seconds: 11,
            effective_seconds: 11,
            capped: false,
            timestamp: '2026-06-13T12:00:00+00:00',
          },
        },
      }),
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'overview'}
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    const panel = (await overviewRoot(el)).querySelector('[data-metric="shot-composition"]');
    expect(panel).not.toBeNull();
    const text = normalize(panel!.textContent);
    // Current phase surfaces.
    expect(text.toUpperCase()).toContain('P2');
    // Composition factors surface so a shot is explainable.
    expect(text).toContain('1.2');
    expect(text).toContain('0.9');
  });

  it('omits the shot composition panel on time-based irrigation (no composition)', async () => {
    const device = makeSteeringDevice({
      irrigationStrategy: makeStrategy(),
      steeringMetrics: makeMetrics({ shotComposition: null }),
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'overview'}
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    expect((await overviewRoot(el)).querySelector('[data-metric="shot-composition"]')).toBeNull();
  });

  // Infiltration state and the suppression reason are live from the first tick,
  // unlike `last_shot` — so they must survive the no-shot-yet branch of the
  // panel, which is exactly when a grower asks why nothing is watering.
  async function overviewPanel(shotComposition: Record<string, unknown>) {
    const device = makeSteeringDevice({
      irrigationStrategy: makeStrategy(),
      steeringMetrics: makeMetrics({ shotComposition }),
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'overview'}
      ></irrigation-dialog>
    `);
    await el.updateComplete;
    return await overviewRoot(el);
  }

  it('shows the infiltration state and the hold reason before any shot has fired', async () => {
    const root = await overviewPanel({
      infiltration: 'infiltrating',
      suppressed_by: 'infiltrating',
      last_shot: null,
    });

    expect(normalize(root.querySelector('[data-metric="infiltration"]')?.textContent)).toBe(
      'Absorbing'
    );
    const suppression = root.querySelector('[data-metric="shot-suppression"]');
    expect(suppression?.getAttribute('data-held')).toBe('true');
    expect(normalize(suppression?.textContent)).toContain('still absorbing');
  });

  it('marks an ordinary cooldown wait as not held', async () => {
    const root = await overviewPanel({ suppressed_by: 'cooldown', last_shot: null });

    const suppression = root.querySelector('[data-metric="shot-suppression"]');
    expect(suppression?.getAttribute('data-held')).toBe('false');
    expect(normalize(suppression?.textContent)).toContain('cooldown');
  });

  it('leaves both slots empty against a backend that sends neither field', async () => {
    const root = await overviewPanel({ ec_modulation_enabled: true, last_shot: null });

    expect(root.querySelector('[data-metric="shot-composition"]')).not.toBeNull();
    expect(root.querySelector('[data-metric="infiltration"]')).toBeNull();
    expect(root.querySelector('[data-metric="shot-suppression"]')).toBeNull();
  });
});

// ADR-0019: the Steering tab renders in the decomposed <irrigation-steering-tab>
// child; DOM queries pierce its shadow. Draft/SM assertions still read el._sm,
// which the Dialog Shell updates from the child's Tab Intents.
async function mountSteering(device: ReturnType<typeof createGrowspaceDevice>, store?: unknown) {
  const el = await fixture<IrrigationDialog>(html`
    <irrigation-dialog
      .open=${true}
      .device=${device}
      .store=${store as any}
      .initialTab=${'steering'}
    ></irrigation-dialog>
  `);
  await el.updateComplete;
  const tab = el.shadowRoot!.querySelector('irrigation-steering-tab') as LitElement & {
    shadowRoot: ShadowRoot;
  };
  await tab.updateComplete;
  return { el, tab };
}

describe('IrrigationDialog – Steering tab: auto light tracking', () => {
  it('does not show auto-track toggle when device has no light sensors', async () => {
    const { tab } = await mountSteering(makeSteeringDevice());
    expect(tab.shadowRoot!.querySelector('[data-field="autoLightTracking"]')).toBeNull();
  });

  it('shows auto-track toggle when device has at least one light sensor', async () => {
    const { tab } = await mountSteering(
      makeSteeringDevice({
        environmentAttributes: {
          soilMoistureSensor: 'sensor.soil',
          lightSensors: ['sensor.light_1'],
        },
      })
    );
    expect(tab.shadowRoot!.querySelector('[data-field="autoLightTracking"]')).not.toBeNull();
  });

  it('toggling auto-track switch sets autoLightTracking on strategy', async () => {
    const { el, tab } = await mountSteering(
      makeSteeringDevice({
        environmentAttributes: {
          soilMoistureSensor: 'sensor.soil',
          lightSensors: ['sensor.light_1'],
        },
      })
    );
    const toggle = tab.shadowRoot!.querySelector('[data-field="autoLightTracking"]') as any;
    expect(toggle).not.toBeNull();
    toggle.checked = true;
    toggle.dispatchEvent(new Event('change'));
    await el.updateComplete;
    expect((el as any)._sm.tabs.steering.draft.autoLightTracking).toBe(true);
  });

  it('renders the Adaptive Shot Control toggle and tunables, and toggles off', async () => {
    const { el, tab } = await mountSteering(makeSteeringDevice());
    const toggle = tab.shadowRoot!.querySelector('[data-field="dynamicShotEnabled"]') as any;
    expect(toggle).not.toBeNull();
    expect(tab.shadowRoot!.querySelector('[data-field="dynamicAggressiveness"]')).not.toBeNull();
    expect(tab.shadowRoot!.querySelector('[data-field="dynamicIntervalCeiling"]')).not.toBeNull();

    toggle.checked = false;
    toggle.dispatchEvent(new Event('change'));
    await el.updateComplete;
    await tab.updateComplete;

    expect((el as any)._sm.tabs.steering.draft.dynamicShotEnabled).toBe(false);
    expect(tab.shadowRoot!.querySelector('[data-field="dynamicAggressiveness"]')).toBeNull();
  });

  it('edits an Adaptive Shot Control tunable into the steering draft', async () => {
    const { el, tab } = await mountSteering(makeSteeringDevice());
    const input = tab.shadowRoot!.querySelector(
      '[data-field="dynamicAggressiveness"]'
    ) as HTMLElement;
    expect(input).not.toBeNull();
    input.dispatchEvent(new CustomEvent('change', { detail: '2.5' }));
    await el.updateComplete;
    expect((el as any)._sm.tabs.steering.draft.dynamicAggressiveness).toBe(2.5);
  });

  it('does not show detected-time badge when detectedLightsOnTime is null', async () => {
    const { tab } = await mountSteering(
      makeSteeringDevice({
        irrigationStrategy: {
          enabled: true,
          lightsOnTime: '06:00:00',
          p0DurationMinutes: 30,
          p2StopBeforeLightsOffMinutes: 60,
          targetVwcPercent: 65,
          maintenanceDrybackPercent: 3,
          shotDurationSeconds: 30,
          shotIntervalMinutes: 20,
          autoLightTracking: false,
          detectedLightsOnTime: null,
        },
      })
    );
    expect(tab.shadowRoot!.querySelector('.auto-lights-badge')).toBeNull();
  });

  it('shows "auto: HH:MM" badge next to lightsOnTime when detectedLightsOnTime is set', async () => {
    const { tab } = await mountSteering(
      makeSteeringDevice({
        irrigationStrategy: {
          enabled: true,
          lightsOnTime: '06:00:00',
          p0DurationMinutes: 30,
          p2StopBeforeLightsOffMinutes: 60,
          targetVwcPercent: 65,
          maintenanceDrybackPercent: 3,
          shotDurationSeconds: 30,
          shotIntervalMinutes: 20,
          autoLightTracking: true,
          detectedLightsOnTime: '07:30',
        },
      })
    );
    const badge = tab.shadowRoot!.querySelector('.auto-lights-badge');
    expect(badge).not.toBeNull();
    expect(badge!.textContent?.trim()).toBe('auto: 07:30');
  });

  it('badges planned main lights-on instead while steering follows it', async () => {
    const { tab } = await mountSteering(
      makeSteeringDevice({
        irrigationStrategy: {
          enabled: true,
          lightsOnTime: '06:00:00',
          p0DurationMinutes: 30,
          p2StopBeforeLightsOffMinutes: 60,
          targetVwcPercent: 65,
          maintenanceDrybackPercent: 3,
          shotDurationSeconds: 30,
          shotIntervalMinutes: 20,
          detectedLightsOnTime: '05:00',
          plannedLightsOnTime: '18:00',
        },
      })
    );
    expect(tab.shadowRoot!.querySelector('.auto-lights-badge')!.textContent?.trim()).toBe(
      'planned: 18:00'
    );
  });
});

// ---------------------------------------------------------------------------
// Steering tab – Steering Mode selector + stamp
// ---------------------------------------------------------------------------

function makeSteeringModeStore(applyFn = vi.fn().mockResolvedValue(undefined)) {
  return {
    context: {
      dataService: {},
      ui: { showToast: vi.fn() },
      data: {},
      grid: {},
      closeDialog: vi.fn(),
      refreshData: vi.fn().mockResolvedValue(undefined),
    },
    actions: {
      irrigation: {
        fetchCropSteeringHistory: vi.fn().mockResolvedValue(undefined),
        applySteeringMode: applyFn,
      },
    },
    data: {},
    ui: { showToast: vi.fn() },
  };
}

function steeringStrategy(overrides: Record<string, unknown> = {}) {
  return {
    enabled: true,
    lightsOnTime: '06:00:00',
    p0DurationMinutes: 30,
    p2StopBeforeLightsOffMinutes: 60,
    targetVwcPercent: 65,
    maintenanceDrybackPercent: 3,
    shotDurationSeconds: 30,
    shotIntervalMinutes: 20,
    ...overrides,
  };
}

describe('IrrigationDialog – Steering tab: Steering Mode selector', () => {
  it('renders the three steering-mode options', async () => {
    const { tab } = await mountSteering(
      makeSteeringDevice({ irrigationStrategy: steeringStrategy() })
    );
    const modes = [...tab.shadowRoot!.querySelectorAll('[data-steering-mode]')].map((n) =>
      n.getAttribute('data-steering-mode')
    );
    expect(modes).toEqual(['vegetative', 'balanced', 'generative']);
  });

  it('marks the declared mode as active', async () => {
    const { tab } = await mountSteering(
      makeSteeringDevice({
        irrigationStrategy: steeringStrategy({ declaredSteeringMode: 'generative' }),
      })
    );
    const active = tab.shadowRoot!.querySelector('[data-steering-mode].active');
    expect(active?.getAttribute('data-steering-mode')).toBe('generative');
  });

  it('opens a confirm step before stamping (does not stamp immediately)', async () => {
    const applyFn = vi.fn().mockResolvedValue(undefined);
    const { el, tab } = await mountSteering(
      makeSteeringDevice({ irrigationStrategy: steeringStrategy() }),
      makeSteeringModeStore(applyFn)
    );
    (tab.shadowRoot!.querySelector('[data-steering-mode="vegetative"]') as HTMLElement).click();
    await el.updateComplete;
    expect(applyFn).not.toHaveBeenCalled();
    expect((el as any)._sm.tabs.steering.sub).toEqual({
      kind: 'confirm-mode',
      pending: 'vegetative',
    });
  });

  it('stamps the chosen mode through the slice action on confirm', async () => {
    vi.mocked(sliceApplySteeringMode).mockClear();
    const { el, tab } = await mountSteering(
      makeSteeringDevice({ irrigationStrategy: steeringStrategy() }),
      makeSteeringModeStore()
    );
    (tab.shadowRoot!.querySelector('[data-steering-mode="generative"]') as HTMLElement).click();
    await el.updateComplete;
    await tab.updateComplete;
    const confirmBtn = tab.shadowRoot!.querySelector(
      '[data-action="confirm-steering-mode"]'
    ) as HTMLElement;
    confirmBtn.click();
    await el.updateComplete;
    expect(sliceApplySteeringMode).toHaveBeenCalledWith('gs1', 'generative');
  });
});

// ---------------------------------------------------------------------------
// Steering tab – per-phase shot params
// ---------------------------------------------------------------------------

describe('IrrigationDialog – Steering tab: per-phase shot params', () => {
  it('labels P1/P2 shot sizes in seconds when sizing mode is seconds', async () => {
    const { tab } = await mountSteering(
      makeSteeringDevice({ irrigationStrategy: steeringStrategy({ shotSizingMode: 'seconds' }) })
    );
    const p1 = tab.shadowRoot!.querySelector('[data-field="p1ShotDurationSeconds"]');
    const p2 = tab.shadowRoot!.querySelector('[data-field="p2ShotDurationSeconds"]');
    expect(p1?.getAttribute('label')).toContain('sec');
    expect(p2?.getAttribute('label')).toContain('sec');
    expect(tab.shadowRoot!.querySelector('[data-field="p1ShotVolumePercent"]')).toBeNull();
  });

  it('labels P1/P2 shot sizes in percent when sizing mode is volume', async () => {
    const { tab } = await mountSteering(
      makeSteeringDevice({ irrigationStrategy: steeringStrategy({ shotSizingMode: 'volume' }) })
    );
    const p1 = tab.shadowRoot!.querySelector('[data-field="p1ShotVolumePercent"]');
    const p2 = tab.shadowRoot!.querySelector('[data-field="p2ShotVolumePercent"]');
    expect(p1?.getAttribute('label')).toContain('%');
    expect(p2?.getAttribute('label')).toContain('%');
    expect(tab.shadowRoot!.querySelector('[data-field="p1ShotDurationSeconds"]')).toBeNull();
  });

  it('edits a per-phase shot field into the steering draft', async () => {
    const { el, tab } = await mountSteering(
      makeSteeringDevice({
        irrigationStrategy: steeringStrategy({
          shotSizingMode: 'seconds',
          p2ShotIntervalMinutes: 30,
        }),
      })
    );
    const input = tab.shadowRoot!.querySelector('[data-field="p2ShotIntervalMinutes"]') as any;
    input.dispatchEvent(new CustomEvent('change', { detail: '45' }));
    await el.updateComplete;
    expect((el as any)._sm.tabs.steering.draft.p2ShotIntervalMinutes).toBe(45);
  });
});

// ---------------------------------------------------------------------------
// Substrate & EC tab
// ---------------------------------------------------------------------------

/** A device that surfaces the substrate_ec tab (needs an EC sensor) with a strategy. */
function makeSubstrateEcDevice(
  strategyOverrides: Record<string, unknown> = {},
  envOverrides: Record<string, unknown> = {},
  deviceOverrides: Partial<Parameters<typeof createGrowspaceDevice>[0]> = {}
) {
  return createGrowspaceDevice({
    deviceId: 'gs1',
    name: 'Tent 1',
    irrigationConfig: {
      irrigationPumpEntity: 'switch.pump',
      irrigationTimes: [],
      drainTimes: [],
    },
    irrigationStrategy: steeringStrategy(strategyOverrides) as any,
    environmentAttributes: {
      soilMoistureSensor: 'sensor.soil',
      feedEcSensors: ['sensor.feed_ec'],
      ...envOverrides,
    } as any,
    ...deviceOverrides,
  });
}

// ADR-0019: the Substrate & EC tab renders in the decomposed
// <irrigation-substrate-ec-tab> child; DOM queries pierce its shadow.
async function mountSubstrateEc(device: ReturnType<typeof createGrowspaceDevice>) {
  const el = await fixture<IrrigationDialog>(html`
    <irrigation-dialog
      .open=${true}
      .device=${device}
      .initialTab=${'substrate_ec'}
    ></irrigation-dialog>
  `);
  await el.updateComplete;
  const tab = el.shadowRoot!.querySelector('irrigation-substrate-ec-tab') as LitElement & {
    shadowRoot: ShadowRoot;
  };
  await tab.updateComplete;
  return { el, tab };
}

describe('IrrigationDialog – Substrate & EC tab', () => {
  it('locks Volume Mode with a "liters per pot" hint when no profile is configured', async () => {
    const { tab } = await mountSubstrateEc(
      makeSubstrateEcDevice({}, {}, { volumeModeCapable: false })
    );
    const volumeBtn = tab.shadowRoot.querySelector(
      '[data-sizing-mode="volume"]'
    ) as HTMLButtonElement;
    expect(volumeBtn.disabled).toBe(true);
    const hint = tab.shadowRoot.querySelector('.capability-unlock-hint')?.textContent ?? '';
    expect(hint).toContain('liters per pot');
  });

  it('locks Volume Mode with a "pump flow rate" hint once liters-per-pot is set but still not capable', async () => {
    const { tab } = await mountSubstrateEc(
      makeSubstrateEcDevice(
        { substrateProfile: { mediaType: 'coco', litersPerPot: 5 } },
        {},
        { volumeModeCapable: false }
      )
    );
    const volumeBtn = tab.shadowRoot.querySelector(
      '[data-sizing-mode="volume"]'
    ) as HTMLButtonElement;
    expect(volumeBtn.disabled).toBe(true);
    const hint = tab.shadowRoot.querySelector('.capability-unlock-hint')?.textContent ?? '';
    expect(hint).toContain('pump flow rate');
  });

  it('enables the Volume Mode toggle when the backend reports it capable', async () => {
    const { tab } = await mountSubstrateEc(
      makeSubstrateEcDevice(
        { substrateProfile: { mediaType: 'coco', litersPerPot: 5 } },
        {},
        { volumeModeCapable: true }
      )
    );
    const volumeBtn = tab.shadowRoot.querySelector(
      '[data-sizing-mode="volume"]'
    ) as HTMLButtonElement;
    expect(volumeBtn.disabled).toBe(false);
  });

  it('locks EC Modulation with a hint when no pore-EC sensors are configured', async () => {
    const { tab } = await mountSubstrateEc(makeSubstrateEcDevice());
    const toggle = tab.shadowRoot.querySelector('[data-field="ec_modulation_enabled"]') as any;
    expect(toggle.disabled).toBe(true);
    const hints = Array.from(tab.shadowRoot.querySelectorAll('.capability-unlock-hint')).map(
      (n) => n.textContent ?? ''
    );
    expect(hints.some((h) => h.includes('pore EC sensor'))).toBe(true);
  });

  it('enables EC Modulation when pore-EC sensors are configured', async () => {
    const { tab } = await mountSubstrateEc(
      makeSubstrateEcDevice({}, { poreEcSensors: ['sensor.pore_ec'] })
    );
    const toggle = tab.shadowRoot.querySelector('[data-field="ec_modulation_enabled"]') as any;
    expect(toggle.disabled).toBe(false);
  });

  it('renders the pore-EC band and the feed-EC ranges as distinct sections', async () => {
    const { tab } = await mountSubstrateEc(makeSubstrateEcDevice());
    expect(tab.shadowRoot.querySelector('[data-field="pore_ec_target_min"]')).not.toBeNull();
    expect(tab.shadowRoot.querySelector('[data-field="pore_ec_target_max"]')).not.toBeNull();
    // The feed-EC ranges remain as their own per-stage table.
    expect(tab.shadowRoot.querySelector('.ec-target-row')).not.toBeNull();
  });

  it('buffers a pore-EC band edit into the substrate_ec draft', async () => {
    const { el, tab } = await mountSubstrateEc(makeSubstrateEcDevice());
    const minInput = tab.shadowRoot.querySelector('[data-field="pore_ec_target_min"]') as any;
    minInput.dispatchEvent(new CustomEvent('change', { detail: '2.5' }));
    await el.updateComplete;
    expect((el as any)._sm.tabs.substrate_ec.draft.poreEcMin).toBe(2.5);
  });

  it('blocks save and toasts when the pore-EC band is inverted (min >= max)', async () => {
    const { el } = await mountSubstrateEc(makeSubstrateEcDevice());
    (el as any)._sm = transition((el as any)._sm, {
      type: 'UPDATE_PORE_EC_BAND',
      min: 3.0,
      max: 2.0,
    });
    await el.updateComplete;

    (el as any)._saveAll();
    await el.updateComplete;

    expect((el as any)._sm.toast).toBeDefined();
    expect((el as any)._sm.toast).toContain('pore EC');
    // No save effect should have been requested.
    expect((el as any)._sm.status.kind).not.toBe('applying');
  });

  it('allows save when the pore-EC band is valid (min < max)', async () => {
    const { el } = await mountSubstrateEc(makeSubstrateEcDevice());
    (el as any)._sm = transition((el as any)._sm, {
      type: 'UPDATE_PORE_EC_BAND',
      min: 2.0,
      max: 3.0,
    });
    await el.updateComplete;

    (el as any)._saveAll();
    await el.updateComplete;

    expect((el as any)._sm.toast ?? '').not.toContain('pore EC');
  });
});

// ---------------------------------------------------------------------------
// EC Ramp tab
// ---------------------------------------------------------------------------

function makeEcRampStore(fetchFn = vi.fn().mockResolvedValue(undefined)) {
  return {
    context: {
      dataService: {},
      ui: { showToast: vi.fn() },
      data: {},
      grid: {},
      closeDialog: vi.fn(),
      refreshData: vi.fn().mockResolvedValue(undefined),
    },
    actions: {
      library: {
        fetchECRampCurves: fetchFn,
        saveECRampCurve: vi.fn().mockResolvedValue(undefined),
        removeECRampCurve: vi.fn().mockResolvedValue(undefined),
      },
      irrigation: {
        fetchCropSteeringHistory: vi.fn().mockResolvedValue(undefined),
      },
    },
    data: {
      $ecRampCurves: atom<Record<string, unknown>>({}),
    },
    ui: { showToast: vi.fn() },
  };
}

function makeEcRampDevice() {
  return makeDevice({
    irrigationConfig: {
      irrigationPumpEntity: 'switch.pump',
      irrigationTimes: [{ time: '08:00:00', duration: 60 }],
      drainTimes: [],
    },
    environmentAttributes: {
      feedEcSensors: ['sensor.ec1'],
    },
  });
}

describe('IrrigationDialog – EC Ramp tab visibility', () => {
  it('shows ec_ramp nav item when pump, schedule, and EC sensor are all present', async () => {
    const device = makeEcRampDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device} growspaceName="Tent 1"></irrigation-dialog>
    `);
    await el.updateComplete;

    const tabIds = [...el.shadowRoot!.querySelectorAll('[data-tab]')].map((n) =>
      n.getAttribute('data-tab')
    );
    expect(tabIds).toContain('ec_ramp');
  });

  it('hides ec_ramp nav item when pump is missing', async () => {
    const device = makeDevice({
      irrigationConfig: { irrigationTimes: [{ time: '08:00:00', duration: 60 }], drainTimes: [] },
      environmentAttributes: { feedEcSensors: ['sensor.ec1'] },
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device} growspaceName="Tent 1"></irrigation-dialog>
    `);
    await el.updateComplete;

    const tabIds = [...el.shadowRoot!.querySelectorAll('[data-tab]')].map((n) =>
      n.getAttribute('data-tab')
    );
    expect(tabIds).not.toContain('ec_ramp');
  });

  it('hides ec_ramp nav item when there are no irrigation schedules', async () => {
    const device = makeDevice({
      irrigationConfig: {
        irrigationPumpEntity: 'switch.pump',
        irrigationTimes: [],
        drainTimes: [],
      },
      environmentAttributes: { feedEcSensors: ['sensor.ec1'] },
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device} growspaceName="Tent 1"></irrigation-dialog>
    `);
    await el.updateComplete;

    const tabIds = [...el.shadowRoot!.querySelectorAll('[data-tab]')].map((n) =>
      n.getAttribute('data-tab')
    );
    expect(tabIds).not.toContain('ec_ramp');
  });

  it('hides ec_ramp nav item when no EC sensors are configured', async () => {
    const device = makeDevice({
      irrigationConfig: {
        irrigationPumpEntity: 'switch.pump',
        irrigationTimes: [{ time: '08:00:00', duration: 60 }],
        drainTimes: [],
      },
      environmentAttributes: {},
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device} growspaceName="Tent 1"></irrigation-dialog>
    `);
    await el.updateComplete;

    const tabIds = [...el.shadowRoot!.querySelectorAll('[data-tab]')].map((n) =>
      n.getAttribute('data-tab')
    );
    expect(tabIds).not.toContain('ec_ramp');
  });
});

describe('IrrigationDialog – EC Ramp tab content', () => {
  it('renders list view with empty-state message when no curves exist', async () => {
    const store = makeEcRampStore();
    const device = makeEcRampDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .store=${store as any}
        .initialTab=${'ec_ramp'}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    // ADR-0019: the EC Ramp tab renders in the decomposed child; pierce its shadow.
    const tab = el.shadowRoot!.querySelector('irrigation-ec-ramp-tab') as LitElement & {
      shadowRoot: ShadowRoot;
    };
    await tab.updateComplete;
    expect(tab.shadowRoot.textContent).toMatch(/no ec ramp curves/i);
  });

  it('lazily fetches curves on first navigation to ec_ramp tab', async () => {
    vi.mocked(sliceFetchECRampCurves).mockClear();
    const store = makeEcRampStore();
    const device = makeEcRampDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .store=${store as any}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await el.updateComplete;
    expect(sliceFetchECRampCurves).not.toHaveBeenCalled();

    // Navigate to ec_ramp tab
    const ecRampNavItem = el.shadowRoot!.querySelector('[data-tab="ec_ramp"]') as HTMLElement;
    ecRampNavItem.click();
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(sliceFetchECRampCurves).toHaveBeenCalledOnce();
  });

  it('resets editor to the list view when navigating away and back (SM-owned)', async () => {
    const store = makeEcRampStore();
    const device = makeEcRampDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .store=${store as any}
        .initialTab=${'ec_ramp'}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    // Enter the editor (ADR-0019: the draft lives in the SM, not a component flag)
    (el as any).dispatch({ type: 'EC_RAMP_START_NEW' });
    await el.updateComplete;
    expect((el as any)._sm.tabs.ec_ramp.sub.kind).toBe('editing');

    // Navigate away then back — SWITCH_TAB resets the tab to its list view.
    (el.shadowRoot!.querySelector('[data-tab="schedules"]') as HTMLElement).click();
    await el.updateComplete;
    (el.shadowRoot!.querySelector('[data-tab="ec_ramp"]') as HTMLElement).click();
    await el.updateComplete;

    expect((el as any)._sm.tabs.ec_ramp.sub.kind).toBe('list');
  });
});

// ---------------------------------------------------------------------------
// Tanks tab – inline edit
// ---------------------------------------------------------------------------

function makeTankDevice() {
  return makeDevice({
    environmentAttributes: {
      irrigationTanks: [
        {
          sensorEntity: 'sensor.tank_a',
          name: 'Tank A',
          warningLevel: 20,
          fillLevel: 75,
          isWarning: false,
          volumeLiters: 200,
        },
        {
          sensorEntity: 'sensor.tank_b',
          name: 'Tank B',
          warningLevel: 30,
          fillLevel: 15,
          isWarning: true,
          volumeLiters: null,
        },
      ],
    },
  });
}

// ---------------------------------------------------------------------------
// Crop Steering History: lazy fetch + polling lifecycle
// ---------------------------------------------------------------------------

function makeCropHistoryStore(fetchFn = vi.fn().mockResolvedValue(undefined)) {
  return {
    context: {
      dataService: {},
      ui: { showToast: vi.fn() },
      data: {},
      grid: {},
      closeDialog: vi.fn(),
      refreshData: vi.fn().mockResolvedValue(undefined),
    },
    actions: {
      library: {
        fetchECRampCurves: vi.fn().mockResolvedValue(undefined),
        saveECRampCurve: vi.fn().mockResolvedValue(undefined),
        removeECRampCurve: vi.fn().mockResolvedValue(undefined),
      },
      irrigation: {
        fetchCropSteeringHistory: fetchFn,
      },
    },
    data: {
      $cropSteeringHistory: atom<Map<string, unknown>>(new Map()),
    },
    ui: { showToast: vi.fn() },
  };
}

function makeCropHistoryDevice() {
  return makeSteeringDevice({
    irrigationStrategy: {
      enabled: true,
      lightsOnTime: '06:00:00',
      p0DurationMinutes: 30,
      p2StopBeforeLightsOffMinutes: 60,
      targetVwcPercent: 65,
      maintenanceDrybackPercent: 3,
      shotDurationSeconds: 30,
      shotIntervalMinutes: 20,
    },
  });
}

describe('IrrigationDialog – Crop Steering History: fetch lifecycle', () => {
  it('does not fetch crop steering history before the Schedules tab is first activated', async () => {
    const fetchFn = vi.fn().mockResolvedValue(undefined);
    const store = makeCropHistoryStore(fetchFn);
    const device = makeCropHistoryDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .store=${store as any}
        .initialTab=${'config'}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('fetches crop steering history on first Schedules-tab activation', async () => {
    vi.mocked(sliceFetchCropSteeringHistory).mockClear();
    const store = makeCropHistoryStore();
    const device = makeCropHistoryDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .store=${store as any}
        .initialTab=${'config'}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await el.updateComplete;
    expect(sliceFetchCropSteeringHistory).not.toHaveBeenCalled();

    const schedulesNav = el.shadowRoot!.querySelector('[data-tab="schedules"]') as HTMLElement;
    schedulesNav.click();
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    // Both the dialog (lazy activation fetch) and the <crop-steering-day-chart> it
    // mounts call the same slice mutator, so the exact count is confounded; assert
    // the activation triggered a fetch for this device, not a precise call count.
    expect(sliceFetchCropSteeringHistory).toHaveBeenCalledWith('gs1');
  });

  it('starts the PollingController when the Schedules tab activates', async () => {
    const fetchFn = vi.fn().mockResolvedValue(undefined);
    const store = makeCropHistoryStore(fetchFn);
    const device = makeCropHistoryDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .store=${store as any}
        .initialTab=${'config'}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    const schedulesNav = el.shadowRoot!.querySelector('[data-tab="schedules"]') as HTMLElement;
    schedulesNav.click();
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect((el as any)._cropSteeringPoller?.running).toBe(true);
  });

  it('stops the PollingController when navigating away from the Schedules tab', async () => {
    const store = makeCropHistoryStore();
    const device = makeCropHistoryDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .store=${store as any}
        .initialTab=${'schedules'}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect((el as any)._cropSteeringPoller?.running).toBe(true);

    const configNav = el.shadowRoot!.querySelector('[data-tab="config"]') as HTMLElement;
    configNav.click();
    await el.updateComplete;

    expect((el as any)._cropSteeringPoller?.running).toBe(false);
  });

  it('does not fetch again on subsequent Schedules-tab re-activations', async () => {
    vi.mocked(sliceFetchCropSteeringHistory).mockClear();
    const store = makeCropHistoryStore();
    const device = makeCropHistoryDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .store=${store as any}
        .initialTab=${'schedules'}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    // The dialog's lazy guard latches after the first activation.
    expect((el as any)._cropSteeringHistoryFetched).toBe(true);

    // Navigate away then back
    const configNav = el.shadowRoot!.querySelector('[data-tab="config"]') as HTMLElement;
    configNav.click();
    await el.updateComplete;

    const schedulesNav = el.shadowRoot!.querySelector('[data-tab="schedules"]') as HTMLElement;
    schedulesNav.click();
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));

    // The guard stays latched, so the dialog never re-enters its own fetch branch.
    // (Count can't be asserted on the slice: the re-mounted <crop-steering-day-chart>
    // shares the same mutator and fetches again on reconnect — that's its contract.)
    expect((el as any)._cropSteeringHistoryFetched).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Tanks tab inline edit (decomposed into <irrigation-tanks-tab> — ADR-0019)
// ---------------------------------------------------------------------------

describe('IrrigationDialog – Tanks tab inline edit', () => {
  // The Tanks tab renders in the decomposed child whose VM reads tankLevels$
  // (seeded here as sync-service does in prod). The edit draft lives in the SM;
  // Save persists through the Environment Change interface (mocked).
  async function mountTanks() {
    const device = makeTankDevice();
    setTankLevels('gs1', device.environmentAttributes!.irrigationTanks as never);
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${'tanks'}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await el.updateComplete;
    const tab = el.shadowRoot!.querySelector('irrigation-tanks-tab') as LitElement & {
      shadowRoot: ShadowRoot;
    };
    await tab.updateComplete;
    return { el, tab };
  }

  const openEditor = async (
    tab: { shadowRoot: ShadowRoot; updateComplete: Promise<unknown> },
    el: IrrigationDialog
  ) => {
    (tab.shadowRoot.querySelector('button.tank-edit-btn') as HTMLButtonElement).click();
    await el.updateComplete;
    await tab.updateComplete;
  };

  it('renders a pencil button for each tank row', async () => {
    const { tab } = await mountTanks();
    expect(tab.shadowRoot.querySelectorAll('button.tank-edit-btn').length).toBe(2);
  });

  it('clicking pencil reveals an inline edit form', async () => {
    const { el, tab } = await mountTanks();
    expect(tab.shadowRoot.querySelector('.tank-edit-form')).toBeNull();
    await openEditor(tab, el);
    expect(tab.shadowRoot.querySelector('.tank-edit-form')).not.toBeNull();
  });

  it("edit form pre-populates with the tank's current values", async () => {
    const { el, tab } = await mountTanks();
    await openEditor(tab, el);
    const picker = tab.shadowRoot.querySelector('gm-entity-picker') as { value: string };
    expect(picker.value).toBe('sensor.tank_a');
    const inputs = tab.shadowRoot.querySelectorAll('input.md3-input');
    expect((inputs[0] as HTMLInputElement).value).toBe('Tank A');
    expect((inputs[1] as HTMLInputElement).value).toBe('200');
    expect((inputs[2] as HTMLInputElement).value).toBe('20');
  });

  it('clicking Cancel hides the edit form', async () => {
    const { el, tab } = await mountTanks();
    await openEditor(tab, el);
    expect(tab.shadowRoot.querySelector('.tank-edit-form')).not.toBeNull();
    const cancelBtn = Array.from(tab.shadowRoot.querySelectorAll('.tank-edit-form button')).find(
      (b) => b.textContent?.trim() === 'Cancel'
    ) as HTMLButtonElement;
    cancelBtn.click();
    await el.updateComplete;
    await tab.updateComplete;
    expect(tab.shadowRoot.querySelector('.tank-edit-form')).toBeNull();
  });

  it('reaches the entity registry and the container option list through the dialog tree', async () => {
    // The picker consumes `hassContext` from outside the dialog, three shadow
    // roots up (picker → tanks tab → dialog → provider), and its options come
    // from the container's own hass-derived atom. Neither hop is visible in the
    // hass-free mounts above, so this one supplies a provider.
    const device = makeTankDevice();
    setTankLevels('gs1', device.environmentAttributes!.irrigationTanks as never);
    const el = document.createElement('irrigation-dialog') as IrrigationDialog;
    el.open = true;
    el.device = device;
    el.initialTab = 'tanks';
    await mountWithHass(
      el,
      hassWithEntities({ 'sensor.tank_a': 'Tank A Level', 'sensor.tank_b': 'Tank B Level' })
    );
    const tab = el.shadowRoot!.querySelector('irrigation-tanks-tab') as LitElement & {
      shadowRoot: ShadowRoot;
    };
    await tab.updateComplete;
    await openEditor(tab, el);

    const picker = tab.shadowRoot.querySelector('gm-entity-picker') as LitElement & {
      shadowRoot: ShadowRoot;
    };
    const inner = picker.shadowRoot.querySelector('ha-entity-picker') as HTMLElement & {
      includeEntities: string[];
    };
    expect(inner).not.toBeNull();
    expect(inner.includeEntities).toEqual(['sensor.tank_a', 'sensor.tank_b']);
  });

  it('clicking Save requests a Tank Config Change and closes the form', async () => {
    vi.mocked(applyTankConfigChange).mockClear();
    const { el, tab } = await mountTanks();
    await openEditor(tab, el);

    // Change warning level (last input — the sensor field is the picker above)
    const form = tab.shadowRoot.querySelector('.tank-edit-form')!;
    const warningInput = form.querySelectorAll('input.md3-input')[2] as HTMLInputElement;
    warningInput.value = '25';
    warningInput.dispatchEvent(new Event('input'));
    await el.updateComplete;
    await tab.updateComplete;

    const saveBtn = Array.from(form.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Save'
    ) as HTMLButtonElement;
    saveBtn.click();
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    await tab.updateComplete;

    expect(applyTankConfigChange).toHaveBeenCalledOnce();
    const [call] = vi.mocked(applyTankConfigChange).mock.calls;
    expect(call[0].growspaceId).toBe('gs1');
    const tanks = call[0].irrigationTanks;
    expect(tanks[0].warningLevel).toBe(25);
    expect(tanks[1].name).toBe('Tank B'); // other tank unchanged

    expect(tab.shadowRoot.querySelector('.tank-edit-form')).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// Tank grace period and staleness window (GSM#790)
// ---------------------------------------------------------------------------

describe('IrrigationDialog – unknown tank levels', () => {
  async function mount(device: ReturnType<typeof makeDevice>, initialTab: string) {
    setTankLevels('gs1', (device.environmentAttributes?.irrigationTanks ?? []) as never);
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .initialTab=${initialTab}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await el.updateComplete;
    const tab = el.shadowRoot!.querySelector(`irrigation-${initialTab}-tab`) as LitElement & {
      shadowRoot: ShadowRoot;
    };
    await tab.updateComplete;
    return { el, tab };
  }

  function staleTankDevice() {
    const device = makeTankDevice();
    const [a, b] = device.environmentAttributes!.irrigationTanks!;
    device.environmentAttributes!.irrigationTanks = [
      { ...a, staleAfterMinutes: 120 },
      { ...b, staleAfterMinutes: 0 },
    ];
    return device;
  }

  it("saves an edited staleness window, and restates the other tank's", async () => {
    vi.mocked(applyTankConfigChange).mockClear();
    const { el, tab } = await mount(staleTankDevice(), 'tanks');
    (tab.shadowRoot.querySelector('button.tank-edit-btn') as HTMLButtonElement).click();
    await el.updateComplete;
    await tab.updateComplete;

    const stale = tab.shadowRoot.querySelector(
      '[data-field="stale_after_minutes"]'
    ) as HTMLInputElement;
    expect(stale.value).toBe('120');
    stale.value = '0';
    stale.dispatchEvent(new Event('input'));
    await el.updateComplete;
    await tab.updateComplete;
    const save = Array.from(tab.shadowRoot.querySelectorAll('.tank-edit-form button')).find(
      (b) => b.textContent?.trim() === 'Save'
    ) as HTMLButtonElement;
    save.click();
    await new Promise((resolve) => setTimeout(resolve, 0));

    const [call] = vi.mocked(applyTankConfigChange).mock.calls;
    expect(call[0].irrigationTanks.map((t) => t.staleAfterMinutes)).toEqual([0, 0]);
  });

  it("shows the controller's tank hold above the tank rows", async () => {
    const { el, tab } = await mount(staleTankDevice(), 'tanks');
    el.hass = {
      language: 'en',
      states: {
        'sensor.tent_irrigation_controller': {
          entity_id: 'sensor.tent_irrigation_controller',
          state: 'inhibited',
          attributes: {
            reasons: [
              {
                code: 'tank_unknown',
                detail: 'Irrigation skipped: Tank A has had no usable level',
                since: new Date(Date.now() - 5 * 60_000).toISOString(),
              },
            ],
            fault_id: null,
            requires_ack: false,
            since: null,
          },
        },
      },
      entities: {
        'sensor.tent_irrigation_controller': {
          platform: 'growspace_manager',
          device_id: 'dev-tent',
          translation_key: 'irrigation_controller',
        },
      },
      devices: { 'dev-tent': { identifiers: [['growspace_manager', 'gs1']] } },
    } as never;
    // `hass` is a plain context field, so a new one arrives with an update the
    // provider asks for rather than by assignment; then the holds atom asks for
    // the second render that carries them into the tab.
    el.requestUpdate();
    await el.updateComplete;
    await el.updateComplete;
    await tab.updateComplete;

    const note = tab.shadowRoot.querySelector('.hold-note[data-code="tank_unknown"]');
    expect(normalize(note?.textContent)).toBe(
      'Irrigation held · Tank level unknown Irrigation skipped: Tank A has had no usable level since 5 minutes ago'
    );
  });

  it('sends the Tank Grace Period with the settings, only to a backend that reports it', async () => {
    const reported = withPump({
      irrigationConfig: { irrigationTimes: [], drainTimes: [], tankUnknownGraceMinutes: 10 },
    });
    const { el, tab } = await mount(reported, 'config');
    const grace = tab.shadowRoot.querySelector(
      '[data-field="tank_unknown_grace_minutes"]'
    ) as HTMLInputElement;
    expect(grace.value).toBe('10');
    grace.value = '200';
    grace.dispatchEvent(new Event('change'));
    await el.updateComplete;
    expect((el as any)._buildSettingsParams().tankUnknownGraceMinutes).toBe(120);

    const older = await mount(withPump(), 'config');
    expect(
      older.tab.shadowRoot.querySelector('[data-field="tank_unknown_grace_minutes"]')
    ).toBeNull();
    expect((older.el as any)._buildSettingsParams()).not.toHaveProperty('tankUnknownGraceMinutes');
  });
});

// ---------------------------------------------------------------------------
// Crop Steering Schedule: real VWC trace rendering
// ---------------------------------------------------------------------------

const LIGHTS_ON_UTC = '2024-06-01T06:00:00+00:00';

function makeSoilBuckets(count: number, baseValue = 42.0, nullAt?: number) {
  const anchor = new Date('2024-06-01T04:00:00+00:00').getTime();
  return Array.from({ length: count }, (_, i) => ({
    timestamp: new Date(anchor + i * 5 * 60 * 1000).toISOString(),
    value: i === nullAt ? null : baseValue + i * 0.1,
  }));
}

function makeHistoryResponse(
  overrides: { soil_moisture?: Array<{ timestamp: string; value: number | null }> } = {}
) {
  return {
    growspace_id: 'gs1',
    lights_on: LIGHTS_ON_UTC,
    soil_moisture: overrides.soil_moisture ?? makeSoilBuckets(10),
  };
}

function makeVwcRenderStore() {
  return {
    context: {
      dataService: {},
      ui: { showToast: vi.fn() },
      data: {},
      grid: {},
      closeDialog: vi.fn(),
      refreshData: vi.fn().mockResolvedValue(undefined),
    },
    actions: {
      library: {
        fetchECRampCurves: vi.fn().mockResolvedValue(undefined),
        saveECRampCurve: vi.fn().mockResolvedValue(undefined),
        removeECRampCurve: vi.fn().mockResolvedValue(undefined),
      },
      irrigation: {
        fetchCropSteeringHistory: vi.fn().mockResolvedValue(undefined),
      },
    },
    ui: { showToast: vi.fn() },
  };
}

describe('IrrigationDialog – Crop Steering Schedule: real VWC trace', () => {
  beforeEach(() => {
    cropSteeringHistory$.set(new Map());
  });

  // The substrate model itself (title, readout, target labels, traces, scrub
  // tooltip) is now owned by <crop-steering-day-chart> — see
  // crop-steering-day-chart.test.ts. The dialog only renders the host element
  // and the legend ("not configured" notes), exercised below.

  it('renders the <crop-steering-day-chart> with the active device', async () => {
    const history = makeHistoryResponse();
    cropSteeringHistory$.set(new Map([['gs1', history as any]]));

    const device = makeCropHistoryDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .store=${makeVwcRenderStore() as any}
        .initialTab=${'schedules'}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    const chart = (await schedulesTabRoot(el)).querySelector('crop-steering-day-chart') as any;
    expect(chart).not.toBeNull();
    expect(chart.device?.deviceId).toBe(device.deviceId);
  });

  it('renders "not configured" notes for Pore EC and Bulk EC when both are absent from history', async () => {
    const history = makeHistoryResponse();
    cropSteeringHistory$.set(new Map([['gs1', history as any]]));

    const device = makeCropHistoryDevice();
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${device}
        .store=${makeVwcRenderStore() as any}
        .initialTab=${'schedules'}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await el.updateComplete;

    const legend = (await schedulesTabRoot(el)).querySelectorAll('.cs-legend')[0];
    const text = normalize(legend?.textContent);
    expect(text).toContain('Pore EC not configured');
    expect(text).toContain('Bulk EC not configured');
  });
});

// ---------------------------------------------------------------------------
// _saveAll validation: P2 Direct Trigger vs Saturation Target
// ---------------------------------------------------------------------------

describe('IrrigationDialog – save validation: P2 Direct Trigger > Saturation Target', () => {
  it('shows error toast and blocks save when soilTriggerPercent exceeds targetVwcPercent', async () => {
    const device = makeSteeringDevice({
      irrigationStrategy: {
        enabled: true,
        lightsOnTime: '07:00:00',
        p0DurationMinutes: 60,
        p2StopBeforeLightsOffMinutes: 120,
        targetVwcPercent: 50,
        maintenanceDrybackPercent: 2,
        shotDurationSeconds: 3,
        shotIntervalMinutes: 15,
      },
      irrigationConfig: {
        irrigationPumpEntity: 'switch.pump',
        soilTriggerPercent: 60,
        irrigationTimes: [],
        drainTimes: [],
      },
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device}></irrigation-dialog>
    `);
    await el.updateComplete;

    // Trigger save
    await (el as any)._saveAll();
    await el.updateComplete;

    // A toast should be set with a message about the trigger exceeding the target
    expect((el as any)._sm.toast).toBeDefined();
    expect((el as any)._sm.toast).toContain('P2 Direct Trigger');
    expect((el as any)._sm.toast).toContain('Saturation Target');
  });

  it('allows save when soilTriggerPercent is below targetVwcPercent', async () => {
    const device = makeSteeringDevice({
      irrigationStrategy: {
        enabled: true,
        lightsOnTime: '07:00:00',
        p0DurationMinutes: 60,
        p2StopBeforeLightsOffMinutes: 120,
        targetVwcPercent: 50,
        maintenanceDrybackPercent: 2,
        shotDurationSeconds: 3,
        shotIntervalMinutes: 15,
      },
      irrigationConfig: {
        irrigationPumpEntity: 'switch.pump',
        soilTriggerPercent: 48,
        irrigationTimes: [],
        drainTimes: [],
      },
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device}></irrigation-dialog>
    `);
    await el.updateComplete;

    // ADR-0015: _saveAll is a synchronous dispatcher; the P2 validation runs in
    // the handler, then the MutationRunController runs the effect post-render.
    // Let the controller cycle complete. The save itself may fail without hass,
    // surfacing a separate save-failure toast — assert the *validation* toast is
    // specifically absent rather than no toast at all.
    (el as any)._saveAll();
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;

    expect((el as any)._sm.toast ?? '').not.toContain('P2 Direct Trigger');
  });

  it('allows save when soilTriggerPercent is null (not set)', async () => {
    const device = makeSteeringDevice({
      irrigationStrategy: {
        enabled: true,
        lightsOnTime: '07:00:00',
        p0DurationMinutes: 60,
        p2StopBeforeLightsOffMinutes: 120,
        targetVwcPercent: 50,
        maintenanceDrybackPercent: 2,
        shotDurationSeconds: 3,
        shotIntervalMinutes: 15,
      },
    });
    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog .open=${true} .device=${device}></irrigation-dialog>
    `);
    await el.updateComplete;

    (el as any)._saveAll();
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;

    // The P2 guard must not block the save. The save itself may fail without hass
    // in the test env, which now surfaces a separate save-failure toast — so assert
    // the *validation* toast specifically is absent rather than no toast at all.
    expect((el as any)._sm.toast ?? '').not.toContain('P2 Direct Trigger');
  });
});

// ---------------------------------------------------------------------------
// Crop Steering Day Chart: EC trace rendering
// ---------------------------------------------------------------------------

function makeEcChartStore() {
  return {
    context: {
      dataService: {},
      ui: { showToast: vi.fn() },
      data: {},
      grid: {},
      closeDialog: vi.fn(),
      refreshData: vi.fn().mockResolvedValue(undefined),
    },
    actions: {
      library: {
        fetchECRampCurves: vi.fn().mockResolvedValue(undefined),
        saveECRampCurve: vi.fn().mockResolvedValue(undefined),
        removeECRampCurve: vi.fn().mockResolvedValue(undefined),
      },
      irrigation: {
        fetchCropSteeringHistory: vi.fn().mockResolvedValue(undefined),
      },
    },
    data: {},
    ui: { showToast: vi.fn() },
  };
}

function makeEcChartDevice() {
  return makeSteeringDevice({
    irrigationStrategy: {
      enabled: true,
      lightsOnTime: '06:00:00',
      p0DurationMinutes: 30,
      p2StopBeforeLightsOffMinutes: 60,
      targetVwcPercent: 65,
      maintenanceDrybackPercent: 3,
      shotDurationSeconds: 30,
      shotIntervalMinutes: 20,
    },
  });
}

const LIGHTS_ON_ISO = '2024-01-15T06:00:00.000Z';

function mkBucket(minutesAfterLightsOn: number, v: number | null) {
  return {
    timestamp: new Date(Date.parse(LIGHTS_ON_ISO) + minutesAfterLightsOn * 60000).toISOString(),
    value: v,
  };
}

// Per-series EC trace rendering (paths, readout) now lives in
// <crop-steering-day-chart> — see crop-steering-day-chart.test.ts. The dialog's
// concern is the legend's "not configured" notes, derived from the same shared
// history atom, exercised below.
describe('IrrigationDialog – Crop Steering Day Chart legend: EC sensor presence', () => {
  it('shows no "not configured" notes when both EC series are present', async () => {
    cropSteeringHistory$.set(
      new Map([
        [
          'gs1',
          {
            growspace_id: 'gs1',
            lights_on: LIGHTS_ON_ISO,
            soil_moisture: [mkBucket(0, 55), mkBucket(5, 57)],
            pore_ec: [mkBucket(0, 2.1), mkBucket(5, 2.2)],
            bulk_ec: [mkBucket(0, 1.8), mkBucket(5, 1.9)],
          },
        ],
      ])
    );

    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${makeEcChartDevice()}
        .store=${makeEcChartStore() as any}
        .initialTab=${'schedules'}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;

    const legend = (await schedulesTabRoot(el)).querySelectorAll('.cs-legend')[0];
    const text = normalize(legend?.textContent);
    expect(text).not.toContain('Pore EC not configured');
    expect(text).not.toContain('Bulk EC not configured');
  });

  it('shows a "Pore EC not configured" note when pore_ec is absent', async () => {
    cropSteeringHistory$.set(
      new Map([
        [
          'gs1',
          {
            growspace_id: 'gs1',
            lights_on: LIGHTS_ON_ISO,
            soil_moisture: [mkBucket(0, 55), mkBucket(5, 57)],
            bulk_ec: [mkBucket(0, 1.8), mkBucket(5, 1.9)],
          },
        ],
      ])
    );

    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${makeEcChartDevice()}
        .store=${makeEcChartStore() as any}
        .initialTab=${'schedules'}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;

    const legend = (await schedulesTabRoot(el)).querySelectorAll('.cs-legend')[0];
    const text = normalize(legend?.textContent);
    expect(text).toContain('Pore EC not configured');
    expect(text).not.toContain('Bulk EC not configured');
  });

  it('shows both "not configured" notes when both EC series are absent', async () => {
    cropSteeringHistory$.set(
      new Map([
        [
          'gs1',
          {
            growspace_id: 'gs1',
            lights_on: LIGHTS_ON_ISO,
            soil_moisture: [mkBucket(0, 55), mkBucket(5, 57)],
          },
        ],
      ])
    );

    const el = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${makeEcChartDevice()}
        .store=${makeEcChartStore() as any}
        .initialTab=${'schedules'}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;

    const legend = (await schedulesTabRoot(el)).querySelectorAll('.cs-legend')[0];
    const text = normalize(legend?.textContent);
    expect(text).toContain('Pore EC not configured');
    expect(text).toContain('Bulk EC not configured');
  });
});

// ---------------------------------------------------------------------------
// Recipe tab – the whole grower story through the Dialog Shell
// ---------------------------------------------------------------------------

function makeRecipe(
  overrides: Partial<import('../services/types').IrrigationRecipe> = {}
): import('../services/types').IrrigationRecipe {
  return {
    id: 'r1',
    name: 'Flower week 3',
    kind: 'crop_steering',
    provenance: {
      mediaType: 'coco',
      litersPerPot: 5,
      pumpFlowRateMlPerSec: 11,
      stage: 'flower',
      week: 3,
    },
    cropSteering: null,
    schedule: null,
    createdAt: '2026-08-04T09:00:00+00:00',
    ...overrides,
  };
}

function recipeDevice(overrides: Partial<Parameters<typeof createGrowspaceDevice>[0]> = {}) {
  return withPump({
    biologicalMetrics: {
      vpdStatus: 'ok',
      vpdTargetMin: 0,
      vpdTargetMax: 0,
      vpdDangerMin: 0,
      vpdDangerMax: 0,
      granularStage: 'flower_mid',
      isDay: true,
      vegWeek: 0,
      flowerWeek: 3,
    },
    irrigationStrategy: makeStrategy(),
    ...overrides,
  });
}

async function openRecipesTab(device: ReturnType<typeof recipeDevice>) {
  const el = await fixture<IrrigationDialog>(html`
    <irrigation-dialog .open=${true} .device=${device} growspaceName="Tent 1"></irrigation-dialog>
  `);
  await el.updateComplete;
  (el.shadowRoot!.querySelector('[data-tab="recipes"]') as HTMLElement).click();
  await el.updateComplete;
  const tab = el.shadowRoot!.querySelector('irrigation-recipes-tab') as LitElement;
  await tab.updateComplete;
  return { el, tab };
}

describe('IrrigationDialog – Recipe tab', () => {
  it('offers the tab once a pump is configured, and not before', async () => {
    const withoutPump = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${makeDevice()}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await withoutPump.updateComplete;
    expect(withoutPump.shadowRoot!.querySelector('[data-tab="recipes"]')).toBeNull();

    const withIt = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${recipeDevice()}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await withIt.updateComplete;
    expect(withIt.shadowRoot!.querySelector('[data-tab="recipes"]')).not.toBeNull();
  });

  it('lists the library and pre-selects the recipe authored in this stage and week', async () => {
    irrigationRecipes$.set([
      makeRecipe({
        id: 'far',
        name: 'Aaa veg',
        provenance: { ...makeRecipe().provenance, stage: 'veg', week: 1 },
      }),
      makeRecipe({ id: 'exact', name: 'Zzz flower 3' }),
    ]);

    const { tab } = await openRecipesTab(recipeDevice());
    const rows = [...tab.shadowRoot!.querySelectorAll('[data-recipe-id]')];

    expect(rows.map((r) => r.getAttribute('data-recipe-id'))).toEqual(['exact', 'far']);
    expect(rows[0].classList.contains('selected')).toBe(true);
  });

  it('does not offer a recipe of the half this growspace is not running', async () => {
    irrigationRecipes$.set([makeRecipe({ id: 'sched', kind: 'schedule' })]);

    const { tab } = await openRecipesTab(recipeDevice());

    expect(tab.shadowRoot!.querySelector('[data-recipe-id="sched"]')).toBeNull();
    expect(
      normalize(tab.shadowRoot!.querySelector('[data-hidden-by-kind]')?.textContent)
    ).toContain('1 recipe is not listed');
  });

  it('applies the selected recipe and reflects the new applied state', async () => {
    irrigationRecipes$.set([makeRecipe()]);
    const { el, tab } = await openRecipesTab(recipeDevice());

    (tab.shadowRoot!.querySelector('.btn-apply-recipe') as HTMLButtonElement).click();
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;

    expect(sliceApplyIrrigationRecipe).toHaveBeenCalledWith('gs1', 'r1');
    // The slice owns the optimistic device write; the dialog reflects the stamp
    // it was handed back once the device prop carries it.
    const applied = await openRecipesTab(
      recipeDevice({
        irrigationStrategy: makeStrategy({
          appliedRecipeId: 'r1',
          recipeAppliedAt: '2026-08-10T07:15:00+00:00',
        }),
        appliedRecipeDrifted: false,
      })
    );
    expect(normalize(applied.tab.shadowRoot!.querySelector('.applied-name')?.textContent)).toBe(
      'Flower week 3'
    );
    expect(applied.tab.shadowRoot!.querySelector('[data-drift]')!.getAttribute('data-drift')).toBe(
      'in-sync'
    );
  });

  it('surfaces the backend notice when the apply crosses growing media', async () => {
    vi.mocked(sliceApplyIrrigationRecipe).mockResolvedValueOnce({
      growspace_id: 'gs1',
      applied_recipe_id: 'r1',
      recipe_applied_at: '2026-08-10T07:15:00+00:00',
      warning:
        "Irrigation recipe 'Flower week 3' was authored in coco and applied to a rockwool growspace.",
    });
    irrigationRecipes$.set([makeRecipe()]);
    const { el, tab } = await openRecipesTab(recipeDevice());

    (tab.shadowRoot!.querySelector('.btn-apply-recipe') as HTMLButtonElement).click();
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;
    await tab.updateComplete;

    expect(normalize(tab.shadowRoot!.querySelector('[data-apply-warning]')?.textContent)).toContain(
      'authored in coco and applied to a rockwool growspace'
    );
  });

  it('saves the current settings under the typed name and clears the field', async () => {
    const { el, tab } = await openRecipesTab(recipeDevice());
    const input = tab.shadowRoot!.querySelector('.recipe-name-input') as HTMLInputElement;
    input.value = 'Flower week 3 — generative';
    input.dispatchEvent(new Event('input'));
    await el.updateComplete;
    await tab.updateComplete;

    (tab.shadowRoot!.querySelector('.btn-save-recipe') as HTMLButtonElement).click();
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;

    expect(sliceSaveIrrigationRecipe).toHaveBeenCalledWith({
      growspaceId: 'gs1',
      name: 'Flower week 3 — generative',
      kind: 'crop_steering',
    });
    expect(
      (el as unknown as { _sm: { tabs: { recipes: { draft: { name: string } } } } })._sm.tabs
        .recipes.draft.name
    ).toBe('');
  });

  it('shows the backend refusal, naming the missing field, instead of a generic failure', async () => {
    vi.mocked(sliceSaveIrrigationRecipe).mockRejectedValueOnce(
      Object.assign(
        new Error(
          'Cannot save an irrigation recipe from a growspace in Seconds Shot Sizing Mode: ' +
            'no pump flow rate is configured.'
        ),
        { code: 'validation_failed' }
      )
    );
    const { el, tab } = await openRecipesTab(recipeDevice());
    const input = tab.shadowRoot!.querySelector('.recipe-name-input') as HTMLInputElement;
    input.value = 'Nope';
    input.dispatchEvent(new Event('input'));
    await el.updateComplete;
    await tab.updateComplete;

    (tab.shadowRoot!.querySelector('.btn-save-recipe') as HTMLButtonElement).click();
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await el.updateComplete;

    expect(normalize(el.shadowRoot!.querySelector('.toast-notification')?.textContent)).toContain(
      'no pump flow rate is configured'
    );
  });
});

// ---------------------------------------------------------------------------
// Program tab – binding, progression, and the consent auto-advance needs
// ---------------------------------------------------------------------------

const PROGRAM: import('../services/types').IrrigationProgram = {
  id: 'p1',
  name: 'Full run',
  slots: [
    { stage: 'veg', week: 1, recipeId: 'r-veg' },
    { stage: 'flower', week: 3, recipeId: 'r1' },
  ],
  createdAt: '2026-08-06T09:00:00+00:00',
};

function programState(
  overrides: Partial<import('../services/types').IrrigationProgramState> = {}
): import('../services/types').IrrigationProgramState {
  return {
    programId: 'p1',
    name: 'Full run',
    stage: 'flower',
    week: 3,
    slot: { stage: 'flower', week: 3, recipeId: 'r1' },
    recipe: makeRecipe(),
    autoAdvance: false,
    progression: {
      state: 'available',
      hold: null,
      detail: 'Flower week 3 calls for irrigation recipe.',
    },
    ...overrides,
  };
}

function programDevice(overrides: Partial<Parameters<typeof createGrowspaceDevice>[0]> = {}) {
  return recipeDevice({
    irrigationStrategy: makeStrategy({ irrigationProgramId: 'p1' }),
    irrigationProgram: programState(),
    ...overrides,
  });
}

async function openProgramTab(device: ReturnType<typeof recipeDevice>) {
  const el = await fixture<IrrigationDialog>(html`
    <irrigation-dialog .open=${true} .device=${device} growspaceName="Tent 1"></irrigation-dialog>
  `);
  await el.updateComplete;
  (el.shadowRoot!.querySelector('[data-tab="program"]') as HTMLElement).click();
  await el.updateComplete;
  const tab = el.shadowRoot!.querySelector('irrigation-program-tab') as LitElement;
  await tab.updateComplete;
  return { el, tab };
}

async function settle(el: IrrigationDialog, tab: LitElement) {
  await el.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
  await el.updateComplete;
  await tab.updateComplete;
}

describe('IrrigationDialog – Program tab', () => {
  beforeEach(() => {
    // The slice mutators are module-level mocks shared by the whole file, so
    // "was this written?" is only a real question once the calls are cleared.
    vi.clearAllMocks();
    irrigationPrograms$.set([PROGRAM]);
    irrigationRecipes$.set([makeRecipe()]);
  });

  it('offers the tab once a pump is configured, and not before', async () => {
    const withoutPump = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${makeDevice()}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await withoutPump.updateComplete;
    expect(withoutPump.shadowRoot!.querySelector('[data-tab="program"]')).toBeNull();

    const withIt = await fixture<IrrigationDialog>(html`
      <irrigation-dialog
        .open=${true}
        .device=${programDevice()}
        growspaceName="Tent 1"
      ></irrigation-dialog>
    `);
    await withIt.updateComplete;
    expect(withIt.shadowRoot!.querySelector('[data-tab="program"]')).not.toBeNull();
  });

  it('shows the assigned program, the current slot and what comes next', async () => {
    const { tab } = await openProgramTab(
      programDevice({ irrigationProgram: programState({ stage: 'veg', week: 1 }) })
    );

    expect(normalize(tab.shadowRoot!.textContent)).toContain('Full run');
    expect(normalize(tab.shadowRoot!.querySelector('[data-current-week]')?.textContent)).toContain(
      'Veg week 1'
    );
    // The plan crosses into flower; "next" follows the run, not the week number.
    expect(normalize(tab.shadowRoot!.querySelector('[data-next-slot]')?.textContent)).toContain(
      'Flower week 3'
    );
  });

  it('assigns the picked program through the mutation seam', async () => {
    irrigationPrograms$.set([PROGRAM, { ...PROGRAM, id: 'p2', name: 'Short run' }]);
    const { el, tab } = await openProgramTab(programDevice());

    const select = tab.shadowRoot!.querySelector('.program-select') as HTMLSelectElement;
    select.value = 'p2';
    select.dispatchEvent(new Event('change'));
    await el.updateComplete;
    await tab.updateComplete;
    (tab.shadowRoot!.querySelector('.btn-assign-program') as HTMLButtonElement).click();
    await settle(el, tab);

    expect(sliceAssignIrrigationProgram).toHaveBeenCalledWith('gs1', 'p2');
  });

  it('unbinds when the grower picks no program', async () => {
    const { el, tab } = await openProgramTab(programDevice());

    const select = tab.shadowRoot!.querySelector('.program-select') as HTMLSelectElement;
    select.value = '';
    select.dispatchEvent(new Event('change'));
    await el.updateComplete;
    await tab.updateComplete;
    (tab.shadowRoot!.querySelector('.btn-assign-program') as HTMLButtonElement).click();
    await settle(el, tab);

    expect(sliceAssignIrrigationProgram).toHaveBeenCalledWith('gs1', null);
  });

  it('applies the week’s recipe from the prompt, through the same stamp the Recipe tab uses', async () => {
    const { el, tab } = await openProgramTab(programDevice());

    (tab.shadowRoot!.querySelector('.btn-apply-program-recipe') as HTMLButtonElement).click();
    await settle(el, tab);

    expect(sliceApplyIrrigationRecipe).toHaveBeenCalledWith('gs1', 'r1');
  });

  it('asks before turning auto-advance on, and writes nothing until it is answered', async () => {
    const { el, tab } = await openProgramTab(programDevice());

    const toggle = tab.shadowRoot!.querySelector('.program-auto-advance') as HTMLInputElement;
    toggle.checked = true;
    toggle.dispatchEvent(new Event('change'));
    await settle(el, tab);

    expect(sliceSetProgramAutoAdvance).not.toHaveBeenCalled();
    const message = normalize(tab.shadowRoot!.querySelector('[data-confirm-message]')?.textContent);
    expect(message).toContain('Flower week 3');
    expect(message).toContain('flower week 3');
  });

  it('writes the opt-in once the grower accepts the consequence', async () => {
    const { el, tab } = await openProgramTab(programDevice());

    const toggle = tab.shadowRoot!.querySelector('.program-auto-advance') as HTMLInputElement;
    toggle.checked = true;
    toggle.dispatchEvent(new Event('change'));
    await settle(el, tab);
    (tab.shadowRoot!.querySelector('.btn-confirm-accept') as HTMLButtonElement).click();
    await settle(el, tab);

    expect(sliceSetProgramAutoAdvance).toHaveBeenCalledWith('gs1', true);
  });

  it('writes nothing when the grower cancels, and the toggle returns to what is stored', async () => {
    const { el, tab } = await openProgramTab(programDevice());

    const toggle = tab.shadowRoot!.querySelector('.program-auto-advance') as HTMLInputElement;
    toggle.checked = true;
    toggle.dispatchEvent(new Event('change'));
    await settle(el, tab);
    (tab.shadowRoot!.querySelector('.btn-confirm-cancel') as HTMLButtonElement).click();
    await settle(el, tab);

    expect(sliceSetProgramAutoAdvance).not.toHaveBeenCalled();
    expect(
      (tab.shadowRoot!.querySelector('.program-auto-advance') as HTMLInputElement).checked
    ).toBe(false);
  });

  it('turns auto-advance off without asking — it takes something away', async () => {
    const { el, tab } = await openProgramTab(
      programDevice({ irrigationProgram: programState({ autoAdvance: true }) })
    );

    const toggle = tab.shadowRoot!.querySelector('.program-auto-advance') as HTMLInputElement;
    toggle.checked = false;
    toggle.dispatchEvent(new Event('change'));
    await settle(el, tab);

    expect(sliceSetProgramAutoAdvance).toHaveBeenCalledWith('gs1', false);
    expect(tab.shadowRoot!.querySelector('[data-program-confirm]')).toBeNull();
  });

  it('turns it on without asking when nothing is assigned — there is no week to apply', async () => {
    const { el, tab } = await openProgramTab(
      programDevice({
        irrigationStrategy: makeStrategy({ irrigationProgramId: null }),
        irrigationProgram: null,
      })
    );

    const toggle = tab.shadowRoot!.querySelector('.program-auto-advance') as HTMLInputElement;
    toggle.checked = true;
    toggle.dispatchEvent(new Event('change'));
    await settle(el, tab);

    expect(sliceSetProgramAutoAdvance).toHaveBeenCalledWith('gs1', true);
  });

  it('renders each hold with its own cause, and the backend sentence under it', async () => {
    const { tab } = await openProgramTab(
      programDevice({
        irrigationProgram: programState({
          week: 4,
          slot: null,
          recipe: null,
          progression: {
            state: 'held',
            hold: 'program_complete',
            detail:
              "Irrigation program 'Full run' is complete: flower week 4 is past its last slot.",
          },
        }),
      })
    );

    expect(
      tab.shadowRoot!.querySelector('[data-progression-hold="program_complete"]')
    ).not.toBeNull();
    expect(normalize(tab.shadowRoot!.querySelector('[data-progression-title]')?.textContent)).toBe(
      'Program complete'
    );
    expect(
      normalize(tab.shadowRoot!.querySelector('[data-progression-detail]')?.textContent)
    ).toContain('past its last slot');
  });
});

// ---------------------------------------------------------------------------
// Irrigation Zones: a scope over the dialog (growspace_manager ADR-0066)
// ---------------------------------------------------------------------------

function zoneOf(id: string, name: string, over: Partial<SerializedIrrigationZone> = {}) {
  return {
    id,
    name,
    order: id === 'left' ? 0 : 1,
    valves: [`switch.valve_${id}`],
    probes: [
      {
        entity_id: `sensor.teros_${id}`,
        quantity: 'moisture',
        role: 'control' as const,
        name: `TEROS ${name}`,
      },
    ],
    degraded_fallback: 'hold' as const,
    irrigation_strategy: {
      enabled: true,
      lights_on_time: '06:00',
      p0_duration_minutes: 60,
      p2_stop_before_lights_off_minutes: 120,
      target_vwc_percent: 55,
      maintenance_dryback_percent: 2,
      shot_duration_seconds: 10,
      shot_interval_minutes: 15,
      auto_light_tracking: false,
      detected_lights_on_time: null,
    },
    vwc: 41,
    active_steering_phase: 'P1',
    ...over,
  };
}

const HOLDING = {
  degraded_control: { cause: 'stale', since: '2026-11-30T09:10:00+01:00' },
  reference_day: '2026-11-28',
  vwc: null,
};

async function mountZones(
  zones: SerializedIrrigationZone[],
  over: Parameters<typeof makeSteeringDevice>[0] = {}
) {
  const device = makeSteeringDevice({
    irrigationStrategy: makeStrategy(),
    irrigationZones: zones,
    irrigationSupply: { open_zone_id: null, claims: [] },
    layoutRevision: 7,
    ...over,
  });
  const el = await fixture<IrrigationDialog>(html`
    <irrigation-dialog
      .open=${true}
      .device=${device}
      .growspaceName=${'Tent 1'}
      .initialTab=${'overview'}
    ></irrigation-dialog>
  `);
  await el.updateComplete;
  return el;
}

async function scopeControl(el: IrrigationDialog) {
  const scope = el.shadowRoot!.querySelector('irrigation-zone-scope') as LitElement | null;
  await scope?.updateComplete;
  return scope;
}

async function zonePanel(el: IrrigationDialog) {
  const panel = (await overviewRoot(el)).querySelector('irrigation-zone-panel') as LitElement;
  await panel.updateComplete;
  return panel.shadowRoot!;
}

describe('IrrigationDialog – Irrigation Zone scope', () => {
  it('keeps the growspace pill, and shows no scope, for a single zone', async () => {
    const el = await mountZones([zoneOf('left', '')]);
    expect(el.shadowRoot!.querySelector('.growspace-pill')?.textContent).toBe('Tent 1');
    expect(el.shadowRoot!.querySelector('irrigation-zone-scope')).toBeNull();
  });

  it('carries Whole tent and each zone in place of the pill with two zones', async () => {
    const el = await mountZones([zoneOf('left', 'Left'), zoneOf('right', 'Right', HOLDING)]);
    expect(el.shadowRoot!.querySelector('.growspace-pill')).toBeNull();
    const scope = await scopeControl(el);
    const labels = [...scope!.shadowRoot!.querySelectorAll('button')].map((b) =>
      normalize(b.textContent)
    );
    expect(labels).toEqual(['Whole tent', 'Left', 'Right▲Holding — no trustworthy probe']);
  });

  it("reads the chosen zone's scope on Overview: its banner and its status card", async () => {
    const el = await mountZones([zoneOf('left', 'Left'), zoneOf('right', 'Right', HOLDING)]);
    // Whole tent: the troubled zone's banner above the growspace's own diagnostics.
    let panel = await zonePanel(el);
    expect(normalize(panel.querySelector('.zone-banner strong')?.textContent)).toBe(
      'Right: Probe stopped reporting'
    );
    expect(panel.querySelector('.zone-card')).toBeNull();

    const scope = await scopeControl(el);
    scope!.shadowRoot!.querySelectorAll('button')[1].click();
    await el.updateComplete;
    panel = await zonePanel(el);
    expect(panel.querySelector('.zone-banner')).toBeNull();
    expect(normalize(panel.querySelector('.zone-card')?.textContent)).toContain('VWC (TEROS Left)');
    // A zone's scope does not show the growspace's default-zone diagnostics.
    expect(normalize((await overviewRoot(el)).textContent)).not.toContain(
      'Crop steering data is currently unavailable'
    );
  });

  it("turns on a holding zone's replay at the layout revision the dialog saw", async () => {
    const el = await mountZones([zoneOf('left', 'Left'), zoneOf('right', 'Right', HOLDING)]);
    const link = (await zonePanel(el)).querySelector<HTMLButtonElement>('button.replay-link')!;
    link.click();
    await el.updateComplete;
    expect(sliceTurnOnZoneReplay).toHaveBeenCalledWith('gs1', 'right', 7);
  });

  /** A completed shot charged today, in the attempt read's wire form. */
  const shot = (attemptId: string, zoneId: string, liters: number, hhmm: string) => {
    const at = (s: string) => `2026-12-04T${hhmm}:${s}+01:00`;
    return {
      attempt_id: attemptId,
      growspace_id: 'gs1',
      zone_id: zoneId,
      output: 'switch.pump',
      trigger: 'steering',
      trigger_evidence: {},
      planned_s: 60,
      flow_rate_ml_per_sec: 25,
      requested_at: at('00'),
      due_at: null,
      on_commanded_at: at('00'),
      on_confirmed_at: at('01'),
      off_commanded_at: at('59'),
      off_confirmed_at: at('59'),
      charge_date: '2026-12-04',
      state: 'closed',
      outcome: 'completed',
      reason: null,
      abort_cause: null,
      charged_l: liters,
      estimated_l: liters,
      evidence: 'estimated',
      metered_l: null,
      meter: null,
      supply_metered_l: null,
      supply_meter: null,
      departure: null,
      not_delivered_window: null,
      suppressed_count: 0,
      last_requested_at: null,
      ended_at: null,
      valves: [],
    } satisfies DeliveryAttemptsDay['attempts'][number];
  };
  describe('Whole tent', () => {
    const DAY: DeliveryAttemptsDay = {
      growspace_id: 'gs1',
      date: '2026-12-04',
      starts_at: '2026-12-04T00:00:00+01:00',
      ends_at: '2026-12-05T00:00:00+01:00',
      attempts: [shot('a1', 'left', 1.5, '06:00'), shot('a2', 'right', 0.5, '07:00')],
      calibration: { zones: [] },
    };

    beforeEach(() => {
      vi.mocked(sliceFetchDeliveryAttemptsDay).mockReset().mockResolvedValue(DAY);
    });

    async function wholeTent(el: IrrigationDialog) {
      const root = await overviewRoot(el);
      const tent = root.querySelector('irrigation-whole-tent') as LitElement | null;
      await tent?.updateComplete;
      return tent;
    }

    it('shows the Pump card and Zones list, reading who spent the cap', async () => {
      const el = await mountZones([zoneOf('left', 'Left'), zoneOf('right', 'Right')], {
        irrigationSupply: {
          open_zone_id: 'left',
          claims: [{ zone_id: 'right', due_at: '2026-12-04T09:10:00+01:00', source: 'steering' }],
        },
        volumeDispensedToday: 2,
        cyclesToday: 2,
      });
      expect(sliceFetchDeliveryAttemptsDay).toHaveBeenCalledWith('gs1');
      await vi.waitFor(async () => {
        const tent = (await wholeTent(el))!.shadowRoot!;
        expect(normalize(tent.querySelector('[data-pump="state"]')?.textContent)).toBe(
          'Watering Left'
        );
        expect(normalize(tent.querySelector('[data-pump="next"]')?.textContent)).toContain(
          'Next: Right · due'
        );
        expect(
          [...tent.querySelectorAll('button.zone-row')].map((row) => normalize(row.textContent))
        ).toEqual([expect.stringContaining('1.5 L today'), expect.stringContaining('0.5 L today')]);
      });
    });

    it("opens a zone's scope from its row", async () => {
      const el = await mountZones([zoneOf('left', 'Left'), zoneOf('right', 'Right')]);
      const tent = (await wholeTent(el))!;
      tent.shadowRoot!.querySelector<HTMLButtonElement>('button[data-zone="right"]')!.click();
      await el.updateComplete;
      expect(await wholeTent(el)).toBeNull();
      expect(normalize((await zonePanel(el)).querySelector('.zone-card')?.textContent)).toContain(
        'Right'
      );
    });

    it('reads the day again only when a new charge lands', async () => {
      const el = await mountZones([zoneOf('left', 'Left'), zoneOf('right', 'Right')]);
      expect(sliceFetchDeliveryAttemptsDay).toHaveBeenCalledTimes(1);
      el.device = { ...el.device!, name: 'Renamed, totals unchanged' };
      await el.updateComplete;
      expect(sliceFetchDeliveryAttemptsDay).toHaveBeenCalledTimes(1);
      el.device = { ...el.device!, cyclesToday: 1, volumeDispensedToday: 0.4 };
      await el.updateComplete;
      expect(sliceFetchDeliveryAttemptsDay).toHaveBeenCalledTimes(2);
    });

    it("says nothing about the day rather than yesterday's, when the read after midnight fails", async () => {
      const el = await mountZones([zoneOf('left', 'Left'), zoneOf('right', 'Right')], {
        volumeDispensedToday: 2,
        cyclesToday: 2,
      });
      const rows = async () =>
        [...(await wholeTent(el))!.shadowRoot!.querySelectorAll('button.zone-row')].map((row) =>
          normalize(row.textContent)
        );
      await vi.waitFor(async () => expect((await rows())[0]).toContain('1.5 L today'));
      vi.mocked(sliceFetchDeliveryAttemptsDay).mockRejectedValueOnce(new Error('offline'));
      // Midnight: the totals start again from nothing.
      el.device = { ...el.device!, cyclesToday: 0, volumeDispensedToday: 0 };
      await el.updateComplete;
      await vi.waitFor(async () => expect((await rows())[0]).toContain('— today'));
    });

    it('is absent, and reads nothing, with a single zone', async () => {
      const el = await mountZones([zoneOf('left', '')]);
      expect(await wholeTent(el)).toBeNull();
      expect(sliceFetchDeliveryAttemptsDay).not.toHaveBeenCalled();
    });

    it('reads the day again when the supply opens or queues a zone', async () => {
      const el = await mountZones([zoneOf('left', 'Left'), zoneOf('right', 'Right')]);
      expect(sliceFetchDeliveryAttemptsDay).toHaveBeenCalledTimes(1);
      el.device = {
        ...el.device!,
        irrigationSupply: {
          open_zone_id: 'left',
          claims: [{ zone_id: 'right', due_at: '2026-12-04T09:10:00+01:00', source: 'steering' }],
        },
      };
      await el.updateComplete;
      expect(sliceFetchDeliveryAttemptsDay).toHaveBeenCalledTimes(2);
    });
  });

  describe('calibration', () => {
    const CALIBRATION = {
      zones: [
        {
          zone_id: 'left',
          stage: 'verified',
          evidence_count: 5,
          median_ratio: 1,
          meter: 'sensor.m',
        },
        {
          zone_id: 'right',
          stage: 'disputed',
          evidence_count: 6,
          median_ratio: 1.3,
          meter: 'sensor.m',
        },
      ],
      tank_pump_disagreement: { state: 'clear', raised_on: null, message: null, days: [] },
      unattributed_flow: [],
    };

    async function calibrationCard(el: IrrigationDialog) {
      const card = (await overviewRoot(el)).querySelector('irrigation-calibration') as LitElement;
      await card?.updateComplete;
      return card?.shadowRoot?.querySelector('[data-card="calibration"]') ?? null;
    }

    it('shows the growspace calibration on Whole tent, and the stage on a zone card', async () => {
      const el = await mountZones([zoneOf('left', 'Left'), zoneOf('right', 'Right')], {
        calibration: CALIBRATION,
      });
      expect(normalize((await calibrationCard(el))?.textContent)).toContain(
        'Right Disputed · 6 samples'
      );

      // Whole tent · Left · Right
      (await scopeControl(el))!.shadowRoot!.querySelectorAll('button')[2].click();
      await el.updateComplete;
      expect(await calibrationCard(el)).toBeNull();
      expect(normalize((await zonePanel(el)).querySelector('.zone-card')?.textContent)).toContain(
        'Disputed · 6 samples'
      );
    });

    it('shows no calibration card for a backend without the block', async () => {
      const el = await mountZones([zoneOf('left', 'Left'), zoneOf('right', 'Right')]);
      expect(await calibrationCard(el)).toBeNull();
    });
  });

  describe('day timeline', () => {
    const DAY = {
      growspace_id: 'gs1',
      date: '2026-12-04',
      starts_at: '2026-12-04T00:00:00+01:00',
      ends_at: '2026-12-05T00:00:00+01:00',
      attempts: [] as DeliveryAttemptsDay['attempts'],
      calibration: { zones: [] },
    } satisfies DeliveryAttemptsDay;

    async function timelineRoot(el: IrrigationDialog) {
      const timeline = (await overviewRoot(el)).querySelector(
        'irrigation-day-timeline'
      ) as LitElement | null;
      await timeline?.updateComplete;
      return timeline?.shadowRoot ?? null;
    }

    const dayOf = (...attempts: DeliveryAttemptsDay['attempts']): DeliveryAttemptsDay => ({
      ...DAY,
      attempts,
    });

    beforeEach(() => {
      vi.mocked(sliceFetchDeliveryAttemptsDay)
        .mockReset()
        .mockResolvedValue(
          dayOf(shot('a1', 'left', 1.5, '06:00'), shot('a2', 'right', 0.5, '07:00'))
        );
    });

    it('draws a lane per zone and the cap lane on Whole tent, saying who spent the cap', async () => {
      const el = await mountZones([zoneOf('left', 'Left'), zoneOf('right', 'Right')]);
      await vi.waitFor(async () => {
        const root = (await timelineRoot(el))!;
        expect(
          [...root.querySelectorAll('[data-lane]')].map((l) => l.getAttribute('data-lane'))
        ).toEqual(['left', 'right', 'cap']);
        expect(normalize(root.querySelector('[data-timeline="caption"]')?.textContent)).toBe(
          'Cap so far: Left 1.5 L · Right 0.5 L'
        );
      });
    });

    it('details the attempt a mark selects, and clears it on another scope', async () => {
      const el = await mountZones([zoneOf('left', 'Left'), zoneOf('right', 'Right')]);
      await vi.waitFor(async () =>
        expect((await timelineRoot(el))!.querySelector('[data-mark="a2"]')).not.toBeNull()
      );
      (await timelineRoot(el))!.querySelector<HTMLButtonElement>('[data-mark="a2"]')!.click();
      await el.updateComplete;
      const caption = async () =>
        normalize(
          (await timelineRoot(el))!.querySelector('[data-timeline="caption"]')?.textContent
        );
      // The time is the runner's local clock; the zone and kind are not.
      expect(await caption()).toMatch(/^Right · .+ · steering shot · Delivered/);
      expect(await caption()).toContain('Planned 60 s at 25 mL/s (1.5 L)');

      (await scopeControl(el))!.shadowRoot!.querySelectorAll('button')[2].click();
      await el.updateComplete;
      const root = (await timelineRoot(el))!;
      expect(
        [...root.querySelectorAll('[data-lane]')].map((l) => l.getAttribute('data-lane'))
      ).toEqual(['right', 'cap']);
      expect(await caption()).toBe('Cap so far: Left 1.5 L · Right 0.5 L');
      expect(root.querySelectorAll('[data-shot]')).toHaveLength(1);
    });

    it('is absent with a single zone', async () => {
      const el = await mountZones([zoneOf('left', '')]);
      expect(await timelineRoot(el)).toBeNull();
    });
  });

  it('reports a layout revision conflict and merges nothing', async () => {
    const { WSError } = await import('../services/errors');
    vi.mocked(sliceTurnOnZoneReplay).mockRejectedValueOnce(new WSError('conflict', 'stale'));
    const el = await mountZones([zoneOf('left', 'Left'), zoneOf('right', 'Right', HOLDING)]);
    (await zonePanel(el)).querySelector<HTMLButtonElement>('button.replay-link')!.click();
    await vi.waitFor(() =>
      expect(normalize(el.shadowRoot!.querySelector('.toast-message')?.textContent)).toBe(
        'The zones changed since this dialog loaded. Reload and try again.'
      )
    );
  });
});
