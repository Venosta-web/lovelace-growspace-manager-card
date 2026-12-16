import { describe, it, expect } from 'vitest';
import { atom } from 'nanostores';
import {
  createZoneScopeViewModel,
  createZoneText,
  deriveZoneBanner,
  deriveZoneHeadline,
  type ZoneText,
} from './zone-scope.viewmodel';
import { createGrowspaceDevice } from '../../../services/types';
import type {
  GrowspaceDevice,
  IrrigationRecipe,
  SerializedIrrigationSupply,
  SerializedIrrigationZone,
} from '../../../services/types';

const IDLE_SUPPLY: SerializedIrrigationSupply = { open_zone_id: null, claims: [] };

// Deterministic formatting: the real dialog formats with the HA locale.
const TEXT: ZoneText = {
  label: (entityId, name) => name ?? entityId,
  time: (iso) => iso.slice(11, 16),
  day: (isoDate) => `day ${isoDate}`,
};

function zone(overrides: Partial<SerializedIrrigationZone> = {}): SerializedIrrigationZone {
  return {
    id: 'z1',
    name: 'Zone 1',
    order: 0,
    valves: ['switch.valve_1'],
    probes: [
      { entity_id: 'sensor.teros_a', quantity: 'moisture', role: 'control', name: 'TEROS A' },
      { entity_id: 'sensor.teros_b', quantity: 'moisture', role: 'witness', name: 'TEROS B' },
    ],
    degraded_fallback: 'hold',
    irrigation_strategy: {
      enabled: true,
      lights_on_time: '06:00',
      p0_duration_minutes: 60,
      p2_stop_before_lights_off_minutes: 120,
      target_vwc_percent: 45,
      maintenance_dryback_percent: 3,
      shot_duration_seconds: 30,
      shot_interval_minutes: 30,
      auto_light_tracking: false,
      detected_lights_on_time: null,
    },
    vwc: 41.2,
    active_steering_phase: 'p2',
    degraded_control: null,
    witness_substitution: null,
    fallback: null,
    reference_day: null,
    replay_shots_left: [],
    state: 'ready',
    reasons: [],
    ...overrides,
  };
}

const degraded = (cause: string) => ({
  degraded_control: { cause, since: '2026-11-30T09:10:00+01:00' },
  vwc: null,
});
const substituting = {
  witness_substitution: {
    entity_id: 'sensor.teros_b',
    offset: 1.5,
    since: '2026-11-30T10:05:00+01:00',
  },
};
const replayShot = (at: string) => ({
  at,
  planned_s: 24,
  reference_day: '2026-11-28',
  reference_attempt_id: `a-${at}`,
});
const replaying = {
  ...degraded('stale'),
  degraded_fallback: 'replay' as const,
  reference_day: '2026-11-28',
  fallback: {
    reference_day: '2026-11-28',
    cause: 'sensor_stale',
    shots_left: [replayShot('2026-11-30T13:00:00+01:00'), replayShot('2026-11-30T14:00:00+01:00')],
  },
  state: 'fallback',
};
const queued = (zoneId = 'z1'): SerializedIrrigationSupply => ({
  open_zone_id: null,
  claims: [{ zone_id: zoneId, due_at: '2026-11-30T11:00:00+01:00', source: 'steering' }],
});
const watering = (zoneId = 'z1'): SerializedIrrigationSupply => ({
  open_zone_id: zoneId,
  claims: [],
});

