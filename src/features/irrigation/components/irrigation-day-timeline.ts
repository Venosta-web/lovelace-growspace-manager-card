/**
 * Day timeline (growspace_manager ADR-0066 items 2–4)
 *
 * The dumb element for a zone's day: one lane per zone shown, the cap lane
 * under them, P3 shaded and a line at now. Each Delivery Attempt is a mark —
 * its height the litres charged; hollow and dashed while queued, outlined while
 * running, outlined red when aborted, × when suppressed, striped for a replay
 * shot and lettered "M" for a Manual Run, with the wait from `due_at`
 * underlined in dashes. A holding lane is hatched, a replaying one tinted.
 *
 * Under the timeline, the selected attempt's detail, or with nothing selected
 * "Cap so far: Zone 1 x L · …"; on a zone's scope, its shot list.
 *
 * `.vm` in, a `timeline-select` intent out (`attemptId`, null to clear), no
 * state of its own: the selection lives in the dialog shell.
 */

import { LitElement, html, css, nothing, svg, type TemplateResult } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { dialogStyles } from '../../../styles/dialog.styles';
import { statusTokens } from '../../../styles/status.styles';
import type {
  CapLane,
  CapPoint,
  DayTimelineViewModel,
  ShotRow,
  TimelineLane,
  TimelineMark,
} from '../viewmodels/day-timeline.viewmodel';

/** A 0–1 share of the cap lane's scale as SVG's y, which grows downward. */
const svgY = (share: number): number => Number((100 - share * 100).toFixed(2));

/** A cumulative line as SVG steps in a 100 × 100 box, held level until `end`. */
function steps(points: CapPoint[], end: number): string {
  const [first, ...rest] = points;
  const path = [`M${first.at} ${svgY(first.y)}`];
  for (const point of rest) path.push(`H${point.at} V${svgY(point.y)}`);
  path.push(`H${end}`);
  return path.join(' ');
}

/** A stretch of the day as a positioned element's left and width. */
const spanStyle = (from: number, to: number): string =>
  `left:${from}%;width:${Number((to - from).toFixed(2))}%`;

@customElement('irrigation-day-timeline')
export class IrrigationDayTimeline extends LitElement {
  @property({ attribute: false }) vm: DayTimelineViewModel | null = null;

