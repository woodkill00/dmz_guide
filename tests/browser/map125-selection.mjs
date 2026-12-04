import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium, firefox, webkit } from "playwright";
import { createServer } from "../../tools/hajin-map/node_modules/vite/dist/node/index.js";
import { resolve } from "node:path";
import { installSidebarMapFixture } from "./sidebar-map-fixture.mjs";
const oldVariant = process.env.DMZ_UI_VARIANT,
  oldUnified = process.env.DMZ_UNIFIED_SITE;
process.env.DMZ_UI_VARIANT = "modern";
process.env.DMZ_UNIFIED_SITE = "1";
const vite = await createServer({
  root: resolve("tools/hajin-map"),
  configFile: resolve("tools/hajin-map/vite.config.mjs"),
  server: { host: "127.0.0.1", port: 0, hmr: false },
});
await vite.listen();
const server = { base: new URL(vite.resolvedUrls.local[0]).origin };
await mkdir("test-results/reliability125", { recursive: true });
try {
  for (const [name, engine] of Object.entries({
    chromium,
    firefox,
    webkit,
  }).filter(
    ([name]) =>
      !process.env.DMZ_TEST_ENGINE || process.env.DMZ_TEST_ENGINE === name,
  )) {
    const browser = await engine.launch();
    try {
      const context = await browser.newContext({
          viewport: { width: 1440, height: 1000 },
        }),
        page = await context.newPage(),
        errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await installSidebarMapFixture(context, server.base);
      await page.goto(server.base + "/map/");
      await page.locator("[data-display-group]").first().waitFor();
      assert.equal(
        await page.locator("html").getAttribute("data-ui-variant"),
        "modern",
      );
      const toggle = page.locator("#group-nearby-markers");
      if (!(await toggle.isVisible()))
        await page.locator("#ui-task-view").click();
      await toggle.uncheck();
      const marker = page.locator(
        '[data-source-marker-id="sidebar-synthetic-480"]',
      );
      await marker.waitFor();
      await marker.click({ force: true });
      const detail = page.locator("#ui-selection-detail");
      await detail.waitFor({ state: "visible" });
      assert.match(await detail.innerText(), /SYNTHETIC sidebar location 480/);
      for (const theme of ["dark", "light"])
        for (const scale of [1, 2])
          for (const width of [320, 390, 768, 1024, 1440]) {
            await page.evaluate(
              ({ theme, scale }) => {
                document.documentElement.dataset.theme = theme;
                document.documentElement.style.fontSize = scale * 100 + "%";
              },
              { theme, scale },
            );
            await page.setViewportSize({ width, height: 1000 });
            await page.evaluate(() => document.fonts.ready);
            await page
              .waitForFunction(
                () => document.documentElement.scrollWidth <= innerWidth + 1,
              )
              .catch(async (error) => {
                console.log({
                  name,
                  theme,
                  scale,
                  width,
                  overflow: await page.evaluate(() => ({
                    actual: document.documentElement.scrollWidth,
                    viewport: innerWidth,
                    nodes: [...document.querySelectorAll("body *")]
                      .filter((node) => {
                        const r = node.getBoundingClientRect();
                        return (
                          r.width &&
                          r.right > innerWidth + 1 &&
                          !node.closest(".leaflet-pane")
                        );
                      })
                      .slice(-12)
                      .map((node) => ({
                        tag: node.tagName,
                        id: node.id,
                        class: node.className,
                        text: node.textContent.slice(0, 80),
                        width: node.getBoundingClientRect().width,
                        right: node.getBoundingClientRect().right,
                      })),
                  })),
                });
                await page.screenshot({
                  path: `test-results/reliability125/map-overflow-${name}.png`,
                  timeout: 5000,
                });
                throw error;
              });
            assert.equal(
              await detail.isVisible(),
              true,
              `selected detail survives ${theme}/${scale}× layout change at ${width}`,
            );
          }
      await page.evaluate(() => {
        document.documentElement.dataset.theme = "dark";
        document.documentElement.style.fontSize = "100%";
      });
      if (name !== "webkit")
        await page.screenshot({
          path: `test-results/reliability125/map-modern-selected-${name}.png`,
        });
      assert.deepEqual(errors, []);
      console.log(
        name +
          ": unified modern map selected detail retained across five widths, both themes and200% text, no page errors or body overflow",
      );
      await context.close();
      const native = await browser.newContext({ javaScriptEnabled: false });
      await installSidebarMapFixture(native, server.base);
      const fallback = await native.newPage();
      const response = await fallback.goto(server.base + "/map/");
      assert.equal(response.status(), 200);
      assert((await fallback.locator("a[href]").count()) > 0);
      assert((await fallback.locator("noscript").count()) > 0);
      await native.close();
    } finally {
      await browser.close();
    }
  }
} finally {
  await vite.close();
  if (oldVariant === undefined) delete process.env.DMZ_UI_VARIANT;
  else process.env.DMZ_UI_VARIANT = oldVariant;
  if (oldUnified === undefined) delete process.env.DMZ_UNIFIED_SITE;
  else process.env.DMZ_UNIFIED_SITE = oldUnified;
}
