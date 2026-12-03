import test from "node:test";
import assert from "node:assert/strict";
import { validateTraitBuild } from "../../src/domain/trait-builds.mjs";
const rules = {
  id: "demo:rules",
  version: "1",
  trees: ["Scout", "Prestige"],
  points: 4,
  perTree: 3,
  prestigeSlots: 1,
  verification: "verified",
};
const trait = (id, cost, prerequisites = [], tree = "Scout") => ({
  id,
  type: "trait",
  trait: {
    tree,
    cost,
    prerequisites,
    exclusive: [],
    slot: tree === "Prestige" ? "a" : null,
    rulesetId: rules.id,
  },
});
const catalog = {
  rulesets: [rules],
  records: [
    trait("demo:a", 2),
    trait("demo:b", 2, ["demo:a"]),
    trait("demo:unknown", null),
    trait("demo:p", 0, [], "Prestige"),
    trait("demo:q", 0, [], "Prestige"),
  ],
};
test("trait validation explains valid, invalid and unknown without hiding known invalids", () => {
  assert.equal(
    validateTraitBuild(catalog, ["demo:a"], "demo:rules").status,
    "valid",
  );
  assert.equal(
    validateTraitBuild(catalog, ["demo:b"], "demo:rules").status,
    "invalid",
  );
  assert.equal(
    validateTraitBuild(
      catalog,
      ["demo:a", "demo:b", "demo:unknown"],
      "demo:rules",
    ).status,
    "invalid",
  );
  assert.equal(
    validateTraitBuild(catalog, ["demo:unknown"], "demo:rules").status,
    "unknown",
  );
  assert.equal(
    validateTraitBuild(catalog, ["demo:p", "demo:q"], "demo:rules").status,
    "invalid",
  );
  assert.equal(
    validateTraitBuild(catalog, ["missing:trait"], "demo:rules").status,
    "unknown",
  );
  assert.equal(
    validateTraitBuild(catalog, ["demo:a"], "demo:rules", "old").status,
    "unknown",
  );
  const cycle = structuredClone(catalog);
  cycle.records[0].trait.prerequisites = ["demo:a"];
  assert.equal(
    validateTraitBuild(cycle, ["demo:a"], "demo:rules").status,
    "invalid",
  );
});
