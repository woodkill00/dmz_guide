import assert from "node:assert/strict";
import { renderMainNavigation } from "../../src/ui/site-navigation.mjs";
export async function runSidebarAdverse({ browser, base, name }) {
  const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    }),
    page = await context.newPage();
  let release;
  const gate = new Promise((resolve) => (release = resolve));
  let seen;
  const observed = new Promise((resolve) => (seen = resolve));
  let hold = false;
  const pack = await context.request.get(
    base + "/assets/content/packs/official-starter.json",
  );
  const packBody = await pack.body();
  try {
    await page.route("**/sidebar-fixture/", async (route) => {
      const response = await context.request.get(base + "/");
      await route.fulfill({
        response,
        body: `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/assets/src/ui/sidebar-navigation.css"></head><body><select id="pack-select"><option value="official:mw4-dmz-starter">Official fixture</option><option value="demo:training-pack">Training fixture</option></select>${renderMainNavigation({ page: "home" })}<main><input aria-label="Synthetic dirty draft" value="retain draft"></main><script type="module" src="/assets/src/client/navigation-menu-entry.mjs"></script></body></html>`,
      });
    });
    await page.route(
      "**/assets/content/packs/official-starter.json",
      async (route) => {
        if (hold) {
          seen();
          await gate;
        }
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: packBody,
        });
      },
    );
    await page.goto(base + "/sidebar-fixture/");
    await page.waitForSelector('html[data-sidebar="ready"]');
    const profileBefore = await page.evaluate(async () => {
      const pack = await (
        await fetch("/assets/content/packs/official-starter.json")
      ).json();
      const { newProfile } = await import("/assets/src/domain/profile.mjs");
      const { saveProfile } = await import("/assets/src/storage/store.mjs");
      const profile = newProfile(pack);
      profile.inventory["mw4:ingredient-detonators"] = 7;
      await saveProfile(profile, 0);
      return JSON.stringify(
        await (
          await import("/assets/src/storage/dashboard-context.mjs")
        ).readDashboardProfile(pack.id),
      );
    });
    hold = true;
    await page.locator('[data-sidebar-branch="orders"] > summary').click();
    await observed;
    await page.locator("#pack-select").selectOption("demo:training-pack");
    await page.evaluate(() => {
      const link = document.querySelector('[data-feature-id="missions"]');
      const url = new URL(link.href);
      url.searchParams.set(
        "pack",
        document.querySelector("#pack-select").value,
      );
      link.href = url.href;
    });
    await page.waitForFunction(() =>
      document
        .querySelector("[data-sidebar-orders]")
        ?.textContent.includes("unavailable"),
    );
    await page
      .getByRole("searchbox", { name: "Find a link" })
      .fill("X01 printer runs");
    release();
    hold = false;
    await page.waitForTimeout(250);
    assert.equal(
      await page.locator("[data-sidebar-orders] a").count(),
      0,
      "Stale official response cannot append to the newer selected training catalog",
    );
    assert.equal(
      await page.getByRole("searchbox", { name: "Find a link" }).inputValue(),
      "X01 printer runs",
    );
    await page.locator("#pack-select").selectOption("official:mw4-dmz-starter");
    await page.evaluate(() => {
      const link = document.querySelector('[data-feature-id="missions"]');
      const url = new URL(link.href);
      url.searchParams.set(
        "pack",
        document.querySelector("#pack-select").value,
      );
      link.href = url.href;
    });
    await page.waitForFunction(
      () => document.querySelectorAll("[data-sidebar-orders] a").length === 29,
    );
    assert.equal(
      await page.getByRole("searchbox", { name: "Find a link" }).inputValue(),
      "X01 printer runs",
      "Async completion preserves active filter",
    );
    assert(
      await page.locator('[data-feature-id="x01-printer-run"]').isVisible(),
    );
    assert(
      !(await page.locator("[data-sidebar-orders] a").first().isVisible()),
    );
    assert.equal(
      await page
        .getByRole("textbox", { name: "Synthetic dirty draft" })
        .inputValue(),
      "retain draft",
    );
    await page.goto(base + "/inventory/?pack=official%3Amw4-dmz-starter");
    await page.waitForFunction(
      () =>
        document.querySelector("#pack-select")?.value ===
          "official:mw4-dmz-starter" &&
        new URL(location.href).searchParams.get("pack") ===
          "official:mw4-dmz-starter",
    );
    while (await page.locator("details:not([open]):has(#pack-select)").count())
      await page
        .locator("details:not([open]):has(#pack-select)")
        .first()
        .locator(":scope > summary")
        .click();
    await page.locator("#pack-select").selectOption("demo:training-pack");
    await page.waitForFunction(
      () =>
        new URL(location.href).searchParams.get("pack") ===
        "demo:training-pack",
    );
    const runLink = page.locator(
      '.site-nav [data-feature-id="x01-printer-run"]',
    );
    assert.equal(
      new URL(await runLink.getAttribute("href"), base).searchParams.get(
        "pack",
      ),
      "demo:training-pack",
      "Accepted catalog updates new sidebar-only links",
    );
    assert.equal(
      new URL(
        await page
          .locator('.site-nav [data-feature-id="weapon-camos"]')
          .getAttribute("href"),
        base,
      ).pathname,
      "/armory/camos/",
    );
    const mapLinks = page.locator('.site-nav [data-feature-id="hajin-map"]');
    assert.equal(
      await mapLinks.count(),
      2,
      "Maps root and explicit Hajin destination",
    );
    for (const link of await mapLinks.all()) {
      const url = new URL(await link.getAttribute("href"), base);
      assert.equal(url.pathname, "/map/");
      assert(
        !url.searchParams.has("pack"),
        "Neither map link receives private catalog context",
      );
    }
    const previousHref = await runLink.getAttribute("href");
    await page.evaluate(() => {
      const o = document.createElement("option");
      o.value = "unavailable:sidebar-test";
      o.textContent = "SYNTHETIC unavailable catalog";
      document.querySelector("#pack-select").append(o);
    });
    await page.locator("#pack-select").selectOption("unavailable:sidebar-test");
    await page.waitForFunction(
      () =>
        document.querySelector("#pack-select")?.value ===
          "demo:training-pack" && !document.querySelector("#error")?.hidden,
    );
    assert.equal(
      await runLink.getAttribute("href"),
      previousHref,
      "Rejected catalog retains accepted navigation context",
    );
    const profileAfter = await page.evaluate(async () =>
      JSON.stringify(
        await (
          await import("/assets/src/storage/dashboard-context.mjs")
        ).readDashboardProfile("official:mw4-dmz-starter"),
      ),
    );
    assert.equal(
      profileAfter,
      profileBefore,
      "Menu and catalog navigation preserve actual saved inventory/progression",
    );

    await page.goto(base + "/recipes/x01/run/");
    await page.waitForSelector('html[data-sidebar="ready"]');
    const other = await context.newPage();
    await other.goto(base + "/recipes/x01/run/");
    await other.waitForSelector('html[data-sidebar="ready"]');
    await other.getByRole("searchbox", { name: "Find a link" }).focus();
    await page.locator('[data-sidebar-branch="manage"] > summary').click();
    await other.waitForFunction(() =>
      JSON.parse(
        localStorage.getItem("dmz-navigation-tree-v1"),
      ).openSections.includes("manage"),
    );
    await other.locator('[data-sidebar-branch="maps"] > summary').click();
    await other.waitForFunction(() => {
      const ids = JSON.parse(
        localStorage.getItem("dmz-navigation-tree-v1"),
      ).openSections;
      return ids.includes("maps") && ids.includes("manage");
    });
    assert(
      await other
        .locator('[data-sidebar-branch="manage"]')
        .evaluate((e) => e.open),
      "Local edit merges unrelated other-tab choice",
    );
    await other.getByRole("searchbox", { name: "Find a link" }).focus();
    await page.locator('[data-sidebar-branch="manage"] > summary').click();
    await other.waitForFunction(
      () =>
        !JSON.parse(
          localStorage.getItem("dmz-navigation-tree-v1"),
        ).openSections.includes("manage"),
    );
    assert(
      await other
        .locator('[data-sidebar-branch="manage"]')
        .evaluate((e) => e.open),
      "Focused navigation defers incoming closure",
    );
    await other.locator("main").focus();
    await other.waitForFunction(
      () => !document.querySelector('[data-sidebar-branch="manage"]').open,
    );
    await other.close();
    console.log(
      name +
        " sidebar accepted/rejected catalog, delayed response/filter, real profile preservation and cross-tab merge PASS",
    );
  } finally {
    release();
    await context.close();
  }
}
