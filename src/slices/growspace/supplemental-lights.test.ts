import { describe, expect, it } from 'vitest';
import {
  describeStageRequirement,
  onLevelProblem,
  resolveWindow,
  stageRequirementProblem,
  supplementalLightPayload,
  supplementalOutputOptions,
} from './supplemental-lights';

describe('supplementalOutputOptions', () => {
  it('never offers Growspace Manager controls as a Supplemental Light output', () => {
    const outputs = supplementalOutputOptions(
      ['light.bar', 'switch.tent_automation', 'switch.tent_irrigation_armed', 'switch.relay'],
      {
        'light.bar': { platform: 'hue' },
        'switch.tent_automation': { platform: 'growspace_manager' },
        'switch.tent_irrigation_armed': { platform: 'growspace_manager' },
      }
    );

    expect(outputs).toEqual(['light.bar', 'switch.relay']);
  });
});

describe('Stage Requirement wording', () => {
  const requirement = { stage: 'flower' as const, unit: 'days' as const };

  it('reads a requirement back the way the backend explains it', () => {
    expect(describeStageRequirement({ ...requirement, min_age: null, max_age: null })).toBe(
      'flower'
    );
    expect(describeStageRequirement({ ...requirement, min_age: 7, max_age: 21 })).toBe(
      'flower days 7–21'
    );
    expect(
      describeStageRequirement({ ...requirement, unit: 'weeks', min_age: 2, max_age: 2 })
    ).toBe('flower week 2');
    expect(describeStageRequirement({ ...requirement, min_age: 10, max_age: null })).toBe(
      'flower from day 10'
    );
    expect(
      describeStageRequirement({ ...requirement, unit: 'weeks', min_age: null, max_age: 3 })
    ).toBe('flower up to week 3');
  });

  it('refuses bounds that could never be met', () => {
    expect(stageRequirementProblem({ ...requirement, min_age: 9, max_age: 8 })).toBe(
      'The minimum stage age must not exceed the maximum.'
    );
    for (const age of [-1, 1.5, 3651]) {
      expect(stageRequirementProblem({ ...requirement, min_age: age, max_age: null })).toBe(
        'Stage ages are whole numbers from 0 to 3650.'
      );
    }
    expect(stageRequirementProblem({ ...requirement, min_age: 8, max_age: 8 })).toBeUndefined();
  });
});

describe('supplementalLightPayload', () => {
  const windows = [
    {
      start: { anchor: 'lights_on' as const, offset_minutes: 0 },
      end: { anchor: 'lights_off' as const, offset_minutes: 0 },
    },
  ];

  it('omits empty optional fields an older integration refuses', () => {
    expect(
      supplementalLightPayload({
        entity_id: 'switch.side',
        enabled: true,
        windows,
        stage_requirement: null,
        ac_infinity_port: null,
      })
    ).toEqual({ entity_id: 'switch.side', enabled: true, windows });
  });

  it('keeps the port controls of an AC Infinity port', () => {
    const port = { power_entity: 'number.port_power', on_level: 6 };
    expect(
      supplementalLightPayload({
        entity_id: 'select.port_mode',
        enabled: true,
        windows,
        ac_infinity_port: port,
      })
    ).toEqual({ entity_id: 'select.port_mode', enabled: true, windows, ac_infinity_port: port });
  });
});

describe('onLevelProblem', () => {
  it('accepts whole levels from 1 to 10 only', () => {
    for (const level of [0, 11, 2.5, Number.NaN]) {
      expect(onLevelProblem(level)).toBe('The on-level is a whole number from 1 to 10.');
    }
    expect(onLevelProblem(1)).toBeUndefined();
    expect(onLevelProblem(10)).toBeUndefined();
  });
});

describe('resolveWindow', () => {
  const cycle = { start_minute: 6 * 60, duration_minutes: 12 * 60 };
  type Endpoint = ['lights_on' | 'lights_off', number];
  const resolve = (start: Endpoint, end: Endpoint, allowed = true) =>
    resolveWindow(
      {
        start: { anchor: start[0], offset_minutes: start[1] },
        end: { anchor: end[0], offset_minutes: end[1] },
      },
      cycle,
      allowed
    );

  it.each<[Endpoint, Endpoint, string, string]>([
    [['lights_on', -60], ['lights_on', 30], '05:00–06:30', 'across main lights-on (06:00)'],
    [['lights_on', -60], ['lights_on', 0], '05:00–06:00', 'before main lights-on (06:00)'],
    [['lights_off', -30], ['lights_off', 60], '17:30–19:00', 'across main lights-off (18:00)'],
    [['lights_off', 0], ['lights_off', 60], '18:00–19:00', 'after main lights-off (18:00)'],
    [
      ['lights_on', -60],
      ['lights_off', 60],
      '05:00–19:00',
      'across main lights-on (06:00) and main lights-off (18:00)',
    ],
  ])('places %j–%j around its transition', (start, end, range, transition) => {
    expect(resolve(start, end)).toEqual({ range, transition });
  });

  it('refuses what the backend would skip', () => {
    expect(resolve(['lights_on', -60], ['lights_on', 30], false)?.problem).toBe(
      'Outside the main-light cycle.'
    );
    expect(resolve(['lights_on', -721], ['lights_on', 0])?.problem).toMatch(/previous/);
    expect(resolve(['lights_off', 0], ['lights_off', 721])?.problem).toMatch(/next/);
    expect(resolve(['lights_on', -720], ['lights_on', 721])?.problem).toMatch(/longer than a day/);
    expect(resolve(['lights_on', 30], ['lights_on', 30])?.problem).toBe('End must follow start.');
    expect(resolve(['lights_on', Number.NaN], ['lights_on', 30])).toBeUndefined();
  });

  it('leaves a window inside the cycle unremarked', () => {
    expect(resolve(['lights_on', 0], ['lights_off', 0], false)).toEqual({ range: '06:00–18:00' });
  });
});
