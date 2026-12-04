import { withWorkspaceControl } from "./workspace-controls.mjs";
import { runSidebarTests } from "./sidebar-navigation.mjs";
import { captureReady } from "./capture-readiness.mjs";
import { runHomeWorkflowTests } from "./home-workflows.mjs";
import { runX01RunTests } from "./x01-run-planner.mjs";
import { runOrdersNavigationTests } from "./orders-navigation.mjs";
import { runKeyWorkspaceTests } from "./key-workspace.mjs";
import { runKeysTests } from "./keys.mjs";
import { runCodmunityTests } from "./codmunity.mjs";
import { runGunsmithTests } from "./gunsmith.mjs";
import { runArmoryWorkbenchTests } from "./armory-workbench.mjs";
import { runWeaponManagerTests } from "./weapon-manager.mjs";
import { runArmoryTests } from "./armory.mjs";
import { runCompactUITests } from "./compact-ui.mjs";
import { runWorkbenchTests } from "./collection-workbench.mjs";
import { runCollectionTests } from "./collection-needs.mjs";
import { runTieredUpgradeTests } from "./tiered-upgrades.mjs";
import { runUpgradeDashboardTests } from "./upgrade-dashboard.mjs";
import { runRefinedInventoryTests } from "./refined-inventory.mjs";
import { runNavigationDirectoryTests } from "./navigation-directory.mjs";
import { runUpgradeTests } from "./upgrades.mjs";
import { chromium } from "playwright";
import { startBrowserServer } from "./server.mjs";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
await writeFile("dist/__test-text-zoom.css", ":root{font-size:200%}");
const server = await startBrowserServer();
const { base } = server;
let browser, failure;
try {
  browser = await chromium.launch({
    headless: true,
    chromiumSandbox: true,
    ...(process.env.CI
      ? { channel: "chrome" }
      : process.env.CHROMIUM_PATH
        ? { executablePath: process.env.CHROMIUM_PATH }
        : existsSync("/usr/bin/chromium")
          ? { executablePath: "/usr/bin/chromium" }
          : {}),
  });
  const { monitorBrowser, optionalCamoArtwork } = await import("./health.mjs");
  const checkHealth = monitorBrowser(browser, {
    optionalArtwork: await optionalCamoArtwork(base),
  });
  await mkdir("test-results", { recursive: true });
  await runArmoryTests({ browser, base });
  await runWeaponsDirectoryTests({ browser, base, name: "chromium" });
  await runGunsmithTests({ browser, base });
  await runCodmunityTests({ browser, base });
  await runHomeWorkflowTests({ browser, base });
  await runX01RunTests({ browser, base });
  await runSidebarTests({
    browser,
    base,
    name: "chromium",
  });
  await runOrdersNavigationTests({ browser, base });
  await runKeysTests({ browser, base });
  await runKeyWorkspaceTests({ browser, base });
  await runArmoryWorkbenchTests({ browser, base });
  await runWeaponManagerTests({ browser, base });
  await runNavigationDirectoryTests({ browser, base });
  await runTieredUpgradeTests({ browser, base });
  await runTieredUpgradeTests({ browser, base, fontFamily: "Verdana" });
  await runCollectionTests({ browser, base });
  await runWorkbenchTests({ browser, base });
  await runCompactUITests({ browser, base });
  await runUpgradeDashboardTests({ browser, base });
  await runRefinedInventoryTests({ browser, base });
  await runUpgradeTests({ browser, base, captureScreenshots: true });
  const { runMetadataFloorTests } = await import("./metadata-floor.mjs");
  await runMetadataFloorTests({ browser, base, mode: "fixed" });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base);
  await captureReady(page);
  await page.screenshot({
    path: "test-results/home-desktop.png",
    fullPage: true,
  });
  const routes = ["/", "/catalog/", "/planner/", "/inventory/", "/settings/"];
  for (const route of routes) {
    await page.goto(base + route);
    await captureReady(page);
    assert.equal(
      await page.locator("h1").count(),
      1,
      route + " must have one h1",
    );
  }
  await page.goto(base + "/catalog/");
  assert.equal(
    await page.locator("#catalog-pack").inputValue(),
    "official:mw4-dmz-starter",
  );
  assert.equal(
    await page
      .locator('[data-record-card][data-pack="demo:training-pack"]:visible')
      .count(),
    0,
  );
  await page.goto(base + "/inventory/?pack=demo%3Atraining-pack");
  await page.waitForSelector('[data-field="inventory"]');
  await page.locator('[data-field="inventory"][data-id="demo:wire"]').fill("6");
  await page
    .getByRole("button", { name: "Save inventory", exact: true })
    .click();
  await page.waitForFunction(() =>
    document.querySelector("#save-status").textContent.includes("revision"),
  );
  await page.reload();
  await page.waitForSelector('[data-field="inventory"]');
  assert.equal(
    await page
      .locator('[data-field="inventory"][data-id="demo:wire"]')
      .inputValue(),
    "6",
  );
  await page.goto(base + "/planner/?pack=demo%3Atraining-pack");
  await page.waitForSelector('#goal-select option[value="demo:board-batch"]', {
    state: "attached",
  });
  await page.selectOption("#goal-select", "demo:board-batch");
  await page.fill("#goal-quantity", "3");
  await page.getByRole("button", { name: "Add goal", exact: true }).click();
  await page.waitForFunction(() =>
    document
      .querySelector("#plan-output")
      .textContent.includes("Executable in this manual model"),
  );
  assert.match(
    await page.locator("#plan-output").textContent(),
    /Training board batch/,
  );
  await page.goto(base + "/settings/?pack=demo%3Atraining-pack");
  await page.waitForFunction(() =>
    document.querySelector("#save-status").textContent.includes("Saved"),
  );
  const download = page.waitForEvent("download");
  await page.click("#export-profile");
  const d = await download;
  const backup = JSON.parse(await readFile(await d.path(), "utf8"));
  assert.equal(backup.inventory["demo:wire"], 6);
  await page.click("#reset-profile");
  await page.click("#cancel-reset");
  await page.click("#reset-profile");
  await page.click("#confirm-reset");
  await page.waitForFunction(
    () => document.querySelector("#reset-confirm").hidden,
  );
  await page.setInputFiles("#import-profile", {
    name: "backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(backup)),
  });
  await page.waitForSelector("#restore-preview:not([hidden])");
  await page.click("#cancel-restore");
  await page.setInputFiles("#import-profile", {
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"x":1,"x":2}'),
  });
  await page.waitForSelector("#error:not([hidden])");
  assert.match(await page.locator("#error").textContent(), /Duplicate/);
  await page.setInputFiles("#import-profile", {
    name: "backup.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(backup)),
  });
  await page.click("#apply-restore");
  await page.waitForFunction(
    () => document.querySelector("#restore-preview").hidden,
  );
  // A preview never crosses the active pack boundary.
  await page.setInputFiles("#import-profile", {
    name: "backup-again.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(backup)),
  });
  await page.waitForSelector("#restore-preview:not([hidden])");
  await page.locator(".catalog-context > summary").click();
  await page.selectOption("#pack-select", "official:mw4-dmz-starter");
  await page.waitForFunction(
    () => document.querySelector("#restore-preview").hidden,
  );
  if (!(await page.locator(".catalog-context").evaluate((node) => node.open)))
    await page.locator(".catalog-context > summary").click();
  await page.selectOption("#pack-select", "demo:training-pack");
  await page.waitForFunction(() =>
    document.querySelector("#pack-note").textContent.includes("FICTIONAL"),
  );
  // Cross-tab stale writer cannot overwrite newer state.
  const second = await context.newPage();
  await second.goto(base + "/inventory/?pack=demo%3Atraining-pack");
  await second.waitForSelector('[data-field="inventory"]');
  await page.goto(base + "/inventory/?pack=demo%3Atraining-pack");
  await page.waitForSelector('[data-field="inventory"]');
  await page.locator('[data-id="demo:wire"][data-field="inventory"]').fill("7");
  await page
    .getByRole("button", { name: "Save inventory", exact: true })
    .click();
  await page.waitForFunction(() =>
    document.querySelector("#save-status").textContent.includes("revision"),
  );
  await second
    .locator('[data-id="demo:wire"][data-field="inventory"]')
    .fill("99");
  await second
    .getByRole("button", { name: "Save inventory", exact: true })
    .click();
  await second.waitForSelector("#error:not([hidden])");
  assert.match(await second.locator("#error").textContent(), /Another tab/);
  await second.close();
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(base + "/inventory/?pack=demo%3Atraining-pack");
    await page.waitForSelector('[data-field="inventory"]');
    await page
      .locator('[data-id="demo:wire"][data-field="inventory"]')
      .fill(String(width));
    await page
      .getByRole("button", { name: "Save inventory", exact: true })
      .focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() =>
      document.querySelector("#save-status").textContent.includes("revision"),
    );
    await page.reload();
    await page.waitForSelector('[data-field="inventory"]');
    assert.equal(
      await page
        .locator('[data-id="demo:wire"][data-field="inventory"]')
        .inputValue(),
      String(width),
    );
    for (const route of routes) {
      await page.goto(base + route);
      await captureReady(page);
      await page.screenshot({
        path: `test-results/${route.replaceAll("/", "") || "home"}-${width}.png`,
        fullPage: true,
      });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        `overflow ${width} ${route}`,
      );
    }
    await page.goto(base);
    await page.screenshot({
      path: `test-results/home-${width}.png`,
      fullPage: true,
    });
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto(base + "/inventory/?pack=demo%3Atraining-pack");
  await page.waitForSelector('[data-field="inventory"]');
  await page.screenshot({
    path: "test-results/inventory-desktop.png",
    fullPage: true,
  });
  await withWorkspaceControl(page, "#theme-toggle", async () => {
    await page.click("#theme-toggle");
  });
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  const boundaryContrast = await page
    .locator("input[data-field]")
    .first()
    .evaluate((n) => {
      const s = getComputedStyle(n);
      const luminance = (color) => {
        const rgb = color
          .match(/[\d.]+/g)
          .slice(0, 3)
          .map(Number)
          .map((v) => {
            v /= 255;
            return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
          });
        return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
      };
      const a = luminance(s.borderTopColor),
        b = luminance(s.backgroundColor);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    });
  assert(boundaryContrast >= 3, "Computed light input boundary contrast");
  const beforeFont = await page
    .locator("body")
    .evaluate((n) => parseFloat(getComputedStyle(n).fontSize));
  await page.addStyleTag({ url: base + "/__test-text-zoom.css" });
  assert.equal(
    await page
      .locator("html")
      .evaluate((n) => parseFloat(getComputedStyle(n).fontSize)),
    32,
  );
  assert.equal(
    await page
      .locator("body")
      .evaluate((n) => parseFloat(getComputedStyle(n).fontSize)),
    beforeFont * 2,
  );
  assert(
    await page
      .locator(".skip-link")
      .evaluate((n) => n.getBoundingClientRect().bottom <= 0),
    "Unfocused skip link stays entirely offscreen",
  );
  assert(
    await page
      .locator(
        (await page
          .locator('.site-nav[data-navigation-presentation="sidebar"]')
          .count())
          ? ".sidebar-brand"
          : ".brand-mark",
      )
      .evaluate(
        (n) =>
          n.getBoundingClientRect().height >=
          parseFloat(getComputedStyle(n).fontSize) * 1.3,
      ),
    "Brand scales with text",
  );
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    "200% text zoom overflow",
  );
  await page.screenshot({
    path: "test-results/inventory-light-zoom.png",
    fullPage: true,
  });
  await page.goto(base + "/settings/?pack=demo%3Atraining-pack");
  await page.waitForFunction(() =>
    document.querySelector("#save-status").textContent.includes("Saved"),
  );
  await page.setInputFiles("#import-profile", {
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await page.waitForSelector("#error:not([hidden])");
  assert.equal(
    await page.locator("#error").evaluate((n) => n === document.activeElement),
    true,
    "error summary receives focus",
  );
  await page.goto(base);
  await page.keyboard.press("Tab");
  assert.match(await page.locator(":focus").textContent(), /Skip/);
  await page.keyboard.press("Enter");
  assert.equal(
    await page.locator("#main").evaluate((n) => n === document.activeElement),
    true,
  );
  const denied = await browser.newContext();
  await denied.addInitScript(() =>
    Object.defineProperty(window, "indexedDB", {
      get() {
        throw new Error("Storage denied by test");
      },
    }),
  );
  const deniedPage = await denied.newPage();
  await deniedPage.goto(base + "/inventory/?pack=demo%3Atraining-pack");
  await deniedPage.waitForSelector('[data-field="inventory"]');
  await deniedPage
    .locator('[data-id="demo:wire"][data-field="inventory"]')
    .fill("9");
  await deniedPage
    .getByRole("button", { name: "Save inventory", exact: true })
    .click();
  assert.match(
    await deniedPage.locator("#save-status").textContent(),
    /Unsaved/,
  );
  assert.equal(
    await deniedPage
      .locator('[data-id="demo:wire"][data-field="inventory"]')
      .inputValue(),
    "9",
  );
  const unsavedDownload = deniedPage.waitForEvent("download");
  await deniedPage.locator(".catalog-context > summary").click();
  await deniedPage.click("#export-current-profile");
  const unsaved = await unsavedDownload;
  assert.equal(
    JSON.parse(await readFile(await unsaved.path(), "utf8")).inventory[
      "demo:wire"
    ],
    9,
  );
  await denied.close();
  // Synchronous quota failure preserves the active profile and staged import.
  const quota = await browser.newContext();
  await quota.addInitScript(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (window.failQuota)
        throw new DOMException("Test quota", "QuotaExceededError");
      return put.apply(this, args);
    };
  });
  const qp = await quota.newPage();
  await qp.goto(base + "/settings/?pack=demo%3Atraining-pack");
  await qp.waitForFunction(() =>
    document.querySelector("#save-status").textContent.includes("Saved"),
  );
  await qp.setInputFiles("#import-profile", {
    name: "candidate.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(backup)),
  });
  await qp.evaluate(() => (window.failQuota = true));
  await qp.click("#apply-restore");
  await qp.waitForSelector("#error:not([hidden])");
  assert.equal(await qp.locator("#restore-preview").isVisible(), true);
  const qdownload = qp.waitForEvent("download");
  await qp.locator(".catalog-context > summary").click();
  await qp.click("#export-current-profile");
  const qd = await qdownload;
  assert.deepEqual(
    JSON.parse(await readFile(await qd.path(), "utf8")).inventory,
    {},
  );
  await quota.close();
  const noJS = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await noJS.newPage();
  await staticPage.goto(base + "/catalog/");
  const link = await staticPage
    .locator('a[href*="/items/"]')
    .first()
    .getAttribute("href");
  assert(link);
  await staticPage.goto(base + link);
  assert((await staticPage.locator("main").textContent()).length > 100);
  await noJS.close();
  const notFound = await fetch(base + "/does-not-exist/");
  assert.equal(notFound.status, 404);
  assert.equal(errors.length, 0, errors.join("\n"));
  const { runSharedPlanTests } = await import("./shared-plan.mjs");
  await runSharedPlanTests({ browser, base });
  const { runEditorTests } = await import("./editor.mjs");
  await runEditorTests({ browser, base });
  const { runMapsTests } = await import("./maps.mjs");
  await runMapsTests({ browser, base });
  const { runProgressionTests } = await import("./progression.mjs");
  await runProgressionTests({ browser, base });
  const { runCommunityTests } = await import("./community.mjs");
  await runCommunityTests({ browser, base });
  const { runLocalNetworkTests } = await import("./offline.mjs");
  await runLocalNetworkTests({ browser, base });
  const { runReflowTests } = await import("./reflow.mjs");
  await runReflowTests({ browser, base });
  const { runShowcase } = await import("./showcase.mjs");
  await runShowcase({ browser, base });
  const { runDraftSafetyTests } = await import("./draft-safety.mjs");
  await runDraftSafetyTests({ browser, base });
  const { runRecoveryTruthfulnessTests } = await import(
    "./recovery-truthfulness.mjs"
  );
  await runRecoveryTruthfulnessTests({ browser, base });
  const { runReaderFlowTests } = await import("./reader-flow.mjs");
  await runReaderFlowTests({ browser, base });
  const { runConnectedLayouts } = await import("./connected-layouts.mjs");
  await runConnectedLayouts({ browser, base });
  checkHealth();
  server.assertAlive();
} catch (error) {
  failure = error;
  throw error;
} finally {
  try {
    await browser?.close();
  } catch (error) {
    if (!failure) {
      failure = error;
      throw error;
    }
  } finally {
    await server.stop(failure);
  }
}
console.log(
  "Browser acceptance passed: direct routes, persistence, planning, backup/reset/cancel/restore, hostile import, tab conflict, 320/390px, no-JS and console.",
);
// Feature 073 journeys own isolated local servers and profiles. Keep them
// sequential so their disposable state cannot alter the main acceptance run.
for (const script of [
  "run-plan.mjs",
  "run-plan-mixed.mjs",
  "data-review.mjs",
  "location-timeline.mjs",
  "verified-backup.mjs",
  "mission-coverage.mjs",
  "mission-directory.mjs",
  "dashboard-run.mjs",
  "weapon-acquisition-run.mjs",
  "weapon-camos.mjs",
  "camo-tracker.mjs",
  "mission-encounter.mjs",
  "run-review.mjs",
])
  await import(`./${script}`);
import { runWeaponsDirectoryTests } from "./weapons-directory.mjs";
