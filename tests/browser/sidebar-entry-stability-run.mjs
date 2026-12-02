import { installSidebarMapFixture } from "./sidebar-map-fixture.mjs";
import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";
import { mkdir, writeFile } from "node:fs/promises";
const server = await startOwnedServer({ entrypoint: "scripts/serve-ui.mjs" });
const receipts = [];
try {
  for (const [engineName, engine] of Object.entries({
    chromium,
    firefox,
    webkit,
  })) {
    const browser = await engine.launch(
      engineName === "chromium" ? { channel: "chrome" } : {},
    );
    try {
      const context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
      });
      await installSidebarMapFixture(context, server.base);
      await context.addInitScript(() => {
        if (!sessionStorage.getItem("nav-fixture")) {
          localStorage.setItem(
            "dmz-navigation-tree-v1",
            JSON.stringify({
              version: 1,
              // Manage adds real content below the measured Weapons link, so
              // the slim menu has enough scroll range on every platform.
              openSections: ["track", "track.collection", "weapons", "manage"],
            }),
          );
          sessionStorage.setItem("nav-fixture", "1");
        }
      });
      const page = await context.newPage();
      await page.goto(server.base + "/inventory/");
      await page.waitForSelector('html[data-sidebar="ready"]');
      const measure = () =>
        page.evaluate(() => {
          const nav = document.querySelector(".site-nav"),
            scroll = nav.querySelector(".sidebar-scroll"),
            link = nav.querySelector('[data-feature-id="armory"]'),
            filter = nav.querySelector(".sidebar-filter");
          const main = document.querySelector("main").getBoundingClientRect();
          return {
            mainX: main.x,
            mainWidth: main.width,
            linkY: link.getBoundingClientRect().y,
            scrollTop: scroll.scrollTop,
            filterHeight: filter.getBoundingClientRect().height,
            open: [
              ...nav.querySelectorAll("details[data-sidebar-branch][open]"),
            ].map((e) => e.dataset.sidebarBranch),
          };
        });
      await page
        .locator(".sidebar-scroll")
        .evaluate((e) => (e.scrollTop = 120));
      const before = await measure();
      let release;
      const gate = new Promise((r) => (release = r));
      await context.route(
        /\/assets\/src\/client\/layout-system\.mjs$/,
        async (r) => {
          await gate;
          await r.continue();
        },
      );
      try {
        await page
          .locator('.site-nav [data-feature-id="armory"]')
          .click({ noWaitAfter: true });
        await page.waitForURL((u) => u.pathname === "/armory/", {
          waitUntil: "commit",
        });
        await page.locator('.site-nav [data-feature-id="armory"]').waitFor();
        await page.evaluate(
          () =>
            new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(r)),
            ),
        );
        await page.waitForFunction(
          () =>
            [...document.querySelectorAll('link[rel="stylesheet"]')].every(
              (link) => link.sheet,
            ) &&
            getComputedStyle(document.querySelector(".site-nav")).position ===
              "fixed",
        );
        await page.evaluate(
          () =>
            new Promise((r) =>
              requestAnimationFrame(() => requestAnimationFrame(r)),
            ),
        );
        const during = await measure();
        release();
        await page.waitForSelector('html[data-sidebar="ready"]');
        const after = await measure();
        assert.deepEqual(
          during,
          after,
          "Deferred menu activation must not shift the menu or main page",
        );
        assert.equal(
          after.scrollTop,
          before.scrollTop,
          "Menu scroll survives navigation",
        );
        assert.equal(
          after.linkY,
          before.linkY,
          "Saved open branches retain link position",
        );
        assert.equal(
          after.mainX,
          before.mainX,
          "Content gutter remains stable across navigation",
        );
        assert.equal(
          after.mainWidth,
          before.mainWidth,
          "Content width remains stable across navigation",
        );
        assert(await page.locator("[data-sidebar-filter]").isEnabled());
        for (let frame = 0; frame < 30; frame++) {
          await page.evaluate(() => new Promise(requestAnimationFrame));
          assert.deepEqual(
            await measure(),
            after,
            "Menu and main page stay stable after mounting",
          );
        }
        await mkdir(".local/visual122/sidebar-entry", { recursive: true });
        if (engineName !== "webkit")
          await page.screenshot({
            path: `.local/visual122/sidebar-entry/${engineName}.png`,
          });
        receipts.push({ engineName, before, during, after });
        console.log(engineName + " menu entry: PASS");
        await page
          .getByRole("button", { name: "Collapse menu", exact: true })
          .click();
        const rootLink = page.locator('.site-nav [data-feature-id="armory"]');
        for (const input of ["hover", "keyboard"]) {
          if (input === "hover") await rootLink.hover();
          else {
            await page.mouse.move(1000, 400);
            await rootLink.focus();
            await page.keyboard.press("Tab");
            await page.keyboard.press("Shift+Tab");
            await rootLink.focus();
          }
          assert(
            await rootLink.locator(".sidebar-root-label").evaluate((label) => {
              const rect = label.getBoundingClientRect();
              const hit = document.elementFromPoint(
                rect.x + rect.width / 2,
                rect.y + rect.height / 2,
              );
              return (
                rect.width > 1 &&
                rect.x >= 64 &&
                (hit === label || label.contains(hit))
              );
            }),
            "Collapsed root label remains visible outside the rail for " +
              input +
              " " +
              engineName +
              " " +
              JSON.stringify(
                await rootLink.evaluate((e) => ({
                  active: document.activeElement === e,
                  visibleFocus: e.matches(":focus-visible"),
                })),
              ),
          );
        }
        await page
          .getByRole("button", { name: "Expand menu", exact: true })
          .click();
        // A fresh mobile document starts with its menu hidden. Restore after opening.
        await context.addInitScript(() =>
          sessionStorage.setItem("dmz-sidebar-scroll-v1", "120"),
        );
        await page.setViewportSize({ width: 390, height: 900 });
        await context.unroute(/\/assets\/src\/client\/layout-system\.mjs$/);
        await page.goto(server.base + "/inventory/");
        await page.waitForSelector('html[data-sidebar="ready"]');
        await page.getByRole("button", { name: "Menu", exact: true }).click();
        assert(
          await page
            .locator(".sidebar-scroll")
            .evaluate((e) => e.scrollHeight - e.clientHeight >= 180),
          "Fixture must provide the full saved-scroll range",
        );
        assert.equal(
          await page.locator(".sidebar-scroll").evaluate((e) => e.scrollTop),
          120,
          "Fresh mobile drawer restores saved scroll after it becomes visible",
        );
        await page
          .locator(".sidebar-scroll")
          .evaluate((e) => (e.scrollTop = 180));
        await page
          .getByRole("button", { name: "Close menu", exact: true })
          .click();
        await page.getByRole("button", { name: "Menu", exact: true }).click();
        assert.equal(
          await page.locator(".sidebar-scroll").evaluate((e) => e.scrollTop),
          180,
          "Closing and reopening the drawer preserves user scroll",
        );
        console.log(engineName + " mobile menu: PASS");
        let nativeRelease;
        const nativeGate = new Promise((r) => (nativeRelease = r));
        await context.route(
          /\/assets\/src\/client\/layout-system\.mjs$/,
          async (route) => {
            await nativeGate;
            await route.continue();
          },
        );
        try {
          await page.goto(server.base + "/inventory/", { waitUntil: "commit" });
          const native = page.locator("[data-sidebar-native]");
          await native.waitFor({ state: "attached" });
          await page.waitForFunction(
            () =>
              getComputedStyle(document.querySelector(".sidebar-fallback"))
                .position === "fixed",
          );
          await page.locator('label[for="sidebar-native-toggle"]').click();
          await page.locator(".sidebar-scroll").hover();
          const initialScroll = await page
            .locator(".sidebar-scroll")
            .evaluate((e) => e.scrollTop);
          await page.mouse.wheel(0, 180 - initialScroll);
          await page.waitForFunction(
            () => document.querySelector(".sidebar-scroll").scrollTop === 180,
          );
          const nativeScroll = await page
            .locator(".sidebar-scroll")
            .evaluate((e) => e.scrollTop);
          assert.equal(nativeScroll, 180);
          nativeRelease();
          await page.waitForSelector('html[data-sidebar="ready"]');
          await page.locator(".sidebar-dialog[open]").waitFor();
          assert.equal(
            await page.locator(".sidebar-scroll").evaluate((e) => e.scrollTop),
            nativeScroll,
            "Hydration keeps scroll from a deliberately opened native menu",
          );
          console.log(engineName + " native transfer: PASS");
        } finally {
          nativeRelease();
        }
      } finally {
        release();
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  await mkdir(".local/visual122", { recursive: true });
  await writeFile(
    ".local/visual122/sidebar-entry-results.json",
    JSON.stringify(receipts, null, 2),
  );
  await server.stop();
}
