import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
const base = process.env.DMZ_TEST_BASE ?? "http://127.0.0.1:4173";
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
const browser = await chromium.launch({ channel: "msedge", headless: true });
const folder = new URL("../../../.local/dmzhub117/browser/", import.meta.url);
await mkdir(folder, { recursive: true });
try {
  for (const width of [1360, 390]) {
    const context = await browser.newContext({
        viewport: { width, height: 900 },
      }),
      page = await context.newPage(),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const path of ["/map/", "/map/x01-dmzhub.html", "/map/x01/"]) {
      const response = await page.goto(
        base + path + (path === "/map/" ? "?tool=updates" : ""),
      );
      assert.equal(response.status(), 200);
      const status = page.locator("[data-dmzhub-status]");
      await status.waitFor();
      await status.locator("summary").first().click();
      await page.waitForFunction(
        () =>
          !document
            .querySelector("[data-dmzhub-status] p")
            ?.textContent?.includes("Checking local service"),
      );
      assert.match(
        await status.textContent(),
        /captured|owner-enabled|No live check/,
      );
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      assert.ok(overflow <= 1, `${path} ${width} overflow ${overflow}`);
      if (path === "/map/" && width === 1360) {
        const marker = page.locator(".leaflet-marker-icon[title]").first();
        await marker.click({ force: true });
        const popup = page.locator(".leaflet-popup");
        await popup.waitFor();
        const text = await popup.textContent();
        await page.waitForTimeout(1200);
        assert.equal(
          await popup.textContent(),
          text,
          "Hajin marker stays selected while status is mounted",
        );
      }
      if (path === "/map/x01-dmzhub.html") {
        const marker = page.locator(".leaflet-marker-icon[title]").first();
        await marker.waitFor();
        await marker.click({ force: true });
        const link = page.locator('#x01-detail-body a[target="_blank"]');
        await link.waitFor();
        assert.match(
          await link.getAttribute("href"),
          /dmzhub\.gg\/maps\/x01-black-site\?point=f_/,
        );
        const before = await link.getAttribute("href");
        await page.waitForTimeout(1200);
        assert.equal(await link.getAttribute("href"), before);
      }
      if (path === "/map/x01/") {
        const review = status.getByRole("button", {
          name: "Review X01 draft",
          exact: true,
        });
        if (await review.isEnabled()) {
          await review.click();
          await page.waitForFunction(() =>
            document
              .querySelector("#wb-update-preview")
              ?.textContent?.includes("changes"),
          );
          assert.equal(
            await page.locator("#wb-update-apply").isEnabled(),
            true,
          );
          assert.match(
            await page.locator("#wb-update-preview").textContent(),
            /0 changes/,
          );
        }
        const compare = status.getByRole("button", {
          name: "Compare reference data",
          exact: true,
        });
        if (await compare.isEnabled()) {
          await compare.click();
          await status
            .getByRole("searchbox", {
              name: "Search DMZHub reference comparison",
            })
            .waitFor();
          await status
            .locator("summary")
            .filter({ hasText: /^recipes ·/ })
            .waitFor();
          assert.match(await status.textContent(), /recipes.*complete/s);
          await status
            .getByRole("searchbox", {
              name: "Search DMZHub reference comparison",
            })
            .fill("Energy Drink");
          const recipeSummary = status
            .locator("summary")
            .filter({ hasText: /^recipes ·/ });
          await recipeSummary.click();
          const recipeGroup = recipeSummary.locator("..");
          await recipeGroup
            .locator("summary")
            .filter({ hasText: /^Energy Drink$/ })
            .click();
          assert.equal(
            await recipeGroup
              .getByRole("link", {
                name: "Open / edit Energy Drink",
                exact: true,
              })
              .isVisible(),
            true,
          );
          assert.match(await recipeGroup.textContent(), /scope.*unknown/i);
        }
        await page.screenshot({
          path: new URL(`x01-${width}.png`, folder).pathname.replace(
            /^\/([A-Za-z]:)/,
            "$1",
          ),
          fullPage: true,
        });
      }
    }
    assert.deepEqual(errors, []);
    await context.close();
    console.log(
      `DMZHub browser PASS ${width}px: map status, selection retention, exact source link, preview without apply, comparison, overflow`,
    );
  }
} finally {
  await browser.close();
}
