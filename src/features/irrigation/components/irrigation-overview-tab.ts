/**
 * Irrigation Overview Tab Component (ADR-0019)
 *
 * The dumb presentational element for the Irrigation Dialog's read-only Overview
 * tab (shared supply and steering diagnostics). `@property .vm: OverviewTabViewModel`
 * in, no `@state()` of its own — all state lives in the Dialog Shell / Tab ViewModel.
 * Overview is read-only, so it emits no Tab Intents.
 *
 * Markup is transcribed verbatim from the former inline `_renderOverviewTab`
 * helpers in `irrigation-dialog.ts` so the rendered output stays byte-identical.
 * Its `cs-*` styles are copied from the dialog (the schedules tab keeps the
 * separate `cs-timeline / cs-legend` rules inline), plus `detail-card` from the
 * shared dialog styles.
 */

import { LitElement, html, css, nothing, type TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { mdiChartTimelineVariantShimmer } from '@mdi/js';
import { dialogStyles } from '../../../styles/dialog.styles';
import {
  OVERVIEW_ICONS,
  type OverviewTabViewModel,
  type OverviewMetricCard,
  type OverviewEcTrendCard,
  type ShotCompositionPanel,
} from '../viewmodels/overview-tab.viewmodel';
import '../../shared/ui/gs-help-tooltip';
import type { SafetyView } from '../../../slices/safety';
import { statusTokens } from '../../../styles/status.styles';
import type { ZoneScopeViewModel } from '../viewmodels/zone-scope.viewmodel';
import './irrigation-zone-scope';
import type { WholeTentViewModel } from '../viewmodels/whole-tent.viewmodel';
import './irrigation-whole-tent';
import type { CalibrationViewModel } from '../viewmodels/calibration.viewmodel';
import './irrigation-calibration';
import type { DayTimelineViewModel } from '../viewmodels/day-timeline.viewmodel';
import './irrigation-day-timeline';

@customElement('irrigation-overview-tab')
export class IrrigationOverviewTab extends LitElement {
  @property({ attribute: false }) vm!: OverviewTabViewModel;
  @property({ attribute: false }) safetyView: SafetyView | null = null;
  /** The Irrigation Zone scope Overview reads (growspace_manager ADR-0066). */
  @property({ attribute: false }) zoneScope: ZoneScopeViewModel | null = null;
  /** The Whole tent's Pump card and Zones list; null on a zone's scope or with one zone. */
  @property({ attribute: false }) wholeTent: WholeTentViewModel | null = null;
  /** The growspace's calibration evidence; null on a zone's scope or with none. */
  @property({ attribute: false }) calibration: CalibrationViewModel | null = null;
  /** The day timeline of the chosen scope; null with one zone. */
  @property({ attribute: false }) dayTimeline: DayTimelineViewModel | null = null;
  @property({ attribute: false }) pendingReplay: string | null = null;

  static styles = [
    dialogStyles,
    statusTokens,
    css`
      :host {
        display: block;
      }
      .safety-banner {
        margin-bottom: 16px;
        padding: 12px 16px;
        border: 1px solid var(--gm-status-warning-outline);
        border-radius: 12px;
        background: var(--gm-status-warning-fill);
        color: var(--primary-text-color);
        overflow-wrap: anywhere;
      }
      .safety-banner.danger {
        border-color: var(--gm-status-danger-outline);
        background: var(--gm-status-danger-fill);
      }
      .safety-banner p {
        margin: 6px 0 0;
      }
      /* ── Crop Steering Overview tab (copied from irrigation-dialog) ── */
      .cs-metric-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 16px;
        margin-top: 16px;
      }
      .cs-metric-card {
        background: var(--secondary-background-color, rgba(255, 255, 255, 0.05));
        border-radius: 12px;
        padding: 16px;
        border: 1px solid var(--divider-color, rgba(255, 255, 255, 0.1));
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
      }
      .cs-metric-value {
        font-size: 24px;
        font-weight: bold;
        color: var(--primary-text-color);
        margin: 8px 0;
      }
      .cs-metric-label {
        font-size: 14px;
        color: var(--secondary-text-color);
      }
      .cs-metric-sub {
        font-size: 0.75rem;
        color: var(--secondary-text-color);
        margin-bottom: 6px;
        font-variant-numeric: tabular-nums;
      }
      .cs-metric-locked {
        opacity: 0.55;
        border-style: dashed;
      }
      .cs-shot-composition {
        margin-top: 16px;
      }
      .cs-phase-pill {
        padding: 2px 10px;
        border-radius: 12px;
        font-size: 0.7rem;
        font-weight: 600;
        background: var(--secondary-background-color, rgba(255, 255, 255, 0.08));
        color: var(--secondary-text-color);
      }
      .cs-shot-row {
        display: flex;
        justify-content: space-between;
        font-size: 0.85rem;
        padding: 4px 0;
        font-variant-numeric: tabular-nums;
      }
      .cs-shot-total {
        border-top: 1px solid var(--divider-color, rgba(255, 255, 255, 0.1));
        margin-top: 4px;
        padding-top: 8px;
        font-weight: 600;
      }
      .cs-mode-badge {
        padding: 4px 12px;
        border-radius: 16px;
        font-size: 14px;
        font-weight: bold;
        text-transform: capitalize;
        margin-top: 8px;
        display: inline-block;
      }
      .cs-mode-vegetative {
        background: rgba(76, 175, 80, 0.2);
        color: var(--gm-primary-color);
      }
      .cs-mode-generative {
        background: rgba(244, 67, 54, 0.2);
        color: var(--gm-error-color);
      }
      .cs-mode-balanced {
        background: rgba(33, 150, 243, 0.2);
        color: var(--gm-info-color);
      }
      .cs-intent {
        margin-top: 12px;
        font-size: 0.85rem;
        text-transform: capitalize;
      }
      .cs-intent-ontarget {
        color: var(--success-color, #4caf50);
      }
      .cs-intent-deviation {
        color: var(--warning-color, #ff9800);
        font-weight: 500;
      }
    `,
  ];

  render(): TemplateResult {
    const vm = this.vm;
    const zones = html`<irrigation-zone-panel
        .vm=${this.zoneScope}
        .pendingReplay=${this.pendingReplay}
      ></irrigation-zone-panel>
      ${this.wholeTent
        ? html`<irrigation-whole-tent .vm=${this.wholeTent}></irrigation-whole-tent>`
        : nothing}
      ${this.dayTimeline
        ? html`<irrigation-day-timeline .vm=${this.dayTimeline}></irrigation-day-timeline>`
        : nothing}
      ${this.calibration
        ? html`<irrigation-calibration .vm=${this.calibration}></irrigation-calibration>`
        : nothing}`;
    if (this.zoneScope?.hidesGrowspaceDiagnostics || vm?.caps.cropSteeringGroupVisible === false) {
      return html`${this._renderSafetyBanners()}${zones}`;
    }
    if (!vm || vm.unavailable) {
      return html`${this._renderSafetyBanners()}${zones}${this._renderUnavailable()}`;
    }

    return html`
      ${this._renderSafetyBanners()}${zones} ${this._renderScoreHeader(vm)}
      <div class="cs-metric-grid">
        ${this._renderOvernightDrybackCard(vm.overnightDryback)}
        ${this._renderInCycleDrybackCard(vm.inCycleDryback)} ${this._renderEcTrendCard(vm.ecTrend)}
      </div>
      ${this._renderShotComposition(vm.shotComposition)}
    `;
  }

  /** Safety remains visible even when steering metrics cannot be read. */
  private _renderSafetyBanners() {
    const view = this.safetyView;
    if (!view || (view.state !== 'inhibited' && view.state !== 'fault')) return nothing;
    // The zone banners speak for a control-probe hold once the zones carry it.
    const zoneOwned = this.zoneScope?.ownsProbeBanners ? 'probe_unresponsive' : null;
    return view.reasons
      .filter((reason) => reason.guidance && reason.kind !== zoneOwned)
      .map(
        (reason) => html`
          <div
            class="safety-banner ${view.severity === 'danger' ? 'danger' : ''}"
            role="status"
            data-code=${reason.code}
          >
            <strong>${reason.label}</strong>
            <p>${reason.detail}</p>
            <p>${reason.guidance}</p>
          </div>
        `
      );
  }

  private _renderUnavailable(): TemplateResult {
    return html`
      <div style="text-align: center; padding: 40px; opacity: 0.7;">
        <ha-svg-icon
          .path=${mdiChartTimelineVariantShimmer}
          style="width: 48px; height: 48px; margin-bottom: 16px; opacity: 0.5;"
        ></ha-svg-icon>
        <p>Crop steering data is currently unavailable.</p>
        <p style="font-size: 0.85rem;">
          Ensure irrigation strategy is enabled and sensors are reporting data.
        </p>
      </div>
    `;
  }

  /** Score readout + declared-intent vs measured-classification contrast. */
  private _renderScoreHeader(vm: OverviewTabViewModel): TemplateResult {
    const { scoreText, declared, measured } = vm;
    return html`
      <div style="text-align: center; margin-bottom: 24px;">
        <div
          style="display:flex;align-items:center;justify-content:center;gap:8px;margin-bottom:8px;"
        >
          <div style="font-size: var(--font-size-xl); font-weight: bold;">${scoreText}</div>
          <gs-help-tooltip
            content="Measured crop steering score (−1…+1): positive = generative (promoting flowering), negative = vegetative (promoting growth). This is a measurement of how the substrate is actually behaving, not a setting."
            placement="right"
            label="Crop Steering Score"
          ></gs-help-tooltip>
        </div>
        <div style="display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap;">
          ${declared
            ? html`<div class="cs-mode-badge cs-mode-${declared}">
                Declared: ${declared.toUpperCase()}
              </div>`
            : html`<div class="cs-mode-badge">No declared mode</div>`}
          ${measured
            ? html`<div class="cs-mode-badge cs-mode-${measured}">
                Measured: ${measured.toUpperCase()}
              </div>`
            : nothing}
        </div>
        ${this._renderIntentDeviation(vm)}
      </div>
    `;
  }

  private _renderIntentDeviation(vm: OverviewTabViewModel): TemplateResult | typeof nothing {
    if (vm.intentBanner === 'ontarget') {
      return html`
        <div class="cs-intent cs-intent-ontarget">
          On target — substrate reads ${vm.declared} as intended.
        </div>
      `;
    }
    if (vm.intentBanner === 'deviation') {
      return html`
        <div class="cs-intent cs-intent-deviation">
          Intended ${vm.declared} — substrate reads ${vm.measured}.
        </div>
      `;
    }
    return nothing;
  }

  /** Overnight dryback (absolute VWC points) with last-window peak/trough context. */
  private _renderOvernightDrybackCard(card: OverviewMetricCard): TemplateResult {
    return html`
      <div class="cs-metric-card" data-metric="overnight-dryback">
        <ha-svg-icon
          .path=${OVERVIEW_ICONS.overnightDryback}
          style="color: var(--primary-color); margin-bottom: 8px;"
        ></ha-svg-icon>
        <div class="cs-metric-value">${card.value}</div>
        ${card.sub ? html`<div class="cs-metric-sub">${card.sub}</div>` : nothing}
        <div
          class="cs-metric-label"
          style="display:flex;align-items:center;gap:4px;justify-content:center;"
        >
          Overnight Dryback
          <gs-help-tooltip
            content="The absolute VWC drop (peak − trough, in percentage points) across the most recent completed overnight window. Larger overnight drybacks push the substrate generative."
            placement="bottom"
            label="Overnight Dryback"
          ></gs-help-tooltip>
        </div>
      </div>
    `;
  }

  /** Today's in-cycle (P2) shot count and average P2 dryback. */
  private _renderInCycleDrybackCard(card: OverviewMetricCard): TemplateResult {
    return html`
      <div class="cs-metric-card" data-metric="incycle-dryback">
        <ha-svg-icon
          .path=${OVERVIEW_ICONS.inCycleDryback}
          style="color: var(--info-color, #03a9f4); margin-bottom: 8px;"
        ></ha-svg-icon>
        <div class="cs-metric-value">${card.value}</div>
        <div class="cs-metric-sub">${card.sub}</div>
        <div
          class="cs-metric-label"
          style="display:flex;align-items:center;gap:4px;justify-content:center;"
        >
          In-Cycle Dryback
          <gs-help-tooltip
            content="Average P2 shot-to-shot dryback (absolute VWC points) across today's in-cycle irrigations, with the day's shot count. Smaller, more frequent shots read vegetative."
            placement="bottom"
            label="In-Cycle Dryback"
          ></gs-help-tooltip>
        </div>
      </div>
    `;
  }

  /**
   * Measured pore-EC trend. Sensor-gated per the Capability Unlock Hint rule:
   * when no pore-EC sensors report (locked) the card stays visible but locked
   * with a one-line hint, never silently shows "stable".
   */
  private _renderEcTrendCard(card: OverviewEcTrendCard): TemplateResult {
    if (card.locked) {
      return html`
        <div class="cs-metric-card cs-metric-locked" data-metric="ec-trend">
          <ha-svg-icon
            .path=${card.icon}
            style="color: var(--secondary-text-color); margin-bottom: 8px;"
          ></ha-svg-icon>
          <div class="cs-metric-value">Locked</div>
          <div class="cs-metric-sub">Add a pore-EC sensor in Environment Settings</div>
          <div class="cs-metric-label">EC Trend</div>
        </div>
      `;
    }

    return html`
      <div class="cs-metric-card" data-metric="ec-trend">
        <ha-svg-icon
          .path=${card.icon}
          style="color: ${card.color}; margin-bottom: 8px;"
        ></ha-svg-icon>
        <div class="cs-metric-value">${card.value}</div>
        <div
          class="cs-metric-label"
          style="display:flex;align-items:center;gap:4px;justify-content:center;"
        >
          EC Trend
          <gs-help-tooltip
            content="Whether measured pore EC (nutrient strength in the substrate) is rising, falling, or stable over the day. Rising EC may indicate under-irrigation or salt build-up."
            placement="bottom"
            label="EC Trend"
          ></gs-help-tooltip>
        </div>
      </div>
    `;
  }

  /**
   * Phase state + shot composition diagnostics. Absent on time-based irrigation
   * (no VWC coordinator → null composition). Explains the last fired shot as
   * base × vwc_factor × ec_factor so any shot is end-to-end accountable.
   */
  private _renderShotComposition(
    panel: ShotCompositionPanel | null
  ): TemplateResult | typeof nothing {
    if (!panel) return nothing;

    return html`
      <div class="detail-card cs-shot-composition" data-metric="shot-composition">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;">
          <h3 style="margin:0;border:none;padding:0;">Shot Composition</h3>
          ${panel.phaseLabel
            ? html`<span class="cs-phase-pill">Phase ${panel.phaseLabel}</span>`
            : nothing}
          ${panel.infiltration
            ? html`<span
                class="cs-phase-pill"
                data-metric="infiltration"
                style="color:${panel.infiltration.color};"
                title="How the substrate is responding to the last shot."
                >${panel.infiltration.label}</span
              >`
            : nothing}
        </div>
        ${panel.suppression
          ? html`<p
              class="cs-shot-suppression"
              data-metric="shot-suppression"
              data-held=${panel.suppression.held ? 'true' : 'false'}
              style="font-size:var(--font-size-supporting);margin:0 0 12px;color:${panel.suppression
                .held
                ? 'var(--warning-color, #FF9800)'
                : 'var(--secondary-text-color)'};"
            >
              ${panel.suppression.label}
            </p>`
          : nothing}
        ${panel.rows
          ? html`
              ${panel.rows.map((row, i) =>
                i === panel.rows!.length - 1
                  ? html`<div class="cs-shot-row cs-shot-total">
                      <span>${row.label}</span><span>${row.value}</span>
                    </div>`
                  : html`<div class="cs-shot-row">
                      <span>${row.label}</span><span>${row.value}</span>
                    </div>`
              )}
            `
          : html`<p style="font-size:var(--font-size-supporting);opacity:0.6;margin:0;">
              No shot fired yet this session — modulation capability shown above.
            </p>`}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'irrigation-overview-tab': IrrigationOverviewTab;
  }
}
