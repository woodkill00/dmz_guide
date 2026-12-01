import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { defaultRunSettings } from "../../src/domain/x01-run-planner.mjs";

const vest = "mw4:x01-3-5-plate-armor-vest",
  fabric = "mw4:x01-specter-fabric-sample";
const key = "dmz-x01-run-planner-v1";
export async function runX01RunTests({ browser, base, name = "chromium" }) {
  const context = await browser.newContext({
      viewport: { width: 1360, height: 1000 },
    }),
    errors = [];
  context.on("page", (page) =>
    page.on("pageerror", (e) => errors.push(e.message)),
  );
  await context.addInitScript(() => {
    if (!["http:", "https:"].includes(location.protocol)) return;
    if (!localStorage.getItem("dmz-dashboard-v1"))
      localStorage.setItem(
        "dmz-dashboard-v1",
        JSON.stringify({
          version: 1,
          catalogId: "official:mw4-dmz-starter",
          order: [
            "recipes",
            "weapons",
            "orders",
            "upgrades",
            "needed",
            "builds",
          ],
          collapsed: { orders: true },
        }),
      );
  });
  try {
    const home = await context.newPage();
    await home.goto(base + "/");
    const widget = home.locator(
      '[data-x01-planner="compact"][data-x01-ready="true"]',
    );
    await widget.waitFor();
    const assertReturnCap = async (root, cap) => {
      const counts = await root.locator("[data-x01-max]").allTextContents();
      assert.equal(counts.length, 9);
      assert(
        counts.every((n) => Number(n) <= cap),
        JSON.stringify(counts),
      );
    };
    const assertCardIngredients = async (root, expected) => {
      const card = root.locator('[data-x01-card="' + vest + '"]');
      assert(await card.locator("[data-x01-card-materials]").isVisible());
      assert.deepEqual(
        (await card.locator("[data-x01-card-needed]").allTextContents()).map(
          Number,
        ),
        expected,
      );
      assert.equal(
        await card.locator("[data-x01-card-materials] a").count(),
        3,
      );
      assert.equal(
        await card
          .locator("[data-x01-card-materials] [data-inventory-icon]")
          .count(),
        3,
      );
      for (const row of await card
        .locator("[data-x01-card-materials] li")
        .all()) {
        assert(await row.isVisible());
        const geometry = await row.evaluate((e) => ({
          width: e.clientWidth,
          scroll: e.scrollWidth,
        }));
        assert(geometry.scroll <= geometry.width + 1, JSON.stringify(geometry));
      }
    };
    await assertReturnCap(widget, 4);
    await assertCardIngredients(widget, [4, 8, 20]);
    await home.waitForFunction(() =>
      document
        .querySelector("#hub-progress")
        ?.textContent.includes("No saved profile"),
    );
    assert.equal(await home.locator("[data-dashboard-section]").count(), 7);
    assert.deepEqual(
      await home
        .locator("[data-dashboard-section]")
        .evaluateAll((ns) => ns.map((n) => n.dataset.dashboardSection)),
      ["recipes", "weapons", "orders", "upgrades", "needed", "builds", "x01"],
    );
    assert(await home.locator("#dash-body-orders").isHidden());
    assert.equal(await widget.locator("[data-x01-card]").count(), 9);
    assert.equal(
      await widget.locator(`[data-x01-max="${vest}"]`).textContent(),
      "4",
    );
    assert.equal(
      await home.evaluate((key) => localStorage.getItem(key), key),
      null,
      "Reading planner must not persist defaults",
    );
    await widget.locator('[data-x01-setting="secureSlots"]').selectOption("3");
    assert.equal(
      await widget.locator(`[data-x01-max="${vest}"]`).textContent(),
      "2",
    );
    await assertCardIngredients(widget, [2, 4, 10]);
    const page = await context.newPage();
    await page.goto(
      base + "/recipes/x01/run/?item=" + encodeURIComponent(vest),
    );
    const planner = page.locator(
      '[data-x01-planner="full"][data-x01-ready="true"]',
    );
    await planner.waitFor();
    assert.equal(
      await planner.locator("[data-x01-selected-max]").textContent(),
      "2 secured",
    );
    await planner.locator('[data-x01-setting="secureSlots"]').selectOption("4");
    await home.waitForFunction(
      (id) =>
        document.querySelector(`[data-x01-max="${id}"]`)?.textContent === "4",
      vest,
    );
    assert.deepEqual(
      await planner
        .locator(".x01-run-layouts section")
        .first()
        .locator("li strong")
        .allTextContents(),
      ["×4", "×8", "×10", "×10"],
    );
    assert.equal(
      await planner
        .locator(".x01-run-layouts section")
        .last()
        .locator("li")
        .count(),
      4,
    );
    await planner.locator("[data-x01-steps] > summary").click();
    assert.equal(await planner.locator(".x01-run-steps li").count(), 5);
    assert.match(
      await planner.locator(".x01-run-steps li").nth(3).textContent(),
      /6 occupied/,
    );
    await planner.locator(".x01-run-advanced > summary").click();
    await assertReturnCap(planner, 4);
    await assertCardIngredients(planner, [4, 8, 20]);
    const secureCap = planner.locator('[data-x01-setting="secureSlots"]');
    const ingredientFocus = widget
      .locator('[data-x01-card="' + vest + '"] [data-x01-card-materials] a')
      .nth(1);
    const ingredientHref = await ingredientFocus.getAttribute("href");
    await ingredientFocus.evaluate((e) => e.focus());
    await secureCap.selectOption("3");
    await assertReturnCap(planner, 3);
    await assertCardIngredients(planner, [2, 4, 10]);
    await home.waitForFunction(
      () =>
        document.querySelector('[data-x01-setting="secureSlots"]')?.value ===
        "3",
    );
    assert.equal(
      await home.evaluate(() => document.activeElement?.getAttribute("href")),
      ingredientHref,
      "External update retains exact ingredient link focus",
    );
    await assertReturnCap(widget, 3);
    await secureCap.selectOption("4");
    await home.waitForFunction(
      () =>
        document.querySelector('[data-x01-setting="secureSlots"]')?.value ===
        "4",
    );
    const sample = planner.locator(`[data-x01-stack="${fabric}"]`);
    await sample.fill("1");
    await sample.press("Tab");
    assert.equal(
      await planner.locator("[data-x01-steps]").evaluate((e) => e.open),
      true,
      "Working-space disclosure stays open on edits",
    );
    assert.equal(
      await planner.locator("[data-x01-selected-max]").textContent(),
      "2 secured",
    );
    assert.equal(
      await planner.locator(`[data-x01-confirm-stack="${fabric}"]`).isChecked(),
      false,
    );
    assert.match(
      await planner.locator("[data-x01-detail-output]").textContent(),
      /Estimate/,
    );
    await sample.fill("10");
    await sample.press("Tab");
    await planner.locator(`[data-x01-confirm-stack="${fabric}"]`).check();
    assert.equal(
      await planner.locator("[data-x01-selected-max]").textContent(),
      "4 secured",
    );
    const working = planner.locator('[data-x01-setting="workingSlots"]');
    await working.fill("0");
    await working.press("Tab");
    assert.equal(
      await planner.locator("[data-x01-selected-max]").textContent(),
      "2 secured",
    );
    assert.match(
      await planner.locator("[data-x01-reason]").textContent(),
      /Working space limits/,
    );
    await working.fill("99");
    await working.press("Tab");
    assert(await planner.locator("[data-x01-error]").isVisible());
    assert.equal(await working.inputValue(), "99");
    assert.equal(
      await planner.locator("[data-x01-selected-max]").textContent(),
      "2 secured",
    );
    assert.equal(
      await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)).workingSlots,
        key,
      ),
      0,
    );
    await working.fill("2");
    await working.press("Tab");
    assert.equal(
      await planner.locator("[data-x01-selected-max]").textContent(),
      "4 secured",
    );
    const reserved = planner.locator('[data-x01-setting="reservedSlots"]');
    await reserved.fill("2");
    await reserved.press("Tab");
    assert.equal(
      await planner.locator("[data-x01-selected-max]").textContent(),
      "0 secured",
    );
    assert.match(
      await planner.locator("[data-x01-reason]").textContent(),
      /at least 3/,
    );
    await planner.locator("[data-x01-reset]").click();
    await working.fill("1");
    const homeReserved = widget.locator('[data-x01-setting="reservedSlots"]');
    await homeReserved.fill("1");
    await homeReserved.press("Tab");
    await page.waitForFunction(() =>
      document
        .querySelector("[data-x01-notice]")
        ?.textContent.includes("draft is retained"),
    );
    assert.equal(await working.inputValue(), "1");
    await working.press("Tab");
    assert.equal(
      await reserved.inputValue(),
      "1",
      "Finishing a draft merges the other tab's valid settings",
    );
    assert.equal(
      await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)).workingSlots,
        key,
      ),
      1,
    );
    await planner.locator("[data-x01-reset]").click();
    await home.evaluate(
      (key) => localStorage.setItem(key, '{"version":9000}'),
      key,
    );
    await page.waitForFunction(() =>
      document
        .querySelector("[data-x01-notice]")
        ?.textContent.includes("invalid"),
    );
    assert.equal(
      await planner.locator("[data-x01-selected-max]").textContent(),
      "4 secured",
      "Malformed cross-tab data preserves last valid settings",
    );
    await planner.locator("[data-x01-reset]").click();
    await page.reload();
    await planner.waitFor();
    assert.equal(
      await planner.locator("[data-x01-selected-max]").textContent(),
      "4 secured",
    );
    const ids = await page.evaluate(async () =>
      typeof indexedDB.databases === "function"
        ? (await indexedDB.databases()).map((d) => d.name)
        : [],
    );
    assert(
      !ids.includes("dmz-guide-local"),
      "Bag planner must not create player storage",
    );
    const before = await page.evaluate(async () => {
      const { newProfile } = await import("/assets/src/domain/profile.mjs");
      const { saveProfile } = await import("/assets/src/storage/store.mjs");
      const { readPublicJSON } = await import(
        "/assets/src/client/public-data.mjs"
      );
      const pack = await readPublicJSON(
        "/assets/content/packs/official-starter.json",
        8388608,
      );
      const profile = newProfile(pack);
      profile.inventory["mw4:ingredient-structural-alloy"] = 99;
      await saveProfile(profile, 0);
      return JSON.stringify(
        (await import("/assets/src/storage/dashboard-context.mjs"))
          .readDashboardProfile
          ? await (
              await import("/assets/src/storage/dashboard-context.mjs")
            ).readDashboardProfile(pack.id)
          : null,
      );
    });
    await planner.locator('[data-x01-setting="secureSlots"]').selectOption("3");
    const after = await page.evaluate(async () =>
      JSON.stringify(
        await (
          await import("/assets/src/storage/dashboard-context.mjs")
        ).readDashboardProfile("official:mw4-dmz-starter"),
      ),
    );
    assert.equal(
      after,
      before,
      "Packing changes must not modify saved inventory/profile",
    );
    await planner.locator('[data-x01-setting="secureSlots"]').selectOption("4");
    await mkdir(".local/x01-run119", { recursive: true });
    for (const width of [1360, 390, 360]) {
      await page.setViewportSize({ width, height: 1000 });
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth <= 1,
        ),
        true,
        `page overflow ${name}/${width}`,
      );
      // WebKit's capture stylesheet violates the guide's unchanged strict CSP.
      if (name !== "webkit")
        await page.screenshot({
          path: `.local/x01-run119/${name}-page-${width}.png`,
          fullPage: true,
        });
    }
    await context.route("**/__x01-test-text.css", (route) =>
      route.fulfill({ contentType: "text/css", body: ":root{font-size:200%}" }),
    );
    await page.addStyleTag({ url: base + "/__x01-test-text.css" });
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth <= 1,
      ),
      true,
      "200% text overflow",
    );
    await home.setViewportSize({ width: 390, height: 1000 });
    assert.equal(
      await home.evaluate(
        () => document.documentElement.scrollWidth - innerWidth <= 1,
      ),
      true,
      "dashboard overflow",
    );
    if (name !== "webkit")
      await widget.screenshot({
        path: `.local/x01-run119/${name}-dashboard-390.png`,
      });
    assert.deepEqual(errors, []);
    console.log(
      `${name} X01 page/dashboard: nine recipes, vest packing, settings/migration/tab sync, invalid input, no profile writes, 360/390px and200% PASS`,
    );
  } finally {
    await context.close();
  }
  const blocked = await browser.newContext();
  try {
    await blocked.addInitScript(() => {
      Storage.prototype.getItem = () => {
        throw Error("synthetic blocked storage");
      };
      Storage.prototype.setItem = () => {
        throw Error("synthetic blocked storage");
      };
    });
    const page = await blocked.newPage();
    await page.goto(base + "/recipes/x01/run/");
    const root = page.locator('[data-x01-ready="true"]');
    await root.waitFor();
    await root.locator('[data-x01-setting="secureSlots"]').selectOption("3");
    assert.equal(
      await root.locator("[data-x01-selected-max]").textContent(),
      "2 secured",
    );
    assert.match(
      await root.locator("[data-x01-notice]").textContent(),
      /session/,
    );
    const workspace = root.locator('[data-x01-setting="workingSlots"]');
    await workspace.fill("0");
    await workspace.press("Tab");
    assert.equal(
      await root.locator('[data-x01-setting="secureSlots"]').inputValue(),
      "3",
    );
    assert.equal(
      await root.locator("[data-x01-selected-max]").textContent(),
      "1 secured",
      "Second edit retains first session-only setting",
    );
  } finally {
    await blocked.close();
  }
  const writeOnly = await browser.newContext();
  try {
    await writeOnly.addInitScript((settings) => {
      if (!["http:", "https:"].includes(location.protocol)) return;
      if (!localStorage.getItem("dmz-x01-run-planner-v1"))
        localStorage.setItem(
          "dmz-x01-run-planner-v1",
          JSON.stringify(settings),
        );
      Storage.prototype.setItem = () => {
        throw Error("synthetic write-only failure");
      };
    }, defaultRunSettings());
    const page = await writeOnly.newPage();
    await page.goto(base + "/recipes/x01/run/");
    const root = page.locator('[data-x01-ready="true"]');
    await root.waitFor();
    await root.locator('[data-x01-setting="secureSlots"]').selectOption("3");
    const working = root.locator('[data-x01-setting="workingSlots"]');
    await working.fill("0");
    await working.press("Tab");
    assert.equal(
      await root.locator('[data-x01-setting="secureSlots"]').inputValue(),
      "3",
      "Readable stale storage must not replace unsaved session changes",
    );
    assert.equal(
      await root.locator("[data-x01-selected-max]").textContent(),
      "1 secured",
    );
  } finally {
    await writeOnly.close();
  }
}
