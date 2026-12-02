import assert from "node:assert/strict";
import { openCatalogContext } from "./open-catalog-context.mjs";
import { authorPath } from "../../src/content/author-target.mjs";
import { MAP_BASE } from "../../src/domain/map-routes.mjs";
import { features } from "../../src/ui/feature-registry.mjs";
import { featureLabel } from "../../src/ui/workspace-shell.mjs";

export async function runNavigationDirectoryTests({
  browser,
  base,
  captureScreenshots = true,
}) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  try {
    await page.goto(base + "/items/");
    await page.waitForFunction(() =>
      document.querySelector("#catalog-count").textContent.includes("matching"),
    );
    assert.equal(
      await page.locator('.site-nav a[aria-current="page"]').textContent(),
      featureLabel(features.find((f) => f.id === "items")),
    );
    await page.selectOption("#catalog-pack", "");
    assert((await page.locator(".item-row:visible").count()) > 0);
    assert.equal(
      await page.locator('.item-row[data-fixture="true"]:visible').count(),
      0,
      "The all-game view excludes fictional fixture rows",
    );
    const modern =
      (await page.locator("html").getAttribute("data-ui-variant")) === "modern";
    const fullModel = modern ? await context.newPage() : page;
    if (modern) {
      await fullModel.route("**/assets/src/client/catalog.mjs", (route) =>
        route.fulfill({ contentType: "text/javascript", body: "" }),
      );
      await fullModel.goto(base + "/items/");
    }
    const directoryGroups = await fullModel
      .locator(".item-directory")
      .evaluateAll((groups) =>
        groups.map((group) =>
          [...group.querySelectorAll(".item-row")].map((row) => ({
            href: row.querySelector("h3 a").getAttribute("href"),
            name: row.dataset.name,
            type: row.dataset.type,
            status: row.dataset.status,
            pack: row.dataset.pack,
            fixture: row.dataset.fixture === "true",
          })),
        ),
      );
    if (modern) await fullModel.close();
    assert(
      directoryGroups.some((rows) =>
        rows.some((row) => row.pack === "demo:training-pack"),
      ),
      "Synthetic fixture remains available for sorting checks",
    );
    const gameGroups = directoryGroups.map((rows) =>
      rows.filter((row) => !row.fixture),
    );
    // Start with type/status so the final name check must restore name order.
    for (const size of modern ? [50, 25, 100] : [null]) {
      if (modern)
        await page.getByLabel("Rows per page").selectOption(String(size));
      for (const sortKey of ["type", "status", "name"]) {
        await page.selectOption("#catalog-sort", sortKey);
        if (modern) {
          const sortedGroups = gameGroups.map((rows) =>
            [...rows]
              .sort(
                (a, b) =>
                  a[sortKey].localeCompare(b[sortKey]) ||
                  a.name.localeCompare(b.name),
              )
              .map((row) => row.href),
          );
          const total = sortedGroups.flat().length;
          for (let index = 0; index < Math.ceil(total / size); index++) {
            let offset = 0;
            const expectedGroups = sortedGroups.map((rows) => {
              const expected = rows.filter(
                (_, i) =>
                  offset + i >= index * size && offset + i < (index + 1) * size,
              );
              offset += rows.length;
              return expected;
            });
            const displayedGroups = await page
              .locator(".item-directory")
              .evaluateAll((groups) =>
                groups.map((group) =>
                  [
                    ...group.querySelectorAll(".item-row:not([hidden]) h3 a"),
                  ].map((link) => link.getAttribute("href")),
                ),
              );
            assert.deepEqual(
              displayedGroups,
              expectedGroups,
              `${sortKey} exact full-model page ${index + 1} at size ${size}`,
            );
            assert.equal(
              await page.locator(".item-row:visible").count(),
              Math.min(size, total - index * size),
            );
            if ((index + 1) * size < total)
              await page
                .getByRole("button", { name: "Next page", exact: true })
                .click();
          }
          continue;
        }
        const displayedGroups = await page
          .locator(".item-directory")
          .evaluateAll((groups) =>
            groups.map((group) =>
              [...group.querySelectorAll(".item-row:not([hidden]) h3 a")].map(
                (link) => link.getAttribute("href"),
              ),
            ),
          );
        const expectedGroups = gameGroups.map((rows) =>
          [...rows]
            .sort(
              (a, b) =>
                a[sortKey].localeCompare(b[sortKey]) ||
                a.name.localeCompare(b.name),
            )
            .map((row) => row.href),
        );
        assert.deepEqual(
          displayedGroups,
          expectedGroups,
          `${sortKey} sorting must produce the exact displayed item sequence within every catalog`,
        );
        assert.equal(
          await page.locator(".item-row:visible").count(),
          gameGroups.flat().length,
          "Sorting cannot remove, duplicate or mix catalog rows",
        );
      }
    }
    await page.selectOption("#catalog-pack", "demo:training-pack");
    await page.fill("#catalog-search", "wire");
    assert((await page.locator(".item-row:visible").count()) > 0);
    assert(!page.url().includes("wire"));
    assert(
      (
        await page
          .locator(".site-nav")
          .locator('a[data-feature-id="inventory"]')
          .getAttribute("href")
      ).includes("pack=demo%3Atraining-pack"),
    );
    await page.selectOption("#catalog-sort", "type");
    const row = page.locator(".item-row:visible").first();
    const detail = await row.locator("h3 a").getAttribute("href");
    const remove = await row
      .locator("[data-directory-remove]")
      .getAttribute("href");
    // Native link clicks begin document navigation; observe its exact destination
    // before reading page.url(), rather than snapshotting the departing page.
    await Promise.all([
      page.waitForURL((url) => url.pathname === detail, {
        waitUntil: "domcontentloaded",
      }),
      row.locator("h3 a").click(),
    ]);
    assert.equal(new URL(page.url()).pathname, detail);
    assert.equal(
      await page.locator("body").getAttribute("data-nav-pack"),
      "demo:training-pack",
    );
    // Regress the real pointer-down / dirty-search blur sequence for every action.
    for (const selector of [
      "h3 a",
      "[data-directory-edit]",
      "[data-directory-remove]",
    ]) {
      await page.goto(base + "/items/?pack=demo%3Atraining-pack");
      await page.waitForFunction(() =>
        document
          .querySelector("#catalog-count")
          .textContent.includes("matching"),
      );
      await page.waitForLoadState("networkidle");
      await page.locator("#catalog-sort").focus();
      await page.selectOption("#catalog-sort", "type");
      assert.equal(
        await page.evaluate(() => document.activeElement.id),
        "catalog-sort",
      );
      await page.fill("#catalog-search", "wire");
      assert.equal(
        await page.evaluate(() => document.activeElement.id),
        "catalog-search",
      );
      const action = page
        .locator(".item-row:visible")
        .first()
        .locator(selector);
      const destination = new URL(await action.getAttribute("href"), base);
      await Promise.all([
        page.waitForURL(
          (url) =>
            url.pathname === destination.pathname &&
            url.hash === destination.hash,
          { waitUntil: "domcontentloaded" },
        ),
        action.click(),
      ]);
      assert.equal(new URL(page.url()).pathname, destination.pathname);
      assert.equal(
        await page.locator("body").getAttribute("data-nav-pack"),
        "demo:training-pack",
      );
      await page.goBack({ waitUntil: "domcontentloaded" });
      assert.equal(new URL(page.url()).pathname, "/items/");
      await page.waitForFunction(
        () =>
          document.querySelector("#catalog-pack").value ===
          "demo:training-pack",
      );
    }
    // Keyboard users can leave the dirty search, reach a visible item, and activate it.
    await page.fill("#catalog-search", "wire");
    let keyboardDestination = null;
    for (let step = 0; step < 30; step++) {
      await page.keyboard.press("Tab");
      const focused = await page.evaluate(() => {
        const element = document.activeElement,
          row = element.closest(".item-row");
        return {
          id: element.id,
          hidden: row?.hidden || false,
          detail: element.matches(".item-row h3 a")
            ? element.getAttribute("href")
            : null,
        };
      });
      assert.equal(
        focused.hidden,
        false,
        "Tab cannot enter an action in a filtered-out row",
      );
      if (focused.detail) {
        keyboardDestination = focused.detail;
        break;
      }
    }
    assert(keyboardDestination, "A visible detail link is keyboard reachable");
    await Promise.all([
      page.waitForURL((url) => url.pathname === keyboardDestination, {
        waitUntil: "domcontentloaded",
      }),
      page.keyboard.press("Enter"),
    ]);
    assert.equal(new URL(page.url()).pathname, keyboardDestination);
    await page.goto(base + detail + "?pack=official%3Amw4-dmz-starter");
    await page.waitForFunction(
      () =>
        document.body.dataset.navPack === "demo:training-pack" &&
        [...document.querySelectorAll(".site-nav a")]
          .find((a) => a.textContent === "Inventory")
          .href.includes("pack=demo%3Atraining-pack"),
    );
    await page.goto(base + remove);
    assert.equal(await page.locator('[data-open-local="remove"]').count(), 1);
    const removeHandoff = new URL(
      await page.locator('[data-open-local="remove"]').getAttribute("href"),
      base,
    );
    assert.equal(removeHandoff.origin, new URL(base).origin);
    assert.equal(removeHandoff.pathname, "/local-services/author/");
    assert.equal(removeHandoff.hash, "");
    assert.equal(
      removeHandoff.searchParams.get("destination"),
      authorPath({
        packKey: "demo-training",
        packId: "demo:training-pack",
        id: "demo:wire",
        intent: "remove",
      }),
    );
    await page.goto(base + "/items/");
    await page.fill("#catalog-search", "no-such-item-zzzz");
    await page.waitForSelector("#catalog-empty", { state: "visible" });
    await page.fill("#catalog-search", "");
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      await page.addStyleTag({ url: base + "/__test-text-zoom.css" });
      const sidebar = await page
        .locator('.site-nav[data-navigation-presentation="sidebar"]')
        .count();
      if (sidebar) {
        await page.waitForFunction(
          () => document.documentElement.dataset.sidebarMobile === "true",
        );
        await page.getByRole("button", { name: "Menu", exact: true }).focus();
        await page.keyboard.press("Enter");
        assert(await page.locator(".sidebar-dialog").evaluate((n) => n.open));
      } else {
        await page.locator(".nav-more > summary").focus();
        await page.keyboard.press("Enter");
        assert(await page.locator(".nav-more").evaluate((n) => n.open));
      }
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      );
      if (sidebar)
        await page
          .getByRole("button", { name: "Close menu", exact: true })
          .press("Enter");
      else await page.locator(".nav-more > summary").press("Enter");
      if (captureScreenshots)
        await page.screenshot({
          path: `test-results/${browser.browserType().name()}-items-${width}.png`,
          fullPage: false,
        });
    }
    await page.goto(base + "/sitemap/?pack=demo%3Atraining-pack");
    await page.waitForFunction(() =>
      document
        .querySelector('[data-workspace-link][href*="/inventory/"]')
        .href.includes("pack=demo%3Atraining-pack"),
    );
    assert(
      (await page.locator('.sitemap-links a[href*="/items/"]').count()) > 0,
    );
    await page.locator(".sitemap-pack summary").first().click();
    assert((await page.locator(".sitemap-pack a:visible").count()) > 0);
    if (captureScreenshots) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({
        path: `test-results/${browser.browserType().name()}-sitemap-top.png`,
        fullPage: false,
      });
      await page
        .locator(".sitemap-pack summary")
        .first()
        .scrollIntoViewIfNeeded();
      await page.screenshot({
        path: `test-results/${browser.browserType().name()}-sitemap-expanded-pack.png`,
        fullPage: false,
      });
    }
    await page.goto(base + "/map-workspace/?pack=demo%3Atraining-pack");
    await page.waitForFunction(() =>
      document
        .querySelector('.site-nav a[data-feature-id="items"]')
        ?.href.includes("pack=demo%3Atraining-pack"),
    );
    assert.equal(
      await page
        .locator(`main a[data-feature-id="hajin-map"][href="${MAP_BASE}"]`)
        .count(),
      1,
    );
    assert.equal(
      await page
        .locator(".site-nav")
        .locator('[data-feature-id="hajin-map"]')
        .first()
        .getAttribute("href"),
      MAP_BASE,
    );
    assert(
      (await page.locator("main").textContent()).includes("not live game GPS"),
    );
    if (captureScreenshots) {
      await page.screenshot({
        path: `test-results/${browser.browserType().name()}-map-workspace-top.png`,
        fullPage: false,
      });
      const storage = page.locator("main details").filter({
        has: page.getByText("Local startup & storage", { exact: true }),
      });
      if (!(await storage.evaluate((e) => e.open)))
        await storage.locator(":scope > summary").click();
      await storage.scrollIntoViewIfNeeded();
      await page.screenshot({
        path: `test-results/${browser.browserType().name()}-map-workspace-boundaries.png`,
        fullPage: false,
      });
    }
    const noScript = await browser.newContext({ javaScriptEnabled: false });
    try {
      const reader = await noScript.newPage();
      await reader.goto(base + "/items/");
      assert((await reader.locator(".item-row:visible").count()) > 0);
      assert.equal(
        await reader.locator(".item-row:visible").count(),
        await reader.locator(".item-row").count(),
      );
    } finally {
      await noScript.close();
    }
  } finally {
    await context.close();
  }
}

