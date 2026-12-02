import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import {
  resolveWeaponEntry,
  weaponSections,
} from "../../src/domain/weapon-routes.mjs";
const source = await readFile(
  new URL("../../src/client/shell-preferences.js", import.meta.url),
  "utf8",
);
function boot(theme, layout, blocked = false, location, menu = {}) {
  const html = { dataset: {} },
    reads = [];
  const sandbox = {
    ...(location ? { location } : {}),
    document: {
      documentElement: html,
      querySelector: (selector) =>
        selector.startsWith(".site-nav") ? menu.nav || null : null,
      addEventListener() {},
    },
    localStorage: {
      getItem(key) {
        reads.push(key);
        if (blocked) throw Error("blocked");
        return key === "dmz-theme"
          ? theme
          : key === "dmz-layout-109"
            ? layout
            : (menu.tree ?? null);
      },
      setItem() {
        throw Error("Bootstrap must not write");
      },
    },
    sessionStorage: {
      getItem: (key) =>
        key === "dmz-sidebar-navigation-v1"
          ? (menu.handoff ?? null)
          : (menu.scroll ?? null),
    },
    matchMedia: () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
    }),
    TextEncoder,
    MutationObserver: class {
      observe() {}
      disconnect() {}
    },
  };
  vm.runInNewContext(source, sandbox, { timeout: 1000 });
  assert.deepEqual(reads, [
    "dmz-theme",
    "dmz-layout-109",
    "dmz-navigation-tree-v1",
  ]);
  return html.dataset;
}
test("122 prepaint restores only existing valid theme/layout, without writes", () => {
  assert.deepEqual(
    boot("light", JSON.stringify({ version: 1, navigationCollapsed: true })),
    { theme: "light", sidebarCollapsed: "true" },
  );
  assert.deepEqual(boot(null, null), {
    theme: "dark",
    sidebarCollapsed: "false",
  });
  for (const raw of [
    "{",
    "x".repeat(1025),
    "null",
    JSON.stringify({ version: 2, navigationCollapsed: true }),
    JSON.stringify({ version: 1, navigationCollapsed: true, extra: true }),
    JSON.stringify({ version: 1, navigationCollapsed: "true" }),
  ])
    assert.equal(boot("other", raw).sidebarCollapsed, "false");
  assert.deepEqual(boot("light", null, true), {
    theme: "dark",
    sidebarCollapsed: "false",
  });
});

test("122 weapon prepaint panel agrees with the existing route owner", () => {
  for (const hash of [
    "",
    ...Object.keys(weaponSections),
    "camo:military-1",
    "camo-sources",
    "gunsmith",
    "codmunity-data",
    "attachments",
    "patch-history",
    "weapon-intel",
    "attachment-optic",
    "unknown",
  ]) {
    const url = new URL(
      "https://example.test/armory/m4/" + (hash ? "#" + hash : ""),
    );
    assert.equal(
      boot("dark", null, false, url).weaponSection,
      resolveWeaponEntry(url.href, ["m4"]).section,
      hash,
    );
  }
});
test("122 head owners load a finite external bootstrap before styles/modules", async () => {
  for (const name of [
    "src/ui/render.mjs",
    "src/ui/studio-page.mjs",
    "src/ui/weapon-manager-page.mjs",
    "src/ui/page-editor-page.mjs",
    "scripts/author-preview.mjs",
    "scripts/page-editor-preview.mjs",
  ]) {
    const text = await readFile(
      new URL("../../" + name, import.meta.url),
      "utf8",
    );
    const script = text.indexOf(
      '<script src="/assets/src/client/shell-preferences.js"></script>',
    );
    assert(script >= 0, name);
    assert(script < text.indexOf('<link rel="stylesheet"'), name);
  }
  const assets = JSON.parse(
    await readFile(
      new URL("../../src/ui/site-tools-assets.json", import.meta.url),
      "utf8",
    ),
  );
  assert(assets.includes("src/client/shell-preferences.js"));
  assert(assets.includes("src/ui/navigation-shell.css"));
  assert(!assets.includes("src/storage/store.mjs"));
});

test("122 sidebar prepaint validates branches and restores view state without writes", () => {
  const run = (tree, scroll = "120") => {
    const branches = ["track", "weapons"].map((id) => ({
      dataset: { sidebarBranch: id },
      open: false,
    }));
    const input = { parentElement: { hidden: true }, disabled: false };
    const scroller = { scrollTop: 0 };
    const nav = {
      dataset: { sidebarBranches: "track,weapons" },
      querySelectorAll: () => branches,
      querySelector: (selector) =>
        selector === "[data-sidebar-filter]" ? input : scroller,
    };
    boot(null, null, false, undefined, { nav, tree, scroll });
    return { branches, input, scroller };
  };
  const valid = run(JSON.stringify({ version: 1, openSections: ["track"] }));
  assert.deepEqual(
    valid.branches.map((d) => d.open),
    [true, false],
  );
  assert.equal(valid.input.parentElement.hidden, false);
  assert.equal(valid.input.disabled, true);
  assert.equal(valid.scroller.scrollTop, 120);
  for (const tree of [
    "{",
    "null",
    "x".repeat(8193),
    JSON.stringify({ version: 1, openSections: ["track", "unknown"] }),
    JSON.stringify({ version: 1, openSections: ["track", "track"] }),
    JSON.stringify({ version: 2, openSections: ["track"] }),
    JSON.stringify({ version: 1, openSections: ["track"], extra: true }),
  ])
    assert.deepEqual(
      run(tree).branches.map((d) => d.open),
      [false, false],
    );
  for (const raw of ["-1", "NaN", "Infinity", "1000000", "1.2", "{}"])
    assert.equal(run(null, raw).scroller.scrollTop, 0);
});

test("122 prepaint handoff preserves actual disclosures instead of incoming auto-open", () => {
  const run = (override) => {
    const branches = ["track", "weapons"].map((id) => ({
      dataset: { sidebarBranch: id },
      open: id === "track",
    }));
    const scroll = { scrollTop: 0 },
      input = { parentElement: { hidden: true } };
    const nav = {
      dataset: { sidebarBranches: "track,weapons" },
      querySelectorAll: () => branches,
      querySelector: (selector) =>
        selector === "[data-sidebar-filter]"
          ? input
          : selector === "[data-sidebar-orders]"
            ? null
            : scroll,
    };
    const path = "/planner/";
    const handoff = JSON.stringify({
      version: 1,
      path,
      openSections: ["weapons"],
      scrollTop: 120,
      ordersHeight: 0,
      ...override,
    });
    boot(null, null, false, new URL("https://example.test" + path), {
      nav,
      handoff,
    });
    return { open: branches.map((d) => d.open), scroll: scroll.scrollTop };
  };
  assert.deepEqual(run({}), { open: [false, true], scroll: 120 });
  for (const override of [
    { path: "/other/" },
    { openSections: ["unknown"] },
    { scrollTop: -1 },
    { ordersHeight: 20001 },
    { extra: true },
  ])
    assert.deepEqual(run(override), { open: [true, false], scroll: 0 });
});
