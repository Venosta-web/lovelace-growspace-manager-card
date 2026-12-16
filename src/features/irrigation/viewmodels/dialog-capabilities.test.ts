import { describe, it, expect } from 'vitest';
import { atom } from 'nanostores';
import { createDialogCapabilities } from './dialog-capabilities';
import { createGrowspaceDevice } from '../../../services/types';
import type { GrowspaceDevice, IrrigationConfig } from '../../../services/types';

function caps(device: GrowspaceDevice | undefined) {
  const $device = atom<GrowspaceDevice | undefined>(device);
  const $configs = atom<Map<string, IrrigationConfig>>(new Map());
  return createDialogCapabilities($device, $configs).get();
}

const tank = {
  sensorEntity: 'sensor.tank',
  name: 'Tank',
  warningLevel: 10,
  fillLevel: 53,
  isWarning: false,
};

describe('dialog-capabilities – Overview and Steering', () => {
  const timed = createGrowspaceDevice({
    deviceId: 'gs1',
    name: 'Tent',
    irrigationConfig: {
      irrigationPumpEntity: 'switch.pump',
      irrigationTimes: [{ time: '08:00:00', duration: 60 }],
      drainTimes: [],
    },
    irrigationZones: [
      { id: 'left', name: 'Left' },
      { id: 'right', name: 'Right' },
    ],
  });
  const single = { ...timed, irrigationZones: [{ id: 'default', name: 'Tent' }] };
  const sensor = { soilMoistureSensor: 'sensor.soil' };

  it('opens only Overview for multiple timed zones sharing a pump', () => {
    expect(caps(timed)).toMatchObject({ overviewVisible: true, cropSteeringGroupVisible: false });
  });

  it('keeps both tabs for multiple zones with an enabled strategy and no soil sensor', () => {
    const irrigationStrategy = {
      enabled: true,
      lightsOnTime: '06:00',
      p0DurationMinutes: 60,
      p2StopBeforeLightsOffMinutes: 120,
      targetVwcPercent: 55,
      maintenanceDrybackPercent: 2,
      shotDurationSeconds: 10,
      shotIntervalMinutes: 15,
    };
    expect(caps({ ...timed, irrigationStrategy })).toMatchObject({
      overviewVisible: true,
      cropSteeringGroupVisible: true,
    });
  });

  it('keeps both tabs gated together for a single zone', () => {
    expect(caps(single)).toMatchObject({ overviewVisible: false, cropSteeringGroupVisible: false });
    expect(caps({ ...single, environmentAttributes: sensor })).toMatchObject({
      overviewVisible: true,
      cropSteeringGroupVisible: true,
    });
  });

  it('keeps both tabs hidden without a pump, even with multiple zones and a sensor', () => {
    const irrigationConfig = { irrigationTimes: [], drainTimes: [] };
    expect(caps({ ...timed, irrigationConfig, environmentAttributes: sensor })).toMatchObject({
      overviewVisible: false,
      cropSteeringGroupVisible: false,
    });
  });
});

describe('dialog-capabilities – irrigationMethod', () => {
  it("derives 'pump' when a pump entity is configured", () => {
    const device = createGrowspaceDevice({
      deviceId: 'gs1',
      name: 'Tent',
      irrigationConfig: {
        irrigationPumpEntity: 'switch.pump',
        irrigationTimes: [],
        drainTimes: [],
      },
    });
    const c = caps(device);
    expect(c.hasPump).toBe(true);
    expect(c.irrigationMethod).toBe('pump');
  });

  it("derives 'tank' for a gravity/manual setup — tanks present, no pump", () => {
    const device = createGrowspaceDevice({
      deviceId: 'gs1',
      name: 'Tent',
      environmentAttributes: { irrigationTanks: [tank] },
    });
    const c = caps(device);
    expect(c.hasPump).toBe(false);
    expect(c.hasTank).toBe(true);
    expect(c.irrigationMethod).toBe('tank');
  });

  it("derives 'none' when neither a pump nor a tank is configured", () => {
    const device = createGrowspaceDevice({ deviceId: 'gs1', name: 'Tent' });
    const c = caps(device);
    expect(c.irrigationMethod).toBe('none');
  });

  it("prefers 'pump' over 'tank' when both a pump and tanks exist", () => {
    const device = createGrowspaceDevice({
      deviceId: 'gs1',
      name: 'Tent',
      irrigationConfig: {
        irrigationPumpEntity: 'switch.pump',
        irrigationTimes: [],
        drainTimes: [],
      },
      environmentAttributes: { irrigationTanks: [tank] },
    });
    expect(caps(device).irrigationMethod).toBe('pump');
  });
});