export async function runDirectoryRemovalTests({
  browser,
  author,
  prefix = browser.browserType().name(),
  captureScreenshots = true,
}) {
  const context = await browser.newContext(),
    page = await context.newPage();
  const initial = await (await fetch(author.url + "/api/catalog")).json();
  const entry = initial.entries.find((e) => e.key === "demo-training");
  const item =
    entry.pack.items.find((i) => i.id === "demo:wire") || entry.pack.items[0];
  const target = {
    packKey: entry.key,
    packId: entry.pack.id,
    id: item.id,
    intent: "remove",
  };
  try {
    await page.goto(author.url + authorPath(target));
    await page.waitForSelector("#remove-stage", { state: "visible" });
    assert(
      (await page.locator("#entry-identity").textContent()).includes(item.id),
    );
    assert(await page.locator("#confirm-remove").isDisabled());
    assert.equal(
      await page.evaluate(() => document.activeElement.id),
      "cancel-remove",
    );
    if (captureScreenshots && browser.browserType().name() !== "webkit") {
      await page.locator("#remove-stage").scrollIntoViewIfNeeded();
      await page.screenshot({
        path: `test-results/${prefix}-directory-removal-blocked.png`,
        fullPage: false,
      });
    }
    await page.click("#cancel-remove");
    assert(await page.locator("#remove-stage").isHidden());
    assert.equal(
      await page.evaluate(() => document.activeElement.id),
      "remove-record",
    );
    if (captureScreenshots && browser.browserType().name() !== "webkit") {
      await page.locator("#remove-record").scrollIntoViewIfNeeded();
      await page.screenshot({
        path: `test-results/${prefix}-directory-removal-cancelled.png`,
        fullPage: false,
      });
    }
    // Make a harmless unsaved fixture edit; declining a pack switch must retain it.
    const field = page.locator('[data-path$=".name"]').first();
    const old = await field.inputValue();
    await field.fill(old + " private draft");
    page.once("dialog", (dialog) => dialog.dismiss());
    const other = initial.entries.find((e) => e.key !== entry.key);
    await openCatalogContext(page);
    await page.selectOption("#pack-select", other.key);
    assert.equal(await page.locator("#pack-select").inputValue(), entry.key);
    assert.equal(await field.inputValue(), old + " private draft");
    // An unreferenced new fixture can be removed from the draft, never saved automatically.
    await page.fill("#new-record-name", "Synthetic directory removal fixture");
    await page.click("#add-record");
    await page.click("#remove-record");
    assert.equal(await page.locator("#confirm-remove").isDisabled(), false);
    await page.click("#confirm-remove");
    assert(
      (await page.locator("#save-status").textContent()).includes(
        "unsaved draft",
      ),
    );
    assert(
      !(await page.locator("#editor-record").textContent()).includes(
        "Synthetic directory removal fixture",
      ),
    );
    const after = await (await fetch(author.url + "/api/catalog")).json();
    assert.deepEqual(
      after.entries,
      initial.entries,
      "Preview/cancel/dirty draft never saves repository changes",
    );
  } finally {
    await context.close();
  }
}
