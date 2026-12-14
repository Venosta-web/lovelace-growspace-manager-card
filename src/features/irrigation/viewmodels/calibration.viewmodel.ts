/**
 * Calibration ViewModel (ADR-0019; growspace_manager ADR-0064 item 13)
 *
 * What the irrigation dialog's Overview shows of the growspace's `calibration`
 * block — the evidence about its configured flow rate, growspace-wide:
 *
 * - each zone's [[Calibration Confidence]]: its stage, the samples it was
 *   judged from, and how far its meter sits from the estimate;
 * - the [[Tank–Pump Disagreement]]: whether it is raised, its sentence, and
 *   its last judged days;
 * - each meter's [[Unattributed Flow]]: water it read outside every delivery.
 *
 * None of it is a control input and none of it is alerted on. Where there is a
 * fix to apply it is a Calibration Proposal, which stays in Home Assistant's
 * Repairs: this view only says that one is waiting there.
 *
 * It shows only on Whole tent, or a growspace's only zone. A zone's own scope
 * carries its stage on its status card, and a backend that predates the block,
 * or a growspace with no meter and no tank to compare against, shows nothing.
 */

import { computed, type ReadableAtom } from 'nanostores';
import type { GrowspaceDevice } from '../../../services/types';
import type {
  CalibrationZone,
  DisagreementDay,
  TankPumpDisagreement,
  UnattributedFlow,
} from '../../../slices/irrigation/calibration';
import {
  confidenceLabel,
  orderedZones,
  type OrderedZone,
  type ZoneText,
  type ZoneTone,
} from './zone-scope.viewmodel';

/** One zone's Calibration Confidence. */
export interface CalibrationZoneRow {
  zoneId: string;
  /** Null while the implicit zone is the only one (ADR-0057 keeps it unnamed). */
  name: string | null;
  label: string;
  tone: ZoneTone | null;
  /** The meter and how far it sits from the estimate, or that none sees the zone. */
  detail: string;
}

/** One judged day of the Tank–Pump Disagreement. */
interface DisagreementDayRow {
  date: string;
  day: string;
  tank: string;
  pump: string;
  /** Hand Watering taken from the tank that day, which the comparison set aside. */
  handWatering: string | null;
  verdict: string;
  tone: ZoneTone | null;
}

export interface DisagreementView {
  label: string;
  tone: ZoneTone | null;
  /** The backend's own sentence about the latest disagreeing day. */
  sentence: string | null;
  /** Newest first. */
  days: DisagreementDayRow[];
}

export interface UnattributedMeterRow {
  entityId: string;
  meter: string;
  placement: string;
  total: string;
  /** Newest first. */
  days: Array<{ date: string; day: string; amount: string }>;
}

export interface CalibrationViewModel {
  zones: CalibrationZoneRow[];
  /** A Disputed zone has a Calibration Proposal waiting in Repairs. */
  repairs: boolean;
  disagreement: DisagreementView | null;
  unattributed: UnattributedMeterRow[];
}

/** Litres as the irrigation surfaces print them: at most two decimals. */
const liters = (value: number): string => `${Number(value.toFixed(2))} L`;

