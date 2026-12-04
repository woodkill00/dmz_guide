import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium, firefox, webkit } from "playwright";
import { startBrowserServer } from "./server.mjs";
const server = await startBrowserServer();
let failure;
await mkdir("test-results/reliability125", { recursive: true });
try {
  for (const [name, engine] of Object.entries({
    chromium,
    firefox,
    webkit,
  }).filter(
    ([n]) => !process.env.DMZ_TEST_ENGINE || n === process.env.DMZ_TEST_ENGINE,
  )) {
    const browser = await engine.launch();
    try {
      const context = await browser.newContext({
          viewport: { width: 1440, height: 1000 },
        }),
        page = await context.newPage(),
        errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(server.base);
      await page
        .locator(
          '[data-dash-content="weapons"][data-weapon-save-state="ready"]',
        )
        .waitFor();
      const root = page.locator('[data-dash-content="weapons"]');
      assert.equal(await root.locator("[data-weapon-card]").count(), 35);
      assert.ok(
        (await root.locator("[data-weapon-card]:visible").count()) <= 8,
        "Home defaults to a bounded weapon preview",
      );
      await root
        .locator("[data-dashboard-weapon-query]")
        .fill("Assault rifles");
      assert.ok(
        (await root.locator("[data-weapon-card]:visible").count()) > 0,
        "displayed class labels can be searched",
      );
      await root.locator("[data-dashboard-weapon-query]").fill("");
      const last = root.locator("[data-weapon-card]").last(),
        lastName = await last
          .locator("[data-weapon-context] strong")
          .textContent();
      const lastId = await last.getAttribute("data-weapon-card");
      await page.evaluate(async (id) => {
        const { emptyArmory } = await import(
          "/assets/src/domain/armory-workspace.mjs"
        );
        const { editAcquisition } = await import(
          "/assets/src/domain/weapon-acquisition.mjs"
        );
        const { saveArmory } = await import(
          "/assets/src/storage/armory-store.mjs"
        );
        await saveArmory(
          editAcquisition(emptyArmory(), id, { kind: "count", value: 3 }),
          0,
          { requireValidCurrent: true },
        );
      }, lastId);
      await page.locator("#hub-refresh").click();
      await page
        .locator(
          '[data-dash-content="weapons"][data-weapon-revision="1"][data-weapon-save-state="ready"]',
        )
        .waitFor();
      await root.locator("[data-dashboard-weapon-query]").fill(lastName);
      await last.waitFor({ state: "visible" });
      assert.equal(await root.locator("[data-weapon-card]:visible").count(), 1);
      await root.locator("[data-dashboard-weapon-query]").fill("");
      assert.equal(await root.locator("[data-weapon-card]:visible").count(), 8);
      await root.locator("[data-dashboard-weapon-more]").click();
      assert.equal(
        await root.locator("[data-weapon-card]:visible").count(),
        16,
      );
      await page.evaluate(async () => {
        const { readArmory, saveArmory } = await import(
          "/assets/src/storage/armory-store.mjs"
        );
        const { editAcquisition } = await import(
          "/assets/src/domain/weapon-acquisition.mjs"
        );
        let value = (await readArmory()).value;
        const revision = value.revision;
        const ids = [
          ...document.querySelectorAll(
            '[data-dash-content="weapons"] [data-weapon-card]',
          ),
        ].map((n) => n.dataset.weaponCard);
        for (const id of ids.slice(8))
          value = editAcquisition(value, id, { kind: "count", value: 3 });
        await saveArmory(value, revision, { requireValidCurrent: true });
      });
      await page.locator("#hub-refresh").click();
      await page
        .locator(
          '[data-dash-content="weapons"][data-weapon-revision="2"][data-weapon-save-state="ready"]',
        )
        .waitFor();
      await root.locator("[data-dashboard-weapon-less]").focus();
      await page.keyboard.press("Enter");
      assert.equal(
        await root
          .locator("[data-dashboard-weapon-query]")
          .evaluate((n) => n === document.activeElement),
        true,
        "when Show more is hidden, collapsing returns focus to search",
      );
      assert.equal(
        await page.locator('nav[aria-label="Start a task"]').count(),
        1,
      );
      assert.equal(
        await page.locator("[data-home-secondary]").evaluate((n) => n.open),
        false,
      );
      assert.equal(await page.locator("#hub-continue").count(), 1);
      assert.equal(
        await page
          .locator('nav[aria-label="Start a task"]')
          .evaluate((n) => getComputedStyle(n).display),
        "grid",
        "shared compact stylesheet loaded",
      );
      for (const width of [320, 390, 768, 1024, 1440])
        for (const theme of ["dark", "light"]) {
          await page.setViewportSize({ width, height: 900 });
          await page.evaluate((theme) => {
            document.documentElement.dataset.theme = theme;
            document.documentElement.style.fontSize = "200%";
          }, theme);
          assert.equal(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            true,
            `${name} ${width} ${theme} 200% no body overflow`,
          );
        }
      await page.setViewportSize({ width: 390, height: 844 });
      await page.evaluate(() => (document.documentElement.style.fontSize = ""));
      await page.goto(server.base);
      await page
        .locator(
          '[data-dash-content="weapons"][data-weapon-save-state="ready"]',
        )
        .waitFor();
      await page.screenshot({
        path: `test-results/reliability125/${name}-compact-home.png`,
      });
      assert.deepEqual(errors, []);
      for (const route of [
        "/inventory/",
        "/needed/",
        "/quick-collect/",
        "/upgrades/",
      ]) {
        await page.goto(
          server.base + route + "?pack=official%3Amw4-dmz-starter",
        );
        await page.locator('main[aria-busy="false"]').waitFor();
        if (route === "/inventory/") {
          const first = await page
            .locator('[data-field="inventory"]:visible')
            .first()
            .evaluate(
              (n) => n.closest(".inventory-row").getBoundingClientRect().top,
            );
          assert.ok(
            first < 800,
            `${name} compact inventory first row ${first} should improve the prior 838px phone position`,
          );
        }
        for (const width of [320, 390, 768, 1024, 1440])
          for (const theme of ["dark", "light"]) {
            await page.setViewportSize({ width, height: 900 });
            await page.evaluate((theme) => {
              document.documentElement.dataset.theme = theme;
              document.documentElement.style.fontSize = "200%";
            }, theme);
            const fits = await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            );
            if (!fits)
              console.log(
                "LAYOUT DIAGNOSTIC",
                name,
                route,
                width,
                theme,
                await page.evaluate(() =>
                  [...document.querySelectorAll("main *")]
                    .map((n) => ({
                      tag: n.tagName,
                      id: n.id,
                      cls: n.className,
                      right: n.getBoundingClientRect().right,
                      width: n.getBoundingClientRect().width,
                      scroll: n.scrollWidth,
                      client: n.clientWidth,
                      text: n.textContent.slice(0, 80),
                    }))
                    .filter(
                      (n) =>
                        n.width &&
                        (n.right > innerWidth + 1 || n.scroll > n.client + 1),
                    )
                    .slice(0, 16),
                ),
              );
            assert.equal(
              await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth + 1,
              ),
              true,
              `${name} ${route} ${width} ${theme} 200% no body overflow`,
            );
          }
        await page.setViewportSize({ width: 390, height: 900 });
        await page
          .locator(".quick-tracker-nav>a[data-tracker-link]")
          .evaluateAll((links) => {
            for (const link of links) {
              link.style.letterSpacing = ".12em";
              link.style.wordSpacing = ".16em";
            }
          });
        const navFits = await page
          .locator(".quick-tracker-nav>a[data-tracker-link]")
          .evaluateAll(
            (links) =>
              links.length > 0 &&
              links.every((link) => {
                const box = link.getBoundingClientRect(),
                  range = document.createRange();
                range.selectNodeContents(link);
                return [...range.getClientRects()].every(
                  (rect) =>
                    rect.left >= box.left - 1 && rect.right <= box.right + 1,
                );
              }),
          );
        assert(
          navFits,
          `${name} ${route} enlarged and spaced navigation text stays inside each link`,
        );
        await page
          .locator(".quick-tracker-nav>a[data-tracker-link]")
          .evaluateAll((links) => {
            for (const link of links) {
              link.style.removeProperty("letter-spacing");
              link.style.removeProperty("word-spacing");
            }
          });
      }
      await context.close();
      console.log(
        `${name}: compact Home, bounded searchable weapon preview, five widths/two themes/200% text passed`,
      );
    } finally {
      await browser.close();
    }
  }
} catch (e) {
  failure = e;
  throw e;
} finally {
  await server.stop(failure);
}
