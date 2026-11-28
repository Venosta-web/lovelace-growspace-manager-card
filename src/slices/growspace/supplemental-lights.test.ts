import { describe, expect, it } from 'vitest';
import { supplementalOutputOptions } from './supplemental-lights';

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
