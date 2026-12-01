// Navigation-only tools; fresh state and synthetic map media.
import assert from "node:assert/strict";
import { createServer } from "vite";
import { chromium, firefox, webkit } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";
import destinations from "../../../src/ui/map-destinations.json" with { type: "json" };
const targets = [...destinations.tools, ...destinations.planner].map(
    ([id]) => id,
  ),
  rows = [];
const stored = (p) =>
  p.evaluate(async () => {
    const { openWorkspace } = await import("/src/workspace/store.ts");
    const db = await openWorkspace();
    try {
      return JSON.stringify((await db.read()).current);
    } finally {
      db.close();
    }
  });
const previous = process.env.DMZ_UI_VARIANT;
const requestedVariant = process.argv
  .find((arg) => arg.startsWith("--variant="))
  ?.slice(10);
if (requestedVariant && !["legacy", "modern"].includes(requestedVariant))
  throw Error("Unknown UI variant");
const requestedEngine = process.argv
  .find((arg) => arg.startsWith("--engine="))
  ?.slice(9);
if (
  requestedEngine &&
  !["chromium", "firefox", "webkit"].includes(requestedEngine)
)
  throw Error("Unknown browser engine");
try {
  for (const variant of requestedVariant
    ? [requestedVariant]
    : ["legacy", "modern"]) {
    if (variant === "legacy") delete process.env.DMZ_UI_VARIANT;
    else process.env.DMZ_UI_VARIANT = variant;
    const server = await createServer({
      cacheDir: `.local/tool-menu-${variant}-${process.pid}`,
      server: { host: "127.0.0.1", port: 0, strictPort: true, hmr: false },
      define: { "import.meta.env.VITE_LOCAL_PROVIDER_SNAPSHOTS": '"0"' },
    });
    await server.listen();
    const base = `http://127.0.0.1:${server.httpServer.address().port}`;
    try {
      for (const [name, engine] of Object.entries({
        chromium,
        firefox,
        webkit,
      })) {
        if (requestedEngine && requestedEngine !== name) continue;
        const browser = await engine.launch();
        try {
          const context = await browser.newContext({
              viewport: { width: 1440, height: 1000 },
            }),
            p = await context.newPage(),
            errors = [],
            mutations = [];
          p.on("pageerror", (e) => errors.push(e.message));
          p.on("request", (r) => {
            if (!["GET", "HEAD"].includes(r.method()))
              mutations.push({ url: r.url(), method: r.method() });
          });
          await context.route("**/*", (r) =>
            new URL(r.request().url()).origin === base
              ? r.continue()
              : r.abort(),
          );
          const png = await p.evaluate(() => {
            const c = document.createElement("canvas");
            c.width = c.height = 128;
            c.getContext("2d").fillRect(0, 0, 128, 128);
            return c.toDataURL().split(",")[1];
          });
          await context.route("**/maps/hajin/v1/background.webp", (r) =>
            r.fulfill({
              contentType: "image/png",
              body: Buffer.from(png, "base64"),
            }),
          );
          await context.route("**/maps/hajin/official/markers.json", (r) =>
            r.fulfill({
              json: {
                schemaVersion: 1,
                sourcePage:
                  "https://www.callofduty.com/guides/modernwarfare4/dmz-maps/hajin",
                capturedAt: "2026-11-05T00:00:00Z",
                categories: [],
                markers: [],
              },
            }),
          );
          await p.goto(base);
          await p.waitForSelector('#workspace-dialog[data-ready="true"]', {
            state: "attached",
          });
          await p.evaluate(() =>
            localStorage.setItem(
              "synthetic-player-progress",
              "SYNTHETIC retained",
            ),
          );
          const record = await stored(p),
            advanced = p.locator(".field-toolbar details"),
            choice = p
              .locator(".field-toolbar")
              .getByRole("combobox", { name: "More map tools", exact: true }),
            open = p
              .locator(".field-toolbar")
              .getByRole("button", { name: "Open tool", exact: true });
          const returnToMap = async () => {
            for (
              let attempt = 0;
              attempt < 3 && (await p.locator("dialog:modal").count());
              attempt++
            ) {
              await p.keyboard.press("Escape");
              await p.waitForTimeout(25);
            }
            assert.equal(
              await p.locator("dialog:modal").count(),
              0,
              "Read-only navigation returns without a dirty-draft modal",
            );
            if (variant === "modern") {
              await p.locator("#ui-map-view").click();
              await p.waitForFunction(
                () => document.documentElement.dataset.mapPaneMode === "closed",
              );
            }
            if (!(await advanced.evaluate((e) => e.open)))
              await advanced.locator(":scope > summary").click();
          };
          await returnToMap();
          assert(await open.isDisabled());
          assert.deepEqual(
            await choice
              .locator("option")
              .evaluateAll((options) =>
                options.map((o) => o.value).filter(Boolean),
              ),
            targets,
          );
          for (const target of targets) {
            await returnToMap();
            const old = await p
              .locator("#workspace-dialog")
              .getAttribute("data-ui-tool-target");
            await choice.selectOption(target);
            assert(!(await open.isDisabled()));
            assert.equal(
              await p
                .locator("#workspace-dialog")
                .getAttribute("data-ui-tool-target"),
              old,
              "Choosing alone never activates a tool",
            );
            await open.click();
            if (["key", "grid", "updates", "layers"].includes(target)) {
              if (variant === "modern")
                await p.waitForSelector(
                  `#map-key[data-ui-tool-target="${target}"]`,
                  { state: "visible" },
                );
              else if (target === "layers")
                await p.waitForSelector("#layers-dialog[open]", {
                  state: "visible",
                });
              else await p.waitForSelector("#map-key", { state: "visible" });
              if (target === "grid")
                assert(await p.locator("#show-coordinate-grid").isVisible());
              if (target === "updates")
                assert(
                  await p.locator("#map-source-updates").isVisible(),
                  "Updates tool reveals its actual controls",
                );
            } else if (target === "map")
              assert(await p.locator("#map").isVisible());
            else
              await p.waitForSelector(
                `#workspace-dialog[data-ui-tool-target="${target}"]`,
                { state: "visible" },
              );
            assert.equal(
              await stored(p),
              record,
              "Opening " + target + " does not save workspace records",
            );
            assert.equal(
              await p.evaluate(() =>
                localStorage.getItem("synthetic-player-progress"),
              ),
              "SYNTHETIC retained",
            );
          }
          await p.goto(base + "?tool=boss-checklist");
          await p.waitForSelector('#workspace-dialog[data-ready="true"]', {
            state: "attached",
          });
          await p.waitForSelector(
            '#workspace-dialog[data-ui-tool-target="boss-checklist"]',
            { state: "visible" },
          );
          assert.equal(
            (
              await p
                .locator('[data-sidebar-branch="maps"] > summary')
                .textContent()
            ).trim(),
            "▾",
            "Map tool entry must not rewrite the sidebar caret",
          );
          await returnToMap();
          if (
            variant === "legacy" &&
            (await p.locator("#close-key").isVisible())
          )
            await p.locator("#close-key").click();
          await p.setViewportSize({ width: 390, height: 844 });
          await p.evaluate(
            () => (document.documentElement.style.fontSize = "200%"),
          );
          await choice.focus();
          await advanced.scrollIntoViewIfNeeded();
          console.log(
            "enlarged tool bounds",
            variant,
            name,
            await advanced.boundingBox(),
          );
          // ResizeObserver fits the disclosure after viewport/text reflow.
          // Keep the same bounds oracle while waiting for that owned layout.
          await p.waitForFunction(
            () => {
              const box = document
                .querySelector(".field-toolbar details")
                .getBoundingClientRect();
              return (
                box.x >= -1 &&
                box.right <= innerWidth + 1 &&
                box.bottom <= innerHeight + 1
              );
            },
            undefined,
            { timeout: 3000 },
          );
          const box = await advanced.boundingBox();
          assert(
            box &&
              box.height >= 44 &&
              box.x >= -1 &&
              box.x + box.width <= 391 &&
              box.y + box.height <= 845,
            JSON.stringify({ variant, name, box }),
          );
          await choice.selectOption("health");
          await open.click();
          await p.waitForSelector(
            '#workspace-dialog[data-ui-tool-target="health"]',
            { state: "visible" },
          );
          assert.equal(
            await stored(p),
            record,
            "Enlarged-text tool activation does not save",
          );
          await returnToMap();
          await choice.focus();
          await p.keyboard.press("Escape");
          assert(!(await advanced.evaluate((e) => e.open)));
          assert(
            await advanced
              .locator(":scope > summary")
              .evaluate((e) => e === document.activeElement),
          );
          assert.deepEqual(mutations, []);
          assert.deepEqual(errors, []);
          rows.push({
            variant,
            name,
            targets: targets.length,
            status: "passed",
            domainUnchanged: true,
            noMutationRequests: true,
            mobile200: box,
          });
          console.log(
            `${variant} ${name}: all${targets.length} local targets, no saves/requests and mobile200/Escape PASS`,
          );
          await context.close();
        } finally {
          await browser.close();
        }
      }
    } finally {
      await server.close();
    }
  }
} finally {
  if (previous === undefined) delete process.env.DMZ_UI_VARIANT;
  else process.env.DMZ_UI_VARIANT = previous;
  await mkdir(".local", { recursive: true });
  await writeFile(".local/122-tool-menu.json", JSON.stringify(rows, null, 2));
}
