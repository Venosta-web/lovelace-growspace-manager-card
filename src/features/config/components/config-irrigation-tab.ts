/**
 * Config Irrigation Tab Component (ADR-0019, "Applied to Config Dialog")
 *
 * The dumb presentational element for the Config Dialog's Irrigation tab —
 * Irrigation Monitoring and Substrate EC, both multi-entity-select pickers,
 * and the Flow meters editor (growspace_manager ADR-0064 items 1–2): each meter
 * a sensor with its placement, the supply or one zone.
 * `@property .vm: IrrigationTabViewModel` in, a single `env-draft-changed` Tab
 * Intent out, **no `@state()` and no `hass`** of its own: option lists are
 * pre-derived into the VM, and a meter's name comes from the `hassContext` the
 * entity pickers already read.
 *
 * Tab Intent (the Shell translates it to `UPDATE_ENV_DRAFT`):
 *   - `env-draft-changed`  detail: { partial: Partial<EnvironmentDraft> }
 */

import { LitElement, html, css, nothing, type TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { consume } from '@lit/context';
import type { HomeAssistant } from 'custom-card-helpers';
import { mdiGauge, mdiLightningBolt, mdiWaterPump } from '@mdi/js';
import { hassContext } from '../../../context';
import { dialogStyles } from '../../../styles/dialog.styles';
import { entityLabel } from '../../shared/ui/gm-entity-picker';
import '../../shared/ui/gm-entity-picker';
import './config-entity-multi-select';
import './config-section-header';
import type { EnvironmentDraft } from '../../../dialogs/config-dialog-sm';
import type {
  FlowMetersVM,
  IrrigationTabViewModel,
  IrrigationFieldVM,
} from '../viewmodels/irrigation-tab.viewmodel';

@customElement('config-irrigation-tab')
export class ConfigIrrigationTab extends LitElement {
  @property({ attribute: false }) vm!: IrrigationTabViewModel;

  /** Only for a meter's display name; the VM stays hass-free. */
  @consume({ context: hassContext, subscribe: true })
  @property({ attribute: false })
  hass?: HomeAssistant;

  static styles = [
    dialogStyles,
    css`
      :host {
        display: block;
      }
      .form-section {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .hint {
        margin: 0;
        color: var(--secondary-text-color);
        font-size: var(--font-size-sm, 0.875rem);
      }
      .meters {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .meter {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 8px 12px;
      }
      .meter-label {
        display: flex;
        flex: 1 1 12rem;
        flex-direction: column;
        min-width: 0;
        line-height: 1.2;
      }
      .meter-name,
      .meter-id {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .meter-id {
        color: var(--secondary-text-color);
        font-size: var(--font-size-sm, 0.875rem);
      }
      .meter select {
        min-height: 44px;
        padding: 0 8px;
        border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.3));
        border-radius: 4px;
        background: var(--card-background-color, transparent);
        color: var(--primary-text-color);
        font: inherit;
      }
      .meter-remove {
        min-width: 44px;
        min-height: 44px;
        border: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        font-weight: 700;
        cursor: pointer;
      }
      .meter-remove:focus-visible {
        outline: 2px solid var(--primary-text-color, #fff);
        outline-offset: -4px;
      }
      .refusal {
        margin: 0;
        padding: 8px 12px;
        border-left: 4px solid var(--gm-error-color);
        border-radius: 4px;
        background: color-mix(in srgb, var(--gm-error-color) 12%, transparent);
        color: var(--primary-text-color);
      }
    `,
  ];

  private _update(partial: Partial<EnvironmentDraft>): void {
    this.dispatchEvent(
      new CustomEvent('env-draft-changed', { detail: { partial }, bubbles: true, composed: true })
    );
  }

  render(): TemplateResult {
    const m = this.vm.monitoring;
    return html`
      <div class="detail-card">
        ${this._header(mdiGauge, 'Irrigation Monitoring')}
        <div class="form-section">
          <div class="row-col-grid">${this._field(m[0])}${this._field(m[1])}</div>
          <div class="row-col-grid">${this._field(m[2])}${this._field(m[3])}</div>
          <div class="row-col-grid">${this._field(m[4])}${this._field(m[5])}</div>
        </div>
      </div>
      ${this._renderFlowMeters(this.vm.flowMeters)}
      <div class="detail-card">
        ${this._header(mdiLightningBolt, 'Substrate EC')}
        <div class="form-section">
          <div class="row-col-grid">${this.vm.substrate.map((f) => this._field(f))}</div>
        </div>
      </div>
    `;
  }

  private _header(icon: string, title: string): TemplateResult {
    return html` <config-section-header .icon=${icon} .label=${title}></config-section-header> `;
  }

  private _field(field: IrrigationFieldVM): TemplateResult {
    const values = field.value;
    return html`
      <config-entity-multi-select
        .label=${field.label}
        .values=${values}
        .options=${field.options}
        @entity-values-changed=${(event: CustomEvent<{ values: string[] }>) =>
          this._update({ [field.key]: event.detail.values })}
      ></config-entity-multi-select>
    `;
  }

  private _renderFlowMeters(vm: FlowMetersVM): TemplateResult {
    const meters = vm.rows.map(({ entityId, placement }) => ({ entityId, placement }));
    const set = (next: typeof meters) => this._update({ flowMeters: next });
    return html`
      <div class="detail-card" data-section="flow-meters">
        ${this._header(mdiWaterPump, 'Flow meters')}
        <div class="form-section">
          <p class="hint">
            Place a meter on the supply or on one irrigation zone, one meter per place. Home
            Assistant's own metadata says whether it reads a running total or a flow rate.
          </p>
          ${vm.refusal ? html`<p class="refusal" role="alert">${vm.refusal}</p>` : nothing}
          ${vm.rows.length
            ? html`<ul class="meters">
                ${vm.rows.map((row, index) => {
                  const name = entityLabel(this.hass, row.entityId);
                  return html`<li class="meter" data-meter=${row.entityId}>
                    <span class="meter-label" title=${row.entityId}>
                      <span class="meter-name">${name}</span>
                      ${name === row.entityId
                        ? nothing
                        : html`<span class="meter-id">${row.entityId}</span>`}
                    </span>
                    <select
                      aria-label=${`Placement of ${name}`}
                      .value=${row.placement}
                      @change=${(event: Event) => {
                        const value = (event.target as HTMLSelectElement).value;
                        set(meters.map((m, i) => (i === index ? { ...m, placement: value } : m)));
                      }}
                    >
                      ${row.placementOptions.map(
                        (option) =>
                          html`<option
                            value=${option.value}
                            ?selected=${option.value === row.placement}
                          >
                            ${option.label}
                          </option>`
                      )}
                    </select>
                    <button
                      type="button"
                      class="meter-remove"
                      aria-label=${`Remove ${name}`}
                      title=${`Remove ${name}`}
                      @click=${() => set(meters.filter((_, i) => i !== index))}
                    >
                      ×
                    </button>
                  </li>`;
                })}
              </ul>`
            : nothing}
          ${vm.nextPlacement === null
            ? html`<p class="hint" data-meter-full>
                The supply and every zone already have a meter.
              </p>`
            : html`<gm-entity-picker
                label="Add flow meter"
                .options=${vm.addOptions}
                .hass=${this.hass}
                clear-on-pick
                @entity-picked=${(event: CustomEvent<string>) => {
                  event.stopPropagation();
                  const placement = vm.nextPlacement;
                  if (event.detail && placement !== null) {
                    set([...meters, { entityId: event.detail, placement }]);
                  }
                }}
              ></gm-entity-picker>`}
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'config-irrigation-tab': ConfigIrrigationTab;
  }
}
