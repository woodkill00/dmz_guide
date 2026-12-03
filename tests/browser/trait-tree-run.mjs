import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { mkdir } from "node:fs/promises";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";

const server = await startOwnedServer({ entrypoint: "scripts/serve-ui.mjs" });
await mkdir(".local/feature123-trait-tree", { recursive: true });
try {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await engine.launch();
    try {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 1100 },
      });
      const page = await context.newPage(),
        errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      for (const route of ["/traits/", "/traits/builds/"]) {
        await page.goto(server.base + route);
        await page.locator("[data-tree-node]").first().waitFor();
        const nodeRects = await page
          .locator('[data-tree-panel="warfighter"] [data-tree-node]')
          .evaluateAll((ns) =>
            ns.map((n) => {
              const r = n.getBoundingClientRect();
              return { x: r.x, y: r.y, w: r.width, h: r.height };
            }),
          );
        assert(
          nodeRects.every((a, i) =>
            nodeRects.every(
              (b, j) =>
                i === j ||
                a.x + a.w <= b.x + 1 ||
                b.x + b.w <= a.x + 1 ||
                a.y + a.h <= b.y + 1 ||
                b.y + b.h <= a.y + 1,
            ),
          ),
          "built node hit targets must not overlap",
        );
        if (route.includes("builds"))
          await page
            .locator("#reference-build-validation")
            .filter({ hasText: "points" })
            .waitFor();
        assert.equal(await page.locator("[data-tree-node]").count(), 69);
        for (const width of [320, 390, 768, 1440, 1920]) {
          await page.setViewportSize({ width, height: 1100 });
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
            `${name} ${route} overflow${width}`,
          );
        }
        for (const theme of ["light", "dark"]) {
          await page.setViewportSize({ width: 390, height: 1000 });
          await page.evaluate((theme) => {
            document.documentElement.dataset.theme = theme;
            document.documentElement.style.fontSize = "200%";
          }, theme);
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
            `${name} ${route} ${theme} textzoom`,
          );
          await page.evaluate(
            () => (document.documentElement.style.fontSize = ""),
          );
        }
        await page.setViewportSize({ width: 1440, height: 1100 });
        await page.locator('[data-tree-branch="scout"]').click();
        assert.equal(
          await page.locator("[data-tree-panel]:visible").count(),
          1,
        );
        assert.equal(
          await page.locator('[data-tree-panel="scout"]').isVisible(),
          true,
        );
        await page.locator('[data-tree-branch="all"]').click();
        const initial = await page
          .locator(".trait-tree-canvas")
          .first()
          .boundingBox();
        await page
          .getByRole("button", { name: "Zoom in trait tree", exact: true })
          .click();
        assert(
          (await page.locator(".trait-tree-canvas").first().boundingBox())
            .height > initial.height,
        );
        await page
          .getByRole("button", { name: "Reset zoom", exact: true })
          .click();
        assert(
          Math.abs(
            (await page.locator(".trait-tree-canvas").first().boundingBox())
              .height - initial.height,
          ) < 1,
        );
        const node = page.locator(
          '[data-tree-record="dmz:trait-equipment-professional"]',
        );
        await node.focus();
        await page.keyboard.press("Enter");
        assert.equal(
          await page
            .locator(
              route.includes("builds")
                ? "[data-tree-toggle]"
                : "[data-tree-link]",
            )
            .evaluate((n) => n === document.activeElement),
          true,
          "keyboard selection transfers focus to the named trait action",
        );
        await page.keyboard.press("Tab");
        assert.equal(
          await page.locator("[data-tree-title]").innerText(),
          "Equipment Professional",
          "Tab does not replace the committed inspection",
        );
        assert.equal(
          await page.locator("[data-tree-title]").innerText(),
          "Equipment Professional",
        );
        assert.match(
          await page.locator("[data-tree-description]").innerText(),
          /lethal and tactical/i,
        );
        const position = await page
          .locator(".trait-tree-inspector")
          .boundingBox();
        await page.keyboard.press("Escape");
        await node.click();
        const after = await page.locator(".trait-tree-inspector").boundingBox();
        assert(
          Math.abs(position.height - after.height) < 1,
          "details reserve stable space",
        );
        await page.keyboard.press("Escape");
        if (name !== "webkit")
          await page.locator("[data-trait-tree]").screenshot({
            path: `.local/feature123-trait-tree/${name}-${route.includes("builds") ? "build" : "directory"}.png`,
          });
      }
      await page
        .locator('[data-tree-record="dmz:trait-equipment-professional"]')
        .click();
      await page.locator("[data-tree-toggle]").click();
      assert.equal(
        await page
          .locator('[data-build-trait="dmz:trait-equipment-professional"]')
          .isChecked(),
        true,
      );
      assert.equal(
        await page
          .locator('[data-tree-record="dmz:trait-equipment-professional"]')
          .getAttribute("aria-pressed"),
        "true",
      );
      await page.keyboard.press("Escape");
      await page
        .locator("#reference-build-name")
        .fill("Synthetic tree selection");
      await page
        .getByRole("button", { name: "Save build", exact: true })
        .click();
      await page
        .locator("[data-open-build]")
        .filter({ hasText: "Synthetic tree selection" })
        .waitFor();
      await page.reload();
      await page
        .locator("[data-open-build]")
        .filter({ hasText: "Synthetic tree selection" })
        .click();
      assert.equal(
        await page
          .locator('[data-tree-record="dmz:trait-equipment-professional"]')
          .getAttribute("aria-pressed"),
        "true",
        "saved build updates tree after reload",
      );
      await page
        .getByRole("button", { name: "New build", exact: true })
        .click();
      assert.equal(
        await page.locator('[data-tree-node][aria-pressed="true"]').count(),
        0,
      );
      await page.locator('[data-tree-node="warfighter-1"]').click();
      assert.equal(
        await page.locator("[data-tree-toggle]").isVisible(),
        false,
        "random slot cannot invent selected trait",
      );
      assert.equal(await page.locator("[data-build-trait]:checked").count(), 0);
      assert.deepEqual(errors, []);
      console.log(
        `${name}: tree/layout/keyboard/details/zoom/branches/save/reload/new/unknown passed`,
      );
      await context.close();
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.stop();
}
