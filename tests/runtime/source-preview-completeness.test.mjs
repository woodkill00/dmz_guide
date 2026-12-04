import test from "node:test";
import assert from "node:assert/strict";
import { sourceClaimChanges } from "../../src/domain/source-change-review.mjs";
import { previewSourceImpact } from "../../src/domain/source-impact.mjs";
import { emptyRunPlans, addRunPlan } from "../../src/domain/run-plans.mjs";
function catalog(count) {
  return {
    id: "fixture:pack",
    contentVersion: "1",
    claims: Array.from({ length: count }, (_, i) => ({
      id: "claim:" + i,
      entityId: "item:" + i,
      field: "note",
      value: "old",
      status: "observed",
      sourceId: "source:a",
    })),
    objectives: [],
    items: [],
    locations: [],
  };
}
test("change limit reports exact eligible count and no false positive at exact limit", () => {
  for (const count of [500, 501]) {
    const before = catalog(count),
      after = structuredClone(before);
    after.claims.forEach((c) => (c.value = "new"));
    const r = sourceClaimChanges(before, after);
    assert.equal(r.changes.length, 500);
    assert.equal(r.eligibleCount, count);
    assert.equal(r.truncated, count > 500);
    assert.equal(r.limit, 500);
  }
});
test("bounded impact traversal reports incompleteness rather than certifying unaffected", () => {
  for (const count of [512, 514]) {
    const before = catalog(0);
    before.objectives = Array.from({ length: count }, (_, i) => ({
      id: "goal:" + i,
      prerequisites: i + 1 < count ? ["goal:" + (i + 1)] : [],
    }));
    const after = structuredClone(before);
    after.objectives[count - 1].name = "changed";
    const doc = addRunPlan(emptyRunPlans(before), {
      id: "plan:one",
      name: "Synthetic",
      date: "2026-12-03",
      objectives: [{ type: "objective", id: "goal:0" }],
      stops: [],
      reservations: {},
    });
    const row = previewSourceImpact(before, after, doc)[0];
    assert.equal(row.complete, count <= 512);
    assert.equal(row.limit, 512);
    if (count > 512) assert.equal(row.reason, "dependency-limit");
    else assert(row.changes.some((c) => c.id === "goal:511"));
  }
});
