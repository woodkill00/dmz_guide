import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { features, featureURL } from "../../src/ui/feature-registry.mjs";
import { validateTopology } from "../../src/domain/site-topology.mjs";
import { mapEntry } from "../../src/domain/map-routes.mjs";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";
import { installSidebarMapFixture } from "./sidebar-map-fixture.mjs";
import { monitorBrowser, optionalCamoArtwork } from "./health.mjs";
import {
  paintCapture,
  paintMetrics,
  paintIssues,
} from "../helpers/visual-paint.mjs";
import {
  visualManifest,
  visualProfiles,
  continuityIssues,
  destinationIssues,
  visualTotals,
  installFrameProbe,
  replaceVisualReport,
  finalizeVisualEvidence,
} from "../helpers/visual-regression.mjs";

const full = process.argv.includes("--full");
const requestedProfiles = process.argv
  .find((a) => a.startsWith("--profiles="))
  ?.slice("--profiles=".length)
  .split(",");
if (requestedProfiles)
  assert(
    requestedProfiles.length > 0 &&
      new Set(requestedProfiles).size === requestedProfiles.length &&
      requestedProfiles.every((id) => visualProfiles.some((p) => p.id === id)),
    "Only unique registered profiles may be selected",
  );
const engineName =
  process.argv.find((a) => a.startsWith("--engine="))?.split("=")[1] ||
  "chromium";
assert(
  ["chromium", "firefox", "webkit"].includes(engineName),
  "Known engine required",
);
const folder = `.local/visual122/${engineName}-${full ? "full" : "quick"}/${new Date().toISOString().replace(/[:.]/g, "-")}`;
console.log(`Visual evidence: ${folder}`);
await mkdir(folder, { recursive: true });
const topology = validateTopology(
  JSON.parse(await readFile("dist/assets/content/site-topology.json", "utf8")),
);
const manifest = visualManifest({ features, topology, resolve: featureURL });
const quickPaths = new Set([
  "/sources/updates/",
  "/",
  "/inventory/",
  "/track/items/",
  "/upgrades/",
  "/missions/",
  "/keys/",
  "/armory/",
  "/armory/camos/",
  "/recipes/x01/run/",
  "/quick-collect/",
  "/map/",
  "/map/x01/",
  "/map/safes/",
  "/map/loot/",
]);
const requestedTargets = process.argv
  .find((a) => a.startsWith("--targets="))
  ?.slice("--targets=".length)
  .split(",");
if (requestedTargets)
  assert(
    new Set(requestedTargets).size === requestedTargets.length &&
      requestedTargets.every((href) =>
        manifest.targets.some((t) => t.href === href),
      ),
    "Only unique discovered targets may be selected",
  );
const targets = requestedTargets
  ? manifest.targets.filter((t) => requestedTargets.includes(t.href))
  : full
    ? manifest.targets
    : manifest.targets.filter((t) => quickPaths.has(t.href));
const profiles = requestedProfiles
  ? visualProfiles.filter((p) => requestedProfiles.includes(p.id))
  : full
    ? visualProfiles
    : visualProfiles.filter((p) =>
        ["phone-light", "desktop-dark"].includes(p.id),
      );
