// Exercise the real Workspace disclosure/mobile drawer around relocated controls.
// Legacy headers retain their original path. No force clicks or storage writes.
export async function revealNavigationTarget(
  page,
  target,
  { native = false } = {},
) {
  const sidebar = await page
    .locator('.site-nav[data-navigation-presentation="sidebar"]')
    .count();
  if (sidebar && native) {
    const toggle = page.locator("#sidebar-native-toggle");
    const label = page.locator('label[for="sidebar-native-toggle"]');
    if ((await label.isVisible()) && !(await toggle.isChecked()))
      await label.click();
  }
  if (sidebar && !native) {
    await page.waitForSelector('html[data-sidebar="ready"]', {
      state: "attached",
    });
    await page.waitForFunction(
      () =>
        document.documentElement.dataset.sidebarMobile ===
        String(matchMedia("(max-width:56rem)").matches),
    );
    if (
      (await page.locator("html").getAttribute("data-sidebar-mobile")) ===
      "true"
    ) {
      if (!(await page.locator(".sidebar-dialog").evaluate((n) => n.open)))
        await page.getByRole("button", { name: "Menu", exact: true }).click();
    } else if (
      (await page.locator("html").getAttribute("data-sidebar-collapsed")) ===
      "true"
    )
      await page
        .getByRole("button", { name: "Expand menu", exact: true })
        .click();
  }
  await target.waitFor({ state: "attached" });
  for (const detail of await target.locator("xpath=ancestor::details").all())
    if (!(await detail.evaluate((n) => n.open)))
      await detail.locator(":scope > summary").click();
  return target;
}
export async function withWorkspaceControl(page, selector, operation) {
  if (
    await page
      .locator('.site-nav[data-navigation-presentation="sidebar"]')
      .count()
  )
    await page.waitForSelector('html[data-sidebar="ready"]', {
      state: "attached",
    });
  const target = page.locator(selector).first();
  const nav = target.locator(
    'xpath=ancestor::nav[@data-navigation-presentation="sidebar"]',
  );
  if (!(await nav.count())) return operation();
  await page.waitForFunction(
    () =>
      document.documentElement.dataset.sidebarMobile ===
      String(matchMedia("(max-width:56rem)").matches),
  );
  let drawerOpened = false;
  if (
    (await page.locator("html").getAttribute("data-sidebar-mobile")) ===
      "true" &&
    !(await page.locator(".sidebar-dialog").evaluate((d) => d.open))
  ) {
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    drawerOpened = true;
  }
  const ancestors = target.locator("xpath=ancestor::details");
  const opened = [];
  try {
    for (const detail of await ancestors.all()) {
      if (!(await detail.evaluate((d) => d.open))) {
        await detail.locator(":scope > summary").click();
        opened.push(detail);
      }
    }
    return await operation();
  } finally {
    for (const detail of opened.reverse())
      if (await detail.evaluate((d) => d.open))
        await detail.locator(":scope > summary").click();
    if (drawerOpened)
      await page
        .getByRole("button", { name: "Close menu", exact: true })
        .click();
  }
}
