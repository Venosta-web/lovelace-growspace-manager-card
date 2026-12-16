/**
 * Schedules Tab ViewModel (ADR-0019)
 *
 * The pure derivation behind the Irrigation Dialog's Schedules tab — the largest
 * tab adapter. With multiple zones, Whole tent lists each zone's plan.
 * Selecting a zone scopes the irrigation section. Drain is always shared.
 *
 *   - **Manual** (Crop Steering disabled): the scheduled times and inline editor.
 *   - **Crop Steering** (steering draft `enabled`): a read-only panel that hosts
 *     the shared `<crop-steering-day-chart>` and a legend. The shots/phases come
 *     from the PURE `crop-steering-model` helpers (called here, not in the
 *     component), the sensor-presence flags from the Irrigation slice's
 *     `cropSteeringHistory$`.
 *
 * `$sm`-first: the SM carries `tabs.schedules` (durations/draft + inline sub) AND
 * `tabs.steering.draft` (the cross-tab read for shot/phase computation — expected
 * per ADR-0019, the VM reads `$sm`; steering state is never duplicated). The
 * device atom supplies the schedule rows, `flowerWeek`, `irrigationConfig` (for
 * phase boundaries) and is passed through for the chart. The steering draft is
 * passed through beside it, because the chart resolves its own strategy and would
 * otherwise draw the persisted one while this VM already derived the draft (growspace_manager_workspace#130).
 * The history atom supplies the legend's "sensor not configured" flags.
 *
 * Time-of-day (`now` / `isPast` / the now-line) is deliberately NOT derived here:
 * it is view geometry that depends on `Date.now()`, so it stays in the component's
 * `render()` to keep this factory deterministically testable with no clock.
 */

import { atom, computed, type ReadableAtom } from 'nanostores';
import { toIrrigationStrategy } from '../../../adapters/irrigation-strategy';
import { orderedZones, type OrderedZone } from './zone-scope.viewmodel';
import { token } from '../../../styles/variables.generated';
import type { GrowspaceDevice, IrrigationStrategy, IrrigationTime } from '../../../services/types';
import type { CropSteeringHistory } from '../../../schemas/api-schema';
import type { DialogSM, SchedulesSubState } from '../../../dialogs/irrigation-dialog-sm';
import {
  computeCropSteeringCycle,
  computePhases,
  fmtMinuteOfDay,
  resolveSaturationCrossing,
  type CropSteeringShot,
  type CropSteeringPhase,
  type VwcSample,
} from '../../../features/environment/crop-steering-model';

/** One scheduled time block (config row, formatted for the timeline + chips). */
export interface ScheduleTimeVM {
  /** The raw `HH:MM[:SS]` time string — the identity remove/edit are keyed by. */
  timeStr: string;
  /** Minute-of-day start (0–1439). */
  startMin: number;
  /** Effective duration in seconds (falls back to the section default). */
  durationSeconds: number;
}

/** One manual schedule section (irrigation or drain). */
export interface ScheduleSectionVM {
  type: 'irrigation' | 'drain';
  title: string;
  /** Section accent color. */
  color: string;
  /** Default duration shown in the add overlay. */
  defaultDuration: number;
  /** Valid time blocks for the timeline + chips. */
  times: ScheduleTimeVM[];
}

/** A phase chip in the crop-steering legend (label/name/color/target precomputed). */
interface CropSteeringPhaseChipVM {
  id: string;
  label: string;
  name: string;
  color: string;
  target: string;
  /** Shot count appended to the P2 chip only (per the former inline render). */
  shotCount: number | null;
  /** True on the P2 chip while [[Skip P2]] bypasses it — dims the chip. */
  skipped: boolean;
}

/** The read-only crop-steering schedule panel projection. */
export interface CropSteeringScheduleVM {
  /** Null when no strategy is configured (the "set Lights On Time" empty state). */
  configured: boolean;
  /** Number of P2 shots (the cycle length). */
  shotCount: number;
  lightHours: number;
  /** "HH:MM" lights-on / lights-off, preformatted for the photoperiod chip. */
  lightsOnLabel: string;
  lightsOffLabel: string;
  /** Phase legend chips. */
  phases: CropSteeringPhaseChipVM[];
  /** Sensor-presence flags driving the "not configured" legend chips. */
  hasPoreEc: boolean;
  hasBulkEc: boolean;
}

