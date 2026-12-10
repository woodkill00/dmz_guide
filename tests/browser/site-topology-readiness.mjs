import assert from "node:assert/strict";
import { chromium } from "playwright";
import { mapToolReadiness } from "../../scripts/lib/map-tool-readiness.mjs";
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.setContent(
    '<nav><a href="?tool=routes" aria-current="page">Routes</a></nav>',
  );
  assert.equal(await page.evaluate(mapToolReadiness, "routes"), false);
  await page.setContent(
    '<dialog data-ui-tool-target="routes"><p>SYNTHETIC route panel</p></dialog>',
  );
  assert.equal(await page.evaluate(mapToolReadiness, "routes"), false);
  await page.locator("dialog").evaluate((node) => node.show());
  assert.equal(await page.evaluate(mapToolReadiness, "routes"), true);
  assert.equal(await page.evaluate(mapToolReadiness, "icons"), false);
  await page.locator("dialog").evaluate((node) => {
    node.style.visibility = "hidden";
  });
  assert.equal(await page.evaluate(mapToolReadiness, "routes"), false);
  await page.setContent('<p id="tool-navigation-error">SYNTHETIC failure</p>');
  assert.equal(await page.evaluate(mapToolReadiness, "routes"), true);
  console.log(
    "PASS topology observer: visible exact tool required, sidebar/hidden/wrong tools rejected, errors surfaced",
  );
} finally {
  await browser.close();
}
