import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { mkdir } from "node:fs/promises";
import { collectionFixture } from "../helpers/collection-needs.mjs";
import { newProfile } from "../../src/domain/profile.mjs";
import { startBrowserServer } from "./server.mjs";
const pack = collectionFixture();
const mission = {
  ...structuredClone(pack.objectives[0]),
  id: "craft:mission",
  name: "Fictional mission",
  track: "dmz-order",
};
delete mission.upgrade;
mission.requirements[0].quantity = 2;
pack.objectives.push(mission);
for (let i = 0; i < 65; i++) {
  const item = {
    ...structuredClone(pack.items[0]),
    id: `craft:padding-${i}`,
    name: `Z fictional padding ${String(i).padStart(2, "0")}`,
  };
  pack.items.push(item);
  pack.objectives[0].requirements.push({
    ...structuredClone(pack.objectives[0].requirements[0]),
    itemId: item.id,
    quantity: 1,
  });
}
const profile = newProfile(pack);
profile.spoilers = true;
for (const i of pack.items) profile.inventory[i.id] = 0;
Object.assign(profile.inventory, {
  "craft:output": 4,
  "craft:part": 1,
  "craft:wire": 2,
  "craft:tool": 1,
});
profile.reserves["craft:wire"] = 1;
profile.buildTargets = { "craft:output": 3, "retired:target": 2 };
const manifest = {
  packs: ["/assets/content/packs/demo-training.json"],
  catalogs: [
    {
      id: pack.id,
      title: pack.title,
      path: "/assets/content/packs/demo-training.json",
    },
  ],
};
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
      await context.route("**/assets/content/manifest.json", (r) =>
        r.fulfill({ json: manifest }),
      );
      await context.route("**/assets/content/packs/demo-training.json", (r) =>
        r.fulfill({ json: pack }),
      );
      const base = server.base,
        path = (p) => base + p + "?pack=" + encodeURIComponent(pack.id),
        ready = () => page.locator('main[aria-busy="false"]').waitFor();
      await page.goto(path("/inventory/"));
      await ready();
      await page.evaluate(async (value) => {
        await (
          await import("/assets/src/storage/store.mjs")
        ).saveProfile(value, 0);
      }, profile);
      await page.goto(path("/needed/"));
      await ready();
      assert.equal(
        await page.locator("#needed-scope").isEnabled(),
        true,
        await page.locator("#error").textContent(),
      );
      await page.locator("#needed-scope").selectOption("all-goals");
      assert.match(
        await page.locator("#needed-scope-note").textContent(),
        /Some saved build targets are unavailable/,
      );
      await page.locator("#needed-query").fill("Fictional wire");
      const needed = page.locator('[data-needed-item="craft:wire"]');
      assert.equal(
        await needed
          .locator("[data-needed-missing] .needed-number")
          .innerText(),
        "8",
      );
      await needed
        .getByRole("button", { name: "Calculation / printing", exact: true })
        .click();
      await needed
        .locator("details.collection-contributors")
        .evaluate((n) => (n.open = true));
      const recipeLink = needed.locator(
        '[data-collection-contributor="recipe:craft:part-recipe"]',
      );
      assert.equal(await recipeLink.count(), 1);
      await recipeLink.click();
      await page.locator(".return-results").click();
      await ready();
      await page.waitForFunction(
        () =>
          document.querySelector("#needed-query").value === "Fictional wire",
      );
      assert.equal(
        await page.locator("#needed-scope").inputValue(),
        "all-goals",
      );
      await page.locator("#needed-query").fill("");
      await page.locator("#needed-hide-covered").uncheck();
      await page.locator("#needed-next").click();
      assert.equal(await page.locator("#needed-page").inputValue(), "1");
      await page.locator("[data-needed-item] a").first().click();
      await page.locator(".return-results").click();
      await ready();
      await page.waitForFunction(
        () => document.querySelector("#needed-page").value === "1",
      );
      await page.waitForFunction(() => {
        const saved = JSON.parse(
          sessionStorage.getItem("dmz-list-context:/needed/"),
        );
        return saved && Math.abs(scrollY - saved.scroll) < 3;
      });
      const group = page.locator("[data-needed-group-key]").first();
      await group.locator(":scope > summary").click();
      assert.equal(await group.evaluate((n) => n.open), false);
      await page.reload();
      await ready();
      await page.waitForFunction(
        () => document.querySelector("#needed-page").value === "1",
      );
      assert.equal(
        await page.locator("#needed-hide-covered").isChecked(),
        false,
      );
      assert.equal(
        await page
          .locator("[data-needed-group-key]")
          .first()
          .evaluate((n) => n.open),
        false,
      );
      await page.locator("#needed-query").fill("Fictional wire");
      await page.locator("#needed-expand").click();
      await page.locator("#needed-collect-link").click();
      await ready();
      assert.equal(
        await page.locator("#collect-scope").inputValue(),
        "all-goals",
      );
      assert.equal(await page.locator("#collect-crafting").isChecked(), true);
      assert.match(
        await page.locator("#collect-scope-note").textContent(),
        /Some saved build targets are unavailable/,
      );
      await page.locator("#collect-query").fill("Fictional wire");
      const collect = page.locator(
        '#collect-list [data-collect-row="craft:wire"]',
      );
      assert.equal(
        await collect.locator("[data-collect-remaining]").innerText(),
        "8",
      );
      assert.equal(
        await page.locator("#build-collect").isHidden(),
        true,
        "independent build estimates are not added to shared list",
      );
      await collect.locator("[data-found-amount]").fill("2");
      await page.locator("#collect-scope").selectOption("collection");
      await page.locator("#collect-scope").selectOption("all-goals");
      assert.equal(
        await collect.locator("[data-found-amount]").inputValue(),
        "2",
        "changing collection display scope must retain the typed found amount",
      );
      await collect.locator("[data-found-amount]").fill("1");
      await collect
        .getByRole("button", { name: "Add found Fictional wire", exact: true })
        .click();
      await page.waitForFunction(
        () =>
          document.querySelector(
            '#collect-list [data-collect-row="craft:wire"] [data-collect-remaining]',
          ).textContent === "7",
      );
      await page.goto(path("/inventory/"));
      await ready();
      await page.locator("#inventory-query").fill("Fictional wire");
      const stock = page.locator(
        '[data-field="inventory"][data-id="craft:wire"]',
      );
      assert.equal(await stock.first().inputValue(), "3");
      assert.deepEqual(
        await page.evaluate(() =>
          Object.keys(
            JSON.parse(
              sessionStorage.getItem("dmz-list-context:/quick-collect/"),
            ).fields,
          ).filter(
            (id) =>
              !["collect-query", "collect-scope", "collect-crafting"].includes(
                id,
              ),
          ),
        ),
        [],
        "return context stores display controls only, never found quantities",
      );
      await page.goto(path("/needed/") + "&scope=all-goals");
      await ready();
      await page.locator("#needed-query").fill("Fictional wire");
      await page.locator("#needed-expand").click();
      assert.equal(
        await page
          .locator(
            '[data-needed-item="craft:wire"] [data-needed-missing] .needed-number',
          )
          .innerText(),
        "7",
      );
      await page.goto(path("/"));
      await page.waitForFunction(() =>
        document
          .querySelector("#hub-progress")
          ?.textContent.includes("Saved locally"),
      );
      await page
        .locator("#dashboard-collection-scope")
        .selectOption("all-goals");
      const tile = page.locator(
        '[data-dash-owner="needed"][data-dash-item="craft:wire"]',
      );
      await tile.click();
      assert.match(
        await page.locator("#dash-detail-needed [data-dash-facts]").innerText(),
        /Missing 7/,
      );
      assert.equal(
        await page
          .locator(
            '#dash-detail-needed [data-collection-contributor="recipe:craft:part-recipe"]',
          )
          .count(),
        1,
      );
      assert.ok(
        (
          await page
            .locator("#dash-body-needed a")
            .filter({ hasText: "Full requirements" })
            .getAttribute("href")
        ).includes("scope=all-goals"),
      );
      assert.match(
        await page.locator("#dash-body-needed").innerText(),
        /Some saved build targets are unavailable/,
      );
      await page.setViewportSize({ width: 390, height: 844 });
      await page
        .locator("#dashboard-collection-scope")
        .scrollIntoViewIfNeeded();
      await page.screenshot({
        path: `test-results/reliability125/${name}-collection-viewport.png`,
      });
      await page.screenshot({
        path: `test-results/reliability125/${name}-collection-shared.png`,
        fullPage: true,
      });
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
      assert.deepEqual(errors, []);
      await context.close();
      console.log(
        `${name}: fictional shared stock, contributor links, full navigation/page/group context and canonical collection parity passed`,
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
