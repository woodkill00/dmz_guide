import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { mkdir } from "node:fs/promises";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";
import registry from "../../src/content/field-reference-images.json" with { type: "json" };
import { referenceImagePath } from "../../src/content/reference-images.mjs";

const server = await startOwnedServer({ entrypoint: "scripts/serve-ui.mjs" });
await mkdir(".local/feature123-media", { recursive: true });
try {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await engine.launch({ headless: true });
    try {
      const context = await browser.newContext();
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      for (const [route, count] of [
        ["traits", 55],
        ["operators", 5],
        ["vehicles", 13],
      ]) {
        await page.goto(`${server.base}/${route}/`);
        await page.waitForFunction(
          (expected) =>
            document.querySelectorAll(
              "#reference-rows img[data-reference-image]",
            ).length === expected,
          count,
        );
        assert.equal(
          await page
            .locator("#reference-rows img[data-reference-image]")
            .evaluateAll((imgs) =>
              imgs.every((img) => img.complete && img.naturalWidth > 0),
            ),
          true,
        );
        for (const width of [390, 1440]) {
          await page.setViewportSize({ width, height: 1000 });
          assert.equal(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
            true,
            `${name} ${route} overflow at ${width}`,
          );
        }
      }
      const [id, record] = Object.entries(registry.records).find(
        ([, r]) => r.assetIds.length,
      );
      const type = id.split(":")[1].split("-")[0];
      const detail = `${server.base}/${type}s/${id.replace(":", "--")}/`;
      await page.goto(detail);
      await page.locator("img.reference-artwork").waitFor();
      await page.screenshot({
        path: `.local/feature123-media/${name}-detail.png`,
        fullPage: true,
      });
      const path = referenceImagePath(registry.assets[record.assetIds[0]]);
      await context.route(`**${path}`, (route) =>
        route.fulfill({ status: 404, body: "missing" }),
      );
      await page.reload();
      await page.waitForTimeout(700);
      assert.equal(
        await page.locator("span.reference-artwork").count(),
        1,
        "missing artwork must retain placeholder",
      );
      assert.equal(await page.locator("img.reference-artwork").count(), 0);
      await context.unroute(`**${path}`);
      await context.route(`**${path}`, (route) =>
        route.fulfill({
          status: 200,
          contentType: "image/png",
          body: "invalid raster",
        }),
      );
      await page.reload();
      await page.waitForTimeout(700);
      assert.equal(
        await page.locator("span.reference-artwork").count(),
        1,
        "corrupt artwork must retain placeholder",
      );
      await context.unroute(`**${path}`);
      await context.route("**/local-site/status.json", (route) =>
        route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ kind: "dmz-unified-local-site", maps: false }),
        }),
      );
      await page.reload();
      await page.waitForTimeout(700);
      assert.equal(
        await page.locator("span.reference-artwork").count(),
        1,
        "non-map builds retain placeholder",
      );
      await context.unroute("**/local-site/status.json");
      await page.goto(`${server.base}/operators/skins/`);
      assert.equal(
        await page.locator("#reference-rows img[data-reference-image]").count(),
        0,
        "source skins have no portraits",
      );
      assert.deepEqual(errors, []);
      console.log(
        `${name}: 73 decoded directory images; detail; narrow/wide; missing/corrupt fallbacks; skin association passed`,
      );
      await context.close();
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.stop();
}
