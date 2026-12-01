import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";
import { installSidebarMapFixture } from "./sidebar-map-fixture.mjs";
import { monitorBrowser, optionalCamoArtwork } from "./health.mjs";
const folder = `.local/visual122/main-sections/${Date.now()}`;
await mkdir(folder, { recursive: true });
const server = await startOwnedServer({ entrypoint: "scripts/serve-ui.mjs" }),
  results = [];
let failure;
try {
  for (const [engineName, engine] of Object.entries({
    chromium,
    firefox,
    webkit,
  })) {
    const browser = await engine.launch(
      engineName === "chromium" ? { channel: "chrome" } : {},
    );
    try {
      const health = monitorBrowser(browser, {
        optionalArtwork: await optionalCamoArtwork(server.base),
      });
      for (const width of [1440, 390]) {
        const context = await browser.newContext({
          viewport: { width, height: 900 },
        });
        await installSidebarMapFixture(context, server.base);
        const page = await context.newPage();
        const mobile = width === 390;
        const ready = async () => {
          await page.waitForSelector('html[data-sidebar="ready"]');
          await page.waitForFunction(
            () => !document.querySelector('main[aria-busy="true"]'),
          );
          if (
            await page.locator('script[src$="/armory-workbench.mjs"]').count()
          )
            await page.waitForSelector(
              'main[data-armory-ready="true"][data-armory-busy="false"]',
            );
        };
        const open = async () => {
          if (
            mobile &&
            !(await page.locator(".sidebar-dialog").evaluate((d) => d.open))
          )
            await page
              .getByRole("button", { name: "Menu", exact: true })
              .click();
        };
        const measure = () =>
          page.evaluate(() => ({
            inset: getComputedStyle(document.body).paddingInlineStart,
            roots: [...document.querySelectorAll(".sidebar-section > a")].map(
              (e) => ({
                id: e.dataset.featureId,
                y: e.getBoundingClientRect().y,
              }),
            ),
            open: [
              ...document.querySelectorAll(
                "details[data-sidebar-branch][open]",
              ),
            ]
              .map((e) => e.dataset.sidebarBranch)
              .sort(),
          }));
        const same = (before, after, label) => {
          assert.equal(after.inset, before.inset, label + " document inset");
          assert.deepEqual(
            after.roots.map((r) => r.id),
            before.roots.map((r) => r.id),
          );
          for (let i = 0; i < before.roots.length; i++)
            assert(
              Math.abs(before.roots[i].y - after.roots[i].y) <= 1,
              `${label}: ${before.roots[i].id} moved ${before.roots[i].y} to ${after.roots[i].y}`,
            );
        };
        await page.goto(server.base + "/armory/");
        await ready();
        await open();
        // Intentionally no seeded preferences: the previous fixture hid the automatic branch swap.
        assert.equal(
          await page.evaluate(() =>
            localStorage.getItem("dmz-navigation-tree-v1"),
          ),
          null,
        );
        for (const section of [
          "track",
          "orders",
          "reference",
          "manage",
          "maps",
          "home",
          "weapons",
        ]) {
          const link = page.locator(
            `.sidebar-section[data-sidebar-section="${section}"] > a`,
          );
          await link.scrollIntoViewIfNeeded();
          const before = await measure(),
            target = new URL(await link.getAttribute("href"), page.url());
          let release;
          const gate = new Promise((r) => (release = r));
          const hold = async (route) => {
            await gate;
            await route.continue();
          };
          await context.route(
            /\/assets\/src\/client\/layout-system\.mjs$/,
            hold,
          );
          try {
            await link.click({ noWaitAfter: true });
            await page.waitForURL(
              (url) =>
                url.pathname === target.pathname &&
                url.search === target.search,
              { waitUntil: "commit" },
            );
            await page.locator(".site-nav").waitFor({ state: "attached" });
            await page.waitForFunction(() =>
              [...document.querySelectorAll('link[rel="stylesheet"]')].every(
                (l) => l.sheet,
              ),
            );
            if (!mobile && section !== "maps") {
              await page.evaluate(
                () =>
                  new Promise((r) =>
                    requestAnimationFrame(() => requestAnimationFrame(r)),
                  ),
              );
              same(
                before,
                await measure(),
                engineName + " " + section + " deferred",
              );
            }
            release();
            await ready();
            await open();
            const after = await measure();
            same(before, after, engineName + " " + width + " " + section);
            assert.deepEqual(
              after.open,
              before.open,
              "Navigation must not automatically open/close main sections",
            );
            assert.equal(
              await page.evaluate(() =>
                sessionStorage.getItem("dmz-sidebar-navigation-v1"),
              ),
              null,
              "Handoff consumed",
            );
            for (let frame = 0; frame < 30; frame++) {
              await page.evaluate(() => new Promise(requestAnimationFrame));
              same(
                after,
                await measure(),
                section + " post-mount frame" + frame,
              );
            }
            results.push({
              engineName,
              width,
              section,
              before,
              after,
              status: "passed",
            });
          } finally {
            release();
            await context.unroute(
              /\/assets\/src\/client\/layout-system\.mjs$/,
              hold,
            );
          }
        }
        if (!mobile) {
          await page
            .locator('[data-sidebar-branch="orders"] > summary')
            .click();
          await page
            .locator('[data-sidebar-branch="orders.hajin"] > summary')
            .waitFor();
          await page
            .locator('[data-sidebar-branch="orders.hajin"] > summary')
            .click();
          const home = page.locator(
            '.sidebar-section[data-sidebar-section="home"] > a',
          );
          await home.scrollIntoViewIfNeeded();
          const before = await measure();
          let release;
          const gate = new Promise((r) => (release = r));
          const hold = async (route) => {
            await gate;
            await route.continue();
          };
          await context.route(/\/assets\/content\/manifest\.json$/, hold);
          try {
            await home.click({ noWaitAfter: true });
            await page.waitForURL(server.base + "/", { waitUntil: "commit" });
            await page.waitForSelector('html[data-sidebar="ready"]');
            same(before, await measure(), "Loaded Orders reservation");
            release();
            await page
              .locator('[data-sidebar-branch="orders.hajin"] > summary')
              .waitFor();
            await page.waitForFunction(
              () =>
                !document.querySelector("[data-sidebar-orders]").style
                  .minBlockSize,
            );
            same(before, await measure(), "Loaded Orders release");
            assert.equal(
              await page
                .locator('[data-sidebar-branch="orders.hajin"]')
                .evaluate((d) => d.open),
              true,
            );
            results.push({
              engineName,
              width,
              section: "loaded-orders-handoff",
              status: "passed",
            });
          } finally {
            release();
            await context.unroute(/\/assets\/content\/manifest\.json$/, hold);
          }
          if (engineName === "chromium") {
            for (const mode of ["remote", "reset"]) {
              const area = page.locator('[data-sidebar-branch="orders.hajin"]');
              if (!(await area.evaluate((d) => d.open)))
                await area.locator(":scope > summary").click();
              const target = page.locator(
                `.sidebar-section[data-sidebar-section="${mode === "remote" ? "weapons" : "home"}"] > a`,
              );
              await target.scrollIntoViewIfNeeded();
              let releaseOverride;
              const pending = new Promise((r) => (releaseOverride = r));
              const holdOverride = async (route) => {
                await pending;
                await route.continue();
              };
              let other;
              await context.route(
                /\/assets\/content\/manifest\.json$/,
                holdOverride,
              );
              try {
                await target.click({ noWaitAfter: true });
                await page.waitForURL(
                  (url) =>
                    url.pathname === (mode === "remote" ? "/armory/" : "/"),
                  { waitUntil: "commit" },
                );
                await page.waitForSelector('html[data-sidebar="ready"]');
                if (mode === "remote") {
                  await page.evaluate(() => {
                    window.__mainSectionStorage = false;
                    addEventListener("storage", (event) => {
                      if (event.key === "dmz-navigation-tree-v1")
                        window.__mainSectionStorage = true;
                    });
                  });
                  other = await context.newPage();
                  await other.goto(server.base + "/inventory/", {
                    waitUntil: "commit",
                  });
                  await other.evaluate(() =>
                    localStorage.setItem(
                      "dmz-navigation-tree-v1",
                      JSON.stringify({ version: 1, openSections: ["orders"] }),
                    ),
                  );
                  await page.waitForFunction(() => window.__mainSectionStorage);
                } else {
                  await page
                    .locator("[data-workspace-tools] > summary")
                    .click();
                  await page.locator("[data-sidebar-reset]").click();
                }
                releaseOverride();
                await page
                  .locator('[data-sidebar-branch="orders.hajin"]')
                  .waitFor({ state: "attached" });
                assert.equal(
                  await page
                    .locator('[data-sidebar-branch="orders.hajin"]')
                    .evaluate((d) => d.open),
                  false,
                  "A newer " +
                    mode +
                    " preference must supersede pending Orders transfer",
                );
                results.push({
                  engineName,
                  width,
                  section: "pending-orders-" + mode,
                  status: "passed",
                });
              } finally {
                releaseOverride();
                await context.unroute(
                  /\/assets\/content\/manifest\.json$/,
                  holdOverride,
                );
                if (other) await other.close();
              }
            }
          }
          if (engineName !== "webkit")
            await page.screenshot({ path: `${folder}/${engineName}.png` });
        }
        await context.close();
        console.log(`${engineName} ${width}: main section transitions PASS`);
      }
      health();
    } finally {
      await browser.close();
    }
  }
} catch (error) {
  failure = error;
  throw error;
} finally {
  await writeFile(
    folder + "/report.json",
    JSON.stringify(
      {
        status: failure ? "failed" : "passed",
        results,
        error: failure ? String(failure.stack || failure) : null,
      },
      null,
      2,
    ),
  );
  await server.stop(failure);
}
