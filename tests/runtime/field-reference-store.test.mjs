import test from "node:test";
import assert from "node:assert/strict";
import {
  newReferenceState,
  validateReferenceState,
  resolveBuildReference,
  buildReference,
  effectiveRulesVersion,
  activeCraftTargets,
} from "../../src/domain/field-reference-state.mjs";
const scope = {
  catalogId: "dmz:reference",
  packId: "demo:pack",
  rulesetVersion: "1",
};
test("orphaned plans retain saved targets and duplicate intent links enter demand once", () => {
  const state = newReferenceState(scope),
    intentId = crypto.randomUUID(),
    target = {
      intentId,
      itemId: "demo:item",
      additionalQuantity: 2,
      selectedRecipeId: "demo:recipe",
      printerScope: "fob",
      priority: 0,
    };
  state.planAttachments = [
    {
      planId: "old.plan",
      packId: scope.packId,
      contentVersion: "1",
      buildRef: null,
      craftTargets: [target],
    },
    {
      planId: "other-plan",
      packId: scope.packId,
      contentVersion: "1",
      buildRef: null,
      craftTargets: [{ ...target }],
    },
  ];
  const pack = {
      id: scope.packId,
      contentVersion: "1",
      items: [{ id: "demo:item" }],
      recipes: [{ id: "demo:recipe", output: { itemId: "demo:item" } }],
    },
    plans = {
      packId: scope.packId,
      contentVersion: "1",
      plans: [{ id: "old.plan" }, { id: "other-plan" }],
    };
  const before = JSON.stringify(state);
  assert.equal(activeCraftTargets(state, plans, pack).length, 1);
  pack.contentVersion = "2";
  assert.equal(
    activeCraftTargets(state, plans, pack).length,
    0,
    "stale parent content cannot activate demand against current recipes",
  );
  pack.contentVersion = "1";
  pack.recipes[0].eligibility = "carried";
  assert.equal(
    activeCraftTargets(state, plans, pack).length,
    0,
    "carried recipe cannot enter FOB demand",
  );
  delete pack.recipes[0].eligibility;
  plans.plans = [];
  assert.equal(activeCraftTargets(state, plans, pack).length, 0);
  assert.equal(JSON.stringify(state), before);
});
test("new reference state has strict bounded isolated schema and preserves legacy plan identifiers", () => {
  const state = newReferenceState(scope);
  validateReferenceState(state);
  state.planAttachments = [
    {
      planId: "old-import.plan",
      packId: scope.packId,
      contentVersion: "1",
      buildRef: null,
      craftTargets: [],
    },
  ];
  validateReferenceState(state);
  for (const change of [
    (s) => (s.revision = -1),
    (s) => (s.inventory = {}),
    (s) => (s.skinOwnership = Array(4097).fill("demo:skin")),
    (s) => (s.builds = Array(51).fill({})),
  ]) {
    const s = structuredClone(state);
    change(s);
    assert.throws(() => validateReferenceState(s));
  }
});
test("same-version source corrections and removed traits stale accepted builds without changing saved selections", async () => {
  const catalog = {
    catalogId: scope.catalogId,
    packId: scope.packId,
    rulesets: [
      {
        id: "demo:rules",
        version: "1",
        verification: "verified",
        points: 18,
        perTree: 9,
        prestigeSlots: 3,
        trees: ["Scout"],
      },
    ],
    records: [
      {
        id: "demo:a",
        type: "trait",
        trait: {
          rulesetId: "demo:rules",
          tree: "Scout",
          cost: 1,
          prerequisites: [],
          exclusive: [],
          slot: null,
        },
      },
    ],
  };
  const version = await effectiveRulesVersion(catalog, "demo:rules"),
    s = newReferenceState({ ...scope, rulesetVersion: version });
  s.builds = [
    {
      id: crypto.randomUUID(),
      name: "Saved",
      buildRevision: 1,
      rulesetId: "demo:rules",
      rulesetVersion: version,
      selections: ["demo:a"],
    },
  ];
  const ref = await buildReference(s, s.builds[0]),
    bytes = JSON.stringify(s);
  assert.equal(
    (await resolveBuildReference(s, ref, { catalog })).status,
    "exact",
  );
  catalog.records[0].trait.cost = 2;
  assert.equal(
    (await resolveBuildReference(s, ref, { catalog })).status,
    "changed",
  );
  catalog.records = [];
  assert.equal(
    (await resolveBuildReference(s, ref, { catalog })).status,
    "changed",
  );
  assert.equal(JSON.stringify(s), bytes);
});
test("accepted build links resolve exact/changed/missing/incompatible without rewriting selections", async () => {
  const s = newReferenceState(scope),
    build = {
      id: crypto.randomUUID(),
      name: "One",
      buildRevision: 1,
      rulesetId: "demo:rules",
      rulesetVersion: "1",
      selections: ["demo:a"],
    };
  s.builds = [build];
  const ref = await buildReference(s, build);
  const original = JSON.stringify(s);
  assert.equal((await resolveBuildReference(s, ref)).status, "exact");
  build.name = "Renamed";
  assert.equal((await resolveBuildReference(s, ref)).status, "exact");
  build.buildRevision++;
  assert.equal((await resolveBuildReference(s, ref)).status, "changed");
  s.builds = [];
  assert.equal((await resolveBuildReference(s, ref)).status, "missing");
  s.workspaceId = crypto.randomUUID();
  assert.equal((await resolveBuildReference(s, ref)).status, "incompatible");
  assert(original.includes('"demo:a"'));
});
