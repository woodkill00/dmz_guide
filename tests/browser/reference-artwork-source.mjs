import assert from "node:assert/strict";
import { sourceArtworkCards } from "../../src/content/reference-image-sources.mjs";

// Real DOM regression belongs in the browser jobs, not browser-free npm test.
export async function runReferenceArtworkSource(browser) {
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await page.setContent(
      '<main><article class="skin-card"><div class="skin-card__image"><svg></svg></div><h3 class="skin-card__name">Blackout</h3><a class="skin-trait"><img alt="bonus"></a></article></main>',
    );
    let rows = await page.locator("main").evaluate(sourceArtworkCards, {
      type: "skin",
      sourcePage: "https://dmzhub.gg/operators/price",
    });
    assert.equal(rows[0].name, "Blackout");
    assert.deepEqual(rows[0].images, []);
    await page.locator(".skin-card__image").evaluate((node) => {
      const img = document.createElement("img");
      node.append(img);
    });
    rows = await page.locator("main").evaluate(sourceArtworkCards, {
      type: "skin",
      sourcePage: "https://dmzhub.gg/operators/price",
    });
    assert.equal(rows[0].images.length, 1);
  } finally {
    await context.close();
  }
}
