import assert from "node:assert/strict";
import { chromium } from "playwright";
import { readFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { displayDuplicates } from "../src/map/display-duplicates.ts";
const root = new URL("../public/", import.meta.url),
  pointer = JSON.parse(
    await readFile(new URL("maps/hajin/current-captures.local.json", root)),
  ),
  rows = [];
let hub;
for (const source of pointer.sources) {
  const raw = JSON.parse(
    await readFile(new URL(source.snapshot.slice(1), root)),
  );
  if (source.id === "dmzhub") hub = raw;
  for (const r of raw.records)
    if (r.x !== null)
      rows.push({
        key: source.id + ":" + r.id,
        sourceId: source.id,
        category: r.category,
        title: r.name,
        x: r.x * 4096,
        y: r.y * 4096,
        floor: r.floor == null ? null : String(r.floor),
        build: null,
        visible: true,
      });
}
assert.equal(pointer.sources.length, 6);
assert.equal(hub.records.length, 684);
assert.equal(hub.records.filter((r) => r.placement === "reference").length, 7);
const expected = displayDuplicates(rows),
  hubHidden = [...expected.suppressed].filter((k) =>
    k.startsWith("dmzhub:"),
  ).length;
const pair = expected.groups.find(
  (g) =>
    g.members.length === 2 &&
    g.members.some((m) => m.sourceId === "official") &&
    g.members.some((m) => m.sourceId === "dmzhub"),
);
assert.ok(pair, "Actual official/DMZHub duplicate pair exists");
const hiddenId = pair.members
  .find((m) => m.sourceId === "dmzhub")
  .key.slice("dmzhub:".length);
const browser = await chromium.launch({ channel: "msedge", headless: true }),
  folder = new URL("../../../.local/dmzhub117/browser/", import.meta.url);
await mkdir(folder, { recursive: true });
async function waitForConfirmedSafeMask(page, expected) {
  await page.waitForFunction(async (expected) => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open("dmz-map-workspace", 2);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      const current = await new Promise((resolve, reject) => {
        const request = db
          .transaction("state", "readonly")
          .objectStore("state")
          .get("current");
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      return (
        current?.data?.visibility?.categoryMask?.dmzhub?.safe === expected &&
        Number(
          document.querySelector("#workspace-dialog")?.dataset.revision,
        ) === current.revision
      );
    } finally {
      db.close();
    }
  }, expected);
}
try {
  for (const width of [1360, 390]) {
    const context = await browser.newContext({
        viewport: { width, height: 900 },
      }),
      page = await context.newPage(),
      errors = [];
    page.setDefaultTimeout(10000);
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("http://127.0.0.1:4173/map/?tool=key");
    await page.waitForFunction(
      () =>
        document.querySelector("#workspace-dialog")?.dataset.ready === "true",
    );
    await page.locator('[data-menu-section="source-dmzhub"]').waitFor();
    const marker = '[data-source-id="dmzhub"][data-source-marker-id]';
    await page.waitForFunction(
      ({ selector, count }) =>
        document.querySelectorAll(selector).length === count,
      { selector: marker, count: 677 - hubHidden },
    );
    assert.match(
      await page.locator("#key-summary").textContent(),
      new RegExp(`${expected.suppressed.size} likely duplicate copies hidden`),
      "Initial summary must agree with actual marker suppression without toggling controls",
    );
    const group = page.locator('[data-menu-section="source-dmzhub"]');
    await group.locator(":scope > summary").click();
    await group
      .getByRole("button", { name: "Hide all DMZHub categories", exact: true })
      .click();
    await page.waitForFunction(
      (selector) => document.querySelectorAll(selector).length === 0,
      marker,
    );
    await group
      .getByRole("button", { name: "Show all DMZHub categories", exact: true })
      .click();
    await page.waitForFunction(
      ({ selector, count }) =>
        document.querySelectorAll(selector).length === count,
      { selector: marker, count: 677 - hubHidden },
    );
    await page
      .locator('[data-menu-section="source-official"] > summary')
      .click();
    await page.locator("#key-loaded-source-master-official").uncheck();
    await page.waitForFunction(
      (id) =>
        !!document.querySelector(
          `[data-source-id="dmzhub"][data-source-marker-id="${id}"]`,
        ),
      hiddenId,
    );
    await page.locator("#key-loaded-source-master-official").check();
    await page.waitForFunction(
      (id) =>
        !document.querySelector(
          `[data-source-id="dmzhub"][data-source-marker-id="${id}"]`,
        ),
      hiddenId,
    );
    const safeMask = group.locator('input[data-key-category="safe"]');
    const ancestors = safeMask.locator("xpath=ancestor::details");
    for (let i = 0; i < (await ancestors.count()); i++) {
      const details = ancestors.nth(i);
      if (!(await details.evaluate((e) => e.open)))
        await details.locator(":scope > summary").click();
    }
    await safeMask.uncheck();
    await page.waitForFunction(
      () =>
        document.querySelectorAll('[data-source-id="dmzhub"][title="Safe"]')
          .length === 0,
    );
    assert.ok(
      (await page.locator(marker).count()) > 0,
      "Other DMZHub categories remain visible",
    );
    await waitForConfirmedSafeMask(page, false);
    await safeMask.check();
    await page.waitForFunction(
      () =>
        document.querySelectorAll('[data-source-id="dmzhub"][title="Safe"]')
          .length > 0,
    );
    await waitForConfirmedSafeMask(page, true);
    await page
      .getByRole("button", { name: "Hide map key", exact: true })
      .click();
    await page.waitForFunction(
      () => document.querySelector("#map")?.getBoundingClientRect().width > 300,
    );
    const safe = page
      .locator('[data-source-id="dmzhub"][title="Safe"]')
      .first();
    await safe.focus();
    await safe.press("Enter");
    const popup = page.locator(".leaflet-popup");
    await popup.waitFor();
    const before = await popup.textContent();
    assert.match(before, /DMZHub/);
    assert.equal(await popup.isVisible(), true);
    await page.waitForTimeout(1200);
    assert.equal(await popup.textContent(), before);
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth <= 1,
      ),
      true,
    );
    await page.screenshot({
      path: fileURLToPath(new URL(`hajin-dmzhub-${width}.png`, folder)),
      fullPage: true,
    });
    await page.locator("#toggle-key").click();
    await safeMask.uncheck();
    await page.waitForFunction(
      () => document.querySelectorAll(".leaflet-popup").length === 0,
    );
    await waitForConfirmedSafeMask(page, false);
    await safeMask.check();
    await waitForConfirmedSafeMask(page, true);
    assert.deepEqual(errors, []);
    console.log(
      `DMZHub Hajin PASS ${width}px: six sources,677mapped/7unplaced,${hubHidden} matching copies hidden,source masks/official fallback,persistent Safe popup,no overflow`,
    );
    await context.close();
  }
} finally {
  await browser.close();
}
