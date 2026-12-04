// Anonymous synthetic player progress; bundled public references only.
import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { startBrowserServer } from "./server.mjs";
const server = await startBrowserServer();
let failure;
try {
  for (const [name, engine] of Object.entries({
    chromium,
    firefox,
    webkit,
  }).filter(
    ([name]) =>
      !process.env.DMZ_TEST_ENGINE || process.env.DMZ_TEST_ENGINE === name,
  )) {
    const browser = await engine.launch();
    try {
      const context = await browser.newContext({
          viewport: { width: 1440, height: 1000 },
        }),
        page = await context.newPage(),
        errors = [],
        urls = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("request", (r) => urls.push(r.url()));
      // Seed this fixture without starting an unrelated dashboard read.
      await page.goto(server.base + "/features/");
      await page.evaluate(async () => {
        const pack = await (
          await fetch("/assets/content/packs/official-starter.json")
        ).json();
        const { newProfile } = await import("/assets/src/domain/profile.mjs"),
          { saveProfile } = await import("/assets/src/storage/store.mjs");
        const p = newProfile(pack);
        p.inventory = { "mw4:bandage": 3 };
        p.buildTargets = { "mw4:bandage": 2 };
        await saveProfile(p, 0);
        const { emptyArmory } = await import(
            "/assets/src/domain/armory-workspace.mjs"
          ),
          { saveArmory } = await import("/assets/src/storage/armory-store.mjs");
        const armory = emptyArmory();
        armory.acquisition["han-86"] = {
          manual: true,
          manualExtractions: 2,
          blueprints: [],
          attachments: [],
        };
        await saveArmory(armory, 0);
      });
      await page.goto(
        server.base + "/run-plan/?pack=official%3Amw4-dmz-starter",
      );
      await page.locator("main[aria-busy=false]").waitFor();
      await page.locator("#run-plan-name").fill("Synthetic personal run");
      await page.locator("#run-plan-create button").click();
      await page.locator("[data-personal-goal-form]").waitFor();
      for (const type of ["weapon-manual", "weapon-extraction", "camo"]) {
        const form = page.locator("[data-personal-goal-form]");
        await form.getByLabel("Goal type", { exact: true }).selectOption(type);
        await form.getByLabel("Weapon", { exact: true }).selectOption("han-86");
        await form
          .getByRole("button", { name: "Add personal goal", exact: true })
          .click();
        await page.waitForFunction(
          (n) => document.querySelectorAll("[data-personal-goal]").length === n,
          type === "weapon-manual" ? 1 : type === "weapon-extraction" ? 2 : 3,
        );
      }
      assert.match(
        await page.locator("[data-personal-goals]").innerText(),
        /1\/3 manuals still needed/,
      );
      assert.match(
        await page.locator("[data-personal-goals]").innerText(),
        /completed/,
      );
      assert.equal(
        await page.locator('[data-personal-goal] a[href*="camo:"]').count(),
        1,
      );
      await page.reload();
      await page.locator("[data-personal-goal]").first().waitFor();
      assert.equal(await page.locator("[data-personal-goal]").count(), 3);
      const traitForm = page.locator("[data-personal-goal-form]");
      await traitForm
        .getByLabel("Goal type", { exact: true })
        .selectOption("trait");
      await traitForm
        .getByRole("button", { name: "Add personal goal", exact: true })
        .click();
      await page.waitForFunction(
        () => document.querySelectorAll("[data-personal-goal]").length === 4,
      );
      assert.equal(
        await page.locator('[data-personal-goal] a[href^="/traits/"]').count(),
        1,
      );
      for (const theme of ["dark", "light"])
        for (const scale of [1, 2])
          for (const width of [320, 390, 768, 1024, 1440]) {
            await page.evaluate(
              ({ theme, scale }) => {
                document.documentElement.dataset.theme = theme;
                document.documentElement.style.fontSize = scale * 100 + "%";
              },
              { theme, scale },
            );
            await page.setViewportSize({ width, height: 1000 });
            await page.waitForFunction(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            );
          }
      await page.goto(server.base + "/search/?q=Han%2086&type=weapon");
      await page.locator("#unified-results article").first().waitFor();
      await page
        .locator("#search-personal")
        .evaluate((n) => (n.closest("details").open = true));
      await page.locator("#search-personal-enabled").check();
      await page
        .getByLabel("Local progress catalog", { exact: true })
        .selectOption("official:mw4-dmz-starter");
      await page.waitForFunction(() =>
        document
          .querySelector("#search-personal p")
          .textContent.includes("Local overlay only"),
      );
      assert.match(
        await page.locator("#unified-results").innerText(),
        /1\/3 manuals still needed/,
      );
      await page
        .getByLabel("Local progress filter", { exact: true })
        .selectOption("needed");
      assert.equal(await page.locator("#unified-results article").count(), 1);
      await page.locator("#search-personal-enabled").uncheck();
      assert(
        !/manuals still needed/.test(
          await page.locator("#unified-results").innerText(),
        ),
      );
      await page.goto(server.base + "/workspace-backup/");
      const activity = page.locator("[data-recorded-activity]");
      await activity.locator("summary").click();
      assert.equal(
        await page.evaluate(() =>
          localStorage.getItem("dmz-recorded-activity-v1"),
        ),
        null,
        "visiting history never opts in",
      );
      await activity.locator("[data-activity-enable]").click();
      assert.equal(await activity.locator("li").count(), 0);
      await page.evaluate(async () => {
        const { readArmory, saveArmory } = await import(
          "/assets/src/storage/armory-store.mjs"
        );
        const armory = (await readArmory()).value;
        armory.acquisition["han-86"].manualExtractions = 3;
        await saveArmory(armory, armory.revision);
      });
      await page.waitForFunction(() =>
        document
          .querySelector("[data-activity-status]")
          .textContent.startsWith("1 recorded saves"),
      );
      assert.match(await activity.locator("li").innerText(), /armory/);
      await page.reload();
      await activity.locator("summary").click();
      assert.equal(await activity.locator("li").count(), 1);
      await activity.locator("[data-activity-clear]").click();
      assert.equal(
        await page.evaluate(() =>
          localStorage.getItem("dmz-recorded-activity-v1"),
        ),
        null,
      );
      await page.goto(
        server.base + "/run-plan/?pack=official%3Amw4-dmz-starter",
      );
      await page.locator("[data-personal-goal]").first().waitFor();
      assert.match(
        await page.locator("[data-personal-goals]").innerText(),
        /0\/3 manuals still needed/,
      );
      assert.equal(
        await page.evaluate(async () => {
          const { readArmory } = await import(
            "/assets/src/storage/armory-store.mjs"
          );
          return (await readArmory()).value.acquisition["han-86"]
            .manualExtractions;
        }),
        3,
        "plan/search reads never mutate extraction progress",
      );
      await page.goto(
        server.base + "/data-review/?pack=official%3Amw4-dmz-starter",
      );
      await page.locator("#source-health125").waitFor();
      await page.locator("#source-health125 summary").click();
      assert.match(
        await page.locator("#source-health125").innerText(),
        /No current provider check/,
      );
      assert.deepEqual(errors, []);
      assert(
        urls.every(
          (url) => new URL(url).origin === new URL(server.base).origin,
        ),
        "no provider requests for local projections",
      );
      console.log(
        name +
          ": typed goals/reload/canonical armory parity, local search, opt-in activity/clear, source health passed",
      );
      await context.close();
    } finally {
      await browser.close();
    }
  }
} catch (error) {
  failure = error;
  throw error;
} finally {
  await server.stop(failure);
}