/** Complete render input for `<irrigation-schedules-tab>`. */
export interface SchedulesTabViewModel {
  /** Only a selected zone owns edits on a shared pump. */
  zoneId?: string;
  /** Whole tent offers a labelled plan per zone. */
  zoneSchedules?: { id: string; name: string; color: string; summary: string }[];
  /** The backend history endpoint only covers the growspace's default zone. */
  hideGrowspaceHistory?: boolean;
  /** True when the effective strategy is enabled. */
  isCropSteering: boolean;
  /** The active inline add/edit sub-state (mirrored from the SM). */
  sub: SchedulesSubState;
  /** Irrigation section (manual mode only; null in crop-steering mode). */
  irrigationSection: ScheduleSectionVM | null;
  /** Drain section, present in both modes when a drain pump entity is configured. */
  drainSection: ScheduleSectionVM | null;
  /** Crop-steering panel data (crop-steering mode only; null in manual mode). */
  cropSteering: CropSteeringScheduleVM | null;
  /** Passed straight through so the component can host `<crop-steering-day-chart>`. */
  device: GrowspaceDevice | undefined;
  /**
   * The unsaved steering draft, handed to the hosted chart as its strategy so the
   * preview is derived from the same values this VM's `cropSteering` panel is.
   * Without it the chart would read `device.irrigationStrategy` and keep drawing
   * the last saved strategy while the legend beside it already showed the draft.
   */
  steeringDraft: Partial<IrrigationStrategy>;
}

/** Builds the time-block list for one schedule section (transcribed verbatim). */
function deriveTimes(times: IrrigationTime[], defaultDuration: number): ScheduleTimeVM[] {
  return times
    .filter((t) => t && (t.time || t.start_time))
    .map((t) => {
      const timeStr = (t.time || t.start_time)!;
      const [hh, mm] = timeStr.split(':').map(Number);
      return {
        timeStr,
        startMin: hh * 60 + (mm || 0),
        durationSeconds: t.duration || t.duration_seconds || defaultDuration,
      };
    });
}

function zoneScheduleSummary({ zone, name, color }: OrderedZone) {
  const config = zone.irrigation_config;
  const times = config && deriveTimes(config.irrigation_times, config.irrigation_duration ?? 60);
  const summary = zone.irrigation_strategy?.enabled
    ? 'Crop steering'
    : times?.map((t) => `${t.timeStr.slice(0, 5)} · ${t.durationSeconds}s`).join(' / ') ||
      (times ? 'No times scheduled' : 'Schedule unavailable');
  return { id: zone.id, name, color, summary };
}

function deriveCropSteeringPanel(
  device: GrowspaceDevice | undefined,
  strategy: Partial<IrrigationStrategy>,
  history: CropSteeringHistory | undefined
): CropSteeringScheduleVM {
  const dayHours = device?.irrigationConfig?.resolvedDayHours ?? 12;
  // P1 and P2 are split by the measured Saturation Target crossing, not the clock.
  const vwcSamples: VwcSample[] = (history?.soil_moisture ?? []).flatMap((b) => {
    const atMs = Date.parse(b.timestamp);
    return b.value == null || Number.isNaN(atMs) ? [] : [{ atMs, vwc: b.value }];
  });
  // The one crossing both halves of the projection are drawn from: it splits the
  // phase windows, and under [[Skip P2]] it also closes the shot window.
  const saturationReachedAt = resolveSaturationCrossing(
    strategy as IrrigationStrategy,
    dayHours,
    vwcSamples,
    Date.now(),
    history ? Date.parse(history.lights_on) : null
  );
  const shots: CropSteeringShot[] = computeCropSteeringCycle(
    strategy as IrrigationStrategy,
    dayHours,
    saturationReachedAt
  );
  const phases = computePhases(
    strategy as IrrigationStrategy,
    dayHours,
    device?.irrigationConfig,
    saturationReachedAt
  );

  if (!phases) {
    return {
      configured: false,
      shotCount: 0,
      lightHours: 0,
      lightsOnLabel: '',
      lightsOffLabel: '',
      phases: [],
      hasPoreEc: false,
      hasBulkEc: false,
    };
  }

  const shotCount = shots.length;

  // Shots per phase window, so P1's ramp and P2's maintenance each own their own
  // count instead of P2 being credited with the whole day. P0 and P3 fire none —
  // they get no count at all rather than a "0 shots" chip.
  const shotsIn = (phase: CropSteeringPhase): number =>
    shots.filter((shot) => {
      const [hh, mm] = shot.time.split(':').map(Number);
      const minuteOfDay = hh * 60 + (mm || 0);
      const lifted =
        phases.lightsOnMin + ((((minuteOfDay - phases.lightsOnMin) % 1440) + 1440) % 1440);
      return lifted >= phase.start && lifted < phase.end;
    }).length;

  return {
    configured: true,
    shotCount,
    lightHours: phases.lightHours,
    lightsOnLabel: fmtMinuteOfDay(phases.lightsOnMin),
    lightsOffLabel: fmtMinuteOfDay(phases.lightsOffMin),
    phases: phases.phases.map(
      (p: CropSteeringPhase): CropSteeringPhaseChipVM => ({
        id: p.id,
        label: p.label,
        name: p.name,
        color: p.color,
        target: p.target,
        shotCount: p.id === 'p1' || p.id === 'p2' ? shotsIn(p) : null,
        skipped: p.skipped === true,
      })
    ),
    hasPoreEc: history?.pore_ec !== undefined,
    hasBulkEc: history?.bulk_ec !== undefined,
  };
}

