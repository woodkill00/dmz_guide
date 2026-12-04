import { setUpgradeProgress } from "../../src/domain/upgrade-progress.mjs";
import { matchesCollectionSearch } from "../../src/domain/collection-contributors.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { collectionFixture } from "../helpers/collection-needs.mjs";
import { newProfile } from "../../src/domain/profile.mjs";
import { collectionBudget } from "../../src/domain/collection-budget.mjs";
import { upgradeBudget } from "../../src/domain/upgrade-budget.mjs";
import { collectionContributorRefs } from "../../src/domain/collection-contributors.mjs";
const setup = () => {
  const pack = collectionFixture();
  const mission = {
    ...structuredClone(pack.objectives[0]),
    id: "craft:mission",
    name: "Fictional mission",
    track: "dmz-order",
  };
  delete mission.upgrade;
  mission.requirements[0].quantity = 2;
  pack.objectives.push(mission);
  const profile = newProfile(pack);
  profile.spoilers = true;
  for (const item of pack.items) profile.inventory[item.id] = 0;
  profile.buildTargets = { "craft:output": 3 };
  return { pack, profile };
};
const row = (m, id) => m.items.find((r) => r.id === `craft:${id}`);
test("125 unified collection shares output/intermediate stock and batches across upgrade, mission and extra build goals", () => {
  const { pack, profile } = setup();
  Object.assign(profile.inventory, {
    "craft:output": 4,
    "craft:part": 1,
    "craft:wire": 2,
    "craft:tool": 1,
  });
  profile.reserves["craft:wire"] = 1;
  const before = structuredClone(profile),
    model = collectionBudget(pack, profile, { includeBuildTargets: true });
  assert.equal(row(model, "output").missing, 4);
  assert.equal(row(model, "part").required, 4);
  assert.equal(row(model, "part").missing, 3);
  assert.equal(row(model, "wire").required, 9);
  assert.equal(row(model, "wire").missing, 8);
  assert.equal(row(model, "tool").required, 1);
  assert.equal(row(model, "tool").missing, 0);
  assert.deepEqual(profile, before);
  assert.equal(
    row(collectionBudget(pack, profile), "output").missing,
    1,
    "legacy scope stays separate",
  );
  assert.equal(model.scope, "all-goals");
  assert.equal(model.additionalTargets, 1);
});
test("125 owned finished targets do not cancel additional builds or spend reserved ingredients", () => {
  const { pack, profile } = setup();
  pack.objectives = [];
  profile.inventory["craft:output"] = 100;
  profile.reserves["craft:output"] = 10;
  profile.inventory["craft:part"] = 1;
  profile.inventory["craft:wire"] = 4;
  profile.reserves["craft:wire"] = 2;
  const model = collectionBudget(pack, profile, { includeBuildTargets: true });
  assert.equal(row(model, "output").missing, 3);
  assert.equal(row(model, "part").missing, 3);
  assert.equal(row(model, "wire").required, 9);
  assert.equal(row(model, "wire").missing, 7);
});
test("125 ambiguous and unknown recipe requirements cannot certify complete coverage", () => {
  const { pack, profile } = setup();
  pack.recipes.push({
    ...structuredClone(pack.recipes[0]),
    id: "craft:alternative",
  });
  let m = collectionBudget(pack, profile, { includeBuildTargets: true });
  assert.equal(row(m, "part").required, null);
  assert.equal(row(m, "part").partial, true);
  profile.routes["craft:output"] = "craft:output-recipe";
  m = collectionBudget(pack, profile, { includeBuildTargets: true });
  assert.equal(row(m, "part").required, 8);
  delete profile.inventory["craft:wire"];
  m = collectionBudget(pack, profile, { includeBuildTargets: true });
  assert.equal(row(m, "wire").held, null);
  assert.equal(row(m, "wire").partial, true);
  profile.contentVersion = "old";
  assert.equal(
    collectionBudget(pack, profile, { includeBuildTargets: true }).status,
    "blocked",
  );
});
test("125 contributors use typed identities, never matching names, and omit protected or missing owners", () => {
  const { pack, profile } = setup();
  pack.recipes[0].name = pack.objectives[0].name;
  const m = collectionBudget(pack, profile, { includeBuildTargets: true }),
    part = row(m, "part");
  assert.ok(
    part.contributorRefs.some(
      (r) => r.kind === "recipe" && r.id === "craft:output-recipe",
    ),
  );
  const direct = row(upgradeBudget(pack, profile), "output");
  assert.equal(direct.contributorRefs[0].id, "craft:upgrade");
  const refs = collectionContributorRefs(pack, profile, [
    { kind: "objective", id: "craft:upgrade" },
    { kind: "recipe", id: "craft:output-recipe" },
    { kind: "objective", id: "missing" },
  ]);
  assert.equal(refs.length, 2);
  assert.notEqual(refs[0].href, refs[1].href);
  assert.equal(refs[0].name, refs[1].name);
  pack.objectives[0].spoiler = true;
  profile.spoilers = false;
  assert.equal(
    collectionContributorRefs(pack, profile, [
      { kind: "objective", id: "craft:upgrade" },
    ]).length,
    0,
  );
});

test("125 carried X01 recipes never consume stash forecast stock", () => {
  const { pack, profile } = setup();
  pack.recipes[0].eligibility = "carried";
  const m = collectionBudget(pack, profile, { includeBuildTargets: true });
  assert.equal(row(m, "output").missing, 8);
  assert.equal(row(m, "part"), undefined);
  assert.equal(row(m, "wire"), undefined);
});

test("125 completed requirements disappear while additional targets and independent scopes survive", () => {
  const { pack, profile } = setup();
  let p = setUpgradeProgress(pack, profile, "craft:upgrade", {
    completion: "completed",
  });
  p.completion["craft:mission"] = "completed";
  p.inventory["craft:output"] = 100;
  const m = collectionBudget(pack, p, { includeBuildTargets: true });
  assert.equal(row(m, "output").missing, 3);
  assert.equal(
    row(m, "output").contributorRefs.some((r) => r.kind === "objective"),
    false,
  );
  assert.equal(collectionBudget(pack, p).items.length, 0);
});
test("125 consumed and retained tool demands share stock without multiplying retained tools by batches", () => {
  const { pack, profile } = setup();
  pack.objectives[1].requirements.push({
    ...pack.objectives[1].requirements[0],
    itemId: "craft:tool",
    quantity: 2,
  });
  profile.inventory["craft:tool"] = 3;
  const m = collectionBudget(pack, profile, { includeBuildTargets: true });
  assert.equal(row(m, "tool").required, 3);
  assert.equal(row(m, "tool").missing, 0);
});
test("125 printing and direct rows search the same typed contributor labels", () => {
  const r = {
    name: "Fictional wire",
    contributorRefs: [{ name: "Fictional printer" }],
  };
  assert.equal(matchesCollectionSearch(r, " PRINTER "), true);
  assert.equal(matchesCollectionSearch(r, "absent"), false);
});

test("125 unavailable saved build targets qualify overall scope without inventing demand or exposing names", () => {
  const { pack, profile } = setup();
  profile.buildTargets["retired:item"] = 2;
  const m = collectionBudget(pack, profile, { includeBuildTargets: true });
  assert.equal(m.unavailableTargets, true);
  assert.equal(m.partial, true);
  assert.equal(m.additionalTargets, 1);
  assert.equal(
    m.items.some((r) => r.id === "retired:item"),
    false,
  );
});
