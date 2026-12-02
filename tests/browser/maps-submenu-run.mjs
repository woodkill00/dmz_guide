import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";
import { features, featureURL } from "../../src/ui/feature-registry.mjs";
import { installSidebarMapFixture } from "./sidebar-map-fixture.mjs";
const expected = [
  ["hajin-map", "Hajin"],
  ["x01-map", "X01"],
  ["safe-runs", "Safe Run Map"],
  ["loot-runs", "Loot Run Map"],
  ["map-help", "Map help"],
];
const folder = `.local/visual122/maps-submenu/${Date.now()}`;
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
      for (const width of [1440, 390])
        for (const entry of ["/inventory/", "/map/"]) {
          const context = await browser.newContext({
            viewport: { width, height: 900 },
          });
          await installSidebarMapFixture(context, server.base);
          const page = await context.newPage();
          const menu = async () => {
            await page.waitForSelector('html[data-sidebar="ready"]');
            if (
              width === 390 &&
              !(await page.locator(".sidebar-dialog").evaluate((d) => d.open))
            )
              await page
                .getByRole("button", { name: "Menu", exact: true })
                .click();
            const branch = page.locator('[data-sidebar-branch="maps"]');
            if (!(await branch.evaluate((d) => d.open)))
              await branch.locator(":scope > summary").click();
            assert.equal(
              await page.locator('[data-sidebar-branch="maps.maps"]').count(),
              0,
              "No repeated Maps dropdown",
            );
            assert.deepEqual(
              await branch
                .locator(":scope > ul > li > a[data-feature-id]")
                .allTextContents(),
              expected.map((r) => r[1]),
            );
            return branch;
          };
          await page.goto(server.base + entry);
          let branch = await menu();
          for (const [id, label] of expected) {
            const link = branch.getByRole("link", { name: label, exact: true });
            assert(await link.isVisible());
            const actual = new URL(await link.getAttribute("href"), page.url());
            const target = new URL(
              featureURL(
                features.find((f) => f.id === id),
                "guide",
                { mapBase: "/map/" },
              ),
              server.base,
            );
            assert.equal(actual.origin, target.origin);
            assert.equal(actual.pathname, target.pathname);
            await link.click();
            await page.waitForURL((url) => url.pathname === target.pathname);
            branch = await menu();
            assert.equal(
              await page.locator('.site-nav [aria-current="page"]').count(),
              1,
            );
            assert.equal(
              await branch
                .locator('[aria-current="page"]')
                .getAttribute("data-feature-id"),
              id,
              "Specific destination marked current",
            );
          }
          if (engineName !== "webkit" && width === 1440)
            await page.screenshot({
              path: `${folder}/${engineName}-${entry.includes("map") ? "map" : "guide"}.png`,
              clip: { x: 0, y: 0, width: 300, height: 700 },
            });
          results.push({
            engineName,
            width,
            entry,
            destinations: expected.map((r) => r[0]),
            status: "passed",
          });
          await context.close();
        }
      console.log(
        engineName + ": direct map destinations and active links PASS",
      );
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
