import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { pathToFileURL } from "node:url";
import { openCatalogContext } from "./open-catalog-context.mjs";
import { revealNavigationTarget } from "./workspace-controls.mjs";
import { chapterReaderPath } from "../../src/domain/mission-chapter.mjs";

async function sidebarOrders(page, base) {
  const nav = page.locator(".site-nav");
  await page.goto(base + "/missions/?pack=official%3Amw4-dmz-starter");
  await page.waitForSelector('main[aria-busy="false"]');
  const hajin = nav.locator('[data-sidebar-branch="orders.hajin"]');
  const x01 = nav.locator('[data-sidebar-branch="orders.x01"]');
  await hajin.waitFor({ state: "attached" });
  assert.equal(await hajin.locator("a").count(), 24);
  assert.equal(await x01.locator("a").count(), 5);
  const page6 = hajin.getByRole("link", {
    name: /^Hajin page 6(?: ·|$)/,
    includeHidden: true,
  });
  await revealNavigationTarget(page, page6);
  await page6.click();
  await page.waitForURL((url) => url.pathname === chapterReaderPath("hajin-6"));
  assert.match(await page.locator("main h1").innerText(), /page 6/i);
  const page3 = nav.getByRole("link", {
    name: "X01 page 3",
    exact: true,
    includeHidden: true,
  });
  await revealNavigationTarget(page, page3);
  await page3.click();
  await page.waitForURL((url) => url.pathname === chapterReaderPath("x01-3"));
  assert.match(await page.locator("main h1").innerText(), /page 3/i);
  await page.goto(base + "/missions/?pack=official%3Amw4-dmz-starter");
  await page.waitForSelector('main[aria-busy="false"]');
  await openCatalogContext(page);
  await page.locator("#pack-select").selectOption("demo:training-pack");
  await page.waitForFunction(
    () =>
      new URL(
        document.querySelector('.site-nav [data-feature-id="missions"]').href,
      ).searchParams.get("pack") === "demo:training-pack" &&
      !document.querySelector("[data-sidebar-orders] a"),
  );
  assert.equal(
    await nav.locator("[data-sidebar-orders] a").count(),
    0,
    "No invented chapters for the fictional catalog",
  );
  await page.locator("#pack-select").selectOption("official:mw4-dmz-starter");
  await hajin.waitFor({ state: "attached" });
  await nav.locator("[data-sidebar-filter]").fill("Hajin page 6");
  assert(await page6.isVisible());
  assert(
    !(await hajin
      .getByRole("link", { name: /^Hajin page 7(?: ·|$)/ })
      .isVisible()),
  );
  await nav.locator("[data-sidebar-filter]").fill("");
  await page.setViewportSize({ width: 390, height: 844 });
  const page2 = nav.getByRole("link", {
    name: "X01 page 2",
    exact: true,
    includeHidden: true,
  });
  await revealNavigationTarget(page, page2);
  await page2.click();
  await page.waitForURL((url) => url.pathname === chapterReaderPath("x01-2"));
  assert.match(await page.locator("main h1").innerText(), /page 2/i);
  const companion = await page.evaluate(async () => {
    const { renderMainNavigation } = await import(
      "/assets/src/ui/site-navigation.mjs"
    );
    const doc = new DOMParser().parseFromString(
      renderMainNavigation({ surface: "map", mapBase: "/" }),
      "text/html",
    );
    const link = doc.querySelector('[data-feature-id="missions"]');
    return { href: link.getAttribute("href"), target: link.target };
  });
  assert.equal(companion.target, "_blank");
  assert.equal(
    new URL(companion.href, base).searchParams.get("destination"),
    "/missions/",
  );
  console.log(
    `${page.context().browser().browserType().name()} Orders sidebar:24Hajin/5X01 real chapter pages, accepted catalog/filter/mobile/native companion links PASS`,
  );
}