describe('deriveZoneHeadline – precedence', () => {
  it('reads an untroubled, idle zone as steering, with no glyph', () => {
    expect(deriveZoneHeadline(zone(), IDLE_SUPPLY)).toMatchObject({
      kind: 'steering',
      glyph: null,
    });
  });

  it('reads a zone waiting in the supply queue as queued, with ●', () => {
    expect(deriveZoneHeadline(zone(), queued())).toMatchObject({ kind: 'queued', glyph: '●' });
  });

  it('reads the zone the pump is serving as watering, ahead of queued', () => {
    const supply = { ...queued(), open_zone_id: 'z1' };
    expect(deriveZoneHeadline(zone(), supply)).toMatchObject({ kind: 'watering', glyph: '●' });
  });

  it("reads the zone's own running state as watering", () => {
    expect(deriveZoneHeadline(zone({ state: 'running' }), IDLE_SUPPLY).kind).toBe('watering');
  });

  it('reads a zone that is both queued and substituting as substituting, with ▲', () => {
    expect(deriveZoneHeadline(zone(substituting), queued())).toMatchObject({
      kind: 'substituting',
      glyph: '▲',
    });
  });

  it('reads substituting ahead of watering', () => {
    expect(deriveZoneHeadline(zone(substituting), watering()).kind).toBe('substituting');
  });

  it('reads a degraded zone with no replay as holding, ahead of everything else', () => {
    const z = zone({ ...degraded('stale'), ...substituting });
    expect(deriveZoneHeadline(z, watering())).toMatchObject({ kind: 'holding', glyph: '▲' });
  });

  it('reads an active Replay Fallback as replaying, ahead of queued', () => {
    expect(deriveZoneHeadline(zone(replaying), queued())).toMatchObject({
      kind: 'replaying',
      glyph: '▲',
    });
  });

  it('does not read a degraded probe as holding on a zone that does not steer on VWC', () => {
    const z = zone({
      ...degraded('unavailable'),
      irrigation_strategy: { ...zone().irrigation_strategy!, enabled: false },
    });
    expect(deriveZoneHeadline(z, IDLE_SUPPLY)).toEqual({
      kind: 'timed',
      label: 'Timed schedule',
      glyph: null,
      tone: null,
    });
    expect(deriveZoneBanner(z, IDLE_SUPPLY, TEXT)).toBeNull();
    expect(deriveZoneHeadline(z, watering(z.id)).kind).toBe('watering');
    expect(deriveZoneHeadline(z, queued(z.id)).kind).toBe('queued');
  });

  it.each([
    ['the daily volume cap', 'inhibited', 'cap_volume'],
    ['the daily cycle cap', 'inhibited', 'cap_cycles'],
    ['an operator hold', 'inhibited', 'automation_off'],
    ['a latched fault', 'fault', 'fault_off_unconfirmed:switch.pump'],
    ['the emergency stop', 'emergency_stop', 'emergency_stop'],
  ])('never stamps %s on the zone', (_case, state, code) => {
    const z = zone({ state, reasons: [{ code, detail: 'growspace-wide', since: 'x' }] });
    expect(deriveZoneHeadline(z, IDLE_SUPPLY)).toMatchObject({ kind: 'steering', glyph: null });
  });

  it('still reads a replaying zone as replaying while the growspace is capped', () => {
    const z = zone({
      ...replaying,
      state: 'inhibited',
      reasons: [{ code: 'cap_volume', detail: 'cap', since: 'x' }],
    });
    expect(deriveZoneHeadline(z, IDLE_SUPPLY).kind).toBe('replaying');
  });

  it('reads a zone from an older backend (no runtime facts) as steering', () => {
    expect(deriveZoneHeadline({ id: 'z1', name: '' }, undefined).kind).toBe('steering');
  });
});