assert(targets.length > 0 && profiles.length > 0);
const report = {
  format: "dmz-visual122",
  version: 1,
  status: "running",
  mode: full ? "full" : "quick",
  engine: engineName,
  build: JSON.parse(await readFile("dist/assets/build-identity.json", "utf8")),
  mapBuild: {
    sourceFingerprint: JSON.parse(
      await readFile(".local/unified-map/dist/unified-map.json", "utf8"),
    ).sourceFingerprint,
  },
  coverage: {
    ...manifest,
    selectedTargets: targets.length,
    selectedProfiles: profiles,
    fullCells: manifest.targets.length * visualProfiles.length,
    plannedCells: targets.length * profiles.length,
  },
  staticIssues: topology.issues,
  rows: [],
  actions: [],
  completedProfiles: [],
  humanReviewed: 0,
  scope:
    "Disposable profiles; labelled synthetic map/media fixture. Selected profiles, not exhaustive combinations or human pixel approval.",
};
// Keep report identity small; never copy the source catalog/media inventory into diagnostics.
report.build = { buildId: report.build.buildId };
async function save() {
  report.plannedTotals = visualTotals(
    report.coverage.plannedCells,
    report.rows,
  );
  report.fullTotals = visualTotals(report.coverage.fullCells, report.rows);
  await writeFile(
    folder + "/report.next.json",
    JSON.stringify(report, null, 2),
  );
  await replaceVisualReport(
    folder + "/report.next.json",
    folder + "/report.json",
  );
}
await save();
const server = await startOwnedServer({ entrypoint: "scripts/serve-ui.mjs" });
let browser, failure;
let currentProfile = "diagnostic";
let currentStage = "startup";
let activeProfile = null;
try {
  browser = await { chromium, firefox, webkit }[engineName].launch({
    headless: true,
    ...(engineName === "chromium"
      ? { channel: "chrome", chromiumSandbox: true }
      : {}),
  });
  const health = monitorBrowser(browser, {
    optionalArtwork: await optionalCamoArtwork(server.base),
  });
  async function setup(profile, { javaScriptEnabled = true } = {}) {
    const context = await browser.newContext({
      viewport: { width: profile.width, height: profile.height },
      reducedMotion: profile.motion,
      javaScriptEnabled,
    });
    const media = await installSidebarMapFixture(context, server.base);
    await context.route("**/__visual122-text.css", (r) =>
      r.fulfill({ contentType: "text/css", body: ":root{font-size:200%}" }),
    );
    await context.addInitScript((p) => {
      if (
        !["http:", "https:"].includes(location.protocol) ||
        sessionStorage.getItem("visual122-seeded")
      )
        return;
      localStorage.setItem("dmz-theme", p.theme);
      localStorage.setItem(
        "dmz-layout-109",
        JSON.stringify({ version: 1, navigationCollapsed: p.collapsed }),
      );
      sessionStorage.setItem("visual122-seeded", "1");
    }, profile);
    return { context, media };
  }
  async function ready(page, href) {
    const route = new URL(href, server.base);
    await page.waitForSelector('html[data-sidebar="ready"]');
    if (route.pathname === "/" && (await page.locator("#hub-progress").count()))
      await page.waitForFunction(
        () =>
          document.querySelector("#hub-pack")?.value &&
          /^(Saved locally|No saved profile|Saved profile uses)/.test(
            document.querySelector("#hub-progress")?.textContent || "",
          ),
      );
    if (await page.locator('script[src$="/armory-workbench.mjs"]').count())
      await page.waitForSelector(
        'main[data-armory-ready="true"][data-armory-busy="false"]',
      );
    if (route.pathname === "/armory/camos/")
      await page.waitForSelector("[data-overview-camo]:not([disabled])", {
        state: "attached",
      });
    if (route.pathname === "/keys/")
      await page.waitForSelector('main[data-key-workspace-ready="true"]');
    if (route.pathname === "/track/items/")
      await page.waitForSelector('.track-items-directory[data-ready="true"]');
    await page.waitForFunction(
      () => !document.querySelector('main[aria-busy="true"]'),
    );
    if (
      activeProfile?.text === 200 &&
      !(await page.locator("[data-visual-text]").count())
    ) {
      await page.evaluate((href) => {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        link.dataset.visualText = "";
        document.head.append(link);
      }, server.base + "/__visual122-text.css");
      await page.waitForFunction(() =>
        [...document.styleSheets].some((sheet) =>
          sheet.href?.endsWith("/__visual122-text.css"),
        ),
      );
    }
    if (
      href.startsWith("/map/") &&
      !["help.html", "migration.html"].includes(mapEntry(route.pathname))
    ) {
      await page.locator(".leaflet-container").first().waitFor();
      if (route.pathname === "/map/")
        await page.waitForFunction(
          () =>
            document.querySelector("#workspace-dialog")?.dataset.ready ===
              "true" &&
            [...document.querySelectorAll("[data-source-slot]")].every(
              (s) => !s.textContent.startsWith("Loading "),
            ),
        );
      const tool = route.searchParams.get("tool");
      if (tool && tool !== "map")
        await page.waitForFunction((target) => {
          if (document.documentElement.dataset.uiVariant === "legacy") {
            if (target === "layers")
              return document.querySelector("#layers-dialog")?.open === true;
            if (["key", "grid", "updates"].includes(target)) {
              const key = document.querySelector("#map-key");
              return key && !key.hidden && key.getClientRects().length > 0;
            }
          }
          return [...document.querySelectorAll("[data-ui-tool-target]")].some(
            (e) =>
              e.dataset.uiToolTarget === target &&
              (e.getClientRects().length > 0 ||
                (getComputedStyle(e).display === "contents" &&
                  [...e.children].some((c) => c.getClientRects().length > 0))),
          );
        }, tool);
      if (["/map/safes/", "/map/loot/"].includes(href))
        await page.waitForFunction(
          () =>
            /positioned/.test(
              document.querySelector("#data-status")?.textContent || "",
            ) && !document.querySelector("#reload-data")?.disabled,
        );
      if (href === "/map/x01/")
        await page.waitForFunction(
          () => !!document.querySelector("#wb-count")?.textContent.trim(),
        );
    }
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        ),
    );
  }
  async function probe(page, selector, options = {}, action = null) {
    currentStage = options.scenario || `panel:${selector}`;
    await page.evaluate(installFrameProbe, {
      selector,
      scenario: options.scenario || "panel-action",
      frames: action ? 90 : 45,
      ...options,
    });
    if (action) await action();
    const samples = await page.evaluate(() => window.__visualProbe.promise);
    const mutations = await page.evaluate(() => window.__visualProbe.mutations);
    const truncated = await page.evaluate(() => window.__visualProbe.truncated);
    const issues = continuityIssues(samples, {
      ...options,
      mutations,
      truncated,
    });
    report.actions.push({
      url: new URL(page.url()).pathname,
      profile: currentProfile,
      selector,
      samples,
      mutations,
      truncated,
      issues,
    });
    assert.deepEqual(issues, [], selector);
  }
  // Real fault injection: the normal panel passes; removing it during sampling must fail.
  {
    const context = await browser.newContext(),
      page = await context.newPage();
    await page.route("**/__visual122-fault/", (r) =>
      r.fulfill({
        contentType: "text/html",
        body: '<!doctype html><main><button id="synthetic-panel">SYNTHETIC detector fixture</button></main>',
      }),
    );
    await page.goto(server.base + "/__visual122-fault/");
    await page.evaluate(installFrameProbe, {
      selector: "#synthetic-panel",
      frames: 32,
    });
    await page.evaluate(() =>
      requestAnimationFrame(() =>
        document.querySelector("#synthetic-panel").remove(),
      ),
    );
    const negative = continuityIssues(
      await page.evaluate(() => window.__visualProbe.promise),
      { mutations: await page.evaluate(() => window.__visualProbe.mutations) },
    );
    assert(negative.includes("panel-disappeared"));
    report.actions.push({
      fixture: "synthetic-panel-removal",
      detected: negative,
    });
    for (const fault of ["transient-removal", "opacity-flip"]) {
      await page.evaluate(() => {
        const e = document.createElement("button");
        e.id = "synthetic-panel";
        e.textContent = "SYNTHETIC";
        document.querySelector("main").append(e);
      });
      await page.evaluate(installFrameProbe, {
        selector: "#synthetic-panel",
        frames: 32,
      });
      await page.evaluate(
        (kind) =>
          requestAnimationFrame(() => {
            const e = document.querySelector("#synthetic-panel");
            if (kind === "transient-removal") {
              const p = e.parentNode;
              e.remove();
              p.append(e);
            } else {
              e.style.opacity = "0";
              e.style.opacity = "1";
            }
          }),
        fault,
      );
      const faults = continuityIssues(
        await page.evaluate(() => window.__visualProbe.promise),
        {
          mutations: await page.evaluate(() => window.__visualProbe.mutations),
        },
      );
      assert(faults.includes("panel-disappeared"), fault);
      report.actions.push({ fixture: fault, detected: faults });
      await page.locator("#synthetic-panel").evaluate((e) => e.remove());
    }
    await context.close();
  }
  // Exact first-paint gate: all layout imports share this dependency. No sleep/font-ready shortcut.
  for (const profile of profiles.filter((p) =>
    ["phone-light", "desktop-dark"].includes(p.id),
  )) {
    const { context } = await setup({
      ...profile,
      theme: "light",
      collapsed: true,
    });
    let release;
    const gate = new Promise((resolve) => (release = resolve));
    await context.route(
      /\/assets\/src\/client\/(layout-system|theme)\.mjs$/,
      async (r) => {
        await gate;
        await r.continue();
      },
    );
    try {
      const page = await context.newPage();
      await page.goto(server.base + "/inventory/", { waitUntil: "commit" });
      await page.locator("main").waitFor({ state: "attached" });
      const measure = () =>
        page.evaluate(() => ({
          theme: document.documentElement.dataset.theme,
          x: document.querySelector("main").getBoundingClientRect().x,
          y: document.querySelector("main").getBoundingClientRect().y,
          navRight: document.querySelector(".site-nav").getBoundingClientRect()
            .right,
          mobile: matchMedia("(max-width:56rem)").matches,
        }));
      await page.evaluate(installFrameProbe, { selector: "main", frames: 32 });
      await page.evaluate(() => window.__visualProbe.promise);
      let before = await measure();
      if (!before.mobile)
        assert(
          before.navRight <= before.x + 1,
          "Collapsed navigation must fit reserved gutter",
        );
      assert.equal(
        before.theme,
        "light",
        "Saved theme is applied before deferred modules",
      );
      if (engineName === "chromium") {
        const cdp = await context.newCDPSession(page);
        const shot = await cdp.send("Page.captureScreenshot", {
          format: "png",
          captureBeyondViewport: false,
        });
        await writeFile(
          `${folder}/prepaint-${profile.id}.png`,
          Buffer.from(shot.data, "base64"),
        );
        await cdp.detach();
      }
      await page.locator('label[for="sidebar-native-toggle"]').click();
      assert(await page.locator('[data-feature-id="home"]').isVisible());
      before = await measure();
      release();
      await ready(page, "/inventory/");
      const after = await measure();
      if (!after.mobile)
        assert(
          after.navRight <= after.x + 1,
          "Ready navigation must fit reserved gutter",
        );
      assert.equal(after.theme, before.theme);
      assert(
        Math.abs(after.x - before.x) <= 1 && Math.abs(after.y - before.y) <= 1,
        JSON.stringify({ before, after }),
      );
      if (profile.width <= 896) {
        assert(await page.locator(".sidebar-dialog").evaluate((e) => e.open));
        assert.equal(
          await page.evaluate(() => document.activeElement?.textContent),
          "Close menu",
        );
        await page.keyboard.press("Escape");
      }
      report.actions.push({
        kind: "prepaint",
        profile: profile.id,
        before,
        after,
      });
    } finally {
      release();
      await context.close();
    }
  }
  for (const profile of profiles) {
    currentProfile = profile.id;
    activeProfile = profile;
    const { context, media } = await setup(profile);
    const page = await context.newPage();
    try {
      for (const target of targets) {
        currentStage = `screen:${target.href}`;
        const row = {
          href: target.href,
          profile: profile.id,
          status: "failed",
          screenshot: null,
        };
        try {
          const response = await page.goto(server.base + target.href);
          assert.equal(response.status(), target.expectedStatus);
          await ready(page, target.href);
          if (target.href === "/404.html")
            assert.equal(
              await page.locator("body").getAttribute("data-page"),
              "404",
            );
          await page.evaluate(
            () =>
              new Promise((resolve) =>
                requestAnimationFrame(() => requestAnimationFrame(resolve)),
              ),
          );
          const geometry = await page.evaluate(() => ({
            width: innerWidth,
            scroll: document.documentElement.scrollWidth,
            main: !!document.querySelector("main,#app"),
            theme: document.documentElement.dataset.theme,
            textSize: getComputedStyle(document.documentElement).fontSize,
            mobile: matchMedia("(max-width:56rem)").matches,
            navRight: document
              .querySelector(".site-nav")
              ?.getBoundingClientRect().right,
            mainLeft: document
              .querySelector("main,#app")
              ?.getBoundingClientRect().left,
          }));
          row.geometry = geometry;
          assert(geometry.main);
          if (!geometry.mobile)
            assert(
              geometry.navRight <= geometry.mainLeft + 1,
              JSON.stringify(geometry),
            );
          assert(
            geometry.scroll <= geometry.width + 1,
            JSON.stringify(geometry),
          );
          const menu = await page
            .locator(".site-nav a[data-feature-id]")
            .evaluateAll((links) =>
              links.map((a) => ({ id: a.dataset.featureId, href: a.href })),
            );
          for (const link of menu) {
            const f = features.find((f) => f.id === link.id);
            if (!f) continue;
            const want = new URL(featureURL(f), server.base),
              got = new URL(link.href);
            assert.equal(got.pathname, want.pathname, link.id);
            assert.equal(got.hash, want.hash, link.id);
            for (const [key, value] of want.searchParams)
              assert.equal(
                got.searchParams.get(key),
                value,
                link.id + " query " + key,
              );
            const pack = new URL(page.url()).searchParams.get("pack");
            if (pack && f.kind === "guide")
              assert.equal(
                got.searchParams.get("pack"),
                pack,
                link.id + " pack",
              );
          }
          if (engineName !== "webkit") {
            const filename = `screen-${report.rows.length}-${profile.id}.png`;
            await page.screenshot({ path: folder + "/" + filename });
            row.screenshot = filename;
          }
          row.status = "passed";
        } catch (error) {
          row.error = String(error.stack || error).slice(0, 2200);
          if (engineName !== "webkit") {
            row.screenshot = `failure-${report.rows.length}-${profile.id}.png`;
            await page
              .screenshot({ path: folder + "/" + row.screenshot })
              .catch(() => {
                row.screenshot = null;
              });
          }
        }
        report.rows.push(row);
        await save();
      }
      // Native section clicks remain open without document navigation or repeated visibility changes.
      await page.goto(server.base + "/inventory/?pack=demo%3Atraining-pack");
      await ready(page, "/inventory/");
      const mobile =
        (await page.locator("html").getAttribute("data-sidebar-mobile")) ===
        "true";
      if (
        !mobile &&
        (await page
          .getByRole("button", { name: "Expand menu", exact: true })
          .count())
      )
        await page
          .getByRole("button", { name: "Expand menu", exact: true })
          .click();
      if (mobile) {
        await probe(
          page,
          ".sidebar-dialog",
          { anchorSelector: "main", allowOpening: true },
          () => page.getByRole("button", { name: "Menu", exact: true }).click(),
        );
      }
      const branch = page.locator('[data-sidebar-branch="maps"]');
      if (!(await branch.evaluate((e) => e.open)))
        await probe(
          page,
          '[data-sidebar-branch="maps"]',
          { allowOpening: true },
          () => branch.locator(":scope > summary").click(),
        );
      else await probe(page, '[data-sidebar-branch="maps"]');
      if (mobile) {
        await page.keyboard.press("Escape");
        await page.waitForFunction(
          () => !document.querySelector(".sidebar-dialog").open,
        );
      }
      const documents = [];
      page.on("request", (r) => {
        if (r.isNavigationRequest() && r.frame() === page.mainFrame())
          documents.push(r.url());
      });
      if (mobile) {
        await page.getByRole("button", { name: "Menu", exact: true }).click();
        await page.waitForFunction(
          () => document.querySelector(".sidebar-dialog").open,
        );
      }
      const weapons = page.locator('[data-sidebar-section="weapons"] > a');
      const expected = new URL(
        featureURL(features.find((f) => f.id === "dmz-weapons")),
        server.base,
      );
      expected.searchParams.set("pack", "demo:training-pack");
      documents.length = 0;
      const stopPaint =
        engineName === "chromium" ? await paintCapture(page) : null;
      await weapons.click();
      await page.waitForURL((u) => u.pathname === "/armory/");
      await ready(page, "/armory/");
      await page.waitForSelector(
        'main[data-armory-ready="true"][data-armory-busy="false"]',
      );
      await probe(page, "#weapon-picker", {
        anchorSelector: "[data-weapon-card]",
      });
      if (stopPaint) {
        const captured = await stopPaint(),
          metrics = [];
        assert.equal(
          captured.dropped,
          0,
          "Weapons paint evidence must not silently truncate",
        );
        for (const [index, png] of captured.frames.entries()) {
          await writeFile(
            `${folder}/weapons-${profile.id}-paint-${index}.png`,
            Buffer.from(png, "base64"),
          );
          metrics.push(await paintMetrics(page, png));
        }
        const issues = paintIssues(metrics, profile.theme);
        assert(
          paintIssues(
            metrics,
            profile.theme === "dark" ? "light" : "dark",
          ).includes("opposite-theme-frame"),
          "Actual themed navigation captures must reject the opposite expectation",
        );
        report.actions.push({
          kind: "weapons-click-paints",
          profile: profile.id,
          frames: metrics.length,
          dropped: captured.dropped,
          metrics,
          issues,
        });
        assert.deepEqual(issues, [], "Weapons navigation paint");
      }
      assert.deepEqual(
        destinationIssues({
          expected: expected.href,
          actual: page.url(),
          documents,
        }),
        [],
      );
      await page.goBack();
      await ready(page, "/inventory/");
      assert.equal(
        new URL(page.url()).searchParams.get("pack"),
        "demo:training-pack",
      );
      await page.reload();
      await ready(page, "/inventory/");
      assert.equal(
        new URL(page.url()).searchParams.get("pack"),
        "demo:training-pack",
      );
      const expectedHash = new URL(page.url());
      expectedHash.hash = "main";
      documents.length = 0;
      await page.locator(".skip-link").focus();
      await page.keyboard.press("Enter");
      await page.waitForURL((u) => u.hash === "#main");
      assert.deepEqual(
        destinationIssues({
          expected: expectedHash.href,
          actual: page.url(),
          documents,
          hashOnly: true,
        }),
        [],
      );
      report.actions.push({
        kind: "real-keyboard-hash",
        profile: profile.id,
        documents: documents.length,
      });
      report.actions.push({
        kind: "real-navigation-back-reload",
        profile: profile.id,
        documents: documents.map((u) => new URL(u).pathname),
      });
      await page.goto(server.base + "/map/");
      currentStage = "map-marker-hit-test";
      await ready(page, "/map/");
      // This journey tests a real individual marker's pointer/popup continuity.
      // Explicitly select that display mode; grouped-mode behavior has its own
      // source-identity, selection and layout acceptance in feature125.
      await page.locator("#group-nearby-markers").evaluate((input) => {
        if (input.checked) {
          input.checked = false;
          input.dispatchEvent(new Event("change"));
        }
      });
      await page.waitForFunction(
        () =>
          document.querySelectorAll("[data-display-group]").length === 0 &&
          document.querySelectorAll('[data-source-id="official"]').length ===
            931,
      );
      await page
        .locator(".leaflet-container")
        .evaluate((e) => e.scrollIntoView({ block: "center" }));
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      const markerPoint = await page
        .locator(".leaflet-marker-icon[tabindex]")
        .evaluateAll(
          (nodes) =>
            nodes
              .map((e, index) => {
                const r = e.getBoundingClientRect(),
                  x = r.x + r.width / 2,
                  y = r.y + r.height / 2;
                return {
                  index,
                  x,
                  y,
                  hit:
                    x > 0 &&
                    y > 0 &&
                    x < innerWidth &&
                    y < innerHeight &&
                    e.contains(document.elementFromPoint(x, y)),
                };
              })
              .filter((r) => r.hit)
              .sort(
                (a, b) =>
                  Math.abs(a.x - innerWidth / 2) +
                  Math.abs(a.y - innerHeight / 2) -
                  Math.abs(b.x - innerWidth / 2) -
                  Math.abs(b.y - innerHeight / 2),
              )[0],
        );
      assert.notEqual(
        markerPoint,
        undefined,
        "A real pointer-hit-testable synthetic marker exists",
      );
      // Click the actual visible map point. Locator auto-scrolling can move a
      // dense map under Firefox and put a different icon over the chosen node.
      await page.mouse.move(markerPoint.x, markerPoint.y);
      const pointedTitle = await page.evaluate(
        ({ x, y }) =>
          document
            .elementFromPoint(x, y)
            ?.closest(".leaflet-marker-icon[tabindex]")
            ?.getAttribute("title"),
        markerPoint,
      );
      assert(pointedTitle?.startsWith("SYNTHETIC sidebar location "));
      await probe(
        page,
        ".map-marker-popup",
        { anchor: false, allowOpening: true },
        () => page.mouse.click(markerPoint.x, markerPoint.y),
      );
      assert.equal(
        await page
          .locator(".map-marker-popup .marker-popup-title")
          .textContent(),
        pointedTitle,
        "The real pointer opens details for the marker under it",
      );
      await page.locator(".marker-popup-details").focus();
      await page.evaluate(() => {
        window.__visualSelectedNode =
          document.querySelector(".map-marker-popup");
      });
      for (const width of [profile.width <= 896 ? 1440 : 390, profile.width]) {
        await probe(
          page,
          ".map-marker-popup",
          { anchor: false, scenario: "selected-marker-resize" },
          async () => {
            await page.setViewportSize({ width, height: profile.height });
            await page
              .locator(".leaflet-container")
              .evaluate((e) => e.scrollIntoView({ block: "center" }));
          },
        );
        assert(
          await page.evaluate(
            () =>
              window.__visualSelectedNode ===
              document.querySelector(".map-marker-popup"),
          ),
          "Resize retains original selection controls",
        );
        assert(
          await page
            .locator(".marker-popup-details")
            .evaluate((e) => document.activeElement === e),
          "Resize retains selection focus",
        );
        const bounds = await page.locator(".leaflet-popup").evaluate((e) => {
          const r = e.getBoundingClientRect(),
            v = document
              .querySelector(".leaflet-container")
              .getBoundingClientRect();
          return {
            left: r.left,
            right: r.right,
            limitLeft: v.left,
            limitRight: v.right,
          };
        });
        assert(
          bounds.left >= bounds.limitLeft - 1 &&
            bounds.right <= bounds.limitRight + 1,
          JSON.stringify(bounds),
        );
      }
      assert.deepEqual(media.unhandledAssets, []);
      health();
      report.completedProfiles.push(profile.id);
      await save();
      console.log(
        `${profile.id}: ${targets.length} screens and interaction checks passed`,
      );
    } finally {
      await context.close();
    }
  }
  // Native links stay available with JavaScript disabled; this does not read a user's profile.
  {
    const context = await browser.newContext({
        viewport: { width: 390, height: 900 },
        javaScriptEnabled: false,
      }),
      page = await context.newPage();
    await page.goto(server.base + "/inventory/");
    await page.locator('label[for="sidebar-native-toggle"]').click();
    const link = page.locator('[data-feature-id="home"]');
    assert(await link.isVisible());
    await link.click();
    assert.equal(new URL(page.url()).pathname, "/");
    report.actions.push({ kind: "native-no-js-mobile-link", passed: true });
    await context.close();
  }
  health();
  server.assertAlive();
  report.status =
    report.rows.every((r) => r.status === "passed") &&
    report.staticIssues.length === 0
      ? "passed"
      : "failed";
  await save();
  assert.equal(report.status, "passed", "See local visual report failures");
  console.log(
    JSON.stringify({
      scope: report.mode,
      engine: engineName,
      targets: targets.length,
      profiles: profiles.length,
      totals: report.plannedTotals,
      fullNotRun: report.fullTotals.notRun,
      report: folder + "/report.json",
    }),
  );
} catch (error) {
  failure = error;
  report.status = "failed";
  report.error = String(error.stack || error).slice(0, 3000);
  report.failureContext = { profile: currentProfile, stage: currentStage };
  throw error;
} finally {
  await finalizeVisualEvidence({
    priorError: failure,
    writeEvidence: async () => {
      await save();
      await writeFile(
        folder + "/index.md",
        `# Visual review

Status: ${report.status}. ${report.scope}

${report.rows.map((r) => `- ${r.profile} ${r.href}: ${r.status}${r.screenshot ? ` · [screenshot](${r.screenshot})` : ""}${r.error ? ` · ${r.error.split("\n")[0]}` : ""}`).join("\n")}
`,
      );
    },
    closeBrowser: () => browser?.close(),
    stopServer: () => server.stop(failure),
  });
}
