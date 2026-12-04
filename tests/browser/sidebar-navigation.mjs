import { installSidebarMapFixture } from "./sidebar-map-fixture.mjs";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";
import { runSidebarAdverse } from "./sidebar-adverse.mjs";
import { measureMapSidebar } from "./sidebar-map-performance.mjs";
import { runSidebarInset } from "./sidebar-inset.mjs";
export async function runSidebarTests({
  browser,
  base,
  name = "chromium",
  unifiedOwned = false,
}) {
  const response = await fetch(base + "/local-site/status.json");
  // The guide-only acceptance server intentionally has no unified-service API.
  const status =
    response.status === 404 ? { maps: false } : await response.json();
  if (response.status === 404) await response.body?.cancel();
  if (!status.maps) {
    assert(!unifiedOwned, "Unified map bundle must be built and fresh");
    const server = await startOwnedServer({
      entrypoint: "scripts/serve-ui.mjs",
    });
    let failure;
    try {
      return await runSidebarTests({
        browser,
        base: server.base,
        name,
        unifiedOwned: true,
      });
    } catch (error) {
      failure = error;
      throw error;
    } finally {
      await server.stop(failure);
    }
  }
  await runSidebarInset({ browser, base, name });
  await runSidebarAdverse({ browser, base, name });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  const mapFixture = await installSidebarMapFixture(context, base);
  const page = await context.newPage(),
    errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const navigate = async (path) => {
    const r = await page.goto(base + path);
    assert(r.ok(), path);
    await page.waitForSelector('html[data-sidebar="ready"]');
    // Measure the loaded page's toggle, not an overlapping catalog/table build.
    await page.waitForFunction(
      () => !document.querySelector('main[aria-busy="true"]'),
    );
    if (await page.locator('script[src$="/armory-workbench.mjs"]').count())
      await page.waitForSelector(
        'main[data-armory-ready="true"][data-armory-busy="false"]',
      );
    if (path === "/" && (await page.locator("#hub-progress").count()))
      await page.waitForFunction(
        () =>
          document.querySelector("#hub-pack")?.value &&
          /^(Saved locally|No saved profile|Saved profile uses)/.test(
            document.querySelector("#hub-progress")?.textContent || "",
          ),
      );
    if (path.startsWith("/map/")) {
      await page
        .locator(".leaflet-container")
        .first()
        .waitFor({ state: "visible" });
      const mapPath = new URL(page.url()).pathname;
      if (mapPath === "/map/")
        await page.waitForFunction(
          () =>
            document.querySelector("#workspace-dialog")?.dataset.ready ===
              "true" &&
            [...document.querySelectorAll("[data-source-slot]")].every(
              (slot) => !slot.textContent.startsWith("Loading "),
            ),
        );
      else if (mapPath === "/map/safes/" || mapPath === "/map/loot/")
        await page.waitForFunction(
          () =>
            /positioned/.test(
              document.querySelector("#data-status")?.textContent || "",
            ) && !document.querySelector("#reload-data")?.disabled,
        );
      else if (mapPath === "/map/x01/")
        await page.waitForFunction(
          () => !!document.querySelector("#wb-count")?.textContent.trim(),
        );
    }
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
  };
  const overflow = async () => {
    const d = await page.evaluate(() => ({
      width: innerWidth,
      scroll: document.documentElement.scrollWidth,
      mobile: document.documentElement.dataset.sidebarMobile,
      padding: document.body.style.paddingInlineStart,
      wide: [...document.querySelectorAll("body *")]
        .filter((e) => {
          const r = e.getBoundingClientRect();
          return r.width && (r.right > innerWidth + 1 || r.left < -1);
        })
        .slice(0, 8)
        .map((e) => ({
          tag: e.tagName,
          cls: e.className,
          rect: e.getBoundingClientRect().toJSON(),
        })),
    }));
    assert(
      d.scroll <= d.width + 1,
      "No page-wide horizontal overflow " + JSON.stringify(d),
    );
  };
  try {
    await navigate("/recipes/x01/run/");
    const nav = page.getByRole("navigation", {
      name: "Main navigation",
      exact: true,
    });
    assert.equal(await nav.locator("[data-sidebar-section]").count(), 7);
    assert(
      (await nav.locator("*").count()) <= 350,
      "Default navigation DOM budget",
    );
    assert.equal(
      await page.evaluate(() => localStorage.getItem("dmz-navigation-tree-v1")),
      null,
      "No read-time preference write",
    );
    await page.evaluate(() =>
      localStorage.setItem(
        "synthetic-progress-sentinel",
        JSON.stringify({ inventory: { cash: 6209662 }, order: 1, camo: 3 }),
      ),
    );
    const before = await page.evaluate(() =>
      localStorage.getItem("synthetic-progress-sentinel"),
    );
    const branch = (id) => nav.locator(`[data-sidebar-branch="${id}"]`);
    await branch("maps").locator(":scope > summary").click();
    await branch("manage").locator(":scope > summary").click();
    assert(await branch("maps").evaluate((e) => e.open));
    assert(await branch("manage").evaluate((e) => e.open));
    await page
      .getByRole("button", { name: "Collapse menu", exact: true })
      .click();
    assert.equal(
      await page.evaluate(
        () => document.documentElement.dataset.sidebarCollapsed,
      ),
      "true",
    );
    assert(await nav.locator('[data-sidebar-section="maps"] > a').isVisible());
    await page.keyboard.press("Tab");
    await nav.locator('[data-sidebar-section="maps"] > a').focus();
    assert(
      await nav
        .locator('[data-sidebar-section="maps"] .sidebar-root-label')
        .evaluate((e) => {
          const r = e.getBoundingClientRect();
          return r.width > 20 && getComputedStyle(e).clipPath === "none";
        }),
      "Focused rail icon exposes visible label",
    );
    await page
      .getByRole("button", { name: "Expand menu", exact: true })
      .click();
    assert(await branch("maps").evaluate((e) => e.open));
    await page
      .getByRole("searchbox", { name: "Find a link" })
      .fill("X01 printer runs");
    assert(
      await nav.locator('[data-feature-id="x01-printer-run"]').isVisible(),
    );
    await page
      .getByRole("searchbox", { name: "Find a link" })
      .fill("nothing-matches-123");
    assert(await nav.locator("[data-sidebar-empty]").isVisible());
    await page.getByRole("searchbox", { name: "Find a link" }).fill("");
    assert(await branch("maps").evaluate((e) => e.open));
    await branch("orders").locator(":scope > summary").click();
    await page.waitForFunction(() =>
      document.querySelector("[data-sidebar-orders] a"),
    );
    assert.equal(await nav.locator("[data-sidebar-orders] a").count(), 29);
    assert(
      (await nav.locator("[data-sidebar-orders] a").allTextContents()).some(
        (t) => t === "X01 page 5",
      ),
    );
    const expandedNodes = await nav.locator("*").count();
    assert(expandedNodes <= 400, "Expanded Orders navigation budget");
    await page.reload();
    await page.waitForSelector('html[data-sidebar="ready"]');
    assert(
      await branch("maps").evaluate((e) => e.open),
      "Manual branch state survives reload",
    );
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await overflow();
      if (width <= 896) {
        await page.waitForFunction(
          () =>
            parseFloat(
              getComputedStyle(document.documentElement).getPropertyValue(
                "--ui-top-offset",
              ),
            ) >=
            document.querySelector(".sidebar-launcher").getBoundingClientRect()
              .bottom -
              1,
        );
        await page.getByRole("button", { name: "Menu", exact: true }).click();
        assert(await page.locator(".sidebar-dialog").evaluate((e) => e.open));
        assert(
          await page.evaluate(
            () => !!document.activeElement?.closest(".sidebar-dialog"),
          ),
        );
        await page.locator(".sidebar-dialog").evaluate((dialog) => {
          const nodes = [
            ...dialog.querySelectorAll(
              "a[href],button:not([disabled]),input:not([disabled]),summary",
            ),
          ].filter(
            (e) =>
              e.getBoundingClientRect().width > 0 && e.getClientRects().length,
          );
          nodes.at(-1).focus();
        });
        await page.keyboard.press("Tab");
        assert(
          await page.evaluate(
            () => !!document.activeElement.closest(".sidebar-dialog"),
          ),
          "Tab wraps inside the modal drawer",
        );
        await page.keyboard.press("Shift+Tab");
        assert(
          await page.evaluate(
            () => !!document.activeElement.closest(".sidebar-dialog"),
          ),
          "Reverse Tab stays inside the modal drawer",
        );
        await page.keyboard.press("Escape");
        await page.waitForFunction(
          () => document.querySelector(".sidebar-dialog")?.open === false,
        );
        assert(
          !(await page.locator(".sidebar-dialog").evaluate((e) => e.open)),
        );
        assert.equal(
          await page.evaluate(() =>
            document.activeElement?.getAttribute("aria-label"),
          ),
          "Menu",
        );
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await mkdir(".local/navigation120", { recursive: true });
    if (name !== "webkit")
      await page.screenshot({
        path: `.local/navigation120/${name}-drawer.png`,
      });
    await page.getByRole("button", { name: "Close menu", exact: true }).click();
    assert.equal(
      await page.evaluate(() =>
        localStorage.getItem("synthetic-progress-sentinel"),
      ),
      before,
    );
    await page.setViewportSize({ width: 1440, height: 1000 });
    if (name !== "webkit")
      await page.screenshot({
        path: `.local/navigation120/${name}-desktop.png`,
      });
    await navigate("/armory/#acquisition");
    assert.equal(
      await nav
        .locator('[aria-current="page"]')
        .getAttribute("data-feature-id"),
      "armory",
    );
    await page.evaluate(() => {
      location.hash = "camos";
    });
    await page.waitForURL((url) => url.pathname === "/armory/camos/", {
      waitUntil: "load",
    });
    await page
      .locator("[data-overview-camo]:not([disabled])")
      .first()
      .waitFor({ state: "attached" });
    await page.waitForFunction(
      () =>
        document.querySelector('.site-nav [aria-current="page"]')?.dataset
          .featureId === "weapon-camos",
    );
    await navigate("/map/?tool=routes");
    assert.equal(
      await nav
        .locator('[aria-current="page"]')
        .getAttribute("data-feature-id"),
      "hajin-map",
    );
    assert.equal(
      await nav.locator('[data-feature-id="tool-routes"]').count(),
      0,
      "Map-local tools are absent from the global menu",
    );
    await page
      .locator('#workspace-dialog[data-ui-tool-target="routes"]')
      .waitFor({ state: "visible" });

    await navigate("/recipes/x01/run/");
    await page.evaluate(() => {
      window.__navResets = 0;
      window.__layoutResets = 0;
      document.addEventListener("map-menu-reset", () => window.__navResets++);
      window.addEventListener("ui-layout-reset", () => window.__layoutResets++);
    });
    await nav.locator("[data-workspace-tools] > summary").click();
    await nav.locator("[data-sidebar-reset]").click();
    assert.equal(
      await page.evaluate(() => window.__navResets + window.__layoutResets),
      0,
      "Reset navigation does not reset map layout",
    );
    await nav.locator("[data-ui-layout-reset]").click();
    assert.deepEqual(
      await page.evaluate(() => [window.__navResets, window.__layoutResets]),
      [1, 1],
      "Explicit Reset layout preserves existing reset events",
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await page.route("**/sidebar-text-zoom.css", (route) =>
      route.fulfill({
        contentType: "text/css",
        body: ":root { font-size: 200%; }",
      }),
    );
    await page.evaluate(() => {
      const link = document.createElement("link");
      link.id = "sidebar-test-zoom";
      link.rel = "stylesheet";
      link.href = "/sidebar-text-zoom.css";
      document.head.append(link);
    });
    await page.waitForFunction(
      () => getComputedStyle(document.documentElement).fontSize === "32px",
    );
    await overflow();
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    if (name !== "webkit")
      await page.screenshot({
        path: `.local/navigation120/${name}-text-zoom.png`,
      });
    await page.getByRole("button", { name: "Close menu", exact: true }).click();
    await page.evaluate(() =>
      document.querySelector("#sidebar-test-zoom").remove(),
    );
    await page.setViewportSize({ width: 1440, height: 1000 });
    const geometry = [];
    const mapPerformance = [];
    for (const path of [
      "/",
      "/inventory/",
      "/needed/",
      "/quick-collect/",
      "/upgrades/",
      "/missions/",
      "/armory/",
      "/keys/",
      "/map/",
      "/map/x01/",
      "/map/safes/",
      "/map/loot/",
    ]) {
      await navigate(path);
      if (new URL(page.url()).pathname === "/map/")
        await page.waitForFunction(
          () =>
            document.querySelector("#workspace-dialog")?.dataset.ready ===
              "true" &&
            [...document.querySelectorAll("[data-source-slot]")].every(
              (slot) => !slot.textContent.startsWith("Loading "),
            ),
        );
      if (path === "/map/") {
        // Overview groups intentionally replace individual DOM markers. Exercise
        // the existing complete-payload assertion in its explicit detail mode,
        // then restore the default grouping before measuring sidebar repaint.
        const grouping = page.locator("#group-nearby-markers");
        await grouping.uncheck();
        await page.waitForFunction(
          (count) =>
            document.querySelectorAll('[data-source-id="official"]').length ===
            count,
          mapFixture.locations,
        );
        assert.equal(
          await page.locator('[data-source-id="official"]').count(),
          mapFixture.locations,
          "Loaded synthetic marker payload",
        );
        assert.deepEqual(
          await page
            .locator('[data-source-id="official"]')
            .evaluateAll((nodes) =>
              nodes.map((node) => node.dataset.sourceMarkerId).sort(),
            ),
          Array.from(
            { length: mapFixture.locations },
            (_, i) => `sidebar-synthetic-${i}`,
          ).sort(),
          "Every synthetic marker identity remains available in detail mode",
        );
        await grouping.check();
        await page.locator("[data-display-group]").first().waitFor();
      }
      if (path === "/map/safes/" || path === "/map/loot/")
        assert.match(
          await page.locator("#data-status").textContent(),
          new RegExp(
            `^${path === "/map/safes/" ? mapFixture.safes : mapFixture.safes + mapFixture.clinics} positioned`,
          ),
        );
      await overflow();
      if (path.startsWith("/map/")) {
        if (path === "/map/")
          assert(
            await page.evaluate(() => {
              const heading = document.querySelector(".sidebar-heading");
              return (
                !!heading?.closest("#app") && !heading.closest(".site-nav")
              );
            }),
            "Legacy map-key selector resolves its own heading, not the global navigation",
          );
        mapPerformance.push({
          ...(await measureMapSidebar(page)),
          fixture: mapFixture,
        });
        geometry.push({
          path,
          ...(await page.evaluate(() => ({
            nodes: document.querySelectorAll("*").length,
            navNodes: document.querySelectorAll(".site-nav *").length,
          }))),
        });
        continue;
      }
      const elapsed = await page.evaluate(async () => {
        const start = performance.now();
        document.querySelector("[data-ui-navigation-toggle]").click();
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
        return performance.now() - start;
      });
      assert(
        elapsed < 466,
        `Local native interaction + two-frame ceiling: ${path} ${elapsed}ms`,
      );
      await page
        .getByRole("button", { name: "Expand menu", exact: true })
        .click();
      geometry.push({
        path,
        ...(await page.evaluate(() => ({
          nodes: document.querySelectorAll("*").length,
          navNodes: document.querySelectorAll(".site-nav *").length,
        }))),
      });
    }
    await writeFile(
      `.local/navigation120/${name}-geometry.json`,
      JSON.stringify({ geometry, expandedNodes, mapPerformance }, null, 2),
    );
    assert(
      mapFixture.mediaCoverage.camoRequests > 0,
      "The secondary guide camo fixture must be exercised",
    );
    assert.deepEqual(
      mapFixture.unhandledAssets,
      [],
      "No owner-local media assets escape the synthetic fixture",
    );
    assert.deepEqual(errors, []);
    console.log(
      name +
        " sidebar: hierarchy, rail, drawer, Orders, filter, persistence, no progress writes and12 route geometries PASS",
    );
  } finally {
    await context.close();
  }
  const touch = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  try {
    const p = await touch.newPage();
    await p.goto(base + "/recipes/x01/run/");
    await p.waitForSelector('html[data-sidebar="ready"]');
    await p.getByRole("button", { name: "Menu", exact: true }).tap();
    await p.locator('[data-sidebar-branch="maps"] > summary').tap();
    assert(
      await p.locator('[data-sidebar-branch="maps"]').evaluate((e) => e.open),
    );
    await p.getByRole("button", { name: "Close menu", exact: true }).tap();
    assert(!(await p.locator(".sidebar-dialog").evaluate((e) => e.open)));
  } finally {
    await touch.close();
  }
  const blocked = await browser.newContext();
  const blockedMedia = await installSidebarMapFixture(blocked, base);
  await blocked.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw Error("Synthetic quota");
    };
  });
  try {
    const p = await blocked.newPage();
    const artworkReady = p.waitForResponse(
      (response) =>
        response.url().startsWith(base + "/local-camo-images/") &&
        response.request().method() === "GET" &&
        response.request().resourceType() === "image" &&
        response.status() === 200,
    );
    await p.goto(base + "/");
    await p.waitForSelector('html[data-sidebar="ready"]');
    await p.getByRole("button", { name: "Collapse menu", exact: true }).click();
    await p.getByRole("button", { name: "Expand menu", exact: true }).click();
    assert(await p.locator("[data-sidebar-notice]").count());
    await p
      .locator('img[src^="/local-camo-images/"]')
      .first()
      .scrollIntoViewIfNeeded();
    await artworkReady;
    assert(
      blockedMedia.mediaCoverage.camoRequests > 0,
      "The storage-failure home page exercises its synthetic camo images",
    );
    assert.deepEqual(blockedMedia.unhandledAssets, []);
  } finally {
    await blocked.close();
  }
  const nojs = await browser.newContext({ javaScriptEnabled: false });
  try {
    const p = await nojs.newPage();
    await p.goto(base + "/");
    assert(await p.locator('[data-sidebar-section="maps"] > a').isVisible());
    await p.locator('[data-sidebar-branch="maps"] > summary').click();
    assert(
      await p.locator('[data-sidebar-branch="maps"]').evaluate((e) => e.open),
    );
  } finally {
    await nojs.close();
  }
}
