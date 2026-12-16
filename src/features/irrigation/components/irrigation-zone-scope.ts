/**
 * Irrigation Zone scope (growspace_manager ADR-0066 items 1, 4 and 5)
 *
 * Two dumb elements over the Zone Scope ViewModel:
 *
 * - `<irrigation-zone-scope>` is the **Whole tent · Zone 1 · …** control the
 *   dialog's content header carries in place of the growspace pill. Each zone
 *   shows its colour dot and, when it needs attention, its headline's glyph:
 *   ▲ for a warning or fault, ● for watering or queued. The glyph is a second
 *   signal; the headline itself is in the segment's accessible name.
 * - `<irrigation-zone-panel>` is what Overview shows of the scope: one banner
 *   per troubled zone, and on a zone's scope its status card.
 *
 * Both emit intents and hold no state: the scope lives in the dialog shell.
 */

import { LitElement, html, css, nothing, type TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { dialogStyles } from '../../../styles/dialog.styles';
import { statusTokens } from '../../../styles/status.styles';
import type {
  ZoneBanner,
  ZoneScopeViewModel,
  ZoneStatusCard,
  ZoneTone,
} from '../viewmodels/zone-scope.viewmodel';

const visuallyHidden = css`
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }
`;

/** A Zone Headline's tone, as its glyph is coloured on every zone surface. */
export const toneColors = css`
  .tone-error {
    color: var(--gm-status-danger);
  }
  .tone-warning {
    color: var(--gm-status-warning);
  }
  .tone-info {
    color: var(--gm-info-color);
  }
`;

@customElement('irrigation-zone-scope')
export class IrrigationZoneScope extends LitElement {
  @property({ attribute: false }) vm: ZoneScopeViewModel | null = null;

  static styles = [
    statusTokens,
    visuallyHidden,
    toneColors,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .seg {
        display: inline-flex;
        max-width: 100%;
        overflow-x: auto;
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: var(--border-radius-full, 9999px);
        background: rgba(255, 255, 255, 0.06);
        scrollbar-width: none;
      }
      button {
        all: unset;
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 3px 12px;
        font-size: 12px;
        font-weight: 500;
        white-space: nowrap;
        cursor: pointer;
        border-right: 1px solid rgba(255, 255, 255, 0.1);
      }
      button:last-child {
        border-right: none;
      }
      button:hover {
        background: rgba(255, 255, 255, 0.06);
      }
      button:focus-visible {
        outline: 2px solid var(--gm-primary-color);
        outline-offset: -2px;
      }
      button[aria-pressed='true'] {
        background: rgba(255, 255, 255, 0.14);
        font-weight: 600;
      }
      .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex-shrink: 0;
      }
      .glyph {
        font-size: 11px;
      }
    `,
  ];

  render() {
    const vm = this.vm;
    if (!vm?.visible) return nothing;
    return html`<div class="seg" role="group" aria-label="Irrigation scope">
      ${vm.options.map(
        (option) =>
          html`<button
            type="button"
            aria-pressed=${option.id === vm.selected ? 'true' : 'false'}
            @click=${() => this._choose(option.id)}
          >
            ${option.color
              ? html`<span class="dot" style="background:${option.color}"></span>`
              : nothing}${option.label}${option.glyph
              ? html`<span class="glyph tone-${option.tone}" aria-hidden="true"
                  >${option.glyph}</span
                >`
              : nothing}${option.status && option.glyph
              ? html`<span class="visually-hidden">${option.status}</span>`
              : nothing}
          </button>`
      )}
    </div>`;
  }

  private _choose(zoneId: string | null) {
    this.dispatchEvent(
      new CustomEvent('zone-scope-change', { detail: { zoneId }, bubbles: true, composed: true })
    );
  }
}

const BANNER_CLASS: Record<ZoneTone, string> = { error: 'error', warning: 'warning', info: '' };

@customElement('irrigation-zone-panel')
export class IrrigationZonePanel extends LitElement {
  @property({ attribute: false }) vm: ZoneScopeViewModel | null = null;
  /** The zone whose replay request is in flight, so its link cannot fire twice. */
  @property({ attribute: false }) pendingReplay: string | null = null;

  static styles = [
    dialogStyles,
    statusTokens,
    toneColors,
    css`
      :host {
        display: block;
      }
      .zone-banner {
        margin-bottom: 16px;
        padding: 12px 16px;
        border: 1px solid var(--gm-status-warning-outline);
        border-radius: 12px;
        background: var(--gm-status-warning-fill);
        color: var(--primary-text-color);
        overflow-wrap: anywhere;
      }
      .zone-banner.error {
        border-color: var(--gm-status-danger-outline);
        background: var(--gm-status-danger-fill);
      }
      .zone-banner p {
        margin: 6px 0 0;
      }
      .replay-link {
        all: unset;
        margin-top: 6px;
        display: inline-block;
        color: var(--gm-primary-color);
        text-decoration: underline;
        cursor: pointer;
      }
      .replay-link:focus-visible {
        outline: 2px solid var(--gm-primary-color);
        outline-offset: 2px;
      }
      .replay-link:disabled {
        opacity: 0.6;
        cursor: progress;
      }
      .zone-card {
        margin-bottom: 16px;
      }
      .zone-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 12px;
        flex-wrap: wrap;
      }
      .zone-name {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-weight: 600;
      }
      .dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
      }
      .status {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: var(--font-size-sm, 0.875rem);
      }
      .facts {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
        gap: 12px;
        margin: 0;
      }
      .facts dt {
        font-size: var(--font-size-xs, 0.75rem);
        color: var(--secondary-text-color);
      }
      .facts dd {
        margin: 2px 0 0;
        font-size: var(--font-size-lg, 1.125rem);
        font-weight: 500;
      }
      .facts dd.small {
        font-size: var(--font-size-sm, 0.875rem);
      }
      .recipe {
        margin-top: 12px;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        color: var(--secondary-text-color);
      }
      .tag {
        display: inline-flex;
        padding: 2px 8px;
        border-radius: var(--border-radius-full, 9999px);
        border: 1px solid var(--gm-status-warning-outline);
        background: var(--gm-status-warning-fill);
        color: var(--primary-text-color);
        font-size: var(--font-size-xs, 0.75rem);
      }
    `,
  ];

  render() {
    const vm = this.vm;
    if (!vm) return nothing;
    return html`${vm.banners.map((banner) => this._renderBanner(banner))}${vm.statusCard
      ? this._renderCard(vm.statusCard)
      : nothing}`;
  }

  private _renderBanner(banner: ZoneBanner): TemplateResult {
    const title = banner.zoneName ? `${banner.zoneName}: ${banner.title}` : banner.title;
    return html`<div
      class="zone-banner ${BANNER_CLASS[banner.tone]}"
      role="status"
      data-zone=${banner.zoneId}
    >
      <strong>${title}</strong>
      <p>${banner.sentence}</p>
      ${banner.replay
        ? html`<button
            type="button"
            class="replay-link"
            ?disabled=${this.pendingReplay === banner.replay.zoneId}
            @click=${() => this._requestReplay(banner.replay!.zoneId)}
          >
            ${banner.replay.label}
          </button>`
        : nothing}
    </div>`;
  }

  private _renderCard(card: ZoneStatusCard): TemplateResult {
    const { headline, recipe } = card;
    return html`<div class="detail-card zone-card" data-zone=${card.zoneId}>
      <div class="zone-head">
        <span class="zone-name"
          ><span class="dot" style="background:${card.color}"></span>${card.zoneName}</span
        >
        <span class="status"
          >${headline.glyph
            ? html`<span class="tone-${headline.tone}" aria-hidden="true">${headline.glyph}</span>`
            : nothing}${headline.label}</span
        >
      </div>
      <dl class="facts">
        ${card.phase === null
          ? html`<div>
              <dt>Times per day</dt>
              <dd>${card.timedCount ?? '—'}</dd>
            </div>`
          : html`<div>
              <dt>Phase</dt>
              <dd>${card.phase}</dd>
            </div>`}
        <div>
          <dt>VWC${card.vwcSource ? ` (${card.vwcSource})` : ''}</dt>
          <dd>${card.vwc}</dd>
        </div>
        ${card.phase === null
          ? nothing
          : html`<div>
              <dt>Target</dt>
              <dd>${card.target}</dd>
            </div>`}
        <div>
          <dt>Calibration Confidence</dt>
          <dd class="small">${card.calibration}</dd>
        </div>
      </dl>
      ${recipe
        ? html`<div class="recipe">
            <span>Recipe: ${recipe.name} · rev ${recipe.revision}</span>
            ${recipe.updated
              ? html`<span class="tag"
                  >${recipe.updatedTo !== null
                    ? `Recipe updated to rev ${recipe.updatedTo}`
                    : 'Recipe updated'}</span
                >`
              : nothing}
            ${recipe.handTuned ? html`<span class="tag">Hand-tuned</span>` : nothing}
          </div>`
        : nothing}
    </div>`;
  }

  private _requestReplay(zoneId: string) {
    this.dispatchEvent(
      new CustomEvent('zone-replay-request', { detail: { zoneId }, bubbles: true, composed: true })
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'irrigation-zone-scope': IrrigationZoneScope;
    'irrigation-zone-panel': IrrigationZonePanel;
  }
}
