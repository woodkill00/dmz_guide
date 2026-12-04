import { runSidebarTests } from "./sidebar-navigation.mjs";
import { selectBrowserEngines } from "./engine-selection.mjs";
import { runDashboardTests } from "./dashboard.mjs";
import { runX01RunTests } from "./x01-run-planner.mjs";
import { runWeaponAcquisitionTests } from "./weapon-acquisition.mjs";
import { runHomeWorkflowTests } from "./home-workflows.mjs";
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
import { firefox, webkit } from "playwright";
import { startBrowserServer } from "./server.mjs";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { runEditorTests } from "./editor.mjs";
import { runLocalNetworkTests } from "./offline.mjs";
import { monitorBrowser, optionalCamoArtwork } from "./health.mjs";
await writeFile("dist/__test-text-zoom.css", ":root{font-size:200%}");
const server = await startBrowserServer();
const { base } = server;
const passed = [];
let failure;
try {
  await mkdir("test-results", { recursive: true });
  for (const name of selectBrowserEngines(process.argv.slice(2), [
    "firefox",
    "webkit",
  ])) {
    const engine = { firefox, webkit }[name];
    const browser = await engine.launch({ headless: true });
    const health = monitorBrowser(browser, {
      optionalArtwork: await optionalCamoArtwork(base),
    });
    try {
      await runArmoryTests({ browser, base });
      await runWeaponsDirectoryTests({ browser, base, name });
      await runGunsmithTests({ browser, base });
      await runCodmunityTests({ browser, base });
      await runHomeWorkflowTests({ browser, base });
      await runX01RunTests({ browser, base, name });
      await runSidebarTests({
        browser,
        base,
        name: name,
      });
      await runDashboardTests({
        browser,
        base,
        name,
        captureScreenshots: name !== "webkit",
      });
      await runKeysTests({ browser, base });
      await runKeyWorkspaceTests({ browser, base });
      await runArmoryWorkbenchTests({ browser, base });
      await runWeaponAcquisitionTests({
        browser,
        base,
        name,
        captureScreenshots: name !== "webkit",
      });
      await runWeaponManagerTests({ browser, base });
      await runNavigationDirectoryTests({
        browser,
        base,
        captureScreenshots: name !== "webkit",
      });
      await runTieredUpgradeTests({ browser, base });
      await runTieredUpgradeTests({ browser, base, fontFamily: "Verdana" });
      await runCollectionTests({ browser, base });
      await runWorkbenchTests({ browser, base });
      await runCompactUITests({ browser, base });
      await runUpgradeDashboardTests({ browser, base });
      await runRefinedInventoryTests({
        browser,
        base,
        captureScreenshots: name !== "webkit",
      });
      await runUpgradeTests({
        browser,
        base,
        // Preserve the repository's CSP-safe WebKit functional/layout policy.
        captureScreenshots: name !== "webkit",
      });
      const { runMetadataFloorTests } = await import("./metadata-floor.mjs");
      await runMetadataFloorTests({
        browser,
        base,
        mode: "fixed",
        captureScreenshots: name !== "webkit",
      });
      const context = await browser.newContext({
          viewport: { width: 390, height: 844 },
        }),
        page = await context.newPage();
      await page.goto(base);
      await page.waitForLoadState("networkidle");
      const directory = page.locator('.site-nav [data-feature-id="features"]');
      await revealNavigationTarget(page, directory);
      await directory.focus();
      await page.keyboard.press("Enter");
      await page.waitForURL((url) => url.pathname === "/features/");
      const mapLink = page.locator(
        '[data-feature-card] [data-feature-id="maps"]',
      );
      await mapLink.waitFor();
      await mapLink.focus();
      await page.keyboard.press("Enter");
      await page.waitForSelector("#location-list button");
      assert.match(
        await page.locator("#location-count").textContent(),
        /0 plotted/,
      );
      if (name !== "webkit")
        await page.screenshot({
          path: `test-results/${name}-maps-390.png`,
          fullPage: true,
        });
      await context.close();
      await runEditorTests({
        browser,
        base,
        captureScreenshots: name !== "webkit",
      });
      await runLocalNetworkTests({
        browser,
        base,
        captureScreenshots: name !== "webkit",
      });
      const { runDraftSafetyTests } = await import("./draft-safety.mjs");
      await runDraftSafetyTests({
        browser,
        base,
        captureScreenshots: name !== "webkit",
      });
      const { runRecoveryTruthfulnessTests } = await import(
        "./recovery-truthfulness.mjs"
      );
      await runRecoveryTruthfulnessTests({
        browser,
        base,
        captureScreenshots: name !== "webkit",
      });
      const { runReaderFlowTests } = await import("./reader-flow.mjs");
      await runReaderFlowTests({
        browser,
        base,
        captureScreenshots: name !== "webkit",
      });
      health();
      server.assertAlive();
      passed.push(
        `${name}: native navigation, narrow maps, IndexedDB portable raster roundtrip and local-network tests passed`,
      );
    } finally {
      await browser.close();
    }
  }
} catch (error) {
  failure = error;
  throw error;
} finally {
  await server.stop(failure);
}
for (const message of passed) console.log(message);
import { runWeaponsDirectoryTests } from "./weapons-directory.mjs";
import { revealNavigationTarget } from "./workspace-controls.mjs";
