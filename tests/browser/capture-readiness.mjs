/** Observable owners and media, within the established functional deadline. */
export async function captureReady(page) {
  if (await page.locator("#pack-select").count())
    await page.locator('main[aria-busy="false"]').waitFor({ timeout: 10000 });
  await page.waitForFunction(
    () => {
      const owner = document.querySelector("main[aria-busy]");
      return !owner || owner.getAttribute("aria-busy") === "false";
    },
    {},
    { timeout: 10000 },
  );
  if (await page.locator("#dashboard").count())
    await page
      .locator('[data-dash-content="weapons"][data-weapon-save-state="ready"]')
      .waitFor({ timeout: 10000 });
  else if (await page.locator("[data-weapon-save-state]").count())
    await page
      .locator('[data-weapon-save-state="ready"]')
      .first()
      .waitFor({ timeout: 10000 });
  await page.waitForFunction(
    () =>
      document.fonts.status === "loaded" &&
      [...document.images]
        .filter((image) => image.getAttribute("loading") !== "lazy")
        .every((image) => image.complete),
    {},
    { timeout: 10000 },
  );
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
}
