import test from "node:test";
import assert from "node:assert/strict";
import {
  validateReferenceImages,
  approvedReferenceImageURL,
  referenceImagePath,
} from "../../src/content/reference-images.mjs";
test("local reference image registry bounds and exact CDN/path association", () => {
  assert(
    approvedReferenceImageURL(
      "https://cdn.dmzhub.gg/storage/media/2026/10/01m4rw85p69838859qmjzmbhps.webp",
    ),
  );
  for (const url of [
    "https://evil.test/a.png",
    "https://cdn.dmzhub.gg.evil.test/a.png",
    "https://user@cdn.dmzhub.gg/storage/media/2026/10/a.png",
    "https://cdn.dmzhub.gg/storage/media/2026/10/a.svg",
    "https://cdn.dmzhub.gg/storage/media/2026/10/a.png?q=1",
  ])
    assert(!approvedReferenceImageURL(url));
  const value = {
    version: 1,
    capturedAt: "2026-12-02T00:00:00Z",
    assets: {},
    records: {
      "dmz:trait-example": {
        sourcePage: "https://dmzhub.gg/traits/example",
        status: "source-no-image",
        assetIds: [],
      },
    },
  };
  validateReferenceImages(value);
  assert.throws(() => validateReferenceImages({ ...value, extra: true }));
  value.records["dmz:trait-example"].assetIds = ["a".repeat(64)];
  assert.throws(() => validateReferenceImages(value));
  assert.equal(
    referenceImagePath({ file: "a".repeat(64) + ".webp" }),
    "/map/maps/hajin/providers/field-reference/" + "a".repeat(64) + ".webp",
  );
  assert.throws(() => referenceImagePath({ file: "../private.png" }));
});

test("skin cover extraction never substitutes bonus-trait artwork for a missing portrait", async () => {
  const { chromium } = await import("playwright"),
    { sourceArtworkCards } = await import(
      "../../src/content/reference-image-sources.mjs"
    );
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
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
    await browser.close();
  }
});
