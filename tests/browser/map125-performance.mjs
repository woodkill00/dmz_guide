import assert from "node:assert/strict";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";
import { installSidebarMapFixture } from "./sidebar-map-fixture.mjs";
const baseline = JSON.parse(
  await readFile(
    "specs/109-sitewide-usability-design/layout-dom-baseline.json",
    "utf8",
  ),
).results;
const budgets = JSON.parse(
  await readFile(
    "specs/109-sitewide-usability-design/performance-budgets.json",
    "utf8",
  ),
);
const server = await startOwnedServer({ entrypoint: "scripts/serve-ui.mjs" }),
  browser = await chromium.launch(),
  results = [];
try {
  for (const width of [390, 1440]) {
    const context = await browser.newContext({
      viewport: { width, height: 1000 },
    });
    const fixture = await installSidebarMapFixture(context, server.base),
      page = await context.newPage();
    assert.equal(fixture.locations, 931);
    assert.equal(fixture.safes, 141);
    assert.equal(fixture.clinics, 19);
    for (const route of ["/map/", "/map/safes/", "/map/loot/"]) {
      await page.goto(server.base + route);
      await page.waitForSelector("html[data-sidebar=ready]");
      if (route === "/map/")
        await page.waitForSelector("#map-status[hidden]", {
          state: "attached",
        });
      else
        await page.waitForFunction(
          () => document.querySelector("#safe-choices")?.disabled === false,
        );
      await page.waitForLoadState("networkidle");
      const actual = await page.evaluate(() => ({
        nodes: document.querySelectorAll("*").length,
        markers: document.querySelectorAll(".leaflet-marker-icon").length,
        candidates: document.querySelectorAll("[data-candidate-key]").length,
        selection: document.querySelector("#selection-count")?.textContent,
        source: document.querySelector("#key-summary")?.textContent,
      }));
      const before = baseline.find(
        (row) => row.route === route && row.width === width,
      );
      assert(before);
      const row = {
        route,
        width,
        before: before.nodes,
        ...actual,
        ratio: actual.nodes / before.nodes,
      };
      results.push(row);
      console.log(JSON.stringify(row));
      assert(
        row.ratio <= budgets.familyDomGrowthMaximumRatio,
        "Unchanged historical DOM budget: " + route + " at " + width,
      );
      if (route === "/map/")
        assert.match(actual.source, /931/, "All source records remain counted");
      else {
        assert.equal(actual.candidates, 40);
        assert.match(
          actual.selection,
          new RegExp(route.includes("safes") ? "141" : "160"),
        );
      }
      const identities = await page.evaluate(async () => {
        const snapshot = await (
          await fetch("/map/maps/hajin/official/markers.json")
        ).json();
        return snapshot.records.map((row) => row.id);
      });
      assert.deepEqual(
        identities,
        Array.from({ length: 931 }, (_, i) => `sidebar-synthetic-${i}`),
        "Fixed source identity set is unchanged",
      );
    }
    await context.close();
  }
  await mkdir("test-results/reliability125", { recursive: true });
  await writeFile(
    "test-results/reliability125/map-dom.json",
    JSON.stringify(
      { fixture: "synthetic-sidebar-931-v1", budgets, results },
      null,
      2,
    ),
  );
  console.log(
    "All6 map DOM comparisons pass the unchanged historical budget with931/141/160 source identities retained.",
  );
} finally {
  await browser.close();
  await server.stop();
}
