import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { mkdir } from "node:fs/promises";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";

const server = await startOwnedServer({ entrypoint: "scripts/serve-ui.mjs" });
await mkdir(".local/feature123-trait-directory", { recursive: true });
try {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({
        viewport: { width: 1440, height: 1000 },
      });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(server.base + "/traits/");
      const groups = page.locator("[data-trait-directory-group]");
      assert.equal(await groups.count(), 5);
      assert.deepEqual(
        await groups.locator("[data-trait-group-count]").allTextContents(),
        ["6", "6", "6", "12", "48"],
      );
      assert.equal(
        await page.locator("#reference-rows [data-reference-card]").count(),
        78,
      );
      for (const group of await groups.all()) {
        const titles = await group.locator("h4 a").allTextContents();
        assert.deepEqual(
          titles,
          titles.slice().sort((a, b) => a.localeCompare(b, "en")),
        );
      }
      const search = page.locator("#reference-query"),
        category = page.locator("#reference-category");
      await search.fill("Equipment Professional");
      assert.equal(
        await page.locator("[data-trait-directory-group]:visible").count(),
        1,
      );
      assert.equal(
        await page
          .locator(
            '[data-trait-directory-group="Warfighter"] [data-trait-group-count]',
          )
          .innerText(),
        "1",
      );
      await search.fill("");
      await category.selectOption("Prestige");
      assert.equal(
        await page.locator("[data-trait-directory-group]:visible").count(),
        1,
      );
      assert.equal(
        await page
          .locator(
            '[data-trait-directory-group="Prestige"] [data-reference-card]:visible',
          )
          .count(),
        12,
      );
      await search.fill("No matching synthetic trait");
      assert.equal(
        await page.locator("[data-trait-directory-group]:visible").count(),
        0,
      );
      await category.selectOption("");
      await search.fill("Adrenaline Burst");
      assert.equal(
        await page
          .locator(
            '[data-trait-directory-group="Random Skills"] [data-trait-group-count]',
          )
          .innerText(),
        "1",
      );
      await search.fill("");
      assert.equal(
        await page.locator("[data-trait-directory-group]:visible").count(),
        5,
      );
      for (const width of [320, 390, 768, 1440, 1920]) {
        await page.setViewportSize({ width, height: 1000 });
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          `${name} directory width${width}`,
        );
      }
      for (const theme of ["light", "dark"]) {
        await page.evaluate((theme) => {
          document.documentElement.dataset.theme = theme;
          document.documentElement.style.fontSize = "200%";
        }, theme);
        await page.setViewportSize({ width: 390, height: 1000 });
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
        );
        const colors = await groups
          .locator("h4 a")
          .evaluateAll((links) => [
            ...new Set(links.map((n) => getComputedStyle(n).color)),
          ]);
        assert.equal(
          colors.length,
          5,
          "four branch hues and neutral remain distinct",
        );
        await page.evaluate(
          () => (document.documentElement.style.fontSize = ""),
        );
        await page.setViewportSize({ width: 1440, height: 1000 });
        if (name !== "webkit") {
          await groups.first().scrollIntoViewIfNeeded();
          await page.screenshot({
            path: `.local/feature123-trait-directory/${name}-${theme}.png`,
          });
        }
      }
      assert.deepEqual(errors, []);
      console.log(
        `${name}: 78 unique grouped cards, alphabetical categories, filters/counts/empty sections,5 widths,both themes/200% passed`,
      );
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.stop();
}
