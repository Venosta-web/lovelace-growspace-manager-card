import { describe, expect, it } from 'vitest';
import {
  describeStageRequirement,
  stageRequirementProblem,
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
    expect(stageRequirementProblem({ ...requirement, min_age: -1, max_age: null })).toBe(
      'Stage ages are whole numbers from 0.'
    );
    expect(stageRequirementProblem({ ...requirement, min_age: 1.5, max_age: null })).toBe(
      'Stage ages are whole numbers from 0.'
    );
    expect(stageRequirementProblem({ ...requirement, min_age: 8, max_age: 8 })).toBeUndefined();
  });
});