/**
 * Pure factory: the SM atom (carrying both `tabs.schedules` and the cross-tab
 * `tabs.steering.draft`), the device atom (schedule rows + chart + phase config),
 * and the Irrigation slice's `cropSteeringHistory$` → one Schedules VM atom.
 * No `$caps` (the Schedules tab has no nav-visibility capability gating).
 * Testable with no DOM and no clock.
 */
export function createSchedulesTabViewModel(
  $sm: ReadableAtom<DialogSM>,
  $device: ReadableAtom<GrowspaceDevice | undefined>,
  $cropSteeringHistory: ReadableAtom<Map<string, CropSteeringHistory>>,
  $scope: ReadableAtom<string | null> = atom(null)
): ReadableAtom<SchedulesTabViewModel> {
  return computed([$sm, $device, $cropSteeringHistory, $scope], (sm, device, history, scope) => {
    const draft = sm.tabs.schedules.draft;
    const zones = orderedZones(device);
    const multi = zones.length > 1;
    const zone = multi ? zones.find((entry) => entry.zone.id === scope)?.zone : undefined;
    const zoneSchedules = multi && !zone ? zones.map(zoneScheduleSummary) : undefined;
    const config = zone?.irrigation_config;
    // The growspace fields mirror the default zone. Empty or missing schedules
    // on another zone must never inherit those times or its steering draft.
    const steeringDraft = !multi
      ? sm.tabs.steering.draft
      : zone?.irrigation_strategy
        ? toIrrigationStrategy(zone.irrigation_strategy)
        : { enabled: false };
    const isCropSteering = !!steeringDraft.enabled;
    const hideGrowspaceHistory = !!zone && zone.id !== 'default';
    const irrigationDuration = multi
      ? (config?.irrigation_duration ?? 60)
      : draft.irrigationDuration;
    const irrigationTimes = multi
      ? config?.irrigation_times
      : device?.irrigationConfig?.irrigationTimes;
    const drainTimes = device?.irrigationConfig?.drainTimes || [];

    const drainSection: ScheduleSectionVM | null = draft.drainPumpEntity
      ? {
          type: 'drain' as const,
          title: 'Drain Schedule',
          // Six-digit hex through the token map, not var(): the tab concatenates
          // `40`, `99` and `55` onto this (ADR 0045 §1).
          color: token['--metric-drain'],
          defaultDuration: draft.drainDuration,
          times: deriveTimes(drainTimes, draft.drainDuration),
        }
      : null;

    return {
      zoneId: zone?.id,
      zoneSchedules,
      hideGrowspaceHistory,
      isCropSteering,
      sub: sm.tabs.schedules.sub,
      irrigationSection:
        isCropSteering || (multi && !config)
          ? null
          : {
              type: 'irrigation' as const,
              title: 'Irrigation Schedule',
              color: token['--metric-irrigation'],
              defaultDuration: irrigationDuration,
              times: deriveTimes(irrigationTimes ?? [], irrigationDuration),
            },
      drainSection,
      cropSteering: isCropSteering
        ? deriveCropSteeringPanel(
            device,
            steeringDraft,
            hideGrowspaceHistory ? undefined : history.get(device?.deviceId ?? '')
          )
        : null,
      device,
      steeringDraft,
    };
  });
}
