import { css, html, LitElement, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { mdiWhiteBalanceSunny } from '@mdi/js';
import { dialogStyles } from '../../../styles/dialog.styles';
import {
  describeStageRequirement,
  stageRequirementProblem,
  SUPPLEMENTAL_STAGES,
  type ExternalMainLightSchedule,
  type ExternalMainLightScheduleEdit,
  type StageRequirement,
  type SupplementalLight,
  type SupplementalLightEdit,
  type SupplementalLightSchedule,
} from '../../../slices/growspace/supplemental-lights';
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

const newWindow = (): SupplementalLight['windows'][number] => ({
  start: { anchor: 'lights_on', offset_minutes: 0 },
  end: { anchor: 'lights_off', offset_minutes: 0 },
});

const DAY_MINUTES = 1440;

/** Local clock time of a minute counted from the main cycle's day, with its day. */
function clockLabel(absolute: number): string {
  const minuteOfDay = ((absolute % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
  const hour = String(Math.floor(minuteOfDay / 60)).padStart(2, '0');
  const minute = String(minuteOfDay % 60).padStart(2, '0');
  const day = Math.floor(absolute / DAY_MINUTES);
  return `${hour}:${minute}${day === 1 ? ' next day' : day === -1 ? ' previous day' : ''}`;
}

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

@customElement('supplemental-lights-editor')
export class SupplementalLightsEditor extends LitElement {
  @property({ attribute: false }) entityOptions: string[] = [];
  @property({ attribute: false }) schedule?: SupplementalLightSchedule;
  @property({ attribute: false }) edit?: SupplementalLightEdit;
  @property({ attribute: false }) externalScheduleEdit?: ExternalMainLightScheduleEdit;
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
      .endpoint label {
        display: grid;
        gap: 4px;
      }
      .external-schedule {
        display: grid;
        gap: 8px;
        padding-block: 12px;
      }
      .endpoint input,
      .endpoint select,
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

  private _endpointMinutes(endpoint: Endpoint, duration: number): number {
    return (endpoint.anchor === 'lights_off' ? duration : 0) + endpoint.offset_minutes;
  }

  private _preview(window: SupplementalLight['windows'][number]): string {
    const cycle = this.schedule?.cycle;
    if (!cycle) return 'Configure the main-light cycle to preview this window.';
    const start = this._endpointMinutes(window.start, cycle.duration_minutes);
    const end = this._endpointMinutes(window.end, cycle.duration_minutes);
    if (!Number.isInteger(start) || !Number.isInteger(end)) return 'Enter whole minutes.';
    const clock = (offset: number) => clockLabel(cycle.start_minute + offset);
    const range = `${clock(start)}–${clock(end)}`;
    if (start >= end) return `${range}. End must follow start.`;
    if (start < 0 || end > cycle.duration_minutes) return `${range}. Outside the main-light cycle.`;
    return range;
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
    return html`
      <div class="edit" aria-busy=${saving}>
        <gm-entity-picker
          label="Supplemental light or switch"
          .value=${light.entity_id}
          .options=${this.entityOptions}
          ?disabled=${saving}
          @entity-picked=${(event: CustomEvent<string>) =>
            this._setLight({ entity_id: event.detail })}
        ></gm-entity-picker>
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
                ?disabled=${saving || !light.entity_id || !offsetsValid || !requirementValid}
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

  render() {
    return html`
      <div class="detail-card">
        <config-section-header .icon=${mdiWhiteBalanceSunny} label="Supplemental Lights">
        </config-section-header>
        ${this.readError ? html`<p role="status">${this.readError}</p>` : nothing}
        ${this.schedule
          ? html`
              ${this._renderExternalSchedule(this.schedule)}
              ${this.schedule.lights.length
                ? html`<ul class="light-list">
                    ${this.schedule.lights.map(
                      ({
                        light,
                        state,
                        active,
                        in_window: inWindow,
                        window,
                        reason,
                        warnings,
                      }) => html`
                        <li class="light-row">
                          <div class="light-heading">
                            <strong>${light.entity_id}</strong>
                            <span>Reported ${state}</span>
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
