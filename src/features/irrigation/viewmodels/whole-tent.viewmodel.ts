/**
 * Whole-tent ViewModel (ADR-0019; growspace_manager ADR-0066 item 2)
 *
 * What Overview shows of the shared supply when the scope is **Whole tent**:
 *
 * - the **Pump** card — which zone the pump is serving, the next [[Supply
 *   Claim]] with its due time, and the [[Dispensed Volume]] meter, "Toward
 *   daily cap X / Y L · n / m cycles", stacked by zone colour;
 * - the **Zones** list — each zone's phase, VWC, litres today and [[Zone
 *   Headline]], a row opening that zone's scope.
 *
 * The supply's state is read off the payload's `supply` and never inferred from
 * the zones: a backend that does not report it reads as "Not reported", not as
 * idle. The cap is a growspace-wide hold, so it is said once, here, and never
 * stamped on a zone. The per-zone split comes from the day's Delivery Attempts,
 * summed the way the backend charges its cap; the meter's label keeps the
 * payload's own totals, and any part of them the day does not itemise yet is a
 * neutral segment rather than a share guessed onto a zone.
 */

import { computed, type ReadableAtom } from 'nanostores';
import type { GrowspaceDevice } from '../../../services/types';
import {
  chargedByZone,
  type DeliveryAttemptsDay,
  type ZoneCharge,
} from '../../../slices/irrigation/delivery-attempts';
import { dispensedTodayLabel } from './water-analytics-tab.viewmodel';
import {
  deriveZoneHeadline,
  orderedZones,
  percent,
  zoneTiming,
  type ZoneTiming,
  type OrderedZone,
  type ZoneHeadline,
  type ZoneText,
} from './zone-scope.viewmodel';

interface PumpState {
  /** `unknown` when the payload carries no supply: never guessed as idle. */
  kind: 'unknown' | 'idle' | 'watering';
  label: string;
  /** The open zone's colour while watering. */
  color: string | null;
}

interface NextClaim {
  zoneId: string;
  zoneName: string;
  color: string | null;
  /** The claim's due time, as a wall-clock time. */
  due: string;
  /** A Manual Run, which goes to the front of the queue (ADR-0061). */
  manual: boolean;
}

/** One stacked part of the meter; `color` null is the neutral, unattributed part. */
export interface MeterSegment {
  key: string;
  label: string;
  color: string | null;
  amount: string;
  /** Percent of the meter's track. */
  width: number;
}

interface PumpCardViewModel {
  state: PumpState;
  next: NextClaim | null;
  /** Claims queued behind the next one. */
  waiting: number;
  /** A growspace-wide hold: said once, on the Pump card, never on a zone. */
  capReached: boolean;
  meter: { label: string; segments: MeterSegment[] };
}

export interface ZoneRow extends ZoneTiming {
  zoneId: string;
  name: string;
  color: string;
  vwc: string;
  /** "—" until the day's attempts are read. */
  litersToday: string;
  headline: ZoneHeadline;
}

export interface WholeTentViewModel {
  pump: PumpCardViewModel;
  zones: ZoneRow[];
}

/** A charge as the zone surfaces print it. */
export const liters = (value: number): string => `${Number(value.toFixed(2))} L`;
export const cycles = (value: number): string => `${value} ${value === 1 ? 'cycle' : 'cycles'}`;
const percentOf = (value: number, scale: number): number =>
  Number(((value / scale) * 100).toFixed(2));

/** A zone the supply names, as its surfaces show it; a zone the payload lacks reads by id. */
function zoneNamed(zones: OrderedZone[], zoneId: string): { name: string; color: string | null } {
  const found = zones.find(({ zone }) => zone.id === zoneId);
  return { name: found?.name ?? zoneId, color: found?.color ?? null };
}

function pumpState(device: GrowspaceDevice, zones: OrderedZone[]): PumpState {
  const supply = device.irrigationSupply;
  if (!supply) return { kind: 'unknown', label: 'Not reported', color: null };
  if (supply.open_zone_id === null) return { kind: 'idle', label: 'Idle', color: null };
  const open = zoneNamed(zones, supply.open_zone_id);
  return { kind: 'watering', label: `Watering ${open.name}`, color: open.color };
}

function nextClaim(device: GrowspaceDevice, zones: OrderedZone[], text: ZoneText) {
  // The payload lists the claims in service order: the first is served next.
  const claim = device.irrigationSupply?.claims[0];
  if (!claim) return null;
  const owner = zoneNamed(zones, claim.zone_id);
  return {
    zoneId: claim.zone_id,
    zoneName: owner.name,
    color: owner.color,
    due: text.time(claim.due_at),
    manual: claim.source === 'manual',
  };
}

/** The day's totals and caps, as the payload reports them. */
interface DailyCap {
  liters: number;
  cycles: number;
  litersCap: number | null | undefined;
  cyclesCap: number | null | undefined;
}