  static styles = [
    dialogStyles,
    statusTokens,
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
      .plot {
        display: grid;
        grid-template-columns: 64px minmax(0, 1fr);
        column-gap: 8px;
      }
      .lane-name {
        display: flex;
        align-items: center;
        height: 44px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: var(--font-size-sm, 0.875rem);
      }
      .lane-name.cap {
        height: 56px;
      }
      .lane-name .dot {
        flex-shrink: 0;
        width: 8px;
        height: 8px;
        margin-right: 4px;
        border-radius: 50%;
        background: var(--lane-color);
      }
      .tracks {
        position: relative;
      }
      .track {
        position: relative;
        box-sizing: border-box;
        height: 44px;
        border-bottom: 1px solid var(--divider-color, rgba(255, 255, 255, 0.1));
      }
      .track.cap {
        height: 56px;
      }
      .overlay {
        position: absolute;
        inset: 0;
        pointer-events: none;
      }
      .p3 {
        position: absolute;
        top: 0;
        bottom: 0;
        background: var(--secondary-text-color);
        opacity: 0.12;
      }
      .now {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 0;
        border-left: 2px solid var(--gm-primary-color);
      }
      .band {
        position: absolute;
        top: 0;
        bottom: 0;
      }
      .band.holding {
        background-image: repeating-linear-gradient(
          -45deg,
          var(--gm-status-danger-fill) 0 4px,
          transparent 4px 8px
        );
      }
      .band.replaying {
        background: var(--gm-status-warning-fill);
      }
      .bars {
        position: absolute;
        top: 14px;
        bottom: 4px;
        left: 0;
        right: 0;
      }
      .mark {
        all: unset;
        box-sizing: border-box;
        position: absolute;
        bottom: 0;
        min-width: 6px;
        min-height: 3px;
        background: var(--lane-color);
        border-radius: 2px 2px 0 0;
        cursor: pointer;
      }
      span.mark {
        cursor: default;
      }
      .mark:focus-visible,
      .mark.selected {
        box-shadow:
          0 0 0 2px var(--card-background-color, #1c1c1c),
          0 0 0 4px var(--gm-primary-color);
      }
      .mark.queued {
        background: transparent;
        border: 1px dashed var(--lane-color);
        min-height: 8px;
      }
      /* The ADR's "white outline": the theme's text colour, white on a dark theme. */
      .mark.running {
        outline: 2px solid var(--primary-text-color);
        outline-offset: 0;
      }
      .mark.aborted {
        outline: 2px solid var(--gm-status-danger);
        outline-offset: 0;
      }
      .mark.suppressed {
        background: transparent;
        min-height: 0;
        height: 0;
      }
      .mark.replay {
        background-image: repeating-linear-gradient(
          45deg,
          var(--lane-color) 0 3px,
          transparent 3px 6px
        );
        background-color: transparent;
        border: 1px solid var(--lane-color);
      }
      .glyph {
        position: absolute;
        bottom: 100%;
        left: 50%;
        transform: translateX(-50%);
        font-size: var(--font-size-xs, 0.75rem);
        font-weight: 700;
        line-height: 1;
        color: var(--primary-text-color);
      }
      .mark.suppressed .glyph {
        bottom: -2px;
        color: var(--secondary-text-color);
      }
      .wait {
        position: absolute;
        bottom: 1px;
        height: 0;
        border-bottom: 2px dashed var(--lane-color);
      }
      svg {
        position: absolute;
        top: 18px;
        left: 0;
        width: 100%;
        height: calc(100% - 22px);
        overflow: visible;
      }
      .cumulative {
        fill: none;
        stroke-width: 2px;
        vector-effect: non-scaling-stroke;
      }
      .cumulative.total {
        stroke: var(--secondary-text-color);
      }
      .cap-line {
        stroke: var(--gm-status-danger);
        stroke-width: 1px;
        stroke-dasharray: 4 3;
        vector-effect: non-scaling-stroke;
      }
      .reached-tick {
        position: absolute;
        top: 14px;
        bottom: 4px;
        border-left: 1px dashed var(--gm-status-danger);
      }
      .reached {
        position: absolute;
        top: 0;
        transform: translateX(-50%);
        white-space: nowrap;
        font-size: var(--font-size-xs, 0.75rem);
        color: var(--gm-status-danger);
      }
      .axis {
        grid-column: 2;
        position: relative;
        margin-top: 2px;
        height: 16px;
        font-size: var(--font-size-xs, 0.75rem);
        color: var(--secondary-text-color);
        font-variant-numeric: tabular-nums;
      }
      .tick {
        position: absolute;
        top: 2px;
      }
      .caption {
        margin: 8px 0 0;
        font-size: var(--font-size-sm, 0.875rem);
        font-variant-numeric: tabular-nums;
      }
      .caption p {
        margin: 0;
      }
      .detail-title {
        font-weight: 600;
      }
      dl {
        display: grid;
        grid-template-columns: max-content 1fr;
        gap: 2px 12px;
        margin: 6px 0 0;
      }
      dt {
        color: var(--secondary-text-color);
      }
      dd {
        margin: 0;
      }
      .shots {
        margin: 12px 0 0;
        padding: 0;
        list-style: none;
      }
      .shots li + li {
        border-top: 1px solid var(--divider-color, rgba(255, 255, 255, 0.1));
      }
      .shot {
        all: unset;
        box-sizing: border-box;
        display: grid;
        grid-template-columns: 56px minmax(0, 1.4fr) minmax(0, 1fr) 64px;
        gap: 8px;
        width: 100%;
        padding: 6px 8px;
        border-radius: 8px;
        cursor: pointer;
        font-size: var(--font-size-sm, 0.875rem);
        font-variant-numeric: tabular-nums;
      }
      .shot:hover,
      .shot[aria-pressed='true'] {
        background: rgba(255, 255, 255, 0.06);
      }
      .shot:focus-visible {
        outline: 2px solid var(--gm-primary-color);
        outline-offset: -2px;
      }
      .shot .liters {
        text-align: end;
      }
    `,
  ];

  render() {
    const vm = this.vm;
    if (!vm) return nothing;
    return html`<section class="detail-card" data-card="timeline" aria-labelledby="timeline-title">
      <h3 id="timeline-title">Today</h3>
      <div class="plot">
        <div class="names">
          ${vm.lanes.map(
            (lane) =>
              html`<span class="lane-name" style="--lane-color:${lane.color}"
                ><span class="dot" aria-hidden="true"></span>${lane.name}</span
              >`
          )}<span class="lane-name cap">Cap</span>
        </div>
        <div class="tracks">
          ${vm.lanes.map((lane) => this._renderLane(lane))} ${this._renderCapLane(vm.cap, vm.now)}
          <div class="overlay" aria-hidden="true">
            ${vm.p3.map(
              (span) => html`<div class="p3" style=${spanStyle(span.from, span.to)}></div>`
            )}
            ${vm.now === null ? nothing : html`<div class="now" style="left:${vm.now}%"></div>`}
          </div>
        </div>
        <div class="axis" aria-hidden="true">
          ${vm.ticks.map(
            (tick) => html`<span class="tick" style="left:${tick.at}%">${tick.label}</span>`
          )}
        </div>
      </div>
      <div class="caption" data-timeline="caption" aria-live="polite">
        ${vm.detail
          ? html`<p class="detail-title">${vm.detail.title} · ${vm.detail.status}</p>
              <dl>
                ${vm.detail.facts.map(
                  (fact) =>
                    html`<dt>${fact.label}</dt>
                      <dd>${fact.value}</dd>`
                )}
              </dl>`
          : html`<p>${vm.capSoFar}</p>`}
      </div>
      ${vm.shots ? this._renderShots(vm.shots) : nothing}
    </section>`;
  }

  private _renderLane(lane: TimelineLane): TemplateResult {
    return html`<div
      class="track"
      data-lane=${lane.zoneId}
      style="--lane-color:${lane.color}"
      role="group"
      aria-label=${lane.name}
    >
      ${lane.band
        ? html`<div
            class="band ${lane.band.kind}"
            style=${spanStyle(lane.band.from, lane.band.to)}
          ></div>`
        : nothing}
      ${lane.marks.map((mark) =>
        mark.wait
          ? html`<span class="wait" style=${spanStyle(mark.wait.from, mark.wait.to)}></span>`
          : nothing
      )}
      <div class="bars">${lane.marks.map((mark) => this._renderMark(mark))}</div>
    </div>`;
  }

  private _renderMark(mark: TimelineMark): TemplateResult {
    const classes = [
      'mark',
      mark.status,
      mark.replay ? 'replay' : '',
      mark.selected ? 'selected' : '',
    ].join(' ');
    const style = `left:${mark.at}%;width:max(${mark.width}%, 6px);height:max(${mark.height}%, 3px)`;
    const glyph = mark.status === 'suppressed' ? '×' : mark.manual ? 'M' : null;
    const content = glyph ? html`<span class="glyph" aria-hidden="true">${glyph}</span>` : nothing;
    if (mark.attemptId === null) {
      return html`<span
        class=${classes}
        data-mark=${mark.id}
        role="img"
        aria-label=${mark.label}
        style=${style}
        >${content}</span
      >`;
    }
    return html`<button
      type="button"
      class=${classes}
      data-mark=${mark.id}
      aria-label=${mark.label}
      aria-pressed=${mark.selected ? 'true' : 'false'}
      style=${style}
      @click=${() => this._select(mark.selected ? null : mark.attemptId)}
    >
      ${content}
    </button>`;
  }

  private _renderCapLane(cap: CapLane, now: number | null): TemplateResult {
    const end = now ?? 100;
    const capY = cap.line ? svgY(cap.line.y) : null;
    return html`<div class="track cap" data-lane="cap" role="img" aria-label=${this._capLabel(cap)}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        ${capY === null
          ? nothing
          : svg`<line class="cap-line" x1="0" x2="100" y1=${capY} y2=${capY}></line>`}
        <path class="cumulative total" d=${steps(cap.total, end)}></path>
        ${cap.share
          ? svg`<path
              class="cumulative share"
              style="stroke:${cap.share.color}"
              d=${steps(cap.share.points, end)}
            ></path>`
          : nothing}
      </svg>
      ${cap.reached
        ? html`<span class="reached-tick" style="left:${cap.reached.at}%"></span
            ><span class="reached" style="left:${cap.reached.at}%">${cap.reached.label}</span>`
        : nothing}
    </div>`;
  }

  private _capLabel(cap: CapLane): string {
    return ['Cumulative charge today', cap.line?.label, cap.reached?.label]
      .filter(Boolean)
      .join(', ');
  }

  private _renderShots(shots: ShotRow[]): TemplateResult {
    return html`<ul class="shots" data-timeline="shots" aria-label="Shots today">
      ${shots.map(
        (shot) =>
          html`<li>
            <button
              type="button"
              class="shot"
              data-shot=${shot.attemptId}
              aria-pressed=${shot.selected ? 'true' : 'false'}
              @click=${() => this._select(shot.selected ? null : shot.attemptId)}
            >
              <span>${shot.time}</span>
              <span>${shot.kind}</span>
              <span>${shot.status}</span>
              <span class="liters">${shot.liters}</span>
            </button>
          </li>`
      )}
    </ul>`;
  }

  private _select(attemptId: string | null) {
    this.dispatchEvent(
      new CustomEvent('timeline-select', { detail: { attemptId }, bubbles: true, composed: true })
    );
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'irrigation-day-timeline': IrrigationDayTimeline;
  }
}
