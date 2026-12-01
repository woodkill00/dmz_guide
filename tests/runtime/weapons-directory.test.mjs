import test from "node:test";
import assert from "node:assert/strict";
import { featureURL, features } from "../../src/ui/feature-registry.mjs";
import {
  renderMainNavigation,
  renderBreadcrumbs,
} from "../../src/ui/site-navigation.mjs";
import {
  canonicalWeaponHref,
  resolveWeaponEntry,
} from "../../src/domain/weapon-routes.mjs";
import { unifiedFeaturePages as camoPages } from "../../src/ui/weapon-camos-page.mjs";
import { unifiedFeaturePages as weaponPages } from "../../src/ui/armory-page.mjs";

test("121 R2/R7 menu has direct real Camos, no repeated or maintenance destinations", () => {
  const nav = renderMainNavigation({ page: "armory-workbench" });
  const weapons = nav
    .split('data-sidebar-section="weapons"')[1]
    .split('data-sidebar-section="reference"')[0];
  assert.equal((weapons.match(/href="\/armory\/"/g) || []).length, 1);
  assert(weapons.includes('href="/armory/camos/"'));
  assert(!weapons.includes("Weapon reference"));
  assert(!weapons.includes("Source updates"));
  assert(!weapons.includes('data-sidebar-branch="weapons.weapons"'));
  assert.equal(
    featureURL(features.find((f) => f.id === "weapon-camos")),
    "/armory/camos/",
  );
  const crumbs = renderBreadcrumbs("weapon-camos", "Weapon camo challenges");
  assert(crumbs.includes('href="/armory/">Weapons</a>'));
  assert(!crumbs.includes(">Reference</a>"));
});
test("121 delivery preserves the map boss window and its unsaved parent workspace", () => {
  const nav = renderMainNavigation({ surface: "map", page: "hajin-map" });
  const boss = nav.match(/<a[^>]*data-feature-id="boss-checklist"[^>]*>/)?.[0];
  assert(boss?.includes('target="_blank"'));
});
test("121 R3/R7 overview is never migrated away; legacy weapon camo links retain context", () => {
  const root = "/armory/camos/?pack=official%3Amw4-dmz-starter";
  assert.equal(canonicalWeaponHref(root, ["m4"]), root);
  assert.equal(
    resolveWeaponEntry("/armory/#camos", ["m4"]).href,
    "/armory/camos/",
  );
  assert.equal(
    canonicalWeaponHref("/armory/camos/m4/#gold", ["m4"]),
    "/armory/m4/#camo:gold",
  );
});
test("121 R1/R3/R5 generated root pages have distinct directory purposes", async () => {
  const [weapons, camos] = await Promise.all([weaponPages([]), camoPages()]);
  const hub = weapons.find((p) => p.path === "/armory/");
  assert(hub.body.includes("data-weapon-directory"));
  assert(!hub.body.includes("Selected: Han"));
  assert(!hub.body.includes('data-selected-weapon="han-86"'));
  assert(!hub.body.includes('href="/armory/updates/"'));
  const overview = camos.find((p) => p.path === "/armory/camos/");
  assert(overview.body.includes('id="camo-overview"'));
  assert(!overview.compatibilityFor);
  assert(overview.scripts.some((s) => s.endsWith("/camo-overview.mjs")));
  const retired = weapons.find((p) => p.path === "/armory/updates/");
  assert.equal(retired.compatibilityFor, "/armory/");
  assert(!retired.body.includes("weapons:check"));
});
