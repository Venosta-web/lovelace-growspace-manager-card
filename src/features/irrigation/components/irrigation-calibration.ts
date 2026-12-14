/**
 * Calibration (growspace_manager ADR-0064 item 13)
 *
 * The dumb element for the growspace's calibration evidence on Overview: each
 * zone's [[Calibration Confidence]], the [[Tank–Pump Disagreement]] with its
 * last days, and each meter's [[Unattributed Flow]]. A Disputed zone's
 * Calibration Proposal stays in Home Assistant's Repairs; this only says so.
 *
 * `.vm` in, no events out, no state of its own.
 */

import { LitElement, html, css, nothing, type TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { dialogStyles } from '../../../styles/dialog.styles';
import { toneColors } from './irrigation-zone-scope';
import type {
  CalibrationViewModel,
  CalibrationZoneRow,
  DisagreementView,
  UnattributedMeterRow,
} from '../viewmodels/calibration.viewmodel';

@customElement('irrigation-calibration')
export class IrrigationCalibration extends LitElement {
  @property({ attribute: false }) vm: CalibrationViewModel | null = null;

  static styles = [
    dialogStyles,
    toneColors,
    css`
      :host {
        display: block;
      }
      .detail-card {
        margin-bottom: 16px;
      }
      h3 {
        margin: 0 0 8px;
        border: none;
        padding: 0;
      }
      h4 {
        margin: 16px 0 6px;
        font-size: var(--font-size-sm, 0.875rem);
        font-weight: 600;
      }
      ul {
        margin: 0;
        padding: 0;
        list-style: none;
      }
      li + li {
        border-top: 1px solid var(--divider-color, rgba(255, 255, 255, 0.1));
      }
      .row {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 2px 12px;
        padding: 6px 0;
        font-variant-numeric: tabular-nums;
      }
      .name {
        font-weight: 600;
      }
      .detail,
      .hint,
      .placement {
        color: var(--secondary-text-color);
        font-size: var(--font-size-sm, 0.875rem);
      }
      .hint,
      .sentence {
        margin: 6px 0 0;
      }
      .state {
        font-weight: 600;
      }
      table {
        width: 100%;
        margin-top: 8px;
        border-collapse: collapse;
        font-size: var(--font-size-sm, 0.875rem);
        font-variant-numeric: tabular-nums;
      }
      th,
      td {
        padding: 4px 8px 4px 0;
        text-align: left;
      }
      th {
        color: var(--secondary-text-color);
        font-weight: 500;
      }
      .days {
        display: flex;
        flex-wrap: wrap;
        gap: 2px 12px;
        font-size: var(--font-size-sm, 0.875rem);
        color: var(--secondary-text-color);
      }
    `,
  ];

  render() {
    const vm = this.vm;
    if (!vm) return nothing;
    return html`<section
      class="detail-card"
      data-card="calibration"
      aria-labelledby="calibration-title"
    >
      <h3 id="calibration-title">Calibration</h3>
      ${vm.zones.length ? this._renderZones(vm.zones) : nothing}
      ${vm.repairs
        ? html`<p class="hint" data-calibration="repairs">
            A corrected flow rate is proposed in Settings › System › Repairs.
          </p>`
        : nothing}
      ${vm.disagreement ? this._renderDisagreement(vm.disagreement) : nothing}
      ${vm.unattributed.length ? this._renderUnattributed(vm.unattributed) : nothing}
    </section>`;
  }

  private _renderZones(zones: CalibrationZoneRow[]): TemplateResult {
    return html`<ul aria-label="Calibration Confidence">
      ${zones.map(
        (zone) =>
          html`<li class="row" data-calibration-zone=${zone.zoneId}>
            ${zone.name ? html`<span class="name">${zone.name}</span>` : nothing}
            <span class=${zone.tone ? `tone-${zone.tone}` : ''}>${zone.label}</span>
            <span class="detail">${zone.detail}</span>
          </li>`
      )}
    </ul>`;
  }

  private _renderDisagreement(view: DisagreementView): TemplateResult {
    return html`<div data-calibration="disagreement">
      <h4>
        Tank and pump:
        <span class="state ${view.tone ? `tone-${view.tone}` : ''}">${view.label}</span>
      </h4>
      ${view.sentence ? html`<p class="sentence">${view.sentence}</p>` : nothing}
      ${view.days.length
        ? html`<table>
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">Tank drop</th>
                <th scope="col">By hand</th>
                <th scope="col">Pump</th>
                <th scope="col">Verdict</th>
              </tr>
            </thead>
            <tbody>
              ${view.days.map(
                (day) =>
                  html`<tr>
                    <td>${day.day}</td>
                    <td>${day.tank}</td>
                    <td>${day.handWatering ?? '—'}</td>
                    <td>${day.pump}</td>
                    <td class=${day.tone ? `tone-${day.tone}` : ''}>${day.verdict}</td>
                  </tr>`
              )}
            </tbody>
          </table>`
        : nothing}
    </div>`;
  }

  private _renderUnattributed(meters: UnattributedMeterRow[]): TemplateResult {
    return html`<div data-calibration="unattributed">
      <h4>Water outside every delivery</h4>
      <ul>
        ${meters.map(
          (meter) =>
            html`<li data-unattributed=${meter.entityId}>
              <div class="row">
                <span class="name">${meter.meter}</span>
                <span class="placement">${meter.placement}</span>
                <span>${meter.total}</span>
              </div>
              ${meter.days.length
                ? html`<div class="days">
                    ${meter.days.map((day) => html`<span>${day.day} ${day.amount}</span>`)}
                  </div>`
                : nothing}
            </li>`
        )}
      </ul>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'irrigation-calibration': IrrigationCalibration;
  }
}
