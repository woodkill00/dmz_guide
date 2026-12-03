import assert from "node:assert/strict";
const scope = {
  catalogId: "dmz:field-reference",
  packId: "official:mw4-dmz-starter",
};
const pack = "?pack=official%3Amw4-dmz-starter";
export async function runReferenceState({ page, context, base }) {
  const saved = () =>
    page.evaluate(async (scope) => {
      const { loadReferenceState } = await import(
        "/assets/src/storage/field-reference-store.mjs"
      );
      return loadReferenceState(scope);
    }, scope);
  const open = async (p) => {
    await p.goto(base + "/traits/builds/" + pack, { waitUntil: "load" });
    await p
      .locator("#reference-build-validation")
      .filter({ hasText: "points" })
      .waitFor();
  };
  await open(page);
  await page.locator("#reference-build-name").fill("Synthetic field test");
  await page.locator("[data-build-trait]").first().check();
  await page.getByRole("button", { name: "Save build", exact: true }).click();
  await page
    .locator("[data-open-build]")
    .filter({ hasText: "Synthetic field test" })
    .waitFor();
  await page.reload({ waitUntil: "load" });
  await page
    .locator("[data-open-build]")
    .filter({ hasText: "Synthetic field test" })
    .click();
  assert.equal(await page.locator("[data-build-trait]:checked").count(), 1);
  assert.match(
    await page.locator("#reference-build-validation").innerText(),
    /unknown/,
  );
  const other = await context.newPage();
  await open(other);
  await other.locator("[data-open-build]").first().click();
  await page.locator("#reference-build-name").fill("Synthetic first writer");
  await page.getByRole("button", { name: "Save build", exact: true }).click();
  await page
    .locator("[data-open-build]")
    .filter({ hasText: "Synthetic first writer" })
    .waitFor();
  await other
    .locator("#reference-build-name")
    .fill("Synthetic conflicting draft");
  await other.getByRole("button", { name: "Save build", exact: true }).click();
  await other.locator("#error").filter({ hasText: "Another tab" }).waitFor();
  assert.equal(
    await other.locator("#reference-build-name").inputValue(),
    "Synthetic conflicting draft",
  );
  await other.close();
  await page.evaluate(async (scope) => {
    const m = await import("/assets/src/storage/field-reference-store.mjs"),
      value = await m.loadReferenceState(scope);
    value.builds[0].selections.push("dmz:trait-unavailable-synthetic");
    value.builds[0].buildRevision++;
    await m.saveReferenceState(value, value.revision);
  }, scope);
  await page.reload({ waitUntil: "load" });
  await page.locator("[data-open-build]").first().click();
  await page
    .locator("#reference-unresolved")
    .filter({ hasText: "1 unavailable" })
    .waitFor();
  await page.locator("#reference-build-name").fill("Synthetic retained draft");
  await page.getByRole("button", { name: "Save build", exact: true }).click();
  await page
    .locator("[data-open-build]")
    .filter({ hasText: "Synthetic retained draft" })
    .waitFor();
  assert(
    (await saved()).builds[0].selections.includes(
      "dmz:trait-unavailable-synthetic",
    ),
  );
  const before = JSON.stringify(await saved());
  await page.locator("#reference-import").setInputFiles({
    name: "invalid.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"schemaVersion":99}'),
  });
  await page
    .locator("#error")
    .filter({ hasText: /Invalid|Unsupported|missing/ })
    .waitFor();
  assert.equal(JSON.stringify(await saved()), before);
  await page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const r = indexedDB.open("dmz-field-reference-local", 1);
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
    await new Promise((resolve, reject) => {
      const t = db.transaction("workspaces", "readwrite");
      t.objectStore("workspaces").put(
        {
          schemaVersion: 99,
          revision: 77,
          synthetic: "preserve this future record",
        },
        "dmz:field-reference|official:mw4-dmz-starter",
      );
      t.oncomplete = resolve;
      t.onerror = () => reject(t.error);
    });
    db.close();
  });
  await page.reload({ waitUntil: "load" });
  await page
    .locator("#save-status")
    .filter({ hasText: "unreadable" })
    .waitFor();
  await page.locator("#reference-load-previous").click();
  await page
    .locator("#reference-import-preview")
    .filter({ hasText: "Previous saved snapshot" })
    .waitFor();
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#reference-restore").click();
  await page
    .locator("#save-status")
    .filter({ hasText: "saved locally" })
    .waitFor();
  assert.equal((await saved()).schemaVersion, 1);
  const quarantine = await page.evaluate(async () => {
    const db = await new Promise((resolve) => {
      const r = indexedDB.open("dmz-field-reference-local", 1);
      r.onsuccess = () => resolve(r.result);
    });
    const value = await new Promise((resolve) => {
      const t = db.transaction("workspaces", "readonly"),
        r = t
          .objectStore("workspaces")
          .get("dmz:field-reference|official:mw4-dmz-starter|quarantine");
      r.onsuccess = () => resolve(r.result);
    });
    db.close();
    return value;
  });
  assert.equal(quarantine.schemaVersion, 99);
  assert.equal(quarantine.synthetic, "preserve this future record");
  await page.goto(base + "/operators/skins/" + pack, { waitUntil: "load" });
  await page.waitForFunction(() => {
    const n = document.querySelector("[data-skin-owned]");
    return n && !n.disabled;
  });
  const first = page.locator("[data-skin-owned]").first();
  await first.check();
  await page
    .locator("#save-status")
    .filter({ hasText: "saved locally" })
    .waitFor();
  await page.reload({ waitUntil: "load" });
  await page.waitForFunction(() => {
    const n = document.querySelector("[data-skin-owned]");
    return n && !n.disabled;
  });
  assert(await page.locator("[data-skin-owned]").first().isChecked());
  await page.evaluate(async () => {
    const { state, persist } = await import("/assets/src/client/common.mjs");
    const next = structuredClone(state.profile);
    next.inventory[state.pack.items[0].id] = 2;
    if (!(await persist(next))) throw Error("Synthetic inventory seed failed");
  });
  const inventoryBefore = await page.evaluate(async () => {
    const { readExistingRecord } = await import(
      "/assets/src/storage/summary-read.mjs"
    );
    const r = await readExistingRecord(
      "dmz-guide-local",
      "profiles",
      "official:mw4-dmz-starter",
    );
    return JSON.stringify(r?.value?.inventory || {});
  });
  assert.notEqual(
    inventoryBefore,
    "{}",
    "Synthetic stock is present before trial",
  );
  await page.goto(base + "/run-plan/" + pack, { waitUntil: "load" });
  await page.locator("#run-plan-name").fill("Synthetic reference plan");
  await page.getByRole("button", { name: "Create plan", exact: true }).click();
  await page
    .locator("[data-plan-id]")
    .filter({ hasText: "Synthetic reference plan" })
    .waitFor();
  await open(page);
  await page.locator("[data-open-build]").first().click();
  await page
    .locator("#reference-plan-select")
    .selectOption({ label: "Synthetic reference plan" });
  page.once("dialog", (dialog) => dialog.accept());
  await page.locator("#reference-attach-build").click();
  await page
    .getByRole("button", { name: "Unlink build", exact: true })
    .waitFor();
  await page
    .locator("#reference-build-name")
    .fill("Synthetic unsaved after link");
  await page.getByRole("button", { name: "Unlink build", exact: true }).click();
  await page
    .getByRole("button", { name: "Unlink build", exact: true })
    .waitFor({ state: "detached" });
  let guarded = false;
  page.once("dialog", async (dialog) => {
    guarded = true;
    await dialog.dismiss();
  });
  await page.getByRole("button", { name: "New build", exact: true }).click();
  assert(guarded, "Unlink preserves unsaved draft protection");
  assert.equal(
    await page.locator("#reference-build-name").inputValue(),
    "Synthetic unsaved after link",
  );
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "New build", exact: true }).click();
  await page.goto(base + "/crafting/available/" + pack, { waitUntil: "load" });
  await page.waitForFunction(
    () => document.querySelector("#craft-trial-recipe")?.options.length > 0,
  );
  await page.locator("#craft-trial-quantity").fill("2");
  await page.getByRole("button", { name: "Add target", exact: true }).click();
  await page
    .locator("#craft-trial-plan")
    .selectOption({ label: "Synthetic reference plan" });
  await page.locator("#craft-trial-save").click();
  await page
    .locator("#save-status")
    .filter({ hasText: "Plan targets saved" })
    .waitFor();
  await page.goto(base + "/quick-collect/" + pack, { waitUntil: "load" });
  await page.getByText("Saved plan targets · 1", { exact: true }).waitFor();
  assert(
    (await saved()).planAttachments.some((a) => a.craftTargets.length === 1),
  );
  const inventoryAfter = await page.evaluate(async () => {
    const { readExistingRecord } = await import(
      "/assets/src/storage/summary-read.mjs"
    );
    const r = await readExistingRecord(
      "dmz-guide-local",
      "profiles",
      "official:mw4-dmz-starter",
    );
    return JSON.stringify(r?.value?.inventory || {});
  });
  assert.equal(inventoryAfter, inventoryBefore);
  await page.goto(base + "/run-plan/" + pack, { waitUntil: "load" });
  const planCard = page
    .locator("[data-plan-id]")
    .filter({ hasText: "Synthetic reference plan" });
  await planCard.locator(".run-plan-reference").waitFor();
  await planCard
    .getByRole("link", { name: "Crafting targets", exact: true })
    .click();
  await page.locator("#craft-trial-goals [data-trial-goal]").waitFor();
  await page.goBack({ waitUntil: "load" });
  await page.locator("[data-plan-id] .run-plan-reference").waitFor();
  assert.equal(
    await page.locator("[data-plan-id] .run-plan-reference").count(),
    1,
    "Back restores one build/target section",
  );
  await page.evaluate(() => {
    window.__referenceRetryDone = new Promise((resolve) => {
      const observer = new MutationObserver((records) => {
        if (
          records.some((r) =>
            [...r.addedNodes].some(
              (n) => n.nodeType === 1 && n.matches(".run-plan-reference"),
            ),
          )
        ) {
          observer.disconnect();
          resolve();
        }
      });
      observer.observe(document.getElementById("run-plan-list"), {
        childList: true,
        subtree: true,
      });
    });
    dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
  });
  await page.evaluate(() => window.__referenceRetryDone);
  assert.equal(
    await page.locator("[data-plan-id] .run-plan-reference").count(),
    1,
    "Persisted resume completes one fresh decoration",
  );
}
