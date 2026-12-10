import assert from "node:assert/strict";
import { chromium } from "playwright";
import { inlineItemFixture } from "../helpers/inline-item-fixture.mjs";
const fixture = await inlineItemFixture({ statusContract: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
try {
  await page.goto(fixture.base);
  const original = page.url();
  await page.locator("[data-edit-record]").click();
  const editor = page.locator("#item-editor");
  const description = editor.locator('[data-path="items.0.description"]');
  await description.waitFor();
  assert.equal(page.url(), original, "Edit stays on the item page");
  await description.fill("Unsaved synthetic change");
  await page.locator('.item-section-nav a[href="#item-overview"]').click();
  assert.equal(
    await description.inputValue(),
    "Unsaved synthetic change",
    "In-page section links retain the draft",
  );
  await page.evaluate(() => history.replaceState(null, "", location.pathname));
  page.once("dialog", (dialog) => dialog.accept());
  await editor.getByRole("button", { name: "Cancel", exact: true }).click();
  assert.equal(await editor.count(), 0);
  await page.locator("[data-edit-record]").click();
  await description.waitFor();
  assert.equal(
    await description.inputValue(),
    "Original synthetic description",
    "Cancel never saves",
  );
  const name = editor.locator('[data-path="items.0.name"]');
  await name.fill("");
  await editor.locator("[data-inline-item-save]").click();
  await editor.locator('[role="alert"]').waitFor();
  assert.equal(
    await name.inputValue(),
    "",
    "Validation failure retains the draft",
  );
  await name.fill("Edited inline synthetic material");
  await description.fill("Saved inline synthetic information");
  await editor.locator("[data-inline-item-save]").click();
  await editor.getByText(/^Saved to the local repository/).waitFor();
  assert.equal(page.url(), original);
  assert.equal(
    await page.locator(".item-workspace-heading h1").innerText(),
    "Edited inline synthetic material",
  );
  assert.equal(
    await page.locator(".item-summary").innerText(),
    "Saved inline synthetic information",
  );
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    "No horizontal overflow at 390px",
  );
  await page.setViewportSize({ width: 320, height: 844 });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  );
  await page.setViewportSize({ width: 1440, height: 900 });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  );
  const saved = await fetch(
    fixture.base + "/local-item-editor/item?" + fixture.target,
  ).then((response) => response.json());
  assert.equal(saved.record.name, "Edited inline synthetic material");
  await editor.locator('[data-path="items.0.status"]').selectOption("verified");
  await editor.locator("[data-inline-item-save]").click();
  await editor.getByText(/^Saved to the local repository/).waitFor();
  await page.locator('[data-item-status="verified"]').waitFor();
  assert.match(
    await page.locator('[data-item-status="verified"]').innerText(),
    /Verified/,
  );
  const statusReload = await fetch(
    fixture.base + "/local-item-editor/item?" + fixture.target,
  ).then((r) => r.json());
  assert.equal(
    statusReload.record.status,
    "verified",
    "A status-only edit persists and is displayed without changing other facts",
  );
  console.log(
    "PASS inline item browser: same URL, editable fields, cancel, invalid draft retention, confirmed save, in-place display, narrow/wide layout; disposable checkout only",
  );
} finally {
  await browser.close();
  await fixture.close();
}
