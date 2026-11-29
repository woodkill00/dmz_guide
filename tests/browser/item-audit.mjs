import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import {
  pageEditorFixture,
  showEditorContent,
} from "../helpers/page-editor.mjs";
for (const [name, type] of Object.entries({ chromium, firefox, webkit })) {
  const f = await pageEditorFixture(),
    b = await type.launch();
  try {
    const c = await b.newContext(),
      p = await c.newPage();
    await p.goto(f.url("test:material"));
    await p.locator("#pe-add-section:enabled").waitFor();
    await showEditorContent(p, { advanced: true });
    await p.locator("label[data-pe-label=rarity] input").first().fill("Rare");
    await p.getByText("Source update rules", { exact: true }).click();
    await p
      .getByLabel("rarity updates", { exact: true })
      .selectOption("manual");
    await p.locator("#pe-version").fill("2");
    await p.locator("#pe-validate").click();
    await p.locator("#pe-save:enabled").waitFor();
    await p.locator("#pe-save").click();
    await p.waitForFunction(() =>
      document.querySelector("#pe-status").textContent.includes("Saved"),
    );
    const r = await f.get("test:material");
    assert.equal(r.document.fieldPolicies.rarity, "manual");
    assert.equal(r.record.rarity, "Rare");
    await p.reload();
    await p.locator("#pe-add-section:enabled").waitFor();
    await showEditorContent(p);
    assert.equal(
      await p.getByLabel("rarity updates", { exact: true }).inputValue(),
      "manual",
    );
    await c.close();
    console.log(name + " audit policy PASS");
  } finally {
    await b.close();
    await f.close();
  }
}

import { startBrowserServer } from "./server.mjs";
import { mkdir } from "node:fs/promises";
import AxeBuilder from "../../tools/hajin-map/node_modules/@axe-core/playwright/dist/index.mjs";
const server = await startBrowserServer();
await mkdir("test-results", { recursive: true });
try {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await engine.launch();
    try {
      const context = await browser.newContext(),
        page = await context.newPage(),
        errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const response = await page.goto(server.base + "/items/audit/");
      assert.equal(response.status(), 200);
      await page
        .locator("[data-item-audit-count]")
        .filter({ hasText: /items/ })
        .waitFor();
      const total = await page.locator("[data-audit-card]").count();
      assert(total > 250);
      const categories = page.locator("[data-audit-category]");
      await categories.nth(0).locator("summary").first().focus();
      await page.keyboard.press("Enter");
      await categories.nth(1).locator("summary").first().click();
      assert(await categories.nth(0).evaluate((n) => n.open));
      assert(await categories.nth(1).evaluate((n) => n.open));
      await page.locator("[data-item-audit-search]").fill("Detonators");
      const card = page.locator("[data-audit-card]:not([hidden])").first();
      await card.waitFor();
      assert.match(await card.innerText(), /Detonators/);
      await card.getByText("All information", { exact: true }).click();
      assert.match(await card.innerText(), /Description/i);
      const edit = await card.locator("[data-edit-item]").getAttribute("href");
      assert(
        new URL(edit, "http://test").searchParams
          .get("destination")
          .includes("intent=compose"),
      );
      await page.locator("[data-audit-gaps]").check();
      for (const c of await page
        .locator("[data-audit-card]:not([hidden])")
        .all())
        assert(Number(await c.getAttribute("data-gaps")) > 0);
      await page.locator("[data-audit-gaps]").uncheck();
      for (const [width, scale] of [
        [1440, "100%"],
        [320, "200%"],
      ]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.evaluate(
          (s) => (document.documentElement.style.fontSize = s),
          scale,
        );
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
        );
        if (width === 320)
          assert(
            await card
              .locator("dd")
              .first()
              .evaluate((n) => n.getBoundingClientRect().width >= 220),
            "Expanded facts need a usable text column",
          );
        const violations = (await new AxeBuilder({ page }).analyze())
          .violations;
        assert.deepEqual(
          violations.map((v) => v.id),
          [],
        );
        await page.screenshot({
          path: `test-results/114-audit-${name}-${width}.png`,
          fullPage: true,
        });
      }
      assert.deepEqual(errors, []);
      await context.close();
      console.log(name + " audit search/layout/a11y PASS");
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.stop();
}
