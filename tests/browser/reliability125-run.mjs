import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium, firefox, webkit } from "playwright";
import { startBrowserServer } from "./server.mjs";
const server = await startBrowserServer();
await mkdir("test-results/reliability125", { recursive: true });
let failure;
try {
  for (const [name, engine] of Object.entries({
    chromium,
    firefox,
    webkit,
  }).filter(
    ([n]) => !process.env.DMZ_TEST_ENGINE || process.env.DMZ_TEST_ENGINE === n,
  )) {
    const browser = await engine.launch();
    try {
      let context = await browser.newContext({
          viewport: { width: 1440, height: 1000 },
        }),
        page = await context.newPage();
      const base = server.base,
        ready = () => page.locator('main[aria-busy="false"]').waitFor();
      const choose = async (selector, value) => {
        const control = page.locator(selector);
        const index = await control.evaluate(
          (node, wanted) =>
            [...node.options].findIndex((option) => option.value === wanted),
          value,
        );
        assert(index >= 0, "requested option exists");
        await control.focus();
        await control.press("Home");
        for (let i = 0; i < index; i++) await control.press("ArrowDown");
        await control.press("Enter");
        assert.equal(await control.inputValue(), value);
      };
      await page.goto(base + "/needed/?pack=official%3Amw4-dmz-starter");
      await ready();
      await page.locator("#needed-query").fill("Detonators");
      await page.locator("#needed-hide-covered").uncheck();
      const group = page.locator("[data-needed-group-key]").first();
      await group.locator(":scope > summary").click();
      const groupKey = await group.getAttribute("data-needed-group-key");
      // Reopen to use detail link, then ensure final collapsed state survives reload separately.
      await group.locator(":scope > summary").click();
      await page
        .locator('[data-needed-item="mw4:ingredient-detonators"] a')
        .first()
        .click();
      await page.locator(".return-results").click();
      await ready();
      await page.waitForFunction(
        () => document.querySelector("#needed-query").value === "Detonators",
      );
      assert.equal(
        await page.locator("#needed-hide-covered").isChecked(),
        false,
      );
      assert.equal(
        await page
          .locator("[data-needed-print-input]")
          .filter({ hasNotText: "Detonators" })
          .count(),
        0,
      );
      await page
        .locator("[data-needed-group-key]")
        .first()
        .locator(":scope > summary")
        .click();
      await page.waitForFunction(
        (key) =>
          JSON.parse(
            sessionStorage.getItem("dmz-list-context:/needed/") || "null",
          )?.groups?.some(([id, open]) => id === key && open === false),
        groupKey,
        { timeout: 5000 },
      );
      await page.reload();
      await ready();
      await page.waitForFunction(
        () => document.querySelector("#needed-query").value === "Detonators",
      );
      assert.equal(
        await page
          .locator(`[data-needed-group-key="${groupKey}"]`)
          .evaluate((n) => n.open),
        false,
      );
      // Fictional training pack has categories present only in Collection scope.
      await page.goto(base + "/needed/?pack=demo%3Atraining-pack");
      await ready();
      await choose("#needed-scope", "collection");
      await choose("#needed-category", "Equipment");
      await page.waitForFunction(
        () => {
          const fields = JSON.parse(
            sessionStorage.getItem("dmz-list-context:/needed/") || "null",
          )?.fields;
          return (
            fields?.["needed-scope"] === "collection" &&
            fields?.["needed-category"] === "Equipment"
          );
        },
        null,
        { timeout: 5000 },
      );
      await page.reload();
      await ready();
      await page.waitForFunction(
        () => document.querySelector("#needed-scope").value === "collection",
      );
      assert.equal(
        await page.locator("#needed-category").inputValue(),
        "Equipment",
      );
      await page.goto(base + "/");
      await page.waitForFunction(() => {
        const n = document.querySelector("#hub-progress");
        return (
          n &&
          !/loading|checking|Reading existing|Reading saved/i.test(
            n.textContent,
          ) &&
          n.textContent.trim()
        );
      });
      await page.locator('[data-dash-collapse="weapons"]').click();
      assert.equal(await page.locator("#dash-body-weapons").isVisible(), false);
      await page.locator('a[href="#dashboard-weapons"]').first().click();
      await page.locator("#dash-body-weapons").waitFor({ state: "visible" });
      assert.equal(
        await page
          .locator('[data-dashboard-section="weapons"]')
          .evaluate((n) => n === document.activeElement),
        true,
      );
      await page.goto(base + "/armory/han-86/#acquisition");
      await page
        .locator('main[data-armory-ready="true"][data-armory-busy="false"]')
        .waitFor();
      const input = page.locator('#weapon-extractions [name="count"]');
      await input.fill("2");
      assert.match(
        await page.locator("#weapon-count-save-status").innerText(),
        /Unsaved/,
      );
      const stored = () =>
        page.evaluate(
          async () =>
            await (
              await import("/assets/src/storage/armory-store.mjs")
            ).readArmory(),
        );
      assert.equal(
        (await stored())?.value.acquisition?.["han-86"]?.manualExtractions,
        undefined,
      );
      await page.locator('#weapon-extractions button[type="submit"]').click();
      await page.waitForFunction(() =>
        document
          .querySelector("#weapon-count-save-status")
          .textContent.includes("Count saved"),
      );
      assert.equal(
        (await stored()).value.acquisition["han-86"].manualExtractions,
        2,
      );
      // Quota refusal retains typed draft and the previously committed count.
      await page.evaluate(() => {
        const old = IDBObjectStore.prototype.put;
        window.undoPut = () => {
          IDBObjectStore.prototype.put = old;
        };
        IDBObjectStore.prototype.put = function () {
          throw new DOMException(
            "Synthetic quota refusal",
            "QuotaExceededError",
          );
        };
      });
      await input.fill("3");
      await page.locator('#weapon-extractions button[type="submit"]').click();
      await page.waitForFunction(() =>
        document
          .querySelector("#weapon-count-save-status")
          .textContent.includes("not saved"),
      );
      assert.equal(await input.inputValue(), "3");
      assert.equal(
        (await stored()).value.acquisition["han-86"].manualExtractions,
        2,
      );
      await context.close();
      context = await browser.newContext({
        viewport: { width: 1440, height: 1000 },
      });
      page = await context.newPage();
      await page.goto(base + "/quality/");
      await page.waitForFunction(
        () => !document.querySelector("#quality-export").disabled,
      );
      await page.evaluate(async () => {
        const db = await new Promise((ok, no) => {
          const r = indexedDB.open("dmz-editorial-local", 1);
          r.onupgradeneeded = () => r.result.createObjectStore("reviews");
          r.onsuccess = () => ok(r.result);
          r.onerror = () => no(r.error);
        });
        await new Promise((ok, no) => {
          const t = db.transaction("reviews", "readwrite");
          t.objectStore("reviews").put(
            { revision: "invalid", value: { future: 2 } },
            "site-quality",
          );
          t.oncomplete = ok;
          t.onabort = () => no(t.error);
        });
        db.close();
      });
      await page.reload();
      await page.locator("#quality-recovery").waitFor({ state: "visible" });
      assert.equal(await page.locator("#quality-export").isDisabled(), true);
      assert.equal(await page.locator("#quality-import").isDisabled(), true);
      const download = page.waitForEvent("download");
      await page.locator("#quality-recovery-export").click();
      const file = await download;
      assert.equal(file.suggestedFilename(), "editorial-recovery-record.json");
      await page.locator("#quality-recovery-ack").check();
      await page.locator("#quality-import").setInputFiles({
        name: "synthetic-reviews.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify({ version: 1, entries: [] })),
      });
      try {
        await page
          .locator("#quality-import-apply")
          .waitFor({ state: "visible" });
      } catch (error) {
        console.log(
          await page.evaluate(() => ({
            error: document.querySelector("#quality-error").textContent,
            status: document.querySelector("#quality-import-status")
              .textContent,
            ack: document.querySelector("#quality-recovery-ack").checked,
            disabled: document.querySelector("#quality-import").disabled,
          })),
        );
        throw error;
      }
      page.once("dialog", (d) => d.dismiss());
      await page.locator("#quality-import-apply").click();
      assert.equal(await page.locator("#quality-export").isDisabled(), true);
      page.once("dialog", (d) => d.accept());
      await page.locator("#quality-import-apply").click();
      await page.locator("#quality-recovery").waitFor({ state: "hidden" });
      assert.equal(await page.locator("#quality-export").isEnabled(), true);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({
        path: `test-results/reliability125/${name}-quality.png`,
        fullPage: true,
      });
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
      await context.close();
      context = await browser.newContext();
      page = await context.newPage();
      await page.goto(base + "/quality/");
      await page.waitForFunction(
        () => !document.querySelector("#quality-export").disabled,
      );
      await page.evaluate(async () =>
        localStorage.setItem(
          (await import("/assets/src/domain/site-quality.mjs"))
            .qualityReviewKey,
          "",
        ),
      );
      await page.reload();
      await page.locator("#quality-recovery").waitFor({ state: "visible" });
      assert.equal(await page.locator("#quality-export").isDisabled(), true);
      await context.close();
      context = await browser.newContext();
      await context.addInitScript(() => {
        window.persistenceRequests = 0;
        Object.defineProperty(navigator, "storage", {
          value: {
            estimate: async () => ({ usage: 1024, quota: 1048576 }),
            persisted: async () => false,
            persist: async () => {
              window.persistenceRequests++;
              return false;
            },
          },
        });
      });
      page = await context.newPage();
      await page.goto(base + "/workspace-backup/");
      await page
        .locator("#saved-backup-catalogs option")
        .first()
        .waitFor({ state: "attached" });
      assert.equal(await page.evaluate(() => window.persistenceRequests), 0);
      assert.match(
        await page
          .locator("#saved-backup-catalogs option")
          .first()
          .getAttribute("label"),
        /./,
      );
      await page.locator("[data-storage-check]").click();
      await page.waitForFunction(() =>
        document
          .querySelector('[data-storage-health] [role="status"]')
          .textContent.includes("estimated quota"),
      );
      assert.equal(await page.evaluate(() => window.persistenceRequests), 0);
      await page.locator("[data-storage-request]").click();
      await page.waitForFunction(() =>
        document
          .querySelector('[data-storage-health] [role="status"]')
          .textContent.includes("declined"),
      );
      assert.equal(await page.evaluate(() => window.persistenceRequests), 1);
      await page.locator("#workspace-files").setInputFiles({
        name: "synthetic-quality.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify({ version: 1, entries: [] })),
      });
      await page.locator("#workspace-create").click();
      await page.locator("#workspace-download").waitFor({ state: "visible" });
      const bundleDownload = page.waitForEvent("download");
      await page.locator("#workspace-download").click();
      const bundleFile = await bundleDownload;
      await page
        .locator("#workspace-import")
        .setInputFiles(await bundleFile.path());
      await page.waitForFunction(() =>
        document.querySelector("#workspace-modules section"),
      );
      assert.match(
        await page.locator("#workspace-modules section").innerText(),
        /Original address: unknown/,
      );
      assert.ok(
        (await page.locator("#workspace-import-preview").innerText()).includes(
          base,
        ),
      );
      assert.equal(
        await page.locator("#workspace-modules a").first().getAttribute("href"),
        "/quality/",
      );
      await page.goto(base + "/settings/");
      await page.locator('main[aria-busy="false"]').waitFor();
      await page.locator("[data-storage-check]").click();
      await page.waitForFunction(() =>
        document
          .querySelector('[data-storage-health] [role="status"]')
          .textContent.includes("estimated quota"),
      );
      assert.equal(await page.evaluate(() => window.persistenceRequests), 0);
      await page.goto(base + "/armory/han-86/#acquisition");
      await page
        .locator('main[data-armory-ready="true"][data-armory-busy="false"]')
        .waitFor();
      await page.evaluate(async () => {
        const { readArmory } = await import(
          "/assets/src/storage/armory-store.mjs"
        );
        const value = (await readArmory()).value;
        value.revision = 1;
        value.acquisition["han-86"] = { manual: true, manualExtractions: 1 };
        const db = await new Promise((ok, no) => {
          const r = indexedDB.open("dmz-armory-local", 1);
          r.onsuccess = () => ok(r.result);
          r.onerror = () => no(r.error);
        });
        await new Promise((ok, no) => {
          const t = db.transaction("workspace", "readwrite");
          t.objectStore("workspace").put({ value, previous: null }, "main");
          t.oncomplete = ok;
          t.onabort = () => no(t.error);
        });
        db.close();
      });
      await page.locator('#weapon-extractions [name="count"]').fill("3");
      await page.locator('#weapon-extractions button[type="submit"]').click();
      await page.waitForFunction(() =>
        document
          .querySelector("#weapon-count-save-status")
          .textContent.includes("not saved"),
      );
      assert.equal(
        await page.locator('#weapon-extractions [name="count"]').inputValue(),
        "3",
      );
      assert.match(
        await page.locator("#armory-error").innerText(),
        /Another tab/,
      );
      await context.close();
      console.log(
        `${name}: Needed context, dashboard reveal, acquisition draft/quota and editorial recovery UI passed`,
      );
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