describe('deriveZoneBanner – one sentence per troubled zone', () => {
  it('has no banner for a steering, watering or queued zone', () => {
    expect(deriveZoneBanner(zone(), IDLE_SUPPLY, TEXT)).toBeNull();
    expect(deriveZoneBanner(zone(), watering(), TEXT)).toBeNull();
    expect(deriveZoneBanner(zone(), queued(), TEXT)).toBeNull();
  });

  it('says since when a holding zone has had no trustworthy probe', () => {
    const banner = deriveZoneBanner(zone(degraded('stale')), IDLE_SUPPLY, TEXT)!;
    expect(banner.tone).toBe('error');
    expect(banner.sentence).toBe(
      'No trustworthy probe since 09:10 — holding, with no VWC shots until it recovers; ' +
        'no clean day to replay yet.'
    );
  });

  it('offers replay on a holding zone, naming the Reference Day at 80%', () => {
    const z = zone({ ...degraded('stale'), reference_day: '2026-11-28' });
    const banner = deriveZoneBanner(z, IDLE_SUPPLY, TEXT)!;
    expect(banner.replay).toEqual({
      zoneId: 'z1',
      label: 'Turn on replay to repeat day 2026-11-28 at 80%',
    });
  });

  it('offers no replay link when there is no Reference Day to repeat', () => {
    const banner = deriveZoneBanner(zone(degraded('stale')), IDLE_SUPPLY, TEXT)!;
    expect(banner.replay).toBeNull();
    expect(banner.sentence).toContain('no clean day to replay yet');
  });

  it('offers no replay link on a zone already set to replay', () => {
    const z = zone({
      ...degraded('stale'),
      degraded_fallback: 'replay',
      reference_day: '2026-11-28',
    });
    const banner = deriveZoneBanner(z, IDLE_SUPPLY, TEXT)!;
    expect(banner.replay).toBeNull();
    expect(banner.sentence).toContain('replay will repeat day 2026-11-28 at 80%');
  });

  it('names both the probe and the emitter for probe_unresponsive', () => {
    const z = zone({ ...degraded('probe_unresponsive'), reference_day: '2026-11-28' });
    const banner = deriveZoneBanner(z, IDLE_SUPPLY, TEXT)!;
    expect(banner.title).toBe('Probe not responding');
    expect(banner.sentence).toBe(
      'VWC on TEROS A stayed flat through 3 shots — holding; check TEROS A is in the pot ' +
        'and the emitter on switch.valve_1 is dripping.'
    );
    expect(banner.replay?.label).toBe('Turn on replay to repeat day 2026-11-28 at 80%');
  });

  it('counts the replay shots left before P2 stop', () => {
    const banner = deriveZoneBanner(zone(replaying), IDLE_SUPPLY, TEXT)!;
    expect(banner.tone).toBe('warning');
    expect(banner.title).toBe('Probe stopped reporting');
    expect(banner.sentence).toBe(
      'Replaying day 2026-11-28’s shots at 80% since 09:10 — 2 left before P2 stop.'
    );
    expect(banner.replay).toBeNull();
  });

  it('still names the probe and the emitter while replaying a probe_unresponsive episode', () => {
    const z = zone({
      ...replaying,
      degraded_control: { cause: 'probe_unresponsive', since: '2026-11-30T09:10:00+01:00' },
    });
    const banner = deriveZoneBanner(z, IDLE_SUPPLY, TEXT)!;
    expect(banner.title).toBe('Probe not responding');
    expect(banner.sentence).toBe(
      'Replaying day 2026-11-28’s shots at 80% since 09:10 — 2 left before P2 stop; ' +
        'check TEROS A is in the pot and the emitter on switch.valve_1 is dripping.'
    );
  });

  it('names the substituting witness, its offset, and that learning is paused', () => {
    const banner = deriveZoneBanner(zone(substituting), queued(), TEXT)!;
    expect(banner.title).toBe('Steering on witness');
    expect(banner.sentence).toBe(
      'TEROS A cannot be trusted, so the zone has steered on witness TEROS B ' +
        '(offset +1.5 pts) since 10:05 — learning paused.'
    );
  });
});

function device(zones: SerializedIrrigationZone[], extra: Partial<GrowspaceDevice> = {}) {
  return createGrowspaceDevice({
    deviceId: 'gs1',
    name: 'Tent',
    irrigationZones: zones,
    irrigationSupply: IDLE_SUPPLY,
    ...extra,
  });
}

function vm(d: GrowspaceDevice | undefined, scope: string | null = null) {
  return createZoneScopeViewModel(
    atom<GrowspaceDevice | undefined>(d),
    atom<string | null>(scope),
    TEXT
  ).get();
}

const z2 = (overrides: Partial<SerializedIrrigationZone> = {}) =>
  zone({ id: 'z2', name: 'Zone 2', order: 1, ...overrides });

