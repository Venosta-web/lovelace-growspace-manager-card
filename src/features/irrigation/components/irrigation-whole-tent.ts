/**
 * Whole-tent Overview (growspace_manager ADR-0066 item 2)
 *
 * The dumb element for what the **Whole tent** scope shows of the shared
 * supply, below the troubled zones' banners:
 *
 * - the **Pump** card: the zone the pump is serving, the next [[Supply Claim]]
 *   with its due time, and the [[Dispensed Volume]] meter stacked by zone
 *   colour. The daily cap, a growspace-wide hold, is said here once.
 * - the **Zones** list: each zone's phase, VWC, litres today and [[Zone
 *   Headline]]; a row opens that zone's scope.
 *
 * `.vm` in, a `zone-scope-change` intent out (the same intent the scope control
 * emits), no state of its own.
 */

import { LitElement, html, css, nothing, type TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { dialogStyles } from '../../../styles/dialog.styles';
import { statusTokens } from '../../../styles/status.styles';
import { toneColors } from './irrigation-zone-scope';
import type { MeterSegment, WholeTentViewModel, ZoneRow } from '../viewmodels/whole-tent.viewmodel';

@customElement('irrigation-whole-tent')
export class IrrigationWholeTent extends LitElement {
  @property({ attribute: false }) vm: WholeTentViewModel | null = null;

  static styles = [
    dialogStyles,
    statusTokens,
    toneColors,
    css`
      :host {
        display: block;
      }
      .detail-card {
        margin-bottom: 16px;
      }
      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 8px;
      }
      h3 {
        margin: 0;
        border: none;
        padding: 0;
      }
      .state,
      .claim {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .state {
        font-weight: 600;
      }
      .dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        flex-shrink: 0;
      }
      .tag {
        display: inline-flex;
        padding: 2px 8px;
        border-radius: var(--border-radius-full, 9999px);
        border: 1px solid var(--gm-status-danger-outline);
        background: var(--gm-status-danger-fill);
        color: var(--primary-text-color);
        font-size: var(--font-size-xs, 0.75rem);
      }
      .next {
        margin: 0 0 12px;
        color: var(--secondary-text-color);
        font-size: var(--font-size-sm, 0.875rem);
      }
      .meter {
        display: flex;
        height: 10px;
        border-radius: var(--border-radius-full, 9999px);
        overflow: hidden;
        background: var(--divider-color, rgba(255, 255, 255, 0.1));
      }
      .segment {
        height: 100%;
      }
      .segment + .segment {
        box-shadow: inset 1px 0 0 var(--card-background-color, #1c1c1c);
      }
      .segment.neutral {
        background: var(--secondary-text-color);
        opacity: 0.5;
      }
      .meter-label {
        margin: 6px 0 0;
        font-size: var(--font-size-sm, 0.875rem);
        font-variant-numeric: tabular-nums;
      }
      .legend {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 12px;
        margin: 6px 0 0;
        padding: 0;
        list-style: none;
        font-size: var(--font-size-xs, 0.75rem);
        color: var(--secondary-text-color);
      }
      .legend li {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .legend .dot {
        width: 8px;
        height: 8px;
      }
      .legend .neutral {
        background: var(--secondary-text-color);
        opacity: 0.5;
      }
      .zones {
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .zone-row {
        all: unset;
        box-sizing: border-box;
        display: grid;
        grid-template-columns: minmax(90px, 1.4fr) repeat(3, minmax(56px, 1fr)) minmax(110px, 1.6fr);
        align-items: center;
        gap: 8px;
        width: 100%;
        padding: 8px;
        border-radius: 8px;
        cursor: pointer;
        font-variant-numeric: tabular-nums;
      }
      .zone-row:hover {
        background: rgba(255, 255, 255, 0.06);
      }
      .zone-row:focus-visible {
        outline: 2px solid var(--gm-primary-color);
        outline-offset: -2px;
      }
      .zones li + li {
        border-top: 1px solid var(--divider-color, rgba(255, 255, 255, 0.1));
      }
      .name {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-weight: 600;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .fact-label {
        display: block;
        font-size: var(--font-size-xs, 0.75rem);
        color: var(--secondary-text-color);
      }
      @media (max-width: 480px) {
        .zone-row {
          grid-template-columns: 1fr 1fr 1fr;
        }
        .name,
        .status {
          grid-column: 1 / -1;
        }
      }
    `,
  ];

  render() {
    const vm = this.vm;
    if (!vm) return nothing;
    return html`${this._renderPump(vm.pump)}${this._renderZones(vm.zones)}`;
  }

  private _renderPump(pump: WholeTentViewModel['pump']): TemplateResult {
    const { state, next, meter } = pump;
    return html`<section class="detail-card" data-card="pump" aria-labelledby="pump-title">
      <div class="head">
        <h3 id="pump-title">Pump</h3>
        <span class="state" data-pump="state"
          >${state.color
            ? html`<span class="dot" style="background:${state.color}"></span>`
            : nothing}${state.label}</span
        >
        ${pump.capReached
          ? html`<span class="tag" data-pump="cap">Daily cap reached</span>`
          : nothing}
      </div>
      ${state.kind === 'unknown' ? nothing : this._renderNext(next, pump.waiting)}
      <div
        class="meter"
        data-pump="meter"
        role="img"
        aria-label=${meter.segments.length
          ? `${meter.label}: ${meter.segments.map((s) => `${s.label} ${s.amount}`).join(', ')}`
          : meter.label}
      >
        ${meter.segments.map(
          (segment) =>
            html`<span
              class="segment ${segment.color ? '' : 'neutral'}"
              style="width:${segment.width}%;${segment.color ? `background:${segment.color}` : ''}"
            ></span>`
        )}
      </div>
      <p class="meter-label" data-pump="meter-label">${meter.label}</p>
      ${meter.segments.length ? this._renderLegend(meter.segments) : nothing}
    </section>`;
  }

  private _renderNext(next: WholeTentViewModel['pump']['next'], waiting: number) {
    if (!next) return html`<p class="next" data-pump="next">Nothing waiting</p>`;
    return html`<p class="next" data-pump="next">
      Next:
      <span class="claim"
        >${next.color
          ? html`<span class="dot" style="background:${next.color}"></span>`
          : nothing}${next.zoneName}</span
      >${next.manual ? ' · Manual Run' : ''} · due
      ${next.due}${waiting > 0 ? ` · ${waiting} more waiting` : ''}
    </p>`;
  }

  private _renderLegend(segments: MeterSegment[]): TemplateResult {
    // The meter's own label already names each share; the legend repeats it visually.
    return html`<ul class="legend" aria-hidden="true">
      ${segments.map(
        (segment) =>
          html`<li>
            <span
              class="dot ${segment.color ? '' : 'neutral'}"
              style=${segment.color ? `background:${segment.color}` : ''}
            ></span
            >${segment.label} ${segment.amount}
          </li>`
      )}
    </ul>`;
  }

  private _renderZones(zones: ZoneRow[]): TemplateResult {
    return html`<section class="detail-card" data-card="zones" aria-labelledby="zones-title">
      <div class="head"><h3 id="zones-title">Zones</h3></div>
      <ul class="zones">
        ${zones.map(
          (zone) =>
            html`<li>
              <button
                type="button"
                class="zone-row"
                data-zone=${zone.zoneId}
                @click=${() => this._choose(zone.zoneId)}
              >
                <span class="name"
                  ><span class="dot" style="background:${zone.color}"></span>${zone.name}</span
                >
                ${zone.phase === null
                  ? html`<span
                      ><span class="fact-label">Times per day</span> ${zone.timedCount ?? '—'}</span
                    >`
                  : html`<span><span class="fact-label">Phase</span> ${zone.phase}</span>`}
                <span><span class="fact-label">VWC</span> ${zone.vwc}</span>
                <span>${zone.litersToday} <span class="fact-label">today</span></span>
                <span class="status"
                  >${zone.headline.glyph
                    ? html`<span class="tone-${zone.headline.tone}" aria-hidden="true"
                        >${zone.headline.glyph}</span
                      >`
                    : nothing}
                  ${zone.headline.label}</span
                >
              </button>
            </li>`
        )}
      </ul>
    </section>`;
  }

  private _choose(zoneId: string) {
    this.dispatchEvent(
      new CustomEvent('zone-scope-change', { detail: { zoneId }, bubbles: true, composed: true })
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'irrigation-whole-tent': IrrigationWholeTent;
  }
}