const dailyCap = (device: GrowspaceDevice): DailyCap => ({
  liters: device.volumeDispensedToday ?? 0,
  cycles: device.cyclesToday ?? 0,
  litersCap: device.irrigationConfig?.dailyVolumeCapLiters,
  cyclesCap: device.irrigationConfig?.maxCyclesPerDay,
});

/** What the meter stacks: litres toward the volume cap, or cycles toward the limit. */
interface MeterUnit {
  total: number;
  cap: number | null | undefined;
  of(charge: ZoneCharge | undefined): number;
  amount(value: number): string;
  /** A remainder below this is rounding, not an unattributed charge. */
  noise: number;
}

function meterUnit(cap: DailyCap): MeterUnit {
  return cap.litersCap == null && cap.cyclesCap != null
    ? {
        total: cap.cycles,
        cap: cap.cyclesCap,
        of: (charge) => charge?.cycles ?? 0,
        amount: cycles,
        noise: 0,
      }
    : {
        total: cap.liters,
        cap: cap.litersCap,
        of: (charge) => charge?.liters ?? 0,
        amount: liters,
        noise: 0.005,
      };
}

/**
 * The Dispensed Volume meter. It stacks litres toward the volume cap, or
 * cycles when only the cycle limit is set; with no cap it shares out the day.
 */
function meter(
  cap: DailyCap,
  zones: OrderedZone[],
  charged: Map<string | null, ZoneCharge> | null
): PumpCardViewModel['meter'] {
  const label = dispensedTodayLabel(cap.liters, cap.cycles, cap.litersCap, cap.cyclesCap);
  const unit = meterUnit(cap);
  const shares = charged
    ? zones
        .map(({ zone, name, color }) => ({
          zone,
          name,
          color,
          value: unit.of(charged.get(zone.id)),
        }))
        .filter(({ value }) => value > 0)
    : [];
  const itemised = shares.reduce((sum, { value }) => sum + value, 0);
  // What the payload counts and no listed zone was charged: a removed zone's
  // charge, a shot charged since the day was read, or the whole day unread.
  const unattributed = unit.total - itemised;
  // The day can run ahead of the payload's totals; the track holds both.
  const scale = Math.max(unit.total, itemised, unit.cap ?? 0);
  if (scale <= 0) return { label, segments: [] };

  const segments: MeterSegment[] = shares.map(({ zone, name, color, value }) => ({
    key: zone.id,
    label: name,
    color,
    amount: unit.amount(value),
    width: percentOf(value, scale),
  }));
  if (unattributed > unit.noise) {
    segments.push({
      key: 'other',
      label: charged ? 'Other' : 'Not itemised',
      color: null,
      amount: unit.amount(unattributed),
      width: percentOf(unattributed, scale),
    });
  }
  return { label, segments };
}

function capReached(cap: DailyCap, capHeld: boolean): boolean {
  return (
    // The controller holds a shot that would cross the volume cap before the
    // total meets it, so its own hold is believed first.
    capHeld ||
    (cap.litersCap != null && cap.liters >= cap.litersCap) ||
    (cap.cyclesCap != null && cap.cycles >= cap.cyclesCap)
  );
}

/**
 * Pure factory: device + chosen scope + the day's attempts + whether the
 * controller holds on a cap → the Whole-tent render input, or null when there
 * is no Whole tent to show: fewer than two zones, or a zone's scope chosen.
 */
export function createWholeTentViewModel(
  $device: ReadableAtom<GrowspaceDevice | undefined>,
  $scope: ReadableAtom<string | null>,
  $day: ReadableAtom<DeliveryAttemptsDay | null>,
  $capHeld: ReadableAtom<boolean>,
  text: ZoneText
): ReadableAtom<WholeTentViewModel | null> {
  return computed([$device, $scope, $day, $capHeld], (device, scope, day, capHeld) => {
    const zones = orderedZones(device);
    if (!device || zones.length < 2) return null;
    if (zones.some(({ zone }) => zone.id === scope)) return null;

    const charged = day && day.growspace_id === device.deviceId ? chargedByZone(day) : null;
    const supply = device.irrigationSupply;
    const cap = dailyCap(device);
    const next = nextClaim(device, zones, text);
    return {
      pump: {
        state: pumpState(device, zones),
        next,
        waiting: next ? (supply?.claims.length ?? 1) - 1 : 0,
        capReached: capReached(cap, capHeld),
        meter: meter(cap, zones, charged),
      },
      zones: zones.map(({ zone, name, color }) => ({
        zoneId: zone.id,
        name,
        color,
        ...zoneTiming(zone),
        vwc: percent(zone.vwc),
        litersToday: charged ? liters(charged.get(zone.id)?.liters ?? 0) : '—',
        headline: deriveZoneHeadline(zone, supply),
      })),
    };
  });
}
