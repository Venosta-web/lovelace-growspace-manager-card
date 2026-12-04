import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getSupplementalLights,
  saveExternalMainLightSchedule,
  saveSupplementalLight,
  type SupplementalLightSchedule,
} from '../../src/slices/growspace/supplemental-lights';
import '../../src/dialogs/config-dialog';
import { ConfigTab } from '../../src/constants';
import type { HomeAssistant } from 'custom-card-helpers';
import { createGrowspaceDevice } from '../../src/services/types';
import type { SupplementalLightsEditor } from '../../src/features/config/components/supplemental-lights-editor';

vi.mock('../../src/slices/growspace/supplemental-lights', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../src/slices/growspace/supplemental-lights')>()),
  getSupplementalLights: vi.fn(),
  saveSupplementalLight: vi.fn(),
  saveExternalMainLightSchedule: vi.fn(),
}));

const schedule: SupplementalLightSchedule = {
  cycle: { start_minute: 20 * 60, duration_minutes: 12 * 60 },
  lights: [
    {
      light: {
        entity_id: 'switch.side',
        enabled: true,
        windows: [
          {
            start: { anchor: 'lights_on', offset_minutes: 60 },
            end: { anchor: 'lights_off', offset_minutes: -60 },
          },
        ],
      },
      state: 'on',
      active: true,
      window: { start: '21:00', end: '07:00' },
      reason: null,
      warnings: [],
    },
  ],
};

afterEach(() => {
  document.body.replaceChildren();
  vi.resetAllMocks();
});

async function mount(
  hass: Partial<HomeAssistant> & { entities?: unknown } = {},
  status: SupplementalLightSchedule = schedule
) {
  vi.mocked(getSupplementalLights).mockResolvedValue(status);
  const dialog = document.createElement('config-dialog');
  dialog.hass = {
    states: {},
    services: {},
    user: { is_admin: true },
    ...hass,
  } as HomeAssistant;
  dialog.growspaceId = 'tent';
  dialog.devices = [createGrowspaceDevice({ deviceId: 'tent', name: 'Tent' })];
  dialog.growspaceOptions = { tent: 'Tent' };
  dialog.initialTab = ConfigTab.GROWLIGHT;
  dialog.open = true;
  document.body.append(dialog);
  await dialog.updateComplete;
  const editor = dialog.shadowRoot!.querySelector('supplemental-lights-editor')!;
  await vi.waitFor(() => expect(editor.shadowRoot?.textContent).toContain('Reported on'));
  return { editor, dialog };
}

function button(editor: SupplementalLightsEditor, label: string) {
  const match = [...editor.shadowRoot!.querySelectorAll('button')].find(
    (item) => item.textContent?.trim() === label
  );
  if (!match) throw new Error(`Missing button ${label}`);
  return match;
}

