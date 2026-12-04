import test from "node:test";
import assert from "node:assert/strict";
import {
  personalGoal,
  goalKey,
  personalTypes,
  collectionAreas,
} from "../../src/domain/workflow-goals.mjs";
import {
  validateRunPlans,
  emptyRunPlans,
} from "../../src/domain/run-plans.mjs";
const context = {
  packId: "p",
  catalogPackId: "p",
  acquisition: { weapons: [{ id: "rifle", name: "Synthetic rifle" }] },
  camos: {
    weapons: [
      {
        id: "rifle",
        rows: [{ id: "gold", name: "Synthetic gold", group: "completionist" }],
      },
    ],
  },
  traits: {
    records: [{ id: "trait:a", type: "trait", name: "Synthetic trait" }],
  },
  armory: {
    acquisition: { rifle: { manual: true, manualExtractions: 2 } },
    camoCompletions: ["weapon:rifle:gold"],
  },
  reference: { packId: "p", traitProgress: { unlocked: ["trait:a"] } },
};
test("125 typed personal goals read owner status and canonical links without changing state", () => {
  const before = structuredClone(context);
  assert.equal(
    personalGoal({ type: "weapon-manual", id: "rifle" }, context).complete,
    true,
  );
  const extra = personalGoal(
    { type: "weapon-extraction", id: "rifle" },
    context,
  );
  assert.equal(extra.complete, false);
  assert.equal(extra.remaining, 1);
  assert.equal(extra.href, "/armory/rifle/#acquisition");
  const camo = personalGoal(
    { type: "camo", ownerId: "rifle", id: "gold" },
    context,
  );
  assert.equal(camo.complete, true);
  assert.equal(camo.href, "/armory/rifle/#camo:gold");
  assert.equal(
    personalGoal({ type: "trait", id: "trait:a" }, context).complete,
    true,
  );
  assert.deepEqual(context, before);
  assert.equal(
    personalGoal({ type: "camo", ownerId: "missing", id: "gold" }, context)
      .status,
    "unknown",
  );
  assert.equal(
    personalGoal(
      { type: "weapon-manual", id: "rifle" },
      { ...context, packId: "other" },
    ).status,
    "unknown",
  );
  assert.equal(
    personalGoal(
      { type: "weapon-extraction", id: "rifle" },
      { ...context, armory: null },
    ).status,
    "unknown",
  );
  assert.equal(
    personalGoal(
      { type: "weapon-manual", id: "rifle" },
      { ...context, stale: true },
    ).status,
    "unknown",
  );
});
test("125 old plans remain valid; camo weapon identity is required and duplicate identities scoped", () => {
  const doc = emptyRunPlans({ id: "p", contentVersion: "1" }),
    plan = {
      id: "a",
      name: "Synthetic",
      date: "2026-12-04",
      objectives: [{ type: "mission", id: "old" }],
      stops: [],
      reservations: {},
    };
  doc.plans.push(plan);
  validateRunPlans(doc);
  plan.objectives.push(
    { type: "camo", id: "gold", ownerId: "rifle" },
    { type: "camo", id: "gold", ownerId: "other" },
  );
  validateRunPlans(doc);
  assert.notEqual(goalKey(plan.objectives[1]), goalKey(plan.objectives[2]));
  assert.equal(personalTypes.length, 4);
  plan.objectives.push({ type: "camo", id: "gold" });
  assert.throws(() => validateRunPlans(doc), /objective|owner/i);
  plan.objectives.pop();
  plan.objectives.push({ ...plan.objectives[1] });
  assert.throws(() => validateRunPlans(doc), /Duplicate/);
});
test("125 collection areas use recorded links only, retain unknown placement and bound suggestions", () => {
  const pack = {
    id: "p",
    locations: [
      { id: "loc", name: "Synthetic clinic", floor: "upper", mapId: "x01" },
      { id: "hidden", name: "Secret", spoiler: true },
    ],
  };
  const item = { id: "item", relatedIds: ["loc", "hidden", "absent"] };
  const result = collectionAreas(pack, [item], { max: 1 });
  assert.equal(result.rows.length, 1);
  assert.equal(result.rows[0].locationId, "loc");
  assert.equal(result.rows[0].floor, "upper");
  assert.equal(result.unknown, 0);
  assert(!JSON.stringify(result).includes("Secret"));
  assert.match(result.rows[0].href, /maps/);
  assert.equal(collectionAreas(pack, [{ id: "none" }]).unknown, 1);
  const keys = collectionAreas(pack, [item], {
    keyUses: [
      {
        id: "use",
        keyId: "key",
        locationId: "loc",
        locationName: "Synthetic clinic",
        sources: ["recorded-source"],
        status: "reported",
      },
    ],
    keys: [{ id: "key", name: "Synthetic key" }],
  });
  assert.equal(keys.rows[0].keyEvidence[0].name, "Synthetic key");
  assert.match(keys.rows[0].access, /Source-reported/);
  const ranked = collectionAreas(
    {
      id: "p",
      locations: [
        { id: "a", name: "Alpha" },
        { id: "z", name: "Zulu" },
      ],
    },
    [
      { id: "one", relatedIds: ["a", "z"] },
      { id: "two", relatedIds: ["z"] },
    ],
    { max: 1 },
  );
  assert.equal(
    ranked.rows[0].locationId,
    "z",
    "coverage outranks alphabetical position",
  );
  assert(ranked.truncated);
});
