import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";
import { installSidebarMapFixture } from "./sidebar-map-fixture.mjs";
import { finalizeVisualEvidence } from "../helpers/visual-regression.mjs";
const folder = `.local/visual122/search-alignment/${Date.now()}`;
await mkdir(folder, { recursive: true });
const server = await startOwnedServer({ entrypoint: "scripts/serve-ui.mjs" });
const results = [];
let browser, failure;
try {
  for (const [engineName, engine] of Object.entries({
    chromium,
    firefox,
    webkit,
  })) {
    browser = await engine.launch(
      engineName === "chromium" ? { channel: "chrome" } : {},
    );
    try {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
      });
      await installSidebarMapFixture(context, server.base);
      await context.addInitScript(() =>
        localStorage.setItem(
          "dmz-layout-109",
          JSON.stringify({ version: 1, navigationCollapsed: true }),
        ),
      );
      const page = await context.newPage();
      for (const path of ["/inventory/", "/map/"])
        for (const scale of [1, 2]) {
          await page.goto(server.base + path);
          await page.waitForSelector('html[data-sidebar="ready"]');
          await page.evaluate(
            (scale) =>
              (document.documentElement.style.fontSize = scale * 100 + "%"),
            scale,
          );
          const search = page.locator(".sidebar-search");
          assert(await search.isVisible());
          const rect = await search.evaluate((e) => {
            const a = e.getBoundingClientRect(),
              n = e.closest(".site-nav").getBoundingClientRect(),
              svg = e.querySelector("svg"),
              peers = [
                ...e
                  .closest(".site-nav")
                  .querySelectorAll(".sidebar-section > a .sidebar-icon"),
              ];
            const style = getComputedStyle(e),
              pseudo = getComputedStyle(e, "::before");
            const icon = svg?.getBoundingClientRect();
            return {
              linkX: a.x + a.width / 2,
              linkY: a.y + a.height / 2,
              railX: n.x + n.width / 2,
              iconX: icon
                ? icon.x + icon.width / 2
                : a.x +
                  parseFloat(style.paddingLeft) +
                  parseFloat(pseudo.width) / 2,
              iconY: icon ? icon.y + icon.height / 2 : a.y + a.height / 2,
              iconWidth: icon?.width,
              iconHeight: icon?.height,
              peerCenters: peers.map((p) => {
                const r = p.getBoundingClientRect();
                return r.x + r.width / 2;
              }),
              peerSize: parseFloat(getComputedStyle(peers[0]).fontSize),
            };
          });
          assert(
            rect.peerCenters.every(
              (center) => Math.abs(rect.iconX - center) <= 0.5,
            ),
            `${engineName} ${path} ${scale * 100}% search column ${rect.iconX} vs peers ${rect.peerCenters.join(",")}`,
          );
          assert(
            Math.abs(rect.iconY - rect.linkY) <= 0.5,
            "Search is vertically centered",
          );
          assert.equal(
            rect.iconWidth,
            rect.peerSize,
            "Search width matches the menu icon font size",
          );
          assert.equal(
            rect.iconHeight,
            rect.peerSize,
            "Search height matches the menu icon font size",
          );
          assert(await search.getAttribute("href"));
          assert.equal(
            await page
              .locator(".site-nav")
              .getByRole("link", { name: "Search everything", exact: true })
              .count(),
            1,
            "Search retains its accessible name",
          );
          if (engineName !== "webkit")
            await page.screenshot({
              path: `${folder}/${engineName}-${path.includes("map") ? "map" : "guide"}-${scale}.png`,
              clip: { x: 0, y: 0, width: 100 * scale, height: 400 },
            });
          await page
            .getByRole("button", { name: "Expand menu", exact: true })
            .click();
          await page
            .locator('.site-nav[data-sidebar-collapsed="false"]')
            .waitFor();
          assert(
            await search.locator(".sidebar-search-label").isVisible(),
            "Expanded text label stays visible",
          );
          assert(
            !(await search.locator("svg").isVisible()),
            "Decorative icon stays hidden in expanded menu",
          );
          results.push({ engineName, path, scale, rect, status: "passed" });
        }
      await context.close();
      console.log(
        engineName +
          ": guide/map search centered at100/200%, accessible expanded label PASS",
      );
    } finally {
      await browser.close();
      browser = null;
    }
  }
} catch (error) {
  failure = error;
  throw error;
} finally {
  await finalizeVisualEvidence({
    priorError: failure,
    writeEvidence: () =>
      writeFile(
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
      ),
    closeBrowser: () => browser?.close(),
    stopServer: () => server.stop(failure),
  });
}