describe('createZoneScopeViewModel – single zone', () => {
  it('shows no scope control and no banner on an untroubled single zone', () => {
    const v = vm(device([zone({ name: '' })]));
    expect(v.visible).toBe(false);
    expect(v.hidesGrowspaceDiagnostics).toBe(false);
    expect(v.banners).toEqual([]);
    expect(v.statusCard).toBeNull();
  });

  it('shows the probe_unresponsive banner, the one new thing a single zone can meet', () => {
    const v = vm(device([zone({ name: '', ...degraded('probe_unresponsive') })]));
    expect(v.visible).toBe(false);
    expect(v.banners.map((b) => b.title)).toEqual(['Probe not responding']);
  });

  it('keeps that banner while a single zone replays a probe_unresponsive episode', () => {
    const z = zone({
      name: '',
      ...replaying,
      degraded_control: { cause: 'probe_unresponsive', since: '2026-11-30T09:10:00+01:00' },
    });
    expect(vm(device([z])).banners).toHaveLength(1);
  });

  it('shows nothing new for any other degraded cause on a single zone', () => {
    expect(vm(device([zone({ name: '', ...degraded('stale') })])).banners).toEqual([]);
    expect(vm(device([zone({ name: '', ...substituting })])).banners).toEqual([]);
  });

  it('ignores a stale zone scope once only one zone is left', () => {
    const v = vm(device([zone({ name: '' })]), 'z2');
    expect(v.selected).toBeNull();
    expect(v.statusCard).toBeNull();
  });

  it('owns the probe banners once the zones carry their runtime facts', () => {
    // The safety chip's probe_unresponsive banner would otherwise say it twice.
    expect(vm(device([zone({ name: '' })])).ownsProbeBanners).toBe(true);
  });

  it('leaves probe banners to the safety chip on a backend without zone runtime facts', () => {
    expect(vm(device([{ id: 'z1', name: '' }])).ownsProbeBanners).toBe(false);
    expect(vm(undefined).ownsProbeBanners).toBe(false);
  });

  it('shows nothing for a device without zones', () => {
    expect(vm(device([])).visible).toBe(false);
    expect(vm(undefined).banners).toEqual([]);
  });
});

