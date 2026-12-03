import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { mkdir } from "node:fs/promises";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";

const server = await startOwnedServer({ entrypoint: "scripts/serve-ui.mjs" });
const reproduce = process.argv.includes("--reproduce");
await mkdir(".local/feature123-trait-popup", { recursive: true });
try {
  for (const [name, engine] of Object.entries(
    reproduce ? { chromium } : { chromium, firefox, webkit },
  )) {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 900 },
      });
      page.setDefaultTimeout(5000);
      const errors = [],
        failures = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(server.base + "/traits/");
      const scroller = page.locator(".trait-tree-scroll");
      await scroller.evaluate((n) => n.scrollIntoView({ block: "center" }));
      const box = await scroller.boundingBox();
      await page.mouse.move(
        box.x + box.width / 2,
        Math.min(800, box.y + box.height / 2),
      );
      const before = await page.evaluate(() => scrollY);
      await page.mouse.wheel(0, 300);
      try {
        await page.waitForFunction((old) => scrollY > old + 40, before, {
          timeout: 2000,
        });
      } catch {
        failures.push("Mouse-wheel over the tree does not scroll the document");
      }
      const first = page.locator(
        '[data-tree-record="dmz:trait-equipment-professional"]',
      );
      await first.hover();
      try {
        await first
          .locator(".trait-tree-tooltip")
          .waitFor({ state: "visible", timeout: 1000 });
      } catch {
        failures.push("Named trait has no visible hover label");
      }
      await first.click();
      if ((await page.locator("[data-tree-dialog][open]").count()) !== 1)
        failures.push("Named trait click does not open a details popup");
      if (reproduce) {
        console.log(JSON.stringify({ failures }));
        assert.deepEqual(failures, []);
      }
      assert.deepEqual(failures, []);
      await page.keyboard.press("Escape");
      for (const route of ["/traits/", "/traits/builds/"]) {
        await page.goto(server.base + route);
        if (route.includes("builds"))
          await page
            .locator("#reference-build-validation")
            .filter({ hasText: "points" })
            .waitFor();
        const known = page.locator(
          '[data-tree-record]:not([data-tree-record=""])',
        );
        assert.equal(await known.count(), 18);
        for (let index = 0; index < (await known.count()); index++) {
          const node = known.nth(index),
            label = await node.getAttribute("data-tree-name");
          await node.click();
          const dialog = page.locator("[data-tree-dialog][open]");
          assert.equal(await dialog.count(), 1, label);
          assert(
            (await dialog.boundingBox()).height < 420,
            "short trait details stay compact",
          );
          assert.equal(
            await dialog.locator("[data-tree-title]").innerText(),
            label,
          );
          assert(
            (await dialog.locator("[data-tree-description]").innerText())
              .length > 0,
          );
          assert.equal(
            await dialog.locator("[data-tree-link]").isVisible(),
            true,
          );
          await page.mouse.move(5, 5);
          await page.waitForTimeout(index === 0 ? 600 : 80);
          assert.equal(
            await dialog.count(),
            1,
            "popup must persist after moving off marker",
          );
          await page.keyboard.press("Escape");
          await page.waitForFunction(
            () => !document.querySelector("[data-tree-dialog]").open,
          );
        }
        const node = known.first();
        await node.focus();
        await page.keyboard.press("Enter");
        assert.equal(await page.locator("[data-tree-dialog][open]").count(), 1);
        await page.locator("[data-tree-close]").click();
        await page.waitForFunction(() =>
          document.activeElement?.hasAttribute("data-tree-node"),
        );
        await node.click();
        await page.mouse.click(5, 5);
        assert.equal(
          await page.locator("[data-tree-dialog][open]").count(),
          0,
          "outside click closes",
        );
        await page.setViewportSize({ width: 320, height: 700 });
        await node.click();
        const rect = await page.locator("[data-tree-dialog]").boundingBox();
        assert(
          rect.x >= 0 && rect.x + rect.width <= 321 && rect.height <= 700,
          "popup stays within small viewport",
        );
        await page.evaluate(() => {
          document.documentElement.style.fontSize = "200%";
          document.querySelector("[data-tree-description]").textContent =
            "Synthetic long-description layout fixture. ".repeat(120);
        });
        const largeText = await page
          .locator("[data-tree-dialog]")
          .boundingBox();
        assert(
          largeText.x >= 0 &&
            largeText.x + largeText.width <= 321 &&
            largeText.height <= 700,
          "large text popup stays in viewport",
        );
        assert(
          await page
            .locator("[data-tree-dialog]")
            .evaluate((n) => n.scrollHeight > n.clientHeight),
          "long popup content scrolls internally",
        );
        await page.keyboard.press("Escape");
        await page.evaluate(
          () => (document.documentElement.style.fontSize = ""),
        );
        await page.setViewportSize({ width: 1440, height: 900 });
        if (name !== "webkit") {
          await node.click();
          await page.screenshot({
            path: `.local/feature123-trait-popup/${name}-${route.includes("builds") ? "build" : "directory"}.png`,
          });
          await page.keyboard.press("Escape");
        }
      }
      assert.deepEqual(errors, []);
      console.log(
        `${name}: wheel scroll, hover names, all18 traits on both pages, persistent popups, keyboard/Escape/close/outside, mobile passed`,
      );
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.stop();
}
