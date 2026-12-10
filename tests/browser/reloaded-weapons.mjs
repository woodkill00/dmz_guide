import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
});
const page = await context.newPage();
const syntheticArtwork = process.argv.includes("--synthetic-artwork");
if (syntheticArtwork) {
  const png = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    canvas.getContext("2d").fillRect(0, 0, 128, 128);
    return canvas.toDataURL("image/png").split(",")[1];
  });
  await context.route("**/local-camo-images/**", (route) =>
    route.fulfill({
      body: Buffer.from(png, "base64"),
      contentType: "image/png",
    }),
  );
}
const base = process.env.DMZ_SITE_URL || "http://127.0.0.1:4173";
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
const ready = () =>
  page.waitForSelector(
    'main[data-armory-ready="true"][data-armory-busy="false"]',
  );
const card = (id) => page.locator(`[data-weapon-card="${id}"]`);
async function count(id, expected) {
  await page.waitForFunction(
    ({ id, expected }) =>
      document.querySelector(
        `[data-weapon-card="${id}"] [data-weapon-context-progress]`,
      )?.textContent === `${expected}/3`,
    { id, expected },
  );
}
try {
  await mkdir("test-results/verification", { recursive: true });
  await page.goto(base + "/armory/");
  await ready();
  assert.equal(await page.locator("[data-weapon-card]").count(), 37);
  await card("m4").locator("[data-picker-manual]").check();
  await ready();
  for (let n = 1; n <= 2; n++) {
    await card("m4").locator('[data-picker-extraction-step="1"]').click();
    await count("m4", n);
  }
  for (const [id, name] of [
    ["jak-12", "JAK 12"],
    ["zlr-talonhawk", "ZLR Talonhawk"],
  ]) {
    assert(await card(id).isVisible());
    assert((await card(id).innerText()).includes(name));
    await card(id).locator("[data-picker-manual]").check();
    await ready();
    await card(id).locator('[data-picker-extraction-step="1"]').click();
    await count(id, 1);
    await card(id).locator("[data-picker-camo-open]").click();
    assert(
      (await card(id).locator("[data-picker-camo-requirement]").innerText())
        .length > 8,
    );
    const image = card(id).locator("[data-picker-camo-image]");
    assert(
      await image.evaluate((img) =>
        img.decode().then(
          () => true,
          () => false,
        ),
      ),
      "New weapon camo swatch decodes",
    );
    // Completion advances the card to the next challenge immediately; assert
    // the persisted total rather than the next challenge's unchecked state.
    await card(id).locator("[data-picker-complete]").click();
    await page.waitForFunction(
      (id) =>
        document.querySelector(
          `[data-weapon-card="${id}"] [data-picker-camo-count]`,
        )?.textContent === "1/21",
      id,
    );
    await card(id).screenshot({
      path: `test-results/verification/${id}-card.png`,
    });
    await card(id).locator("[data-weapon-context]").click();
    await ready();
    assert.equal(new URL(page.url()).pathname, `/armory/${id}/`);
    assert((await page.locator("main").innerText()).includes(name));
    await page.goto(base + `/armory/${id}/#camos`);
    await ready();
    assert.equal(await page.locator("[data-camo-tile]").count(), 25);
    await page.goto(base + "/armory/");
    await ready();
    await count(id, 1);
    assert(await card(id).locator("[data-picker-manual]").isChecked());
    await count("m4", 2);
  }
  assert.deepEqual(errors, []);
  console.log(
    `PASS Reloaded browser:37 cards, both new weapons/pages, manual ownership+extractions, camo completion, ${syntheticArtwork ? "synthetic artwork fixtures" : "local source artwork"}, navigation/reload persistence and prior M4 progress preserved in an isolated context`,
  );
} finally {
  await browser.close();
}
