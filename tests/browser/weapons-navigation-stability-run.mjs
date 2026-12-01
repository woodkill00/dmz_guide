import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";
import { installSidebarMapFixture } from "./sidebar-map-fixture.mjs";
import { monitorBrowser, optionalCamoArtwork } from "./health.mjs";
import {
  installFrameProbe,
  continuityIssues,
  finalizeVisualEvidence,
} from "../helpers/visual-regression.mjs";
const engineName =
  process.argv.find((a) => a.startsWith("--engine="))?.split("=")[1] ||
  "chromium";
assert(["chromium", "firefox", "webkit"].includes(engineName));
const width = Number(
  process.argv.find((a) => a.startsWith("--width="))?.split("=")[1] || 1440,
);
assert([390, 1440].includes(width));
const folder = `.local/visual122/weapon-clicks/${engineName}-${width}-${Date.now()}`;
await mkdir(folder, { recursive: true });
const server = await startOwnedServer({ entrypoint: "scripts/serve-ui.mjs" });
let browser, failure;
const results = [];
try {
  browser = await { chromium, firefox, webkit }[engineName].launch(
    engineName === "chromium" ? { channel: "chrome" } : {},
  );
  const health = monitorBrowser(browser, {
    optionalArtwork: await optionalCamoArtwork(server.base),
  });
  const context = await browser.newContext({
    viewport: { width, height: 900 },
  });
  await installSidebarMapFixture(context, server.base);
  const page = await context.newPage();
  const ready = () =>
    page.waitForSelector(
      'main[data-armory-ready="true"][data-armory-busy="false"]',
    );
  await page.goto(server.base + "/armory/");
  await ready();
  await page.waitForSelector('html[data-sidebar="ready"]');
  async function stableClick(link, keyboard = false) {
    if (keyboard) await link.focus();
    await page.evaluate(installFrameProbe, {
      selector: ".weapon-workspace-heading",
      anchorSelector: ".weapon-workspace-heading",
      frames: 45,
    });
    if (keyboard) await page.keyboard.press("Enter");
    else await link.click();
    const samples = await page.evaluate(() => window.__visualProbe.promise);
    assert.deepEqual(
      continuityIssues(samples, {
        mutations: await page.evaluate(() => window.__visualProbe.mutations),
        truncated: await page.evaluate(() => window.__visualProbe.truncated),
      }),
      [],
      "Current-page activation must not move or hide the heading",
    );
  }
  let navigations = 0;
  page.on("request", (r) => {
    if (r.isNavigationRequest() && r.frame() === page.mainFrame())
      navigations++;
  });
  const weapons = page.locator('.site-nav [data-feature-id="armory"]');
  for (let i = 0; i < 3; i++) {
    if (width === 390)
      await page.getByRole("button", { name: "Menu", exact: true }).click();
    await stableClick(weapons, i === 2);
    if (width === 390)
      assert.equal(
        await page.locator(".sidebar-dialog").evaluate((e) => e.open),
        false,
        "Current navigation still dismisses the mobile drawer",
      );
  }
  await ready();
  results.push({ case: "current Weapons menu", navigations });
  const quickWeapons = page.locator(
    '[data-tracker-feature="armory-workbench"]',
  );
  await quickWeapons.scrollIntoViewIfNeeded();
  await stableClick(quickWeapons);
  assert.equal(navigations, 0, "Current Quick Tracker Weapons must not reload");
  const legacy = await context.newPage();
  await legacy.goto(server.base + "/armory/#acquisition");
  await legacy.waitForSelector(
    'main[data-armory-ready="true"][data-armory-busy="false"]',
  );
  assert.equal(
    new URL(legacy.url()).hash,
    "",
    "Obsolete directory bookmark must normalize without an anchor jump",
  );
  await legacy.close();
  await page.goto(server.base + "/armory/m4/#acquisition");
  await ready();
  await page.locator("#weapon-picker").evaluate((e) => (e.open = true));
  const current = page.locator('[data-weapon-context="m4"]');
  await current.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  navigations = 0;
  for (let i = 0; i < 3; i++) await stableClick(current, i === 2);
  await ready();
  results.push({
    case: "current weapon name",
    navigations,
    before,
    after: await page.evaluate(() => scrollY),
  });
  let release;
  const gate = new Promise((r) => (release = r));
  await context.route(
    "**/assets/src/client/armory-workbench.mjs",
    async (route) => {
      await gate;
      await route.continue();
    },
  );
  try {
    const deferred = await context.newPage();
    await deferred.goto(server.base + "/armory/m4/", { waitUntil: "commit" });
    await deferred.locator("#reference").waitFor({ state: "attached" });
    await deferred.evaluate(
      () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(r)),
        ),
    );
    const measure = () =>
      deferred.evaluate(() => ({
        panels: [...document.querySelectorAll("[data-workbench-panel]")]
          .filter((e) => e.getClientRects().length)
          .map((e) => e.id),
        scrollY,
        top: document.querySelector("#acquisition").getBoundingClientRect().y,
      }));
    const before = await measure();
    release();
    await deferred.waitForSelector(
      'main[data-armory-ready="true"][data-armory-busy="false"]',
    );
    const after = await measure();
    results.push({ case: "weapon detail deferred entry", before, after });
  } finally {
    release();
  }
  await writeFile(folder + "/report.json", JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  assert.equal(
    results[0].navigations,
    0,
    "Current Weapons link must not reload the document",
  );
  assert.equal(
    results[1].navigations,
    0,
    "Current weapon name must not reload",
  );
  assert(
    Math.abs(results[1].before - results[1].after) <= 1,
    "Current weapon name must not move the page",
  );
  assert.deepEqual(
    results[2].before.panels,
    ["acquisition"],
    "Only the requested panel is visible before deferred code",
  );
  assert(
    Math.abs(results[2].before.top - results[2].after.top) <= 1,
    "Detail panel must not jump during boot",
  );
  await context.unroute("**/assets/src/client/armory-workbench.mjs");
  await page.goto(server.base + "/armory/");
  await ready();
  await page.locator('[data-weapon-context="m4"]').click();
  await ready();
  assert.equal(new URL(page.url()).pathname, "/armory/m4/");
  assert.equal(
    new URL(page.url()).hash,
    "",
    "A name opens the weapon heading, not an implicit section anchor",
  );
  await page.goto(server.base + "/armory/m4/#camos");
  await ready();
  assert(await page.locator("#camos").isVisible());
  await page.locator('.weapon-workspace-tabs a[href="#reference"]').click();
  await page.locator("#reference").waitFor({ state: "visible" });
  assert(await page.locator("#reference").isVisible());
  const fallback = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width, height: 900 },
  });
  const plain = await fallback.newPage();
  await plain.goto(server.base + "/armory/m4/");
  const visible = await plain
    .locator("[data-workbench-panel]")
    .evaluateAll((es) =>
      es.filter((e) => e.getClientRects().length).map((e) => e.id),
    );
  assert(
    visible.includes("reference") &&
      visible.includes("camos") &&
      visible.length === 8,
    "Without JavaScript the sourced reference sections remain readable",
  );
  await fallback.close();
  health();
  console.log(
    `${engineName} ${width}: repeated pointer/keyboard self-navigation, name destination, deferred panel, tabs and no-JS PASS`,
  );
  await writeFile(
    folder + "/report.json",
    JSON.stringify(
      {
        status: "passed",
        engine: engineName,
        width,
        results,
        additional: [
          "heading URL",
          "camos/reference tabs",
          "no-JS readable sections",
        ],
      },
      null,
      2,
    ),
  );
  await context.close();
} catch (error) {
  failure = error;
  await writeFile(
    folder + "/report.json",
    JSON.stringify(
      {
        status: "failed",
        engine: engineName,
        width,
        results,
        error: String(error.stack || error),
      },
      null,
      2,
    ),
  ).catch(() => {});
  throw error;
} finally {
  await finalizeVisualEvidence({
    priorError: failure,
    writeEvidence: async () => {},
    closeBrowser: () => browser?.close(),
    stopServer: () => server.stop(failure),
  });
}