const capitalised = (code: string): string => {
  const words = code.replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

function zoneDetail(zone: CalibrationZone, text: ZoneText): string {
  if (zone.meter === null) return 'No meter sees this zone';
  const meter = text.label(zone.meter);
  if (zone.median_ratio === null) return `${meter} has read too few shots to judge`;
  const off = Math.round((zone.median_ratio - 1) * 100);
  if (off === 0) return `${meter} matches the estimate`;
  return `${meter} reads ${Math.abs(off)}% ${off > 0 ? 'more' : 'less'} than the estimate`;
}

function zoneRows(
  zones: readonly CalibrationZone[],
  ordered: OrderedZone[],
  text: ZoneText
): CalibrationZoneRow[] {
  const named = ordered.length > 1;
  return zones.map((zone) => ({
    zoneId: zone.zone_id,
    name: named ? (ordered.find((o) => o.zone.id === zone.zone_id)?.name ?? zone.zone_id) : null,
    label: confidenceLabel(zone),
    tone: zone.stage === 'disputed' ? 'warning' : null,
    detail: zoneDetail(zone, text),
  }));
}

const VERDICTS: Record<string, { verdict: string; tone: ZoneTone | null }> = {
  agrees: { verdict: 'Agrees', tone: null },
  disagrees: { verdict: 'Disagrees', tone: 'warning' },
  no_attempt: { verdict: 'Not counted: no pump run', tone: null },
  tank_unknown: { verdict: 'Not counted: tank unread', tone: null },
};

function dayRow(day: DisagreementDay, text: ZoneText): DisagreementDayRow {
  const known = VERDICTS[day.verdict] ?? { verdict: capitalised(day.verdict), tone: null };
  return {
    date: day.date,
    day: text.day(day.date),
    tank: liters(day.tank_drop_l),
    pump: liters(day.pump_l),
    handWatering: day.hand_watering_l > 0 ? liters(day.hand_watering_l) : null,
    ...known,
  };
}

function disagreement(
  signal: TankPumpDisagreement | undefined,
  text: ZoneText
): DisagreementView | null {
  // No tank with a volume: nothing is compared, so there is nothing to say.
  if (!signal || signal.state === 'no_tank') return null;
  const raised = signal.state === 'raised';
  return {
    label: raised
      ? signal.raised_on
        ? `Raised on ${text.day(signal.raised_on)}`
        : 'Raised'
      : capitalised(signal.state),
    tone: raised ? 'warning' : null,
    sentence: signal.message,
    days: [...signal.days].reverse().map((day) => dayRow(day, text)),
  };
}

function unattributed(
  meters: readonly UnattributedFlow[],
  ordered: OrderedZone[],
  text: ZoneText
): UnattributedMeterRow[] {
  return meters.map((meter) => {
    const total = meter.days.reduce((sum, day) => sum + day.unattributed_l, 0);
    const n = meter.days.length;
    return {
      entityId: meter.entity_id,
      meter: text.label(meter.entity_id),
      placement:
        meter.placement === 'supply'
          ? 'Supply'
          : (ordered.find((o) => o.zone.id === meter.placement)?.name ?? meter.placement),
      total: n
        ? `${liters(total)} over ${n} ${n === 1 ? 'day' : 'days'}`
        : 'Not read outside a delivery yet',
      days: [...meter.days].reverse().map((day) => ({
        date: day.date,
        day: text.day(day.date),
        amount: liters(day.unattributed_l),
      })),
    };
  });
}

/**
 * Pure factory: device + chosen scope + text → the calibration render input,
 * or null when there is nothing to show here.
 */
export function createCalibrationViewModel(
  $device: ReadableAtom<GrowspaceDevice | undefined>,
  $scope: ReadableAtom<string | null>,
  text: ZoneText
): ReadableAtom<CalibrationViewModel | null> {
  return computed([$device, $scope], (device, scope) => {
    const block = device?.calibration;
    if (!block) return null;
    const ordered = orderedZones(device);
    if (ordered.length > 1 && ordered.some(({ zone }) => zone.id === scope)) return null;

    const zones = block.zones ?? [];
    const view: CalibrationViewModel = {
      zones: zoneRows(zones, ordered, text),
      repairs: zones.some((zone) => zone.stage === 'disputed'),
      disagreement: disagreement(block.tank_pump_disagreement, text),
      unattributed: unattributed(block.unattributed_flow ?? [], ordered, text),
    };
    // Without a meter or a tank, every zone is Unverified by construction.
    const evidence =
      zones.some((zone) => zone.meter !== null) ||
      view.disagreement !== null ||
      view.unattributed.length > 0;
    return evidence ? view : null;
  });
}