describe('Supplemental Lights editor', () => {
  it('gates a light on a stage and inclusive age bounds', async () => {
    const { editor } = await mount();
    button(editor, 'Edit').click();
    await vi.waitFor(() => expect(editor.edit).toBeDefined());
    const root = editor.shadowRoot!;
    const stage = root.querySelector<HTMLSelectElement>('select[name="stage-requirement"]')!;
    stage.value = 'flower';
    stage.dispatchEvent(new Event('change'));
    await vi.waitFor(() =>
      expect(root.querySelector('select[name="stage-age-unit"]')).not.toBeNull()
    );
    expect(root.textContent).toContain(
      'Day 0 is the day the stage started; week 1 covers days 1–7.'
    );

    const unit = root.querySelector<HTMLSelectElement>('select[name="stage-age-unit"]')!;
    unit.value = 'weeks';
    unit.dispatchEvent(new Event('change'));
    await vi.waitFor(() => expect(editor.edit?.light.stage_requirement?.unit).toBe('weeks'));
    const age = async (name: string, value: string) => {
      const input = root.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      await vi.waitFor(() =>
        expect(
          editor.edit?.light.stage_requirement?.[name === 'stage-min-age' ? 'min_age' : 'max_age']
        ).toBe(Number(value))
      );
    };
    await age('stage-min-age', '6');
    await age('stage-max-age', '2');
    await vi.waitFor(() =>
      expect(root.textContent).toContain('The minimum stage age must not exceed the maximum.')
    );
    expect(button(editor, 'Save Supplemental Light').disabled).toBe(true);

    await age('stage-min-age', '2');
    await vi.waitFor(() => expect(button(editor, 'Save Supplemental Light').disabled).toBe(false));
    vi.mocked(saveSupplementalLight).mockResolvedValue({ release_required: null });
    button(editor, 'Save Supplemental Light').click();
    expect(saveSupplementalLight).toHaveBeenCalledWith(
      'tent',
      'switch.side',
      {
        ...schedule.lights[0].light,
        stage_requirement: { stage: 'flower', unit: 'weeks', min_age: 2, max_age: 2 },
      },
      false
    );
  });

  it('shows the requirement and why the light is not eligible', async () => {
    const light = schedule.lights[0];
    vi.mocked(getSupplementalLights).mockResolvedValue({
      ...schedule,
      lights: [
        {
          ...light,
          light: {
            ...light.light,
            stage_requirement: { stage: 'flower', unit: 'days', min_age: 7, max_age: 21 },
          },
          active: false,
          in_window: true,
          state: 'off',
          reason: 'Plant at row 1, col 3 is on flower day 6; this light requires flower days 7–21.',
        },
      ],
    });
    const dialog = document.createElement('config-dialog');
    dialog.hass = {
      states: {},
      services: {},
      user: { is_admin: true },
    } as unknown as HomeAssistant;
    dialog.growspaceId = 'tent';
    dialog.devices = [createGrowspaceDevice({ deviceId: 'tent', name: 'Tent' })];
    dialog.growspaceOptions = { tent: 'Tent' };
    dialog.initialTab = ConfigTab.GROWLIGHT;
    dialog.open = true;
    document.body.append(dialog);
    await dialog.updateComplete;
    const editor = dialog.shadowRoot!.querySelector('supplemental-lights-editor')!;
    await vi.waitFor(() => expect(editor.shadowRoot?.textContent).toContain('Reported off'));
    const text = editor.shadowRoot!.textContent!;
    expect(text).toContain('Requires flower days 7–21');
    expect(text).toContain('Plant at row 1, col 3 is on flower day 6');
    expect(text).toMatch(/Current window ·\s+21:00–07:00 · held off/);
    expect(text).not.toContain('Next window');

    button(editor, 'Edit').click();
    await vi.waitFor(() =>
      expect(
        editor.shadowRoot!.querySelector<HTMLInputElement>('input[name="stage-min-age"]')?.value
      ).toBe('7')
    );
    // The stage options render after the select binds its value, so a saved
    // requirement must still preselect its stage when reopened.
    expect(
      editor.shadowRoot!.querySelector<HTMLSelectElement>('select[name="stage-requirement"]')!.value
    ).toBe('flower');
  });

  it("never offers Growspace Manager's own switches as an output", async () => {
    const state = (entity_id: string) => ({
      entity_id,
      state: 'off',
      attributes: {},
      last_changed: '',
      last_updated: '',
      context: { id: '', user_id: null },
    });
    const { editor } = await mount({
      states: {
        'switch.relay': state('switch.relay'),
        'switch.tent_automation': state('switch.tent_automation'),
      },
      entities: { 'switch.tent_automation': { platform: 'growspace_manager' } },
    });

    expect(editor.entityOptions).toEqual(['switch.relay']);
  });

  it('previews both endpoints of a window crossing local midnight and saves multiple windows', async () => {
    const { editor } = await mount();
    expect(editor.shadowRoot?.textContent).toMatch(/Current window ·\s+21:00–07:00/);
    button(editor, 'Edit').click();
    await vi.waitFor(() => expect(editor.edit).toBeDefined());
    expect(editor.shadowRoot?.textContent).toContain('21:00–07:00 next day');
    button(editor, 'Add window').click();
    await vi.waitFor(() => expect(editor.edit?.light.windows).toHaveLength(2));
    vi.mocked(saveSupplementalLight).mockResolvedValue({ release_required: null });
    button(editor, 'Save Supplemental Light').click();
    expect(saveSupplementalLight).toHaveBeenCalledWith(
      'tent',
      'switch.side',
      {
        ...schedule.lights[0].light,
        windows: [
          ...schedule.lights[0].light.windows,
          {
            start: { anchor: 'lights_on', offset_minutes: 0 },
            end: { anchor: 'lights_off', offset_minutes: 0 },
          },
        ],
      },
      false
    );
  });

  it('retries a blocked release only after the explicit action', async () => {
    const { editor } = await mount();
    vi.mocked(saveSupplementalLight)
      .mockResolvedValueOnce({
        release_required: { entity_id: 'switch.side', reason: 'Output is unavailable.' },
      })
      .mockResolvedValueOnce({ release_required: null });
    button(editor, 'Edit').click();
    await vi.waitFor(() => expect(editor.edit).toBeDefined());
    button(editor, 'Delete assignment').click();
    await vi.waitFor(() =>
      expect(editor.shadowRoot?.textContent).toContain('Output is unavailable.')
    );
    expect(saveSupplementalLight).toHaveBeenCalledExactlyOnceWith(
      'tent',
      'switch.side',
      undefined,
      false
    );
    button(editor, 'Release anyway').click();
    expect(saveSupplementalLight).toHaveBeenLastCalledWith('tent', 'switch.side', undefined, true);
  });
  it('holds an unsaved edit when the grower requests another tab', async () => {
    const { dialog, editor } = await mount();
    button(editor, 'Edit').click();
    await vi.waitFor(() => expect(editor.edit).toBeDefined());
    dialog.shadowRoot!.querySelector<HTMLButtonElement>('[data-tab="sensors"]')!.click();
    await dialog.updateComplete;
    expect(dialog.currentTab).toBe(ConfigTab.GROWLIGHT);
    expect(dialog.shadowRoot?.textContent).toMatch(/Discard your unsaved changes/i);
  });

  describe('planned times of an externally timed main light', () => {
    const timed: SupplementalLightSchedule = {
      ...schedule,
      main_light_managed: false,
      external_main_light_schedule: { lights_on_time: '20:00', lights_off_time: '08:00' },
    };

    function timeInput(editor: SupplementalLightsEditor, label: string) {
      const match = [...editor.shadowRoot!.querySelectorAll('label')].find((item) =>
        item.textContent?.includes(label)
      );
      const input = match?.querySelector('input');
      if (!input) throw new Error(`Missing input ${label}`);
      return input;
    }

    function setTime(input: HTMLInputElement, value: string) {
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
    }

    it('shows the saved plan as a cycle crossing midnight and saves an edit', async () => {
      const { editor } = await mount({}, timed);
      expect(editor.shadowRoot?.textContent).toMatch(
        /Planned main-light cycle · 20:00–08:00 next day/
      );
      button(editor, 'Edit planned times').click();
      await vi.waitFor(() => expect(editor.externalScheduleEdit).toBeDefined());
      setTime(timeInput(editor, 'Planned main lights-on'), '19:30');
      await vi.waitFor(() =>
        expect(editor.externalScheduleEdit?.schedule.lights_on_time).toBe('19:30')
      );
      setTime(timeInput(editor, 'Planned main lights-off'), '07:30');
      await vi.waitFor(() =>
        expect(editor.externalScheduleEdit?.schedule).toEqual({
          lights_on_time: '19:30',
          lights_off_time: '07:30',
        })
      );
      expect(editor.shadowRoot?.textContent).toContain('19:30–07:30 next day');
      vi.mocked(saveExternalMainLightSchedule).mockResolvedValue(null);
      button(editor, 'Save planned times').click();
      expect(saveExternalMainLightSchedule).toHaveBeenCalledExactlyOnceWith('tent', {
        lights_on_time: '19:30',
        lights_off_time: '07:30',
      });
      await vi.waitFor(() => expect(editor.externalScheduleEdit).toBeUndefined());
      expect(getSupplementalLights).toHaveBeenCalledTimes(2);
    });

    it('refuses equal times before saving and can clear the plan', async () => {
      const { editor } = await mount({}, timed);
      button(editor, 'Edit planned times').click();
      await vi.waitFor(() => expect(editor.externalScheduleEdit).toBeDefined());
      setTime(timeInput(editor, 'Planned main lights-off'), '20:00');
      await vi.waitFor(() =>
        expect(editor.shadowRoot?.textContent).toContain('Lights-off must differ from lights-on.')
      );
      expect(button(editor, 'Save planned times').disabled).toBe(true);
      vi.mocked(saveExternalMainLightSchedule).mockResolvedValue(null);
      button(editor, 'Clear planned times').click();
      expect(saveExternalMainLightSchedule).toHaveBeenCalledExactlyOnceWith('tent', null);
    });

    it('holds unsaved planned times when the grower requests another tab', async () => {
      const { dialog, editor } = await mount({}, timed);
      button(editor, 'Edit planned times').click();
      await vi.waitFor(() => expect(editor.externalScheduleEdit).toBeDefined());
      dialog.shadowRoot!.querySelector<HTMLButtonElement>('[data-tab="sensors"]')!.click();
      await dialog.updateComplete;
      expect(dialog.currentTab).toBe(ConfigTab.GROWLIGHT);
      expect(dialog.shadowRoot?.textContent).toMatch(/Discard your unsaved changes/i);
    });

    it('keeps the edit open with the reason when the save is refused', async () => {
      const { editor } = await mount({}, { ...timed, external_main_light_schedule: null });
      button(editor, 'Set planned times').click();
      await vi.waitFor(() => expect(editor.externalScheduleEdit).toBeDefined());
      vi.mocked(saveExternalMainLightSchedule).mockRejectedValue(new Error('Disk full'));
      button(editor, 'Save planned times').click();
      await vi.waitFor(() => expect(editor.shadowRoot?.textContent).toContain('Disk full'));
      expect(editor.externalScheduleEdit?.saving).toBeFalsy();
    });

    it('says the managed schedule supplies the anchors when it controls the main light', async () => {
      const { editor } = await mount({}, { ...timed, main_light_managed: true });
      expect(editor.shadowRoot?.textContent).toMatch(
        /Windows follow the managed main-light\s+schedule\./
      );
      expect(editor.shadowRoot?.textContent).toContain('kept for when');
      expect(
        [...editor.shadowRoot!.querySelectorAll('button')].some((item) =>
          item.textContent?.includes('planned times')
        )
      ).toBe(false);
    });
  });
});
