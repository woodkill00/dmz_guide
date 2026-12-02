import test from "node:test";
import assert from "node:assert/strict";
import { features } from "../../src/ui/feature-registry.mjs";
import {
  sidebarModel,
  readSidebarBranches,
  readSidebarHandoff,
} from "../../src/domain/sidebar-navigation.mjs";
import { renderMainNavigation } from "../../src/ui/site-navigation.mjs";
test("120 model accounts for every feature exactly once and rejects unknown identities", () => {
  const m = sidebarModel();
  assert.equal(m.sections.length, 7);
  assert.deepEqual([...m.covered].sort(), features.map((f) => f.id).sort());
  assert.throws(
    () =>
      sidebarModel([
        ...features,
        { id: "unassigned", kind: "guide", path: "/x/" },
      ]),
    /Unassigned/,
  );
  assert.throws(() => sidebarModel([...features, features[0]]), /Duplicate/);
});
test("120 branch preferences are bounded, unique and validated", () => {
  assert.deepEqual(readSidebarBranches(null), []);
  assert.deepEqual(
    readSidebarBranches(JSON.stringify({ version: 1, openSections: ["maps"] })),
    ["maps"],
  );
  for (const x of [
    "{",
    JSON.stringify({ version: 1, openSections: ["no-such-branch"] }),
    JSON.stringify({ version: 1, openSections: ["maps", "maps"] }),
  ])
    assert.throws(() => readSidebarBranches(x));
});
test("120 sidebar retains root controls and primary routes while map tools stay contextual", () => {
  const html = renderMainNavigation({
    page: "inventory",
    packId: "official:mw4-dmz-starter",
  });
  assert.match(html, /data-navigation-presentation="sidebar"/);
  assert.match(html, /data-sidebar-branch="track"/);
  assert.match(html, /data-feature-id="x01-printer-run"/);
  assert(!html.includes('data-feature-id="tool-layers"'));
  assert.match(html, /data-feature-id="map-workspace"/);
  assert.match(html, /data-feature-id="features"/);
  assert(!html.includes('role="menu"'));
  assert(html.includes("pack=official%3Amw4-dmz-starter"));
  assert.match(html, /data-sidebar-orders/);
  const map = renderMainNavigation({
    page: "x01-map",
    surface: "map",
    mapBase: "/map/",
  });
  assert(map.includes('href="/map/x01/"'));
});

test("120 malformed parent/alias/section configs cannot hide otherwise counted features", async () => {
  const { sidebarConfig } = await import("../../src/ui/sidebar-config.mjs");
  for (const mutate of [
    (c) => (c.groups[0].section = "typo"),
    (c) => c.sections.push(c.sections[0]),
    (c) => (c.sections[0].featureId = "missing"),
    (c) => (c.aliases.armory = "dmz-weapons"),
    (c) => (c.aliases["dmz-weapons"] = "missing"),
  ]) {
    const c = structuredClone(sidebarConfig);
    mutate(c);
    assert.throws(() => sidebarModel(features, c));
  }
});
test("120 actual public chapter sequence covers29pages without inventing custom-pack chapters", async () => {
  const { orderPageLinks } = await import(
    "../../src/domain/sidebar-orders.mjs"
  );
  assert.equal(
    orderPageLinks({ id: "official:mw4-dmz-starter", objectives: [] }).length,
    29,
  );
  assert.deepEqual(
    orderPageLinks({ id: "synthetic:custom", objectives: [] }),
    [],
  );
});

test("120 manager and contextual reader retain explicit active sections", () => {
  assert.match(
    renderMainNavigation({ page: "weapon-manager", surface: "manager" }),
    /data-sidebar-section="weapons" data-sidebar-active="true"/,
  );
  assert.match(
    renderMainNavigation({ page: "local" }),
    /data-sidebar-section="reference" data-sidebar-active="true"/,
  );
});

test("120 a branch edit preserves unrelated latest tab preferences", async () => {
  const { mergeSidebarBranch } = await import(
    "../../src/domain/sidebar-navigation.mjs"
  );
  assert.deepEqual(mergeSidebarBranch(["manage"], "maps", true), [
    "manage",
    "maps",
  ]);
  assert.deepEqual(mergeSidebarBranch(["manage", "maps"], "maps", false), [
    "manage",
  ]);
  assert.throws(() => mergeSidebarBranch(["unknown"], "maps", true));
});

test("120 global heading cannot shadow the legacy map-key heading selector", () => {
  const html = renderMainNavigation({ surface: "map", page: "hajin-map" });
  assert(html.includes('class="site-sidebar-heading"'));
  assert(!html.includes('class="sidebar-heading"'));
});

test("122 navigation handoff is bounded, destination-bound and rejects invalid view state", () => {
  const value = {
    version: 1,
    path: "/missions/?pack=test",
    openSections: ["weapons", "orders.hajin"],
    scrollTop: 120,
    ordersHeight: 800,
  };
  assert.deepEqual(
    readSidebarHandoff(JSON.stringify(value), value.path),
    value,
  );
  assert.equal(readSidebarHandoff(JSON.stringify(value), "/armory/"), null);
  assert.equal(readSidebarHandoff(null, value.path), null);
  for (const bad of [
    "{",
    "null",
    "x".repeat(8193),
    JSON.stringify({ ...value, extra: true }),
    ...[
      { version: 2 },
      { path: "//remote.test/" },
      { openSections: ["weapons", "unknown"] },
      { openSections: ["weapons", "weapons"] },
      { scrollTop: -1 },
      { scrollTop: 1.5 },
      { scrollTop: 1000000 },
      { ordersHeight: -1 },
      { ordersHeight: 20001 },
    ].map((p) => JSON.stringify({ ...value, ...p })),
  ])
    assert.throws(() => readSidebarHandoff(bad, value.path));
});

test("122 Maps exposes named destinations directly without a repeated Maps dropdown", () => {
  const maps = sidebarModel().sections.find((s) => s.id === "maps");
  const destinations = maps.groups.find((g) => g.id === "maps.maps");
  assert.equal(destinations.direct, true);
  assert.deepEqual(
    destinations.items.map((f) => f.id),
    ["hajin-map", "x01-map", "safe-runs", "loot-runs", "map-help"],
  );
  for (const surface of ["guide", "map"]) {
    const html = renderMainNavigation({
      page: "hajin-map",
      surface,
      mapBase: "/map/",
    });
    assert(!html.includes('data-sidebar-branch="maps.maps"'));
    for (const [id, label] of [
      ["hajin-map", "Hajin"],
      ["x01-map", "X01"],
      ["safe-runs", "Safe Run Map"],
      ["loot-runs", "Loot Run Map"],
    ])
      assert.match(
        html,
        new RegExp('data-feature-id="' + id + '"[^>]*>' + label + "</a>"),
      );
    assert.equal(
      (html.match(/aria-current="page"/g) || []).length,
      1,
      "Only the specific current destination is marked",
    );
  }
});
