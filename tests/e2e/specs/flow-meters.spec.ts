import type { Locator, Page } from '@playwright/test';
import { callHAService, expect, haTest as test } from '../fixtures/ha-setup';
import { ConfigDialog, IrrigationDialog } from '../pages/Dialogs';
import { GrowspaceCard } from '../pages/GrowspaceCard';

/**
 * Issue #1088 — the flow meters editor and the calibration surface (#1040)
 * against the real backend, on the E2E growspace provisioned with one meter on
 * its supply.
 */

const MONITORED_SLUG = 'irrigation_monitored';
const SUPPLY_METER = `sensor.e2e_${MONITORED_SLUG}_irrigation_flow`;
const BASELINE = [{ entity_id: SUPPLY_METER, placement: 'supply' }];
/** Another growspace's simulated meter: a real sensor the backend can classify. */
const ZONE_METER = 'sensor.e2e_veg_irrigation_flow';
/**
 * A water meter in a unit Home Assistant cannot convert. It is a bare state,
 * because HA refuses to set up a template sensor that declares such a unit.
 */
const BAD_METER = 'sensor.e2e_flow_meter_bad_unit';
const REFUSAL =
  `Flow meter ${BAD_METER} has unsupported water unit 'buckets'. ` +
  'Fix unit_of_measurement with a template or utility_meter sensor, or customize.';

const FAILURE_TOAST = 'growspace-toast-ui .toast-notification.error';
const SUCCESS_TOAST = 'growspace-toast-ui .toast-notification.success';

async function states(
  page: Page,
  method: 'GET' | 'POST' | 'DELETE',
  entityId: string,
  data?: object
): Promise<Record<string, any>> {
  const baseURL = process.env.HA_BASE_URL || 'http://localhost:8123';
  const response = await page.request.fetch(`${baseURL}/api/states/${entityId}`, {
    method,
    headers: { Authorization: `Bearer ${process.env.HA_ACCESS_TOKEN}` },
    data,
  });
  expect(response.ok(), `${method} ${entityId} answered ${response.status()}`).toBe(true);
  return response.json();
}

async function growspacePayload(page: Page): Promise<Record<string, any>> {
  return (await states(page, 'GET', `sensor.e2e_${MONITORED_SLUG}_overview`)).attributes;
}

async function storedMeters(page: Page): Promise<unknown> {
  return (await growspacePayload(page)).environment.flow_meters;
}

/** The growspace's implicit zone, the one placement its supply meter leaves free. */
async function onlyZoneId(page: Page): Promise<string> {
  const { zones } = (await growspacePayload(page)).irrigation;
  expect(zones).toHaveLength(1);
  return zones[0].id;
}

async function resetMeters(page: Page, growspaceId: string): Promise<void> {
  await callHAService(page, 'growspace_manager', 'configure_environment', {
    growspace_id: growspaceId,
    flow_meters: BASELINE,
  });
  await expect.poll(() => storedMeters(page)).toEqual(BASELINE);
}

async function openIrrigationTab(
  card: GrowspaceCard
): Promise<{ config: ConfigDialog; editor: Locator }> {
  await card.card.locator('[aria-label="Settings"]').click();
  const config = new ConfigDialog(card.page);
  await config.waitForOpen();
  await config.clickTab('irrigation');
  const editor = config.dialog.locator('config-irrigation-tab [data-section="flow-meters"]');
  await expect(editor.locator(`[data-meter="${SUPPLY_METER}"]`)).toBeVisible();
  return { config, editor };
}

/**
 * Pick a sensor through the event Home Assistant's own picker fires, so the
 * spec does not depend on the markup of its popover, which changes between HA
 * releases.
 */
async function addMeter(editor: Locator, entityId: string): Promise<void> {
  const picker = editor.locator('gm-entity-picker');
  await expect
    .poll(() =>
      picker.evaluate((element) => (element as HTMLElement & { options: string[] }).options)
    )
    .toContain(entityId);
  await picker
    .locator('ha-entity-picker')
    .evaluate(
      (element, value) =>
        element.dispatchEvent(new CustomEvent('value-changed', { detail: { value } })),
      entityId
    );
  await expect(editor.locator(`[data-meter="${entityId}"]`)).toBeVisible();
}

const saveButton = (config: ConfigDialog): Locator =>
  config.dialog.locator('button.md3-button.primary');

