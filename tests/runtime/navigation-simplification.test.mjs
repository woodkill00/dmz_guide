import test from "node:test";
import assert from "node:assert/strict";
import {
  sidebarModel,
  readSidebarBranches,
} from "../../src/domain/sidebar-navigation.mjs";
import { sidebarConfig } from "../../src/ui/sidebar-config.mjs";
import {
  features,
  featureURL,
  navigationConfig,
} from "../../src/ui/feature-registry.mjs";
import { renderMainNavigation } from "../../src/ui/site-navigation.mjs";
import { featurePages } from "../../src/ui/hub-page.mjs";
import { renderMapWorkspace } from "../../src/ui/navigation-page.mjs";
import { renderWorkspaceTools } from "../../src/ui/site-tools.mjs";
import destinations from "../../src/ui/map-destinations.json" with { type: "json" };

test("122 simplified global menus retain core destinations with bounded static links", () => {
  const model = sidebarModel(),
    section = (id) => model.sections.find((s) => s.id === id),
    ids = (id) => section(id).groups.flatMap((g) => g.items.map((f) => f.id));
  assert.deepEqual(ids("maps"), [
    "hajin-map",
    "x01-map",
    "safe-runs",
    "loot-runs",
    "map-help",
  ]);
  assert.deepEqual(ids("reference"), [
    "locations",
    "traits",
    "operators",
    "vehicles",
    "items",
    "keys",
    "guides",
  ]);
  assert.deepEqual(ids("orders"), ["story-missions", "progression"]);
  assert.deepEqual(ids("weapons"), ["weapon-camos"]);
  assert.deepEqual(
    section("track")
      .groups.find((g) => g.id === "track.collection")
      .items.map((f) => f.id),
    [
      "inventory",
      "track-items",
      "quick-collect",
      "needed",
      "upgrades",
      "boss-checklist",
    ],
  );
  assert(ids("track").includes("run-plan"));
  assert(ids("manage").includes("map-workspace"));
  assert.equal(
    model.sections.flatMap((s) => s.groups.flatMap((g) => g.items)).length,
    41,
  );
  assert.equal(model.covered.size, 102);
  assert.equal(ids("manage").filter((id) => id === "source-updates").length, 1);
  for (const legacy of [
    "maps.workspace",
    "maps.map-tools",
    "maps.routing",
    "track.collection",
    "track.bosses-sessions",
    "orders.orders",
  ])
    assert.deepEqual(
      readSidebarBranches(
        JSON.stringify({ version: 1, openSections: [legacy] }),
      ),
      [legacy],
    );
});

test("122 canonical directory retains every map target and historical alias search terms", () => {
  const body = featurePages().find((p) => p.page === "features").body;
  const cards = [...body.matchAll(/data-feature-card/g)];
  assert.equal(cards.length, 95);
  assert(body.includes('href="/sources/updates/"'));
  for (const [id] of [...destinations.tools, ...destinations.planner]) {
    const f = features.find(
      (f) => f.id === (id === "boss-checklist" ? id : "tool-" + id),
    );
    assert(body.includes('data-feature-id="' + f.id + '"'));
    assert(body.includes('href="' + featureURL(f) + '"'));
  }
  for (const alias of Object.keys(sidebarConfig.aliases)) {
    assert(!body.includes('data-feature-id="' + alias + '"'));
    assert(
      body
        .replaceAll("&amp;", "&")
        .toLowerCase()
        .includes(features.find((f) => f.id === alias).label.toLowerCase()),
    );
  }
  assert(body.includes(">Map administration"));
});

test("122 administration and Workspace utility are concise and preserve safe generated links", () => {
  const admin = renderMapWorkspace();
  assert(admin.includes("Map administration"));
  for (const id of [
    "tool-health",
    "tool-updates",
    "tool-roads",
    "tool-backups",
    "tool-icons",
  ]) {
    assert(admin.includes('data-feature-id="' + id + '"'));
    assert(
      admin.includes(
        'href="' + featureURL(features.find((f) => f.id === id)) + '"',
      ),
    );
  }
  assert(admin.includes("npm run local"));
  assert(!admin.includes('href="/map/safes.html"'));
  const footer = renderWorkspaceTools();
  assert(!footer.includes("Maps and runs"));
  assert(!footer.includes('data-workspace-feature="home"'));
  assert(!footer.includes('data-workspace-feature="search"'));
  assert(footer.includes('data-workspace-feature="features"'));
  assert(footer.includes('data-workspace-feature="workspace-backup"'));
  assert(footer.includes("data-workspace-recent"));
});

test("122 sidebar and compatibility menus omit internal tool lists and keep Boss/directories", () => {
  const savedUI = process.env.DMZ_UI_VARIANT,
    savedNav = process.env.DMZ_NAVIGATION_VARIANT;
  try {
    for (const mode of ["sidebar", "modern", "legacy"]) {
      if (mode === "sidebar") {
        delete process.env.DMZ_UI_VARIANT;
        delete process.env.DMZ_NAVIGATION_VARIANT;
      } else {
        process.env.DMZ_UI_VARIANT = mode;
        process.env.DMZ_NAVIGATION_VARIANT = "legacy";
      }
      for (const surface of ["guide", "map", "help", "studio", "manager"]) {
        const html = renderMainNavigation({
          page: "inventory",
          surface,
          mapBase: "/map/",
          packId: "private:do-not-forward",
        });
        assert(!html.includes('data-feature-id="tool-layers"'));
        assert(html.includes('data-feature-id="boss-checklist"'));
        assert(html.includes('data-feature-id="features"'));
        for (const [id] of [
          ...destinations.tools,
          ...destinations.planner,
        ].filter(([id]) => id !== "boss-checklist"))
          assert(!html.includes('data-feature-id="tool-' + id + '"'));
      }
    }
  } finally {
    if (savedUI === undefined) delete process.env.DMZ_UI_VARIANT;
    else process.env.DMZ_UI_VARIANT = savedUI;
    if (savedNav === undefined) delete process.env.DMZ_NAVIGATION_VARIANT;
    else process.env.DMZ_NAVIGATION_VARIANT = savedNav;
  }
});
import { renderMapToolDirectory } from "../../src/ui/map-tool-directory.mjs";

test("Help retains all authored tool destinations outside the global menu", () => {
  const ids = [...destinations.tools, ...destinations.planner].map(
    ([id]) => id,
  );
  for (const mapBase of ["/", "/map/"]) {
    const html = renderMapToolDirectory({ mapBase });
    assert(html.includes("<details data-map-tool-directory>"));
    assert(!html.includes("data-map-tool-directory open"));
    assert.deepEqual(
      [...html.matchAll(/data-map-tool="([^"]+)"/g)].map((match) => match[1]),
      ids,
    );
    for (const id of ids)
      assert(html.includes(`href="${mapBase}?tool=${id}"`), id);
    assert(!html.includes("pack="));
  }
});
