import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium, firefox, webkit } from "playwright";
import AxeBuilder from "../../tools/hajin-map/node_modules/@axe-core/playwright/dist/index.mjs";
import { startBrowserServer } from "./server.mjs";
import { selectFeatureEngines } from "./engine-selection.mjs";
const server = await startBrowserServer();
try {
  await mkdir(".local/browser-checks", { recursive: true });
  for (const [name, engine] of Object.entries({
    chromium,
    firefox,
    webkit,
  }).filter(([name]) => selectFeatureEngines().includes(name))) {
    const browser = await engine.launch();
    try {
      const context = await browser.newContext({
        reducedMotion: "reduce",
        viewport: { width: 1440, height: 1000 },
      });
      const page = await context.newPage(),
        errors = [],
        writes = [];
      let statusRequests = 0;
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("request", (r) => {
        if (new URL(r.url()).pathname === "/__source-status") statusRequests++;
        if (r.method() !== "GET") writes.push(r.url());
      });
      await page.goto(server.base + "/sources/updates/");
      assert.equal(
        await page.evaluate(() =>
          import("/assets/src/ui/source-updates-page.mjs").then(
            (m) => m.featurePages()[0].page,
          ),
        ),
        "source-updates",
        "Public page modules have no dangling backend dependency",
      );
      assert.equal(
        statusRequests,
        0,
        "Static views never probe an unavailable owner endpoint automatically",
      );
      await page.locator("#source-status-refresh").click();
      await page
        .getByText(
          "Owner-local results unavailable. Use the tool links below; no update has been run.",
          { exact: true },
        )
        .waitFor();
      assert.equal(await page.locator("[data-source-domain]").count(), 4);
      await context.route("**/__source-status", (route) =>
        route.fulfill({
          json: {
            version: 1,
            generatedAt: "2026-12-11T10:00:00Z",
            domains: ["maps", "weapons", "items", "upgrades"].map((id) => ({
              id,
              state: "available",
              attemptAt: "2026-12-11T09:00:00Z",
              lastSuccessAt: "2026-12-10T09:00:00Z",
              partial: id === "maps",
              records:
                id === "weapons"
                  ? [{ label: "Rezi 12", href: "/items/mw4--rezi-12/" }]
                  : [],
              observations: [
                {
                  provider: "SYNTHETIC provider",
                  stage: "staged",
                  outcome: "blocked",
                  at: "2026-12-11T09:00:00Z",
                  counts: { added: 2, changed: 1, unchanged: null, missing: 3 },
                },
              ],
            })),
          },
        }),
      );
      await page.locator("#source-status-refresh").focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction(() =>
        document
          .querySelector("#source-status-message")
          .textContent.startsWith("Saved results read"),
      );
      assert.equal(
        await page
          .locator("#source-status-refresh")
          .evaluate((n) => document.activeElement === n),
        true,
      );
      for (const details of await page
        .locator("[data-source-results] details")
        .all()) {
        await details.locator("summary").click();
        await details
          .getByText("SYNTHETIC provider · staged · blocked", { exact: true })
          .waitFor();
      }
      assert.equal(
        await page.getByText("unchanged: Unknown", { exact: true }).count(),
        4,
      );
      for (const width of [1440, 320]) {
        await page.setViewportSize({ width, height: 900 });
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          true,
        );
        for (const card of await page.locator("[data-source-domain]").all())
          assert.equal(
            await card.evaluate((n) => n.scrollWidth <= n.clientWidth + 1),
            true,
          );
        await page.screenshot({
          path: `.local/browser-checks/source-updates-${name}-${width}.png`,
          fullPage: true,
        });
      }
      if (name === "chromium")
        assert.deepEqual(
          (
            await new AxeBuilder({ page })
              .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
              .analyze()
          ).violations,
          [],
        );
      assert.deepEqual(errors, []);
      assert.deepEqual(writes, []);
      await context.route("**/local-services/manager/**", (route) =>
        route.fulfill({
          contentType: "text/html",
          body: "<h1>SYNTHETIC review tool</h1>",
        }),
      );
      const review = page.getByRole("link", {
        name: "Review weapon updates",
        exact: true,
      });
      assert.equal(
        await review.getAttribute("href"),
        "/local-services/manager/?destination=%2F",
      );
      await review.click();
      await page
        .getByRole("heading", { name: "SYNTHETIC review tool", exact: true })
        .waitFor();
      await page.goto(server.base + "/sources/updates/");
      await page.locator("#source-status-refresh").click();
      const affected = page
        .locator('[aria-label="Known affected records"]')
        .getByRole("link", { name: "Rezi 12", exact: true });
      await affected.click();
      await page.waitForURL("**/items/mw4--rezi-12/");
      await page
        .locator("main")
        .getByRole("heading", { name: "Rezi 12", exact: true })
        .first()
        .waitFor();
      await context.close();
      const staticContext = await browser.newContext({
        javaScriptEnabled: false,
        viewport: { width: 320, height: 900 },
      });
      const staticPage = await staticContext.newPage();
      await staticPage.goto(server.base + "/sources/updates/");
      assert.equal(await staticPage.locator("[data-source-domain]").count(), 4);
      assert.equal(
        await staticPage.locator("[data-source-domain] nav a").count(),
        5,
      );
      assert.equal(
        await staticPage.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        true,
      );
      await staticContext.close();
      console.log(
        `Source updates ${name}: static/unavailable, four domains, keyboard, 320/wide, reduced motion, readonly passed`,
      );
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.stop();
}
