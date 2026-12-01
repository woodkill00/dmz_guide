import assert from "node:assert/strict";
export async function runSidebarInset({ browser, base, name }) {
  const context = await browser.newContext(),
    page = await context.newPage();
  try {
    await page.goto(base + "/inventory/");
    await page.waitForSelector('html[data-sidebar="ready"]', {
      state: "attached",
    });
    for (const font of ["100%", "200%"])
      for (const collapsed of [false, true]) {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.waitForFunction(
          () => document.documentElement.dataset.sidebarMobile === "false",
        );
        await page.evaluate((font) => {
          document.documentElement.style.fontSize = font;
        }, font);
        if (
          (await page
            .locator("html")
            .getAttribute("data-sidebar-collapsed")) !== String(collapsed)
        )
          await page
            .getByRole("button", {
              name: collapsed ? "Collapse menu" : "Expand menu",
              exact: true,
            })
            .click();
        for (let repeat = 0; repeat < 3; repeat++) {
          await page.setViewportSize({ width: 390, height: 900 });
          // Deliberately no matchMedia/animation-frame wait: CSS owns this response.
          const measured = await page.evaluate(() => {
            // Commit viewport layout before reading cached WebKit computed styles;
            // this does not wait for or execute the JS matchMedia listener.
            const width = innerWidth,
              scroll = document.documentElement.scrollWidth;
            return {
              width,
              scroll,
              padding: getComputedStyle(document.body).paddingInlineStart,
            };
          });
          assert.equal(
            measured.padding,
            "0px",
            `${name} immediate inset ${font} collapsed=${collapsed}`,
          );
          assert(
            measured.scroll <= measured.width + 1,
            `${name} immediate reflow ${font} collapsed=${collapsed}: ${JSON.stringify(measured)}`,
          );
          await page.setViewportSize({ width: 1440, height: 900 });
          await page.waitForFunction(
            () => document.documentElement.dataset.sidebarMobile === "false",
          );
        }
      }
    console.log(
      `${name}: immediate CSS inset/reflow at390,100/200%,both collapse states PASS`,
    );
  } finally {
    await context.close();
  }
}
