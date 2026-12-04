import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { mkdir, readFile } from "node:fs/promises";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";
import { runCancelledCatalogTests } from "./cancelled-catalog125.mjs";
const requestedEngine = process.argv
  .find((arg) => arg.startsWith("--engine="))
  ?.split("=")[1];
if (
  requestedEngine &&
  !["chromium", "firefox", "webkit"].includes(requestedEngine)
)
  throw Error("Unsupported browser engine");
if (process.env.CI && process.argv.includes("--live-source"))
  throw Error("Development source overlay is forbidden in CI");
const server = await startOwnedServer({ entrypoint: "scripts/serve-ui.mjs" });
const scope = {
  catalogId: "dmz:field-reference",
  packId: "official:mw4-dmz-starter",
};
const pack = "?pack=official%3Amw4-dmz-starter";
await mkdir("test-results/connected-workflows", { recursive: true });
// Explicit development-only source overlay speeds repair iterations; final evidence runs without this flag.
async function liveSource(context) {
  if (!process.argv.includes("--live-source")) return;
  for (const path of [
    "src/client/reference-workspace.mjs",
    "src/client/catalog-context.mjs",
    "src/client/trait-tree.mjs",
    "src/client/return-context.mjs",
    "src/client/field-reference.mjs",
    "src/client/quick-collect.mjs",
    "src/ui/dashboard-page.mjs",
    "src/domain/trait-comparison.mjs",
  ])
    await context.route(`${server.base}/assets/${path}`, async (route) =>
      route.fulfill({
        status: 200,
        contentType: "text/javascript",
        body: await readFile(path, "utf8"),
      }),
    );
}
try {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    const requested = process.argv
      .find((arg) => arg.startsWith("--engine="))
      ?.split("=")[1];
    if (requested && requested !== name) continue;
    const browser = await engine.launch();
    try {
      const context = await browser.newContext({
          viewport: { width: 1440, height: 1000 },
        }),
        page = await context.newPage(),
        errors = [];
      await liveSource(context);
      page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));
      console.log(name + ": begin trait workflow");
      const load = () =>
        page.evaluate(
          async (scope) =>
            (
              await import("/assets/src/storage/field-reference-store.mjs")
            ).loadReferenceState(scope),
          scope,
        );
      const ready = async () => {
        await page
          .locator("#reference-build-validation")
          .filter({ hasText: "points" })
          .waitFor();
        await page
          .locator("[data-tree-node]:not([disabled])")
          .first()
          .waitFor();
      };
      await page.goto(server.base + "/traits/builds/" + pack);
      await ready();
      const slot = page.locator('[data-tree-node="warfighter-1"]');
      await slot.click();
      await page
        .locator("[data-tree-reveal]")
        .selectOption("dmz:trait-adrenaline-burst");
      await page.locator("[data-tree-save-reveal]").click();
      await page
        .locator("[data-tree-personal-status]")
        .filter({ hasText: "saved locally" })
        .waitFor();
      assert.equal(
        (await load()).traitProgress.revealed[0].traitId,
        "dmz:trait-adrenaline-burst",
      );
      assert.equal(
        (await load()).traitProgress.unlocked.length,
        0,
        "observation does not auto-unlock",
      );
      await page.locator("[data-tree-unlocked]").check();
      await page
        .locator("[data-tree-personal-status]")
        .filter({ hasText: "saved locally" })
        .waitFor();
      await page.locator("[data-tree-toggle]").click();
      await page.keyboard.press("Escape");
      await page.locator("[data-tree-dialog]").waitFor({ state: "hidden" });
      assert.equal(
        await page
          .locator('[data-build-trait="dmz:trait-adrenaline-burst"]')
          .isChecked(),
        true,
      );
      await page.locator('[data-tree-node="warfighter-2"]').click();
      await page
        .locator("[data-tree-reveal]")
        .selectOption("dmz:trait-air-superiority");
      await page.locator("[data-tree-save-reveal]").click();
      await page
        .locator("[data-tree-personal-status]")
        .filter({ hasText: "saved locally" })
        .waitFor();
      await page.locator("[data-tree-toggle]").click();
      await page.keyboard.press("Escape");
      await page.locator("[data-tree-dialog]").waitFor({ state: "hidden" });
      assert(
        (await page.locator('[data-tree-edge][data-selected="true"]').count()) >
          0,
        "adjacent selected observations highlight connectors",
      );
      // A real outside pointer handoff cancels pending native dialog focus
      // cleanup; fill alone can miss its target during WebKit focus cleanup.
      await page.locator("#reference-build-name").click();
      await page.locator("#reference-build-name").fill("Synthetic Solo preset");
      assert.equal(
        await page.locator("#reference-build-name").inputValue(),
        "Synthetic Solo preset",
      );
      await page.locator("#reference-build-purpose").selectOption("Solo");
      await page.locator("#reference-build-preset").check();
      await page
        .getByRole("button", { name: "Save build", exact: true })
        .click();
      await page
        .locator("[data-open-build]")
        .filter({ hasText: "Synthetic Solo preset" })
        .waitFor()
        .catch(async (reason) => {
          console.log(
            name + ": save failure",
            await page.evaluate(() => ({
              error: document.getElementById("error")?.textContent,
              status: document.getElementById("reference-build-status")
                ?.textContent,
              name: document.getElementById("reference-build-name")?.value,
              validity: document
                .getElementById("reference-build-form")
                ?.checkValidity(),
            })),
          );
          throw reason;
        });
      const saved = await load();
      assert.equal(saved.builds[0].preset, true);
      assert.equal(saved.builds[0].purpose, "Solo");
      await page
        .locator("#reference-preset-select")
        .selectOption(saved.builds[0].id);
      await page.locator("#reference-preset-use").click();
      assert.equal(
        await page.locator("#reference-build-name").inputValue(),
        "Synthetic Solo preset copy",
      );
      await page
        .locator("#reference-build-compare")
        .selectOption(saved.builds[0].id);
      assert.match(
        await page.locator("#reference-build-difference").innerText(),
        /Reported effect|known points/,
      );
      await page
        .locator('[data-build-trait="dmz:trait-equipment-professional"]')
        .check();
      assert.match(
        await page.locator("#reference-build-difference").innerText(),
        /Equipment Professional/,
      );
      // Reopen the saved build without discarding a draft silently.
      page.once("dialog", (d) => d.accept());
      await page
        .getByRole("button", { name: "New build", exact: true })
        .click();
      const exported = JSON.stringify(saved);
      await page.locator("#reference-import").setInputFiles({
        name: "synthetic-reference.json",
        mimeType: "application/json",
        buffer: Buffer.from(exported),
      });
      await page
        .locator("#reference-import-preview")
        .filter({ hasText: "personal slot observations" })
        .waitFor();
      await page.locator("#reference-restore").click();
      await page
        .locator("#save-status")
        .filter({ hasText: "saved locally" })
        .waitFor();
      assert.deepEqual((await load()).traitProgress, saved.traitProgress);
      await page.reload();
      await ready();
      assert.equal(
        await slot.getAttribute("data-tree-name"),
        "Adrenaline Burst",
      );
      await slot.click();
      assert.equal(
        await page.locator("[data-tree-unlocked]").isChecked(),
        true,
      );
      await page.keyboard.press("Escape");
      // Stale tab proposals must not overwrite the first writer.
      const other = await context.newPage();
      await other.goto(server.base + "/traits/builds/" + pack);
      await other
        .locator("#reference-build-validation")
        .filter({ hasText: "points" })
        .waitFor();
      await slot.click();
      await page.locator("[data-tree-unlocked]").uncheck();
      await page
        .locator("[data-tree-personal-status]")
        .filter({ hasText: "saved locally" })
        .waitFor();
      await page.keyboard.press("Escape");
      await other.locator('[data-tree-node="warfighter-1"]').click();
      // A stale save can restore the checkbox before Playwright's uncheck()
      // postcondition runs. Exercise the actual click, then assert rejection
      // and unchanged canonical state rather than demanding the rejected value.
      assert.equal(
        await other.locator("[data-tree-unlocked]").isChecked(),
        true,
      );
      await other.locator("[data-tree-unlocked]").click();
      await other
        .locator("[data-tree-personal-status]")
        .filter({ hasText: "Not saved" })
        .waitFor();
      assert.equal((await load()).traitProgress.unlocked.length, 0);
      assert.equal(
        await other.locator("[data-tree-export-personal]").isVisible(),
        true,
      );
      await other.close();
      // A valid old-format import carrying an unavailable ID retains its observation.
      const unavailable = await load();
      unavailable.traitProgress.revealed[0].traitId =
        "dmz:trait-unavailable-synthetic";
      await page.locator("#reference-import").setInputFiles({
        name: "unavailable.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify(unavailable)),
      });
      await page
        .locator("#reference-import-preview")
        .filter({ hasText: "personal slot observations" })
        .waitFor();
      await page.locator("#reference-restore").click();
      await page
        .locator("#save-status")
        .filter({ hasText: "saved locally" })
        .waitFor();
      await slot.click();
      assert.match(
        await page.locator("[data-tree-personal-status]").innerText(),
        /retained.*unavailable/,
      );
      await page.keyboard.press("Escape");
      const previous = await page.evaluate(
        async (scope) =>
          (
            await import("/assets/src/storage/field-reference-store.mjs")
          ).loadReferenceState(scope, { previous: true }),
        scope,
      );
      await page.evaluate(async () => {
        const db = await new Promise((resolve, reject) => {
          const r = indexedDB.open("dmz-field-reference-local", 1);
          r.onsuccess = () => resolve(r.result);
          r.onerror = () => reject(r.error);
        });
        await new Promise((resolve, reject) => {
          const tx = db.transaction("workspaces", "readwrite");
          tx.objectStore("workspaces").put(
            { schemaVersion: 99, synthetic: "feature124-preserve-future" },
            "dmz:field-reference|official:mw4-dmz-starter",
          );
          tx.oncomplete = resolve;
          tx.onerror = () => reject(tx.error);
        });
        db.close();
      });
      await page.reload();
      await page
        .locator("#save-status")
        .filter({ hasText: "unreadable" })
        .waitFor();
      const recovery = await page.evaluate(
        async (scope) =>
          (
            await import("/assets/src/storage/field-reference-store.mjs")
          ).inspectReferenceRecovery(scope),
        scope,
      );
      assert(recovery.rawText.includes("feature124-preserve-future"));
      await page.locator("#reference-load-previous").click();
      await page
        .locator("#reference-import-preview")
        .filter({ hasText: "personal slot observations" })
        .waitFor();
      page.once("dialog", (d) => d.accept());
      await page.locator("#reference-restore").click();
      await page
        .locator("#save-status")
        .filter({ hasText: "saved locally" })
        .waitFor();
      assert.deepEqual(
        (await load()).traitProgress,
        previous.traitProgress,
        "corrupt-record recovery preserves optional progress",
      );
      console.log(name + ": state/recovery complete; testing navigation");
      // Reference list -> exact detail -> explicit Back to results retains filtering.
      await page.goto(server.base + "/traits/" + pack);
      try {
        await page
          .locator("#reference-query")
          .waitFor({ state: "visible", timeout: 5000 });
      } catch (reason) {
        console.log(
          "REFERENCE RETURN DIAG",
          page.url(),
          await page.title(),
          await page.locator("#reference-query").evaluate((n) => ({
            html: n.outerHTML,
            parent: n.parentElement.outerHTML.slice(0, 1000),
          })),
        );
        await page.screenshot({
          path: `test-results/connected-workflows/${name}-return-failure.png`,
        });
        throw reason;
      }
      await page.locator("main[aria-busy=false]").waitFor();
      await page.locator("#reference-query").fill("Equipment Professional");
      await page.waitForFunction(
        () =>
          JSON.parse(
            sessionStorage.getItem("dmz-list-context:/traits/") || "null",
          )?.fields?.["reference-query"] === "Equipment Professional",
        null,
        { timeout: 5000 },
      );
      // Deliberate lifecycle fixture: navigation can occur while a loader has disabled display inputs.
      await page
        .locator("#reference-query")
        .evaluate((n) => (n.disabled = true));
      await page
        .locator("#reference-rows a")
        .filter({ hasText: "Equipment Professional" })
        .click();
      await page.locator("main[aria-busy=false]").waitFor();
      await page.waitForLoadState("networkidle");
      await page.getByRole("link", { name: "← Back to results" }).click();
      await page
        .waitForFunction(
          () =>
            document.getElementById("reference-query")?.value ===
            "Equipment Professional",
          null,
          { timeout: 5000 },
        )
        .catch(async (reason) => {
          console.log(
            "CONTEXT DIAG",
            await page.evaluate(() => ({
              q: document.getElementById("reference-query")?.value,
              version: document.querySelector("[data-reference-kind]")?.dataset
                .referenceVersion,
              raw: sessionStorage.getItem("dmz-list-context:/traits/"),
            })),
          );
          throw reason;
        });
      assert.equal(
        await page.locator("[data-reference-card]:visible").count(),
        1,
      );
      await page.goto(server.base + "/track/items/" + pack, {
        waitUntil: "domcontentloaded",
      });
      await page.waitForFunction(
        () =>
          document.querySelector(".track-items-directory")?.dataset.ready ===
          "true",
      );
      // A directory may be left while optional artwork reads are still pending.
      const lifecycle = await page.evaluate(async () => {
        const original = window.fetch;
        let signal;
        window.fetch = (url, options) => {
          if (String(url).includes("/assets/schemas/pack.schema.json")) {
            signal = options?.signal;
            return new Promise((resolve, reject) => {
              signal?.addEventListener(
                "abort",
                () =>
                  reject(new DOMException("Fixture cancelled", "AbortError")),
                { once: true },
              );
            });
          }
          return original(url, options);
        };
        window.dispatchEvent(
          new PageTransitionEvent("pagehide", { persisted: true }),
        );
        window.dispatchEvent(
          new PageTransitionEvent("pageshow", { persisted: true }),
        );
        await new Promise((resolve) => setTimeout(resolve, 0));
        window.dispatchEvent(
          new PageTransitionEvent("pagehide", { persisted: true }),
        );
        const aborted = signal?.aborted;
        window.fetch = original;
        window.dispatchEvent(
          new PageTransitionEvent("pageshow", { persisted: true }),
        );
        return aborted;
      });
      assert.equal(
        lifecycle,
        true,
        "pagehide cancels owned icon reads and persisted return starts fresh",
      );
      await page.locator("#track-items-query").fill("Detonators");
      // Completed navigation waits for optional reads; controlled pagehide cases
      // above and below retain interrupted-loading coverage without error filters.
      await page.waitForLoadState("networkidle");
      await page
        .locator('.track-items-directory a[href*="id="]:visible')
        .first()
        .click();
      await page.locator("main[aria-busy=false]").waitFor();
      await page.waitForLoadState("networkidle");
      await page.getByRole("link", { name: "← Back to results" }).click();
      await page.waitForFunction(
        () =>
          document.getElementById("track-items-query")?.value === "Detonators",
      );
      await page.waitForLoadState("networkidle");
      await page.goto(server.base + "/reference/changes/" + pack);
      await page.locator("#reference-completeness summary").first().click();
      await page.locator("#reference-quality-filter").selectOption("verified");
      assert.equal(
        await page.locator("[data-quality]:visible").count(),
        0,
        "source reports cannot appear verified",
      );
      await page.locator("#reference-quality-filter").selectOption("reported");
      assert((await page.locator("[data-quality]:visible").count()) > 0);
      for (const width of [320, 390, 768, 1440, 1920]) {
        await page.setViewportSize({ width, height: 900 });
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
        );
      }
      console.log(name + ": navigation/quality complete; testing dashboard");
      // Dashboard handoff keeps the exact shared-build ingredient and uses the existing found-items writer.
      await page.goto(server.base + "/" + pack);
      await page.evaluate(async () => {
        const { newProfile } = await import("/assets/src/domain/profile.mjs"),
          { saveProfile } = await import("/assets/src/storage/store.mjs");
        const p = await fetch(
            "/assets/content/packs/official-starter.json",
          ).then((r) => r.json()),
          profile = newProfile(p);
        profile.buildTargets = { "mw4:bandage": 2, "mw4:pain-killers": 1 };
        profile.inventory["mw4:synthetics"] = 5;
        await saveProfile(profile, 0);
      });
      await page.locator("#hub-refresh").click();
      const entry = page
        .locator('[data-dash-item="mw4:synthetics"][data-dash-owner="builds"]')
        .first()
        .locator("..");
      await entry.getByRole("link", { name: "Collect", exact: true }).click();
      assert(new URL(page.url()).searchParams.get("item") === "mw4:synthetics");
      await page
        .locator('#collect-list [data-collect-row="mw4:synthetics"]')
        .waitFor();
      assert.equal(
        await page.locator("#collect-list [data-collect-row]").count(),
        1,
      );
      const stock = () =>
        page.evaluate(
          async () =>
            (
              await (
                await import("/assets/src/storage/dashboard-context.mjs")
              ).readDashboardProfile("official:mw4-dmz-starter")
            ).inventory["mw4:synthetics"],
        );
      assert.equal(await stock(), 5, "navigation cannot change inventory");
      const row = page.locator(
        '#collect-list [data-collect-row="mw4:synthetics"]',
      );
      await row.locator("input").fill("1");
      await row.getByRole("button").click();
      await page.waitForFunction(
        async () =>
          (
            await (
              await import("/assets/src/storage/dashboard-context.mjs")
            ).readDashboardProfile("official:mw4-dmz-starter")
          ).inventory["mw4:synthetics"] === 6,
      );
      await page.goto(server.base + "/inventory/" + pack, {
        waitUntil: "domcontentloaded",
      });
      await page.waitForFunction(
        () =>
          document.querySelector("main")?.getAttribute("aria-busy") === "false",
      );
      await page.locator("#inventory-query").fill("Detonators");
      const inventorySection = await page
        .locator("#inventory-section option")
        .evaluateAll(
          (options) => options.find((o) => o.value && o.value !== "all")?.value,
        );
      if (inventorySection)
        await page.locator("#inventory-section").selectOption(inventorySection);
      await page.reload();
      await page.waitForFunction(
        () =>
          document.getElementById("inventory-query")?.value === "Detonators",
      );
      const savedContext = await page.evaluate(() =>
        JSON.parse(sessionStorage.getItem("dmz-list-context:/inventory/")),
      );
      assert.equal(savedContext.fields["inventory-query"], "Detonators");
      if (inventorySection)
        assert.equal(
          await page.locator("#inventory-section").inputValue(),
          inventorySection,
        );
      assert(
        !Object.keys(savedContext.fields).some((id) =>
          /quantity|amount|cash|reserve/.test(id),
        ),
        "context must exclude numeric editors",
      );
      assert.deepEqual(errors, []);
      if (name !== "webkit")
        await page.screenshot({
          path: `test-results/connected-workflows/${name}-quality.png`,
        });
      console.log(name + ": close main context");
      await context.close();
      console.log(name + ": main context closed");
      // Deliberate delayed-storage fixture: completing a save must not reopen a dismissed modal.
      const delayed = await browser.newContext();
      await liveSource(delayed);
      await delayed.route(
        "**/assets/src/storage/field-reference-store.mjs",
        async (route) => {
          const response = await route.fetch();
          let body = await response.text();
          body = body.replace(
            "export async function saveReferenceState(candidate, expectedRevision) {",
            "export async function saveReferenceState(candidate, expectedRevision) { await new Promise(resolve=>setTimeout(resolve,400));",
          );
          await route.fulfill({ response, body });
        },
      );
      const slow = await delayed.newPage();
      await slow.goto(server.base + "/traits/builds/" + pack);
      await slow
        .locator("#reference-build-validation")
        .filter({ hasText: "points" })
        .waitFor();
      await slow.locator('[data-tree-node="warfighter-1"]').click();
      await slow
        .locator("[data-tree-reveal]")
        .selectOption("dmz:trait-adrenaline-burst");
      await slow.locator("[data-tree-save-reveal]").click();
      await slow.keyboard.press("Escape");
      await slow.waitForTimeout(650);
      assert.equal(
        await slow.locator("[data-tree-dialog][open]").count(),
        0,
        "late save must not reopen dismissed details",
      );
      await slow.locator('[data-tree-node="warfighter-2"]').click();
      await slow
        .locator("[data-tree-reveal]")
        .selectOption("dmz:trait-air-superiority");
      await slow.locator("[data-tree-save-reveal]").click();
      await slow.keyboard.press("Escape");
      await slow.locator('[data-tree-node="warfighter-2"]').click();
      await slow.waitForTimeout(650);
      assert.equal(
        await slow.locator("[data-tree-save-reveal]").isDisabled(),
        false,
        "early reopen refreshes successful completion controls",
      );
      assert.equal(await slow.locator("[data-tree-dialog][open]").count(), 1);
      await delayed.close();
      const rejected = await browser.newContext();
      await liveSource(rejected);
      await rejected.route(
        "**/assets/src/storage/field-reference-store.mjs",
        async (route) => {
          const response = await route.fetch();
          const body = (await response.text()).replace(
            "export async function saveReferenceState(candidate, expectedRevision) {",
            'export async function saveReferenceState(candidate, expectedRevision) { await new Promise(resolve=>setTimeout(resolve,400)); throw new Error("Synthetic delayed save rejection");',
          );
          await route.fulfill({ response, body });
        },
      );
      const failed = await rejected.newPage();
      await failed.goto(server.base + "/traits/builds/" + pack);
      await failed
        .locator("#reference-build-validation")
        .filter({ hasText: "points" })
        .waitFor();
      const failedNode = failed.locator('[data-tree-node="warfighter-1"]');
      await failedNode.click();
      await failed
        .locator("[data-tree-reveal]")
        .selectOption("dmz:trait-adrenaline-burst");
      await failed.locator("[data-tree-save-reveal]").click();
      await failed.keyboard.press("Escape");
      await failed.waitForTimeout(650);
      assert.equal(
        await failed.locator("[data-tree-dialog][open]").count(),
        0,
        "late rejection stays dismissed",
      );
      await failedNode.click();
      assert.match(
        await failed.locator("[data-tree-personal-status]").innerText(),
        /Synthetic delayed save rejection/,
      );
      assert.equal(
        await failed.locator("[data-tree-export-personal]").isVisible(),
        true,
        "failed candidate stays accessible after reopening",
      );
      assert.equal(
        await failed.locator("[data-tree-save-reveal]").isDisabled(),
        true,
        "another edit cannot replace the retained candidate",
      );
      await failed.locator("[data-tree-reload-personal]").click();
      await failed
        .locator("[data-tree-reveal]")
        .selectOption("dmz:trait-adrenaline-burst");
      await failed.locator("[data-tree-save-reveal]").click();
      await failed.keyboard.press("Escape");
      await failedNode.click();
      await failed.waitForTimeout(650);
      assert.equal(
        await failed.locator("[data-tree-export-personal]").isVisible(),
        true,
        "early reopen refreshes failed completion recovery controls",
      );
      assert.equal(await failed.locator("[data-tree-dialog][open]").count(), 1);
      await rejected.close();
      console.log(name + ": delay cases complete; testing cold readiness");
      const cold = await browser.newContext();
      await liveSource(cold);
      await cold.addInitScript(
        ({ scope }) => {
          sessionStorage.setItem(
            "dmz-list-context:/traits/",
            JSON.stringify({
              version: 1,
              contentVersion: "1",
              context: scope.packId,
              pack: scope.packId,
              fields: {
                "reference-query": "Equipment Professional",
                "reference-category": "",
              },
              groups: [],
              scroll: 0,
            }),
          );
          const deadline = performance.now() + 4000;
          const keepLoading = () => {
            const select = document.getElementById("pack-select");
            if (select && !select.disabled && performance.now() < deadline)
              select.disabled = true;
          };
          const guard = new MutationObserver(keepLoading);
          guard.observe(document, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ["disabled"],
          });
          setTimeout(() => {
            guard.disconnect();
            const select = document.getElementById("pack-select");
            if (select) select.disabled = false;
          }, 4000);
        },
        { scope },
      );
      const coldPage = await cold.newPage();
      await coldPage.goto(server.base + "/traits/" + pack, {
        waitUntil: "domcontentloaded",
      });
      await coldPage.waitForFunction(
        () =>
          document.getElementById("reference-query")?.value ===
          "Equipment Professional",
      );
      assert.equal(
        await coldPage.locator("[data-reference-card]:visible").count(),
        1,
        "filters restore after a deliberate4second readiness delay",
      );
      console.log(name + ": closing cold context");
      await cold.close();
      console.log(name + ": cold context closed");
      await runCancelledCatalogTests({ browser, base: server.base });

      console.log(
        `${name}: observations/unlocks/preset/comparison/export-preview-restore/stale-save/unavailable IDs/return filters/source quality/viewport/delayed-dismiss passed`,
      );
    } finally {
      console.log(name + ": closing browser");
      await browser.close();
      console.log(name + ": browser closed");
    }
  }
} finally {
  await server.stop();
}
