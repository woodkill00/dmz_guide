import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const ready = (page) =>
  page.waitForSelector(
    'main[data-armory-ready="true"][data-armory-busy="false"]',
  );
export async function runWeaponsDirectoryTests({
  browser,
  base,
  name = "browser",
}) {
  const context = await browser.newContext(),
    page = await context.newPage(),
    errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    await page.goto(base + "/armory/");
    await ready(page);
    assert.equal(
      await page.locator("[data-workbench-panel]:visible").count(),
      0,
    );
    assert.equal(await page.locator("[data-weapon-card]").count(), 37);
    assert.equal(await page.locator("[data-selected-weapon]").count(), 0);
    assert(
      !(await page
        .locator("main")
        .innerText()
        .then((t) => t.includes("Selected: Han"))),
    );
    const card = page.locator('[data-weapon-card="m4"]');
    await card.locator("[data-picker-manual]").check();
    await page.waitForFunction(
      () => document.querySelector("main").dataset.armoryRevision === "1",
    );
    await card.locator('[data-picker-extraction-step="1"]').click();
    await page.waitForFunction(
      () => document.querySelector("main").dataset.armoryRevision === "2",
    );
    await page.goto(base + "/armory/camos/");
    await page.waitForSelector("[data-overview-camo]:not([disabled])", {
      state: "attached",
    });
    assert.equal(new URL(page.url()).pathname, "/armory/camos/");
    assert.equal(await page.locator("[data-overview-weapon]").count(), 37);
    await page.locator("[data-camo-query]").fill("m4");
    const row = page.locator('[data-overview-weapon="m4"]');
    const tile = row
      .locator('[data-overview-group="military"] [data-overview-camo]')
      .first();
    const camo = await tile.getAttribute("data-overview-camo");
    await tile.click();
    assert((await row.locator(".camo-detail-panel p").innerText()).length > 8);
    await row.locator("[data-camo-complete]").check();
    await page.waitForFunction(
      () =>
        document.querySelector("#camo-overview").dataset.revision === "3" &&
        document.querySelector("#camo-overview").dataset.busy === "false",
    );
    assert.equal(await tile.getAttribute("data-state"), "completed");
    await row.locator("[data-camo-weapon]").click();
    await ready(page);
    assert.equal(new URL(page.url()).pathname, "/armory/m4/");
    assert.equal(
      await page
        .locator(`[data-camo-tile="${camo}"]`)
        .getAttribute("data-state"),
      "completed",
    );
    await page.goto(base + "/armory/");
    await ready(page);
    assert(await card.locator("[data-picker-manual]").isChecked());
    assert.match(
      await card.locator("[data-picker-camo-count]").innerText(),
      /^1\//,
    );
    assert.match(
      await card.locator("[data-weapon-context-progress]").innerText(),
      /1\s*\/\s*3/,
    );
    await page.goto(base + "/");
    await page.waitForSelector("[data-dashboard-weapon-status]");
    const dash = page.locator('#dashboard-weapons [data-weapon-card="m4"]');
    await page.waitForFunction(
      () =>
        document.querySelector(
          '#dashboard-weapons [data-weapon-card="m4"] [data-picker-manual]',
        )?.checked,
    );
    assert.match(
      await dash.locator("[data-picker-camo-count]").innerText(),
      /^1\//,
    );
    assert.match(
      await dash.locator("[data-weapon-context-progress]").innerText(),
      /1\s*\/\s*3/,
    );
    // A warm store can finish boot while the canonical document is in flight.
    await page.goto(base + "/armory/m4/");
    await ready(page);
    let canonicalRequests = 0;
    const canonicalURL = base + "/armory/m4/";
    const countCanonical = (request) => {
      if (request.isNavigationRequest() && request.url() === canonicalURL)
        canonicalRequests++;
    };
    const delayedCanonical = async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 200));
      await route.continue();
    };
    page.on("request", countCanonical);
    await context.route(canonicalURL, delayedCanonical);
    try {
      await page.goto(base + "/armory/?weapon=m4#acquisition", {
        waitUntil: "commit",
      });
      await page.waitForURL((url) => url.pathname === "/armory/m4/", {
        waitUntil: "load",
      });
      await ready(page);
      assert.equal(
        canonicalRequests,
        1,
        "One canonical replacement per document",
      );
    } finally {
      page.off("request", countCanonical);
      await context.unroute(canonicalURL, delayedCanonical);
    }
    for (const [old, expected] of [
      ["/armory/#camos", "/armory/camos/"],
      ["/armory/camos/?weapon=m4", "/armory/m4/"],
      ["/armory/updates/", "/armory/"],
    ]) {
      // Client redirects may replace the initial document before its load event.
      // Assert the destination and mounted controller rather than that old load.
      await page.goto(base + old, { waitUntil: "commit" });
      await page.waitForFunction(
        ({ expected, clearHash }) =>
          location.pathname === expected &&
          (!clearHash || location.hash === ""),
        { expected, clearHash: old.includes("#camos") },
      );
      if (expected === "/armory/camos/")
        await page.waitForSelector("[data-overview-camo]:not([disabled])", {
          state: "attached",
        });
      else await ready(page);
      await page.waitForLoadState("load");
    }
    await page.goto(base + "/armory/camos/?weapon=unknown");
    await page.waitForSelector("[data-overview-camo]:not([disabled])", {
      state: "attached",
    });
    assert.equal(new URL(page.url()).pathname, "/armory/camos/");
    assert.match(
      await page.locator('#camo-overview > [role="status"]').innerText(),
      /Unknown or repeated/,
    );
    await page.goto(base + "/armory/camos/?weapon=m4&weapon=m4");
    await page.waitForSelector("[data-overview-camo]:not([disabled])", {
      state: "attached",
    });
    assert.equal(new URL(page.url()).pathname, "/armory/camos/");
    assert.match(
      await page.locator('#camo-overview > [role="status"]').innerText(),
      /Unknown or repeated/,
    );
    await page.goto(base + "/armory/camos/?pack=official%3Amw4-dmz-starter");
    await page.waitForSelector("[data-overview-camo]:not([disabled])", {
      state: "attached",
    });
    assert.equal(new URL(page.url()).pathname, "/armory/camos/");
    assert.equal(
      new URL(page.url()).searchParams.get("pack"),
      "official:mw4-dmz-starter",
    );
    for (const route of ["/armory/", "/armory/camos/", "/armory/m4/#camos"]) {
      await page.goto(base + route);
      if (route.includes("/camos/"))
        await page.waitForSelector("[data-overview-camo]:not([disabled])", {
          state: "attached",
        });
      else await ready(page);
      for (const width of [320, 768, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
        );
        assert(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
          route + " " + width,
        );
      }
      assert.equal(await page.locator('a[href="/armory/updates/"]').count(), 0);
    }
    await mkdir(".local/weapons121", { recursive: true });
    await page.goto(base + "/armory/camos/");
    await page.waitForSelector("[data-overview-camo]:not([disabled])", {
      state: "attached",
    });
    await page.locator("[data-camo-query]").fill("m4");
    // Keep WebKit's screenshot stylesheet outside strict CSP acceptance.
    if (browser.browserType().name() !== "webkit")
      await page.screenshot({
        path: `.local/weapons121/${name}-camos.png`,
        fullPage: true,
      });
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
  const native = await browser.newContext({ javaScriptEnabled: false });
  try {
    const p = await native.newPage();
    await p.goto(base + "/armory/");
    assert.equal(await p.locator("[data-workbench-panel]:visible").count(), 0);
    await p.locator('[data-weapon-context="m4"]').click();
    assert.equal(new URL(p.url()).pathname, "/armory/m4/");
  } finally {
    await native.close();
  }
  console.log(
    `${name}121 directory, overview, requirements, persistence through weapon/directory/dashboard, bookmarks, native links and responsive PASS`,
  );
}