test.describe('Flow meters and calibration', () => {
  let card: GrowspaceCard;

  test.beforeEach(async ({ page, testContext }) => {
    test.setTimeout(60_000);
    expect(testContext.irrigationMonitoredGrowspaceId).not.toBe('');
    await resetMeters(page, testContext.irrigationMonitoredGrowspaceId);
    card = new GrowspaceCard(page);
  });

  test.afterEach(async ({ page, testContext }) => {
    await resetMeters(page, testContext.irrigationMonitoredGrowspaceId);
  });

  test('a meter placed on a zone is still there when the dialog is reopened', async ({
    page,
    testContext,
  }) => {
    const zoneId = await onlyZoneId(page);
    await card.navigate(testContext.irrigationMonitoredDashboardPath);
    await card.waitForCardReady();

    const { config, editor } = await openIrrigationTab(card);
    await addMeter(editor, ZONE_METER);
    await expect(editor.locator(`[data-meter="${ZONE_METER}"] select`)).toHaveValue(zoneId);
    await saveButton(config).click();
    await expect(page.locator(SUCCESS_TOAST)).toContainText('Environment configured successfully!');
    await config.dialog.waitFor({ state: 'hidden' });

    await expect
      .poll(() => storedMeters(page))
      .toEqual([...BASELINE, { entity_id: ZONE_METER, placement: zoneId }]);

    // A reload drops every client-side copy, so what reopens is what was stored.
    await page.reload();
    await card.waitForCardReady();
    const reopened = await openIrrigationTab(card);
    await expect(reopened.editor.locator(`[data-meter="${ZONE_METER}"] select`)).toHaveValue(
      zoneId
    );
    await expect(reopened.editor.locator(`[data-meter="${SUPPLY_METER}"] select`)).toHaveValue(
      'supply'
    );
  });

  test("a meter in an unsupported unit is refused in the backend's own words", async ({
    page,
    testContext,
  }) => {
    await states(page, 'POST', BAD_METER, {
      state: '3',
      attributes: {
        friendly_name: 'E2E flow meter bad unit',
        device_class: 'water',
        state_class: 'total_increasing',
        unit_of_measurement: 'buckets',
      },
    });
    try {
      await card.navigate(testContext.irrigationMonitoredDashboardPath);
      await card.waitForCardReady();

      const { config, editor } = await openIrrigationTab(card);
      const refusal = editor.getByRole('alert');
      await addMeter(editor, BAD_METER);
      await expect(refusal).toHaveCount(0);
      await saveButton(config).click();

      await expect(refusal).toContainText(REFUSAL);
      await expect(config.dialog).toHaveAttribute('open', '');
      expect(await storedMeters(page)).toEqual(BASELINE);

      // Editing the meters answers the refusal.
      await editor
        .locator(`[data-meter="${BAD_METER}"]`)
        .getByRole('button', { name: /^Remove/ })
        .click();
      await expect(refusal).toHaveCount(0);
    } finally {
      await states(page, 'DELETE', BAD_METER);
    }
  });

  test('the irrigation Overview shows an Unverified zone while there is no evidence', async ({
    page,
    testContext,
  }) => {
    const pageErrors: string[] = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));
    const zoneId = await onlyZoneId(page);
    await card.navigate(testContext.irrigationMonitoredDashboardPath);
    await card.waitForCardReady();

    await card.clickMenuAction('irrigation');
    const dialog = new IrrigationDialog(page);
    await dialog.waitForOpen();
    // A growspace that does not steer on VWC opens on Schedules.
    await dialog.clickTab('overview');

    const calibration = dialog.dialog.locator('irrigation-calibration');
    const zone = calibration.locator(`[data-calibration-zone="${zoneId}"]`);
    await expect(zone).toContainText('Unverified · 0 samples');
    await expect(zone).toContainText('has read too few shots to judge');
    await expect(calibration.locator(`[data-unattributed="${SUPPLY_METER}"]`)).toContainText(
      'Supply'
    );
    // Nothing is proposed without evidence, and nothing compared without a tank.
    await expect(calibration.locator('[data-calibration="repairs"]')).toHaveCount(0);
    await expect(calibration.locator('[data-calibration="disagreement"]')).toHaveCount(0);

    await expect(page.locator(FAILURE_TOAST)).toHaveCount(0);
    expect(pageErrors).toEqual([]);
  });
});
