import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { mkdir, readFile } from "node:fs/promises";
import { startBrowserServer } from "./server.mjs";
import AxeBuilder from "../../tools/hajin-map/node_modules/@axe-core/playwright/dist/index.mjs";
const server = await startBrowserServer();
await mkdir("test-results/content115", { recursive: true });
try {
  for (const [name, type] of Object.entries({ chromium, firefox, webkit })) {
    const b = await type.launch();
    try {
      const c = await b.newContext(),
        p = await c.newPage(),
        errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(server.base + "/items/audit/");
      await p
        .getByRole("link", { name: "Review collected pictures & sources" })
        .click();
      assert.equal(new URL(p.url()).pathname, "/items/pictures/");
      await p
        .locator("[data-item-audit-count]")
        .filter({ hasText: /items/ })
        .waitFor();
      assert.equal(await p.locator("[data-audit-card]").count(), 495);
      await p.locator("[data-item-audit-search]").fill("Chemicals");
      const card = p.locator("[data-audit-card]:not([hidden])").first();
      await card.waitFor();
      assert.match(await card.innerText(), /Common/);
      await card.getByText("Reported source facts", { exact: true }).click();
      assert.match(await card.innerText(), /Stack|Type/i);
      assert(
        (
          await card
            .getByRole("link", { name: "Edit item", exact: true })
            .getAttribute("href")
        ).includes("intent%3Dcompose"),
      );
      await card
        .locator("img")
        .first()
        .evaluate((i) => i.decode());
      for (const [width, scale] of [
        [1440, "100%"],
        [320, "200%"],
      ]) {
        await p.setViewportSize({ width, height: 1000 });
        await p.evaluate(
          (s) => (document.documentElement.style.fontSize = s),
          scale,
        );
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          name + " horizontal overflow",
        );
        assert.deepEqual(
          (await new AxeBuilder({ page: p }).analyze()).violations.map(
            (v) => v.id,
          ),
          [],
        );
        await p.screenshot({
          path: `test-results/content115/gallery-${name}-${width}.png`,
          fullPage: true,
        });
      }
      await p.locator("[data-audit-gaps]").check();
      for (const r of await p.locator("[data-audit-card]:not([hidden])").all())
        assert(Number(await r.getAttribute("data-gaps")) > 0);
      assert.deepEqual(errors, []);
      // Decode every admitted local picture through the real reader, not external URLs.
      if (name === "chromium") {
        const receipt = JSON.parse(
          await readFile("content/references/item-sources-20261128.json"),
        );
        const files = receipt.pictures
          .filter((r) =>
            ["downloaded", "verified-existing"].includes(r.outcome),
          )
          .map((r) => r.entry.file);
        const failures = await p.evaluate(async (files) => {
          const queue = [...files],
            failed = [];
          await Promise.all(
            Array.from({ length: 3 }, async () => {
              while (queue.length) {
                const f = queue.shift();
                try {
                  const i = new Image();
                  i.src = "/local-item-icons/" + f;
                  await i.decode();
                  if (!i.naturalWidth) throw Error("empty");
                } catch {
                  failed.push(f);
                }
              }
            }),
          );
          return failed;
        }, files);
        assert.deepEqual(failures, []);
        console.log(files.length + " local pictures served and decoded PASS");
        const publicData = JSON.parse(
          await readFile(
            "dist/assets/content/item-picture-review.json",
            "utf8",
          ),
        );
        let corrupt = true,
          badId,
          goodId;
        await p.route(
          "**/assets/content/item-picture-review.json",
          async (route) => {
            const data = structuredClone(publicData);
            if (corrupt) {
              const pic = data.pictures.find(
                (r) =>
                  r.targets.some(
                    (t) =>
                      t.packId === "official:mw4-dmz-starter" &&
                      t.itemId === badId,
                  ) && !r.targets.some((t) => t.itemId === goodId),
              );
              assert(pic);
              pic.entry.sourcePage = "javascript:window.__unsafeReview=true";
            }
            await route.fulfill({
              status: 200,
              contentType: "application/json",
              body: JSON.stringify(data),
            });
          },
        );
        await p.goto(server.base + "/items/pictures/");
        const category = p
          .locator("[data-audit-category]")
          .filter({ has: p.locator('[data-picture-item="mw4:chemicals"]') });
        const ids = await category
          .locator("[data-picture-content]")
          .evaluateAll((rows) => rows.map((n) => n.dataset.pictureItem));
        goodId = ids[0];
        badId = ids.at(-1);
        assert.notEqual(goodId, badId);
        const good = category.locator(`[data-picture-item="${goodId}"]`),
          bad = category.locator(`[data-picture-item="${badId}"]`);
        await category.locator("summary").first().click();
        await bad.getByText(/Unsupported source link/).waitFor();
        assert.equal(
          await good.getAttribute("data-loaded"),
          "true",
          "A bad item must preserve valid siblings",
        );
        assert((await good.locator("img").count()) > 0);
        await category.evaluate((d) => (d.open = false));
        corrupt = false;
        await category.evaluate((d) => (d.open = true));
        await p.waitForFunction(
          (id) =>
            document.querySelector(`[data-picture-item="${id}"]`)?.dataset
              .loaded === "true",
          badId,
        );
        assert.equal((await bad.locator("img").count()) > 0, true);
        assert.equal(
          await bad
            .locator("..")
            .getByRole("link", { name: "Edit item", exact: true })
            .count(),
          1,
        );
        assert.equal(await p.evaluate(() => window.__unsafeReview), undefined);
        assert.deepEqual(errors, []);
        console.log(
          "Partial category failure, rejected source URL and successful retry PASS",
        );
      }
      await c.close();
      console.log(name + " picture review routes/search/layout/a11y PASS");
    } finally {
      await b.close();
    }
  }
} finally {
  await server.stop();
}
