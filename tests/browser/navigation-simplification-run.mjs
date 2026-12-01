import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";
import { features, featureURL } from "../../src/ui/feature-registry.mjs";
import {
  sidebarModel,
  directoryFeatures,
} from "../../src/domain/sidebar-navigation.mjs";
import { mapAdministrationGroups } from "../../src/ui/map-administration-page.mjs";
import { installSidebarMapFixture } from "./sidebar-map-fixture.mjs";
const folder = `.local/visual122/navigation-cleanup/${Date.now()}`;
await mkdir(folder, { recursive: true });
const server = await startOwnedServer({ entrypoint: "scripts/serve-ui.mjs" });
const rows = [],
  model = sidebarModel();
let failure;
try {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await engine.launch(
      name === "chromium" ? { channel: "chrome" } : {},
    );
    try {
      for (const width of [1440, 390]) {
        const context = await browser.newContext({
          viewport: { width, height: 1000 },
        });
        await installSidebarMapFixture(context, server.base);
        const page = await context.newPage();
        for (const path of ["inventory", "hajin-map", "map-help"].map((id) =>
          featureURL(features.find((f) => f.id === id)),
        )) {
          const response = await page.goto(server.base + path);
          assert(response.ok(), path);
          await page.waitForSelector('html[data-sidebar="ready"]');
          const nav = page.locator(".site-nav");
          assert.equal(await nav.locator("[data-sidebar-section]").count(), 7);
          for (const section of model.sections) {
            const ids = section.groups.flatMap((g) => g.items.map((f) => f.id));
            const actual = await nav
              .locator(
                `[data-sidebar-section="${section.id}"] > details > ul a[data-feature-id]`,
              )
              .evaluateAll((links) =>
                links
                  .filter((a) => !a.closest("[data-sidebar-orders]"))
                  .map((a) => a.dataset.featureId),
              );
            assert.deepEqual(actual, ids, path + ": " + section.id);
          }
          assert.equal(
            await nav.locator('[data-feature-id^="tool-"]').count(),
            0,
          );
          assert.equal(
            await nav.locator('[data-sidebar-branch="orders.orders"]').count(),
            0,
          );
          assert.equal(
            await nav.locator('[data-feature-id="run-plan"]').count(),
            1,
          );
          if (width === 390)
            await page
              .getByRole("button", { name: "Menu", exact: true })
              .click();
          await nav
            .locator("[data-sidebar-filter]")
            .fill("no-such-synthetic-menu-item");
          assert(
            await nav.locator("[data-sidebar-directory-link]").isVisible(),
          );
          await nav.locator("[data-sidebar-filter]").fill("");
          rows.push({ name, width, path, status: "passed" });
        }
        await page.goto(
          server.base + "/features/?pack=local%3Asynthetic-private",
        );
        await page.waitForSelector("[data-pin-feature]:not([hidden])");
        assert.equal(
          await page.locator("[data-feature-card]").count(),
          directoryFeatures().length,
        );
        await page
          .locator("#feature-query")
          .fill("Weapon blueprints & acquisition");
        assert(
          await page
            .locator(
              '[data-feature-card]:not([hidden]) [data-feature-id="armory"]',
            )
            .isVisible(),
          "Historical name finds canonical workspace",
        );
        await page.locator("#feature-query").fill("");
        for (const id of ["tool-routes", "tool-updates", "hajin-map"]) {
          const href = await page
            .locator(`[data-feature-card] [data-feature-id="${id}"]`)
            .getAttribute("href");
          const expected = new URL(
            featureURL(features.find((f) => f.id === id)),
            server.base,
          );
          const actual = new URL(href, page.url());
          assert.equal(actual.pathname, expected.pathname);
          assert.equal(
            actual.searchParams.get("tool"),
            expected.searchParams.get("tool"),
          );
          assert.equal(
            actual.searchParams.has("pack"),
            false,
            "Private catalog never leaks to map",
          );
        }
        await page.goto(server.base + "/map-workspace/");
        assert.equal(
          await page.locator("h1").textContent(),
          "Map administration",
        );
        for (const group of mapAdministrationGroups) {
          const panel = page.locator(`[data-map-admin-group="${group.id}"]`);
          if (!(await panel.evaluate((e) => e.open)))
            await panel.locator(":scope > summary").click();
          for (const id of group.ids) {
            const link = panel.locator(`[data-feature-id="${id}"]`);
            assert(await link.isVisible());
            const actual = new URL(await link.getAttribute("href"), page.url());
            const expected = new URL(
              featureURL(features.find((f) => f.id === id)),
              server.base,
            );
            assert.equal(actual.pathname, expected.pathname);
            assert.equal(
              actual.searchParams.get("tool"),
              expected.searchParams.get("tool"),
            );
          }
        }
        await page.evaluate(
          () => (document.documentElement.style.fontSize = "200%"),
        );
        const overflow = await page
          .locator("main")
          .evaluate((main) => main.scrollWidth > main.clientWidth + 1);
        assert.equal(overflow, false, "Administration fits at 200% text");
        if (name !== "webkit")
          await page.screenshot({
            path: `${folder}/${name}-${width}.png`,
            fullPage: true,
          });
        await context.close();
      }
      console.log(
        name +
          ": guide/map/help menus, canonical discovery and administration PASS",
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
        rows,
        error: failure ? String(failure.stack) : null,
      },
      null,
      2,
    ),
  );
  await server.stop(failure);
}