export async function runOrdersNavigationTests({ browser, base }) {
  const context = await browser.newContext({
    viewport: { width: 1360, height: 900 },
  });
  const page = await context.newPage();
  try {
    await page.goto(`${base}/`);
    if (
      await page
        .locator('.site-nav[data-navigation-presentation="sidebar"]')
        .count()
    ) {
      await sidebarOrders(page, base);
      return;
    }
    const entry = page
      .locator('.site-nav [data-feature-id="missions"]')
      .first();
    assert.equal(await entry.textContent(), "Orders");
    await page.locator(".site-nav .nav-more > summary").first().click();
    const orders = page.locator(".site-nav .nav-orders-group").first();
    await orders.waitFor();
    assert.equal(await orders.locator(".nav-orders-pages").count(), 2);
    const hajin = orders.locator(".nav-orders-pages").first();
    await hajin.locator(":scope > summary").click();
    await hajin.getByRole("link", { name: "Hajin page 6" }).waitFor();
    assert.equal(await hajin.locator('a[href*="#hajin-page-"]').count(), 24);
    await hajin.getByRole("link", { name: "Hajin page 6" }).click();
    await page.locator('main[aria-busy="false"]').waitFor();
    assert.equal(new URL(page.url()).hash, "#hajin-page-6");
    assert.equal(await page.locator("#hajin-page-6").isVisible(), true);
    assert.equal(await page.locator("h1").first().textContent(), "Orders");
    assert.equal(
      await page.locator("#mission-directory-hajin .mission-page-card").count(),
      24,
    );
    await page.locator(".site-nav .nav-more > summary").first().click();
    const x01 = page.locator(".site-nav .nav-orders-pages").last();
    await x01.locator(":scope > summary").click();
    await x01.getByRole("link", { name: "X01 page 3" }).waitFor();
    assert.equal(await x01.locator('a[href*="#x01-page-"]').count(), 5);
    await x01.getByRole("link", { name: "X01 page 3" }).click();
    await page.locator('main[aria-busy="false"]').waitFor();
    assert.equal(new URL(page.url()).hash, "#x01-page-3");
    assert.equal(await page.locator("#x01-page-3").isVisible(), true);
    assert.equal(
      await page.locator("#mission-directory-x01 .mission-page-card").count(),
      5,
    );
    await page.goto(`${base}/missions/?pack=official%3Amw4-dmz-starter`);
    await page.locator('main[aria-busy="false"]').waitFor();
    await page.locator(".site-nav .nav-more > summary").first().click();
    await page.locator(".site-nav .nav-orders-group").first().waitFor();
    await openCatalogContext(page);
    await page.locator("#pack-select").selectOption("demo:training-pack");
    await page.locator('main[aria-busy="false"]').waitFor();
    const revisedLink = page
      .locator('.site-nav .nav-orders-group a[href*="#x01-page-2"]')
      .first();
    assert.equal(
      new URL(await revisedLink.getAttribute("href")).searchParams.get("pack"),
      "demo:training-pack",
    );
    await page.locator(".site-nav .nav-more > summary").first().click();
    await page
      .locator(".site-nav [data-navigation-filter]")
      .first()
      .fill("Hajin page 6");
    await page
      .locator(".site-nav .nav-orders-pages")
      .first()
      .locator(":scope > summary")
      .click();
    assert.equal(
      await page
        .getByRole("link", { name: "Hajin page 6" })
        .first()
        .isVisible(),
      true,
    );
    assert.equal(
      await page
        .getByRole("link", { name: "Hajin page 7", includeHidden: true })
        .first()
        .isVisible(),
      false,
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${base}/`);
    const mobile = page.locator(".ui-mobile-sections");
    if (await mobile.count()) {
      await mobile.locator(":scope > summary").click();
      assert.equal(
        await mobile.locator('[data-feature-id="missions"]').isVisible(),
        true,
      );
    }
    await page.locator(".site-nav .nav-more > summary").first().click();
    const mobileX01 = page.locator(".site-nav .nav-orders-pages").last();
    await mobileX01.locator(":scope > summary").focus();
    await page.keyboard.press("Enter");
    assert.equal(await mobileX01.evaluate((node) => node.open), true);
    await mobileX01.getByRole("link", { name: "X01 page 2" }).click();
    await page.locator('main[aria-busy="false"]').waitFor();
    assert.equal(new URL(page.url()).hash, "#x01-page-2");
    await page.goto(`${base}/`);
    await page.evaluate(async () => {
      const { renderMainNavigation } = await import(
        "/assets/src/ui/site-navigation.mjs"
      );
      const { setupNavigationMenu } = await import(
        "/assets/src/client/navigation-menu.mjs"
      );
      const fixture = document.createElement("div");
      fixture.id = "companion-orders-test";
      fixture.innerHTML = renderMainNavigation({
        page: "home",
        surface: "map",
      });
      document.body.append(fixture);
      setupNavigationMenu(document);
    });
    await page.locator("#companion-orders-test .nav-more > summary").click();
    const companion = page.locator("#companion-orders-test .nav-orders-group");
    await companion.waitFor();
    assert.equal(await companion.locator('a[href*="#x01-page-"]').count(), 5);
    assert.equal(
      await companion.locator('a[href*="#x01-page-2"]').getAttribute("target"),
      "_blank",
    );
    console.log(`${browser.browserType().name()} Orders navigation PASS`);
  } finally {
    await context.close();
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  for (const engine of [chromium, firefox, webkit]) {
    const browser = await engine.launch();
    try {
      await runOrdersNavigationTests({
        browser,
        base: process.env.TEST_BASE || "http://127.0.0.1:4173",
      });
    } finally {
      await browser.close();
    }
  }
}
