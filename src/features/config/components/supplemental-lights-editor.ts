import { css, html, LitElement, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { live } from 'lit/directives/live.js';
import { mdiWhiteBalanceSunny } from '@mdi/js';
import { dialogStyles } from '../../../styles/dialog.styles';
import {
  clockLabel,
  describeStageRequirement,
  onLevelProblem,
  resolveWindow,
  stageRequirementProblem,
  SUPPLEMENTAL_STAGES,
  type AcInfinityPortOutput,
  type ExternalMainLightSchedule,
  type ExternalMainLightScheduleEdit,
  type StageRequirement,
  type SupplementalLight,
  type SupplementalLightEdit,
  type SupplementalLightSchedule,
} from '../../../slices/growspace/supplemental-lights';
import type { SupplementalPortOption } from '../viewmodels/ac-infinity-port-resolver';
import '../../shared/ui/gm-entity-picker';
import './config-section-header';

type Endpoint = SupplementalLight['windows'][number]['start'];

const STAGE_LABELS: Record<StageRequirement['stage'], string> = {
  seedling: 'Seedling',
  clone: 'Clone',
  mother: 'Mother',
  veg: 'Veg',
  flower: 'Flower',
};

/** Where the lights-on crop steering follows comes from. */
const STEERING_SOURCES = {
  planned: 'planned main lights-on',
  detected: 'detected by a light sensor',
  configured: 'Lights On Time setting',
} satisfies Record<NonNullable<SupplementalLightSchedule['steering_lights_on']>['source'], string>;

const newWindow = (): SupplementalLight['windows'][number] => ({
  start: { anchor: 'lights_on', offset_minutes: 0 },
  end: { anchor: 'lights_off', offset_minutes: 0 },
});

const DAY_MINUTES = 1440;
/** A new port starts at full intensity, as a main AC Infinity light does. */
const DEFAULT_ON_LEVEL = 10;

function minuteOfDay(clock: string): number | undefined {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(clock);
  return match ? Number(match[1]) * 60 + Number(match[2]) : undefined;
}

/**
 * The cycle an External Main-Light Schedule spans: lights-on to the next
 * lights-off, crossing midnight when lights-off is earlier on the clock.
 */
function plannedCycle({ lights_on_time, lights_off_time }: ExternalMainLightSchedule): {
  text: string;
  valid: boolean;
} {
  const on = minuteOfDay(lights_on_time);
  const off = minuteOfDay(lights_off_time);
  if (on === undefined || off === undefined) {
    return { text: 'Enter both planned times.', valid: false };
  }
  const duration = (off - on + DAY_MINUTES) % DAY_MINUTES;
  if (!duration) return { text: 'Lights-off must differ from lights-on.', valid: false };
  return { text: `${clockLabel(on)}–${clockLabel(on + duration)}`, valid: true };
}

/** What the output reports, with the level a lit AC Infinity port reports. */
function reportedState(state: string, level: number | null | undefined): string {
  const lit = state === 'on' && typeof level === 'number';
  return `Reported ${state}${lit ? ` · level ${level}` : ''}`;
}

@customElement('supplemental-lights-editor')
export class SupplementalLightsEditor extends LitElement {
  @property({ attribute: false }) entityOptions: string[] = [];
  /** AC Infinity ports a light can drive; none hides the output-type choice. */
  @property({ attribute: false }) portOptions: SupplementalPortOption[] = [];
  @property({ attribute: false }) schedule?: SupplementalLightSchedule;
  @property({ attribute: false }) edit?: SupplementalLightEdit;
  @property({ attribute: false }) externalScheduleEdit?: ExternalMainLightScheduleEdit;
  @property({ attribute: false }) outsideCycleSaving = false;
  @property({ attribute: false }) outsideCycleError = '';
  @property({ attribute: false }) readError = '';
  @property({ attribute: false }) canEdit = true;

  static styles = [
    dialogStyles,
    css`
      :host {
        display: block;
      }
      .light-list,
      .edit,
      .window {
        display: grid;
        gap: 12px;
      }
      ul.light-list {
        padding: 0;
        margin: 0;
        list-style: none;
      }
      .light-row,
      .window,
      .release {
        padding-block: 12px;
        border-top: 1px solid var(--divider-color);
      }
      .light-heading,
      .actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px;
      }
      .light-heading strong {
        flex: 1;
        overflow-wrap: anywhere;
      }
      p {
        margin: 4px 0;
        overflow-wrap: anywhere;
      }
      .secondary {
        color: var(--secondary-text-color);
      }
      .endpoint {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 130px), 1fr));
        gap: 8px;
      }
      .requirement {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 130px), 1fr));
        gap: 8px;
      }
      .requirement label,
      .endpoint label,
      label.field {
        display: grid;
        gap: 4px;
      }
      .external-schedule,
      .outside-cycle {
        display: grid;
        gap: 8px;
        padding-block: 12px;
      }
      .endpoint input,
      .endpoint select,
      label.field select,
      .requirement input,
      .requirement select {
        min-width: 0;
        min-height: 44px;
        padding-inline: 8px;
        border: 1px solid var(--divider-color);
        border-radius: 8px;
        color: var(--primary-text-color);
        background: var(--card-background-color);
        font: inherit;
      }
      .window {
        min-width: 0;
        margin: 0;
        border: 0;
        border-top: 1px solid var(--divider-color);
        padding-inline: 0;
      }
      .window legend {
        padding: 0 8px 0 0;
        font-weight: 600;
      }
      .md3-button {
        min-height: 44px;
      }
    `,
  ];

  private _changeEdit(edit?: SupplementalLightEdit): void {
    this.dispatchEvent(
      new CustomEvent('supplemental-edit-changed', {
        detail: edit,
        bubbles: true,
        composed: true,
      })
    );
  }

  private _setLight(patch: Partial<SupplementalLight>): void {
    if (!this.edit || this.edit.saving) return;
    this._changeEdit({
      original: this.edit.original,
      light: { ...this.edit.light, ...patch },
    });
  }

  private _save(remove: boolean, releaseAnyway = false): void {
    this.dispatchEvent(
      new CustomEvent('supplemental-save-requested', {
        detail: { remove, releaseAnyway },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _changeExternalScheduleEdit(externalScheduleEdit?: ExternalMainLightScheduleEdit): void {
    this.dispatchEvent(
      new CustomEvent('external-schedule-edit-changed', {
        detail: externalScheduleEdit,
        bubbles: true,
        composed: true,
      })
    );
  }

  private _saveExternalSchedule(clear: boolean): void {
    this.dispatchEvent(
      new CustomEvent('external-schedule-save-requested', {
        detail: { clear },
        bubbles: true,
        composed: true,
      })
    );
  }

  private _renderExternalScheduleEdit(
    externalScheduleEdit: ExternalMainLightScheduleEdit,
    saved: boolean
  ) {
    const { schedule, saving } = externalScheduleEdit;
    const cycle = plannedCycle(schedule);
    const setTime = (key: keyof ExternalMainLightSchedule) => (event: Event) => {
      if (saving) return;
      this._changeExternalScheduleEdit({
        schedule: { ...schedule, [key]: (event.target as HTMLInputElement).value },
      });
    };
    return html`
      <div class="endpoint">
        <label>
          Planned main lights-on
          <input
            type="time"
            .value=${schedule.lights_on_time}
            ?disabled=${saving}
            @input=${setTime('lights_on_time')}
          />
        </label>
        <label>
          Planned main lights-off
          <input
            type="time"
            .value=${schedule.lights_off_time}
            ?disabled=${saving}
            @input=${setTime('lights_off_time')}
          />
        </label>
      </div>
      <p class="secondary" aria-live="polite">${cycle.text}</p>
      ${externalScheduleEdit.error
        ? html`<p role="alert">${externalScheduleEdit.error}</p>`
        : nothing}
      <div class="actions">
        <button
          class="md3-button filled"
          type="button"
          ?disabled=${saving || !cycle.valid}
          @click=${() => this._saveExternalSchedule(false)}
        >
          Save planned times
        </button>
        <button
          class="md3-button tonal"
          type="button"
          ?disabled=${saving}
          @click=${() => this._changeExternalScheduleEdit()}
        >
          Cancel
        </button>
        ${saved
          ? html`<button
              class="md3-button text"
              type="button"
              ?disabled=${saving}
              @click=${() => this._saveExternalSchedule(true)}
            >
              Clear planned times
            </button>`
          : nothing}
      </div>
    `;
  }

  /**
   * The External Main-Light Schedule anchors windows only while Growspace
   * Manager does not control the main light; otherwise the managed schedule does.
   */
  private _renderExternalSchedule(schedule: SupplementalLightSchedule) {
    if (schedule.main_light_managed === undefined) return nothing;
    const saved = schedule.external_main_light_schedule ?? null;
    if (schedule.main_light_managed) {
      return html`<p class="secondary">
        Windows follow the managed main-light
        schedule.${saved
          ? ` Planned times ${plannedCycle(saved).text} are kept for when Growspace Manager stops controlling the main light.`
          : ''}
      </p>`;
    }
    return html`
      <section class="external-schedule" aria-label="External main-light schedule">
        <p>
          ${saved
            ? `Planned main-light cycle · ${plannedCycle(saved).text}`
            : 'Set the planned times of a main light that runs on its own timer to anchor Supplemental Light Windows.'}
        </p>
        ${this.externalScheduleEdit
          ? this._renderExternalScheduleEdit(this.externalScheduleEdit, Boolean(saved))
          : this.canEdit
            ? html`<div class="actions">
                <button
                  class="md3-button tonal"
                  type="button"
                  ?disabled=${Boolean(this.edit)}
                  @click=${() => {
                    this._changeExternalScheduleEdit({
                      schedule: saved ?? { lights_on_time: '06:00', lights_off_time: '18:00' },
                    });
                  }}
                >
                  ${saved ? 'Edit planned times' : 'Set planned times'}
                </button>
              </div>`
            : nothing}
      </section>
    `;
  }

  private _preview(window: SupplementalLight['windows'][number]): string {
    const cycle = this.schedule?.cycle;
    if (!cycle) return 'Configure the main-light cycle to preview this window.';
    const allowed = this.schedule?.outside_cycle_allowed;
    const resolved = resolveWindow(window, cycle, Boolean(allowed));
    if (!resolved) return 'Enter whole minutes.';
    const { range, transition, problem } = resolved;
    if (transition) return `${range}. Runs ${transition}.`;
    return problem ? `${range}. ${problem}` : range;
  }

  /** The outside-cycle windows of a light, each around the transition it is near. */
  private _renderOutsideWindows(light: SupplementalLight) {
    const { cycle, outside_cycle_allowed: allowed } = this.schedule ?? {};
    if (!cycle || !allowed) return nothing;
    return light.windows.map((window) => {
      const resolved = resolveWindow(window, cycle, allowed);
      return resolved?.transition
        ? html`<p class="secondary">${`${resolved.range} runs ${resolved.transition}`}</p>`
        : nothing;
    });
  }

  private _renderOutsideCycle({
    outside_cycle_allowed: allowed,
    steering_lights_on: steering,
  }: SupplementalLightSchedule) {
    if (allowed === undefined) return nothing;
    return html`
      <section class="outside-cycle" aria-label="Windows outside the main-light cycle">
        <label class="checkbox-label">
          <input
            type="checkbox"
            name="outside-cycle"
            aria-describedby="outside-cycle-note"
            .checked=${live(allowed)}
            ?disabled=${!this.canEdit || this.outsideCycleSaving}
            @change=${(event: Event) =>
              this.dispatchEvent(
                new CustomEvent('outside-cycle-changed', {
                  detail: { allowed: (event.target as HTMLInputElement).checked },
                  bubbles: true,
                  composed: true,
                })
              )}
          />
          Allow windows outside the main-light cycle
        </label>
        <p class="secondary" id="outside-cycle-note">
          Saves immediately. Windows can then start before main lights-on or end after main
          lights-off. While this is on, crop steering follows planned main lights-on instead of a
          light sensor. While such a window runs, the Light Leak Guard ignores its illuminance
          sensor but still checks the managed main light.
        </p>
        ${steering
          ? html`<p>
              ${`Crop steering lights-on · ${steering.time} · ${STEERING_SOURCES[steering.source]}`}
            </p>`
          : nothing}
        ${this.outsideCycleError ? html`<p role="alert">${this.outsideCycleError}</p>` : nothing}
      </section>
    `;
  }

  private _endpoint(endpoint: Endpoint, label: string, update: (endpoint: Endpoint) => void) {
    return html`
      <div class="endpoint">
        <label>
          ${label} anchor
          <select
            .value=${endpoint.anchor}
            ?disabled=${this.edit?.saving}
            @change=${(event: Event) => {
              const value = (event.target as HTMLSelectElement).value;
              update({ ...endpoint, anchor: value === 'lights_off' ? 'lights_off' : 'lights_on' });
            }}
          >
            <option value="lights_on">Main lights-on</option>
            <option value="lights_off">Main lights-off</option>
          </select>
        </label>
        <label>
          ${label} offset (min)
          <input
            type="number"
            min="-1440"
            max="1440"
            step="1"
            .value=${Number.isNaN(endpoint.offset_minutes) ? '' : String(endpoint.offset_minutes)}
            ?disabled=${this.edit?.saving}
            @input=${(event: Event) =>
              update({
                ...endpoint,
                offset_minutes: (event.target as HTMLInputElement).valueAsNumber,
              })}
          />
        </label>
      </div>
    `;
  }

  private _renderRequirement(requirement: StageRequirement | null | undefined, saving?: boolean) {
    const set = (next: StageRequirement | null) => this._setLight({ stage_requirement: next });
    const age = (key: 'min_age' | 'max_age', label: string, name: string) => html`
      <label>
        ${label}
        <input
          type="number"
          name=${name}
          min="0"
          max="3650"
          step="1"
          inputmode="numeric"
          .value=${String(requirement?.[key] ?? '')}
          ?disabled=${saving}
          @input=${(event: Event) => {
            const input = event.target as HTMLInputElement;
            if (!requirement) return;
            set({ ...requirement, [key]: input.value === '' ? null : input.valueAsNumber });
          }}
        />
      </label>
    `;
    const problem = requirement ? stageRequirementProblem(requirement) : undefined;
    return html`
      <fieldset class="window">
        <legend>Stage requirement</legend>
        <div class="requirement">
          <label>
            Every plant in
            <select
              name="stage-requirement"
              .value=${requirement?.stage ?? ''}
              ?disabled=${saving}
              @change=${(event: Event) => {
                const value = (event.target as HTMLSelectElement).value;
                const stage = SUPPLEMENTAL_STAGES.find((item) => item === value);
                set(
                  stage
                    ? { unit: 'days', min_age: null, max_age: null, ...requirement, stage }
                    : null
                );
              }}
            >
              <option value="" ?selected=${!requirement}>Any stage (no requirement)</option>
              ${SUPPLEMENTAL_STAGES.map(
                (stage) =>
                  html`<option value=${stage} ?selected=${requirement?.stage === stage}>
                    ${STAGE_LABELS[stage]}
                  </option>`
              )}
            </select>
          </label>
          ${requirement
            ? html`
                <label>
                  Age in
                  <select
                    name="stage-age-unit"
                    .value=${requirement.unit}
                    ?disabled=${saving}
                    @change=${(event: Event) => {
                      const value = (event.target as HTMLSelectElement).value;
                      set({ ...requirement, unit: value === 'weeks' ? 'weeks' : 'days' });
                    }}
                  >
                    <option value="days">Days</option>
                    <option value="weeks">Weeks</option>
                  </select>
                </label>
                ${age('min_age', 'From (optional)', 'stage-min-age')}
                ${age('max_age', 'To (optional)', 'stage-max-age')}
              `
            : nothing}
        </div>
        ${requirement
          ? html`<p class="secondary">
              Both bounds are inclusive. Day 0 is the day the stage started; week 1 covers days 1–7.
              Every live plant must qualify; dry and cure plants are ignored, and a growspace with
              no live plant keeps the light off.
            </p>`
          : nothing}
        ${problem ? html`<p role="alert">${problem}</p>` : nothing}
      </fieldset>
    `;
  }

  private _renderOutput(light: SupplementalLight, saving?: boolean) {
    const port = light.ac_infinity_port;
    const picker = html`<gm-entity-picker
      label="Supplemental light or switch"
      .value=${light.entity_id}
      .options=${this.entityOptions}
      ?disabled=${saving}
      @entity-picked=${(event: CustomEvent<string>) => this._setLight({ entity_id: event.detail })}
    ></gm-entity-picker>`;
    if (!port && !this.portOptions.length) return picker;
    return html`
      <label class="field">
        Output type
        <select
          name="output-kind"
          ?disabled=${saving}
          @change=${(event: Event) => {
            const toPort = (event.target as HTMLSelectElement).value === 'ac_infinity';
            this._setLight({
              entity_id: '',
              ac_infinity_port: toPort
                ? { power_entity: '', on_level: port?.on_level ?? DEFAULT_ON_LEVEL }
                : null,
            });
          }}
        >
          <option value="entity" ?selected=${!port}>Home Assistant light or switch</option>
          <option value="ac_infinity" ?selected=${Boolean(port)}>AC Infinity port</option>
        </select>
      </label>
      ${port ? this._renderPort(light.entity_id, port, saving) : picker}
    `;
  }

  private _renderPort(modeEntity: string, port: AcInfinityPortOutput, saving?: boolean) {
    // A saved port whose device is no longer listed stays selectable as itself.
    const options =
      !modeEntity || this.portOptions.some((option) => option.modeEntity === modeEntity)
        ? this.portOptions
        : [...this.portOptions, { label: modeEntity, modeEntity, powerEntity: port.power_entity }];
    const levelProblem = onLevelProblem(port.on_level);
    return html`
      <div class="endpoint">
        <label>
          AC Infinity port
          <select
            name="ac-infinity-port"
            ?disabled=${saving}
            @change=${(event: Event) => {
              const value = (event.target as HTMLSelectElement).value;
              const option = options.find((item) => item.modeEntity === value);
              this._setLight({
                entity_id: value,
                ac_infinity_port: { ...port, power_entity: option?.powerEntity ?? '' },
              });
            }}
          >
            <option value="" ?selected=${!modeEntity}>Choose a port</option>
            ${options.map(
              (option) =>
                html`<option
                  value=${option.modeEntity}
                  ?selected=${option.modeEntity === modeEntity}
                >
                  ${option.label}
                </option>`
            )}
          </select>
        </label>
        <label>
          On-level (1–10)
          <input
            type="number"
            name="on-level"
            min="1"
            max="10"
            step="1"
            inputmode="numeric"
            .value=${Number.isNaN(port.on_level) ? '' : String(port.on_level)}
            ?disabled=${saving}
            @input=${(event: Event) =>
              this._setLight({
                ac_infinity_port: {
                  ...port,
                  on_level: (event.target as HTMLInputElement).valueAsNumber,
                },
              })}
          />
        </label>
      </div>
      ${modeEntity
        ? html`<p class="secondary">Controls ${modeEntity} and ${port.power_entity}.</p>`
        : nothing}
      ${levelProblem ? html`<p role="alert">${levelProblem}</p>` : nothing}
      <p class="secondary">
        Growspace Manager switches this port On at the on-level and Off at the end of each window,
        instead of using the port's own schedule. If Home Assistant or the port's connection is lost
        while the port is on, it stays on until Growspace Manager can command it again, which then
        applies the current window.
      </p>
    `;
  }

  private _renderEdit(edit: SupplementalLightEdit) {
    const { light, original, saving } = edit;
    const windows = light.windows;
    const setEndpoint = (index: number, key: 'start' | 'end', endpoint: Endpoint) =>
      this._setLight({
        windows: windows.map((window, i) =>
          i === index ? { ...window, [key]: endpoint } : window
        ),
      });
    const offsetsValid = windows.every(({ start, end }) =>
      [start, end].every(
        ({ offset_minutes }) => Number.isInteger(offset_minutes) && Math.abs(offset_minutes) <= 1440
      )
    );
    const requirementValid =
      !light.stage_requirement || !stageRequirementProblem(light.stage_requirement);
    const port = light.ac_infinity_port;
    const portValid = !port || (Boolean(port.power_entity) && !onLevelProblem(port.on_level));
    return html`
      <div class="edit" aria-busy=${saving}>
        ${this._renderOutput(light, saving)}
        <label class="checkbox-label">
          <input
            type="checkbox"
            .checked=${light.enabled}
            ?disabled=${saving}
            @change=${(event: Event) =>
              this._setLight({ enabled: (event.target as HTMLInputElement).checked })}
          />
          Enable Supplemental Light
        </label>
        ${windows.map(
          (window, index) => html`
            <fieldset class="window">
              <legend>Window ${index + 1}</legend>
              ${this._endpoint(window.start, 'Start', (endpoint) =>
                setEndpoint(index, 'start', endpoint)
              )}
              ${this._endpoint(window.end, 'End', (endpoint) =>
                setEndpoint(index, 'end', endpoint)
              )}
              <p class="secondary" aria-live="polite">${this._preview(window)}</p>
              ${windows.length > 1
                ? html`<button
                    class="md3-button text"
                    type="button"
                    ?disabled=${saving}
                    @click=${() =>
                      this._setLight({ windows: windows.filter((_, i) => i !== index) })}
                  >
                    Remove window ${index + 1}
                  </button>`
                : nothing}
            </fieldset>
          `
        )}
        <button
          class="md3-button tonal"
          type="button"
          ?disabled=${saving}
          @click=${() => this._setLight({ windows: [...windows, newWindow()] })}
        >
          Add window
        </button>
        ${this._renderRequirement(light.stage_requirement, saving)}
        ${edit.error ? html`<p role="alert">${edit.error}</p>` : nothing}
        ${edit.release
          ? html`<div class="release">
              <p role="alert">${edit.release.reason} ${edit.release.entityId} may stay on.</p>
              <div class="actions">
                <button
                  class="md3-button tonal"
                  type="button"
                  ?disabled=${saving}
                  @click=${() => {
                    this._changeEdit({ ...edit, release: undefined });
                  }}
                >
                  Keep assignment
                </button>
                <button
                  class="md3-button text"
                  type="button"
                  ?disabled=${saving}
                  @click=${() => edit.release && this._save(edit.release.remove, true)}
                >
                  Release anyway
                </button>
              </div>
            </div>`
          : html`<div class="actions">
              <button
                class="md3-button filled"
                type="button"
                ?disabled=${saving ||
                !light.entity_id ||
                !offsetsValid ||
                !requirementValid ||
                !portValid}
                @click=${() => this._save(false)}
              >
                Save Supplemental Light
              </button>
              <button
                class="md3-button tonal"
                type="button"
                ?disabled=${saving}
                @click=${() => {
                  this._changeEdit();
                }}
              >
                Cancel
              </button>
              ${original
                ? html`<button
                    class="md3-button text"
                    type="button"
                    ?disabled=${saving}
                    @click=${() => this._save(true)}
                  >
                    Delete assignment
                  </button>`
                : nothing}
            </div>`}
      </div>
    `;
  }

  /** A port reads as its device name; any other output as its entity id. */
  private _outputLabel(light: SupplementalLight): string {
    if (!light.ac_infinity_port) return light.entity_id;
    const option = this.portOptions.find((item) => item.modeEntity === light.entity_id);
    return option?.label ?? light.entity_id;
  }

  render() {
    return html`
      <div class="detail-card">
        <config-section-header .icon=${mdiWhiteBalanceSunny} label="Supplemental Lights">
        </config-section-header>
        ${this.readError ? html`<p role="status">${this.readError}</p>` : nothing}
        ${this.schedule
          ? html`
              ${this._renderExternalSchedule(this.schedule)}
              ${this._renderOutsideCycle(this.schedule)}
              ${this.schedule.lights.length
                ? html`<ul class="light-list">
                    ${this.schedule.lights.map(
                      ({
                        light,
                        state,
                        reported_level: level,
                        active,
                        in_window: inWindow,
                        window,
                        reason,
                        warnings,
                      }) => html`
                        <li class="light-row">
                          <div class="light-heading">
                            <strong>${this._outputLabel(light)}</strong>
                            <span>${reportedState(state, level)}</span>
                            ${this.canEdit
                              ? html`<button
                                  class="md3-button tonal"
                                  type="button"
                                  aria-label=${`Edit ${light.entity_id}`}
                                  ?disabled=${Boolean(this.edit || this.externalScheduleEdit)}
                                  @click=${() => {
                                    this._changeEdit({ original: light.entity_id, light });
                                  }}
                                >
                                  Edit
                                </button>`
                              : nothing}
                          </div>
                          ${window && light.enabled
                            ? html`<p>
                                ${active || inWindow ? 'Current window' : 'Next window'} ·
                                ${window.start}–${window.end}${!active && inWindow
                                  ? ' · held off'
                                  : ''}
                              </p>`
                            : nothing}
                          ${this._renderOutsideWindows(light)}
                          ${light.ac_infinity_port
                            ? html`<p class="secondary">
                                AC Infinity port · on-level ${light.ac_infinity_port.on_level}
                              </p>`
                            : nothing}
                          ${light.ac_infinity_port &&
                          light.enabled &&
                          (state === 'unavailable' || state === 'unknown')
                            ? html`<p class="secondary">
                                If it was on, it stays on until Growspace Manager can command it
                                again, then it follows the current window.
                              </p>`
                            : nothing}
                          ${light.stage_requirement
                            ? html`<p class="secondary">
                                Requires ${describeStageRequirement(light.stage_requirement)}
                              </p>`
                            : nothing}
                          ${reason ? html`<p class="secondary">${reason}</p>` : nothing}
                          ${warnings.map((warning) => html`<p>${warning}</p>`)}
                        </li>
                      `
                    )}
                  </ul>`
                : nothing}
              ${!this.schedule.cycle
                ? html`<p class="secondary">
                    ${this.schedule.main_light_managed === false
                      ? 'Set the planned main-light times before adding a Supplemental Light.'
                      : 'Save a managed main light before adding a Supplemental Light.'}
                  </p>`
                : nothing}
              ${this.edit
                ? this._renderEdit(this.edit)
                : this.canEdit
                  ? html`<button
                      class="md3-button tonal"
                      type="button"
                      ?disabled=${!this.schedule.cycle || Boolean(this.externalScheduleEdit)}
                      @click=${() => {
                        this._changeEdit({
                          light: { entity_id: '', enabled: true, windows: [newWindow()] },
                        });
                      }}
                    >
                      Add Supplemental Light
                    </button>`
                  : nothing}
            `
          : !this.readError
            ? html`<p role="status">Loading Supplemental Lights…</p>`
            : nothing}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'supplemental-lights-editor': SupplementalLightsEditor;
  }
}