describe('createZoneScopeViewModel – two or more zones', () => {
  it('offers Whole tent then each zone in order, with a colour and a glyph', () => {
    const v = vm(device([z2(substituting), zone()], { irrigationSupply: queued('z1') }));
    expect(v.visible).toBe(true);
    expect(v.options.map((o) => [o.id, o.label, o.glyph])).toEqual([
      [null, 'Whole tent', null],
      ['z1', 'Zone 1', '●'],
      ['z2', 'Zone 2', '▲'],
    ]);
    expect(v.options[1].color).not.toBe(v.options[2].color);
    expect(v.options[1].color).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('names an unnamed zone by its position', () => {
    const v = vm(device([zone({ name: '' }), z2({ name: '' })]));
    expect(v.options.slice(1).map((o) => o.label)).toEqual(['Zone 1', 'Zone 2']);
  });

  it('carries one banner per troubled zone on Whole tent, each naming its zone', () => {
    const v = vm(device([zone(degraded('stale')), z2(substituting)]));
    expect(v.selected).toBeNull();
    expect(v.banners.map((b) => b.zoneName)).toEqual(['Zone 1', 'Zone 2']);
    expect(v.statusCard).toBeNull();
    expect(v.hidesGrowspaceDiagnostics).toBe(false);
  });

  it("carries only the chosen zone's banner and its status card in a zone's scope", () => {
    const v = vm(device([zone(degraded('stale')), z2(substituting)]), 'z2');
    expect(v.selected).toBe('z2');
    expect(v.banners.map((b) => b.zoneId)).toEqual(['z2']);
    expect(v.statusCard?.zoneId).toBe('z2');
    // The growspace diagnostics are the default zone's mirrors: another zone's.
    expect(v.hidesGrowspaceDiagnostics).toBe(true);
    expect(v.ownsProbeBanners).toBe(true);
  });

  it('falls back to Whole tent when the chosen zone has gone', () => {
    const v = vm(device([zone(), z2()]), 'z9');
    expect(v.selected).toBeNull();
  });
});

describe('createZoneScopeViewModel – the zone status card', () => {
  const recipe = { id: 'r1', name: 'Coco flower', revision: 4 } as IrrigationRecipe;
  const applied = (revision: number) =>
    ({ id: 'r1', revision, values: {} }) as unknown as SerializedIrrigationZone['applied_recipe'];

  function card(
    overrides: Partial<SerializedIrrigationZone>,
    extra: Partial<GrowspaceDevice> = {}
  ) {
    return vm(device([zone(), z2(overrides)], extra), 'z2').statusCard!;
  }

  it('shows phase, VWC with the probe it came from, and the target', () => {
    const c = card({});
    expect(c.zoneName).toBe('Zone 2');
    expect(c.headline.kind).toBe('steering');
    expect(c.phase).toBe('P2');
    expect(c.vwc).toBe('41.2%');
    expect(c.vwcSource).toBe('TEROS A');
    expect(c.target).toBe('45%');
  });

  it('names the witness when the VWC is a substitute', () => {
    const c = card({
      ...substituting,
      control_measurement: {
        value: 42,
        observed_at: null,
        cause: null,
        invalid_since: null,
        validity_window_seconds: null,
        probe: {
          entity_id: 'sensor.teros_b',
          quantity: 'moisture',
          role: 'witness',
          name: 'TEROS B',
        },
        substitute_for: 'sensor.teros_a',
      },
    });
    expect(c.vwcSource).toBe('TEROS B, standing in for TEROS A');
  });

  it('shows a dash for what it does not know', () => {
    const c = card({ vwc: null, active_steering_phase: null, irrigation_strategy: undefined });
    expect(c.vwc).toBe('—');
    expect(c.phase).toBe('—');
    expect(c.target).toBe('—');
  });

  it("reads the zone's Calibration Confidence off the growspace's calibration block", () => {
    const calibration = {
      zones: [
        { zone_id: 'z1', stage: 'verified', evidence_count: 5, median_ratio: 1, meter: null },
        { zone_id: 'z2', stage: 'disputed', evidence_count: 6, median_ratio: 1.3, meter: null },
      ],
    };
    expect(card({}, { calibration }).calibration).toBe('Disputed · 6 samples');
  });

  it('reports Calibration Confidence as not reported by a backend without it', () => {
    expect(card({}).calibration).toBe('Not reported');
    expect(card({}, { calibration: { zones: [] } }).calibration).toBe('Not reported');
  });

  it('names the recipe at its applied revision', () => {
    const c = card(
      { applied_recipe: applied(3), recipe_updated: false, applied_recipe_drifted: false },
      { irrigationRecipes: [recipe] }
    );
    expect(c.recipe).toEqual({
      name: 'Coco flower',
      revision: 3,
      updated: false,
      updatedTo: null,
      handTuned: false,
    });
  });

  it('says "Recipe updated to rev N" and flags hand-tuned drift', () => {
    const c = card(
      { applied_recipe: applied(3), recipe_updated: true, applied_recipe_drifted: true },
      { irrigationRecipes: [recipe] }
    );
    expect(c.recipe).toMatchObject({ updated: true, updatedTo: 4, handTuned: true });
  });

  it('still says the recipe was updated when the library no longer holds it', () => {
    const c = card({ applied_recipe: applied(3), recipe_updated: true });
    expect(c.recipe).toMatchObject({ name: 'r1', updatedTo: null, updated: true });
  });

  it('shows no recipe line when none was applied', () => {
    expect(card({ applied_recipe: null }).recipe).toBeNull();
  });
});

describe('createZoneText', () => {
  const hass = {
    language: 'en-GB',
    states: { 'sensor.teros_a': { attributes: { friendly_name: 'Left TEROS' } } },
  };
  const text = createZoneText(() => hass);

  it("prefers the zone's own name, then HA's friendly name, then the entity id", () => {
    expect(text.label('sensor.teros_a', 'Control')).toBe('Control');
    expect(text.label('sensor.teros_a')).toBe('Left TEROS');
    expect(text.label('sensor.unknown', null)).toBe('sensor.unknown');
  });

  it('reads a Reference Day as a local date, never shifted through UTC', () => {
    expect(text.day('2026-09-25')).toMatch(/^25 Sep/);
  });

  it('formats an instant as a wall-clock time', () => {
    const local = new Date(2026, 10, 30, 9, 10).toISOString();
    expect(text.time(local)).toBe('09:10');
  });
});
