import assert from "node:assert/strict";
import { selectFeatureEngines } from "./engine-selection.mjs";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { chromium, firefox, webkit } from "playwright";
import { startBrowserServer } from "./server.mjs";
const server = await startBrowserServer();
let failure;
const original = JSON.parse(
  await readFile("dist/assets/content/packs/official-starter.json", "utf8"),
);
const candidate = (marker) => {
  const value = structuredClone(original);
  value.claims[0].locator += " " + marker;
  return JSON.stringify(value);
};
const first = candidate("Feature125-first-synthetic"),
  second = candidate("Feature125-second-synthetic");
const digest = createHash("sha256").update(second).digest("hex");
try {
  for (const [name, engine] of Object.entries({
    chromium,
    firefox,
    webkit,
  }).filter(([name]) => selectFeatureEngines().includes(name))) {
    const browser = await engine.launch();
    try {
      const context = await browser.newContext(),
        page = await context.newPage();
      await page.goto(
        server.base + "/data-review/?pack=official%3Amw4-dmz-starter",
      );
      await page.locator('main[aria-busy="false"]').waitFor();
      await page.waitForFunction(() =>
        document
          .querySelector("#source-change-status")
          .textContent.includes("Decisions saved"),
      );
      await page.evaluate(() => {
        const original = crypto.subtle.digest.bind(crypto.subtle);
        crypto.subtle.digest = async (algorithm, data) => {
          const text = new TextDecoder().decode(data);
          if (
            text.includes("Feature125-first-synthetic") &&
            text.includes('"items"')
          ) {
            window.held = true;
            await new Promise((resolve) => {
              window.releaseHash = resolve;
            });
            const result = await original(algorithm, data);
            setTimeout(() => (window.firstSettled = true), 0);
            return result;
          }
          return original(algorithm, data);
        };
      });
      const file = page.locator("#source-impact-file"),
        preview = page.locator("#source-impact-check");
      await file.setInputFiles({
        name: "synthetic-first.json",
        mimeType: "application/json",
        buffer: Buffer.from(first),
      });
      await preview.click();
      await page.waitForFunction(() => window.held);
      await file.setInputFiles({
        name: "synthetic-second.json",
        mimeType: "application/json",
        buffer: Buffer.from(second),
      });
      await preview.click();
      await page.locator("[data-reject-claim]").first().waitFor();
      await page.evaluate(() => window.releaseHash());
      await page.waitForFunction(() => window.firstSettled);
      await page.locator("[data-reject-claim]").first().click();
      const saved = await page.evaluate(() =>
        JSON.parse(
          localStorage.getItem("dmz:source-review:v1:official:mw4-dmz-starter"),
        ),
      );
      assert.equal(
        saved.entries[0].candidateDigest,
        digest,
        "late first hash must not attach first file identity to second proposal",
      );
      const proposed = JSON.parse(saved.entries[0].proposed);
      assert.equal(proposed.kind, "dmz-claim-proposal");
      // Stale and denied decision writes retain the previous exact review log.
      await preview.click();
      await page.waitForFunction(() =>
        document
          .querySelector("#source-change-status")
          .textContent.includes("1 rejected"),
      );
      const third = candidate("Feature125-third-synthetic");
      await file.setInputFiles({
        name: "synthetic-third.json",
        mimeType: "application/json",
        buffer: Buffer.from(third),
      });
      await preview.click();
      await page.locator("[data-reject-claim]").first().waitFor();
      await page.evaluate(() => {
        const key = "dmz:source-review:v1:official:mw4-dmz-starter";
        localStorage.setItem(
          key,
          JSON.stringify({
            ...JSON.parse(localStorage.getItem(key)),
            entries: [],
          }),
        );
      });
      await page.locator("[data-reject-claim]").first().click();
      assert.match(
        await page.locator("#source-change-status").innerText(),
        /another tab/,
      );
      assert.equal(
        await page.evaluate(
          () =>
            JSON.parse(
              localStorage.getItem(
                "dmz:source-review:v1:official:mw4-dmz-starter",
              ),
            ).entries.length,
        ),
        0,
      );
      await page.reload();
      await page.locator('main[aria-busy="false"]').waitFor();
      await page.waitForFunction(() =>
        document
          .querySelector("#source-change-status")
          .textContent.includes("Decisions saved"),
      );
      await file.setInputFiles({
        name: "synthetic-third.json",
        mimeType: "application/json",
        buffer: Buffer.from(third),
      });
      await preview.click();
      await page.locator("[data-reject-claim]").first().waitFor();
      await page.evaluate(() => {
        const old = Storage.prototype.setItem;
        Storage.prototype.setItem = function (k, v) {
          if (k.startsWith("dmz:source-review:"))
            throw new DOMException(
              "Synthetic denied review storage",
              "QuotaExceededError",
            );
          return old.call(this, k, v);
        };
      });
      await page.locator("[data-reject-claim]").first().click();
      assert.match(
        await page.locator("#source-change-status").innerText(),
        /Synthetic denied/,
      );
      assert.equal(
        await page.evaluate(
          () =>
            JSON.parse(
              localStorage.getItem(
                "dmz:source-review:v1:official:mw4-dmz-starter",
              ),
            ).entries.length,
        ),
        0,
      );
      await context.close();
      console.log(
        `${name}: delayed source-preview identity, stale decision and denied-storage regressions passed`,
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
