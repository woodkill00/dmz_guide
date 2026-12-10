import test from "node:test";
import assert from "node:assert/strict";
import { readWeaponAcquisition } from "../../src/content/weapon-acquisition.mjs";
import { readWeaponIntel } from "../../src/content/weapon-intel.mjs";
import { readWeaponCamos } from "../../src/content/weapon-camos.mjs";
import {
  progressCatalog,
  parseProgressCatalog,
  editCamoCompletion,
  camoStates,
} from "../../src/domain/camo-progress.mjs";
import { emptyArmory } from "../../src/domain/armory-workspace.mjs";
import { editAcquisition } from "../../src/domain/weapon-acquisition.mjs";
import { loadFixturePack } from "../helpers/catalog.mjs";

test("Reloaded weapons join the selector, reference, catalog and full source-backed camo roster", async () => {
  const acquisition = await readWeaponAcquisition(),
    intel = await readWeaponIntel(),
    camos = await readWeaponCamos();
  const pack = loadFixturePack("official-starter");
  for (const [id, category] of [
    ["jak-12", "shotgun"],
    ["zlr-talonhawk", "melee"],
  ]) {
    assert.equal(acquisition.weapons.filter((w) => w.id === id).length, 1);
    assert.equal(intel.weapons.find((w) => w.id === id).category, category);
    assert.equal(pack.items.find((w) => w.id === "mw4:" + id).kind, "weapon");
    assert.equal(camos.weapons.find((w) => w.id === id).rows.length, 25);
    assert.equal(
      Object.hasOwn(intel.communityStats, id),
      false,
      "No untested damage invented",
    );
  }
  assert.equal(
    intel.weapons.find((w) => w.id === "jak-12").official.rpm.value,
    323,
  );
  assert.equal(
    intel.weapons.find((w) => w.id === "zlr-talonhawk").official.rpm.value,
    null,
  );
  assert(
    acquisition.blueprints.some(
      (b) => b.weapon === "jak-12" && b.name === "Blixem",
    ),
  );
});

test("Historical35-weapon metadata and saved manual/camo progress survive the37-weapon roster", async () => {
  const catalog = progressCatalog(await readWeaponCamos());
  const old = {
    ...catalog,
    weapons: catalog.weapons.filter(
      (w) => !["jak-12", "zlr-talonhawk"].includes(w.id),
    ),
  };
  assert.equal(parseProgressCatalog(JSON.stringify(old)).weapons.length, 35);
  assert.equal(
    parseProgressCatalog(JSON.stringify(catalog)).weapons.length,
    37,
  );
  assert.throws(() =>
    parseProgressCatalog(
      JSON.stringify({ ...catalog, weapons: catalog.weapons.slice(0, 36) }),
    ),
  );
  let workspace = editAcquisition(emptyArmory(), "han-86", {
    kind: "count",
    value: 2,
  });
  const row = old.weapons.find((w) => w.id === "han-86").rows[0];
  workspace = editCamoCompletion(workspace, old, "han-86", row.id, true);
  const before = JSON.stringify(workspace);
  assert.equal(camoStates(catalog, workspace, "han-86")[row.id], "completed");
  assert.equal(workspace.acquisition["han-86"].manualExtractions, 2);
  assert.equal(workspace.acquisition["jak-12"], undefined);
  assert.equal(JSON.stringify(workspace), before);
});
