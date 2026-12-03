import { chromium, firefox, webkit } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";
import { monitorBrowser, optionalCamoArtwork } from "./health.mjs";
import { installSidebarMapFixture } from "./sidebar-map-fixture.mjs";
import { runReferenceArtworkSource } from "./reference-artwork-source.mjs";
import { runReferenceState } from "./field-reference-state.mjs";
const server = await startOwnedServer({ entrypoint: "scripts/serve-ui.mjs" });
const pack = "?pack=official%3Amw4-dmz-starter";
try {
  const requested = process.argv
    .find((v) => v.startsWith("--engine="))
    ?.split("=")[1];
  if (requested && !["chromium", "firefox", "webkit"].includes(requested))
    throw Error("Unsupported browser engine");
  for (const [engineName, engine] of Object.entries({
    chromium,
    firefox,
    webkit,
  })) {
    if (requested && requested !== engineName) continue;
    const browser = await engine.launch({ headless: true });
    const health = monitorBrowser(browser, {
      optionalArtwork: await optionalCamoArtwork(server.base),
    });
    const context = await browser.newContext({
        viewport: { width: 1440, height: 1000 },
      }),
      page = await context.newPage(),
      errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await installSidebarMapFixture(context, server.base);
    try {
      await runReferenceArtworkSource(browser);
      for (const [path, title] of [
        ["/locations/", "Locations"],
        ["/missions/story/", "Story missions"],
        ["/traits/", "Traits"],
        ["/operators/", "Operators"],
        ["/vehicles/", "Vehicles"],
        ["/crafting/available/", "Craftable now"],
        ["/traits/builds/", "Trait builds"],
        ["/operators/skins/", "Skin collection"],
        ["/reference/changes/", "Reference source review"],
      ]) {
        await page.goto(server.base + path + pack, { waitUntil: "load" });
        await page
          .getByRole("heading", { level: 1, name: title, exact: true })
          .waitFor();
        if (path === "/traits/builds/")
          await page
            .locator("#reference-build-validation")
            .filter({ hasText: "points" })
            .waitFor();
        for (const width of [320, 390, 768, 1440, 1920]) {
          await page.setViewportSize({ width, height: 1000 });
          await page.waitForTimeout(50);
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
            `${engineName} ${path} overflow at ${width}`,
          );
        }
        for (const theme of ["light", "dark"]) {
          await page.evaluate(
            (value) => (document.documentElement.dataset.theme = value),
            theme,
          );
          await page.emulateMedia({
            colorScheme: theme,
            reducedMotion: "reduce",
          });
          await page.setViewportSize({ width: 390, height: 900 });
          await page.evaluate(
            () => (document.documentElement.style.fontSize = "200%"),
          );
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
            `${engineName} ${path} ${theme} 200% overflow`,
          );
          await page.keyboard.press("Tab");
          assert(
            await page.evaluate(() => document.activeElement !== document.body),
            "Keyboard focus remains available",
          );
          await page.evaluate(
            () => (document.documentElement.style.fontSize = ""),
          );
        }
        await page.emulateMedia({
          colorScheme: "dark",
          reducedMotion: "reduce",
        });
        if (engineName !== "webkit") {
          await mkdir("test-results/field-reference", { recursive: true });
          await page.screenshot({
            path: `test-results/field-reference/${engineName}-${title.replaceAll(" ", "-")}.png`,
          });
        }
      }
      await page.goto(server.base + "/locations/" + pack, {
        waitUntil: "load",
      });
      assert.equal(
        await page
          .locator(
            '[data-reference-card][data-reference-owner="catalog"]:visible',
          )
          .count(),
        13,
      );
      await page.locator("#reference-query").fill("not-a-real-location");
      assert.equal(
        await page.locator("[data-reference-card]:visible").count(),
        0,
      );
      await page.setViewportSize({ width: 1440, height: 1000 });
      await page.locator("#reference-query").fill("");
      await page
        .locator("#reference-map")
        .selectOption({ label: "X01 Black Site" });
      for (const floor of ["1", "2"]) {
        await page.locator("#reference-floor").selectOption(floor);
        const cards = page.locator('[data-reference-owner="map"]:visible');
        assert((await cards.count()) > 0);
        for (const card of await cards.all())
          assert.equal(await card.getAttribute("data-floor"), floor);
        const link = cards.first().locator("h2 a");
        assert.match(
          await link.getAttribute("href"),
          new RegExp(`floor=${floor}&marker=dmzhub-`),
        );
        const target = await link.getAttribute("href"),
          title = await link.innerText();
        await link.click();
        await page.locator("#wb-detail").filter({ hasText: title }).waitFor();
        assert.equal(new URL(page.url()).searchParams.get("floor"), floor);
        assert.equal(
          new URL(page.url()).searchParams.get("marker"),
          new URL(target, server.base).searchParams.get("marker"),
        );
        await page.goto(server.base + "/locations/" + pack, {
          waitUntil: "load",
        });
        await page
          .locator("#reference-map")
          .selectOption({ label: "X01 Black Site" });
      }
      await page.goto(server.base + "/missions/story/" + pack, {
        waitUntil: "load",
      });
      await page.locator("#reference-reveal").waitFor({ state: "visible" });
      await page
        .getByRole("button", { name: "Reveal story spoilers", exact: true })
        .click();
      const story = page.locator("[data-story-complete]").first();
      await story.waitFor();
      const storyID = await story.getAttribute("data-story-complete");
      await story.check();
      await page.waitForFunction(
        (id) =>
          document.querySelector(`[data-story-complete="${id}"]`)?.checked,
        storyID,
      );
      await page.reload({ waitUntil: "load" });
      await page.locator(`[data-story-complete="${storyID}"]`).waitFor();
      assert(
        await page.locator(`[data-story-complete="${storyID}"]`).isChecked(),
      );
      await runReferenceState({ page, context, base: server.base });
      assert.deepEqual(errors, []);
      const native = await browser.newContext({
          javaScriptEnabled: false,
          viewport: { width: 390, height: 900 },
        }),
        nativePage = await native.newPage();
      await nativePage.goto(server.base + "/vehicles/", { waitUntil: "load" });
      assert.equal(
        await nativePage.locator("[data-reference-card]").count(),
        15,
      );
      assert.equal(
        await nativePage.locator(".sidebar-fallback").count(),
        1,
        "Native fallback remains in no-JS HTML",
      );
      await native.close();
      const lifecycle = await context.newPage();
      await lifecycle.goto(server.base + "/settings/");
      await lifecycle.waitForSelector('html[data-sidebar="ready"]');
      assert.equal(
        await lifecycle.locator(".site-header,.sidebar-fallback").count(),
        0,
        "Hidden hydrated chrome is retired",
      );
      await lifecycle.evaluate(async () => {
        const { mountSidebar } = await import(
          "/assets/src/client/sidebar-navigation.mjs"
        );
        mountSidebar(document, {})();
      });
      assert.equal(await lifecycle.locator(".site-header").count(), 1);
      assert.equal(
        await lifecycle.locator(".sidebar-fallback").count(),
        1,
        "Disposal restores exact fallback nodes",
      );
      await lifecycle.close();
      await health();
      console.log(
        `${engineName}: reference pages, 45 layouts plus 200% text/theme/keyboard, filters, saved draft/reload, rejected import and native vehicle directory pass`,
      );
    } catch (error) {
      console.error(
        engineName,
        await page.evaluate(() => ({
          url: location.href,
          error: document.getElementById("error")?.textContent,
          status: document.getElementById("save-status")?.textContent,
          pack: document.getElementById("pack-select")?.value,
          reveal: document.getElementById("reference-reveal")?.textContent,
          rows: document
            .getElementById("reference-rows")
            ?.textContent.slice(0, 400),
        })),
      );
      console.error(await health.diagnostics());
      throw error;
    } finally {
      await context.close();
      await browser.close();
    }
  }
} finally {
  await server.stop();
}
