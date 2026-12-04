import test from "node:test";
import assert from "node:assert/strict";
import { dashboardWeaponOverview } from "../../src/domain/dashboard-weapon-overview.mjs";
const weapons = Array.from({ length: 20 }, (_, i) => ({
  id: `qa-${i}`,
  name: `Fictional weapon ${i}`,
  category: i < 10 ? "assault-rifle" : "sniper-rifle",
}));
test("125 dashboard weapon overview is bounded without treating unrecorded extraction counts as completion", () => {
  const snapshot = {
    acquisition: {
      "qa-1": { manualExtractions: 3 },
      "qa-2": { manual: true, manualExtractions: 0 },
    },
  };
  const before = structuredClone(snapshot);
  const m = dashboardWeaponOverview(weapons, snapshot);
  assert.equal(m.pending.length, 8);
  assert.equal(m.matchingPending, 19);
  assert.deepEqual(
    m.completed.map((r) => r.id),
    ["qa-1"],
  );
  assert.ok(m.pending.some((r) => r.id === "qa-2"));
  assert.deepEqual(snapshot, before);
  const more = dashboardWeaponOverview(weapons, snapshot, { limit: 16 });
  assert.equal(more.pending.length, 16);
});
test("125 dashboard search finds any class and keeps recorded-complete results separately available", () => {
  const snapshot = { acquisition: { "qa-19": { manualExtractions: 4 } } };
  let m = dashboardWeaponOverview(weapons, snapshot, { query: "SNIPER" });
  assert.equal(m.matchingPending, 9);
  assert.equal(m.pending.length, 8);
  assert.equal(m.completed[0].id, "qa-19");
  m = dashboardWeaponOverview(weapons, snapshot, { query: "weapon 19" });
  assert.equal(m.pending.length, 0);
  assert.equal(m.completed.length, 1);
  assert.equal(
    dashboardWeaponOverview(weapons, snapshot, { query: "absent" })
      .matchingPending,
    0,
  );
});

test("125 search accepts the displayed class name as well as raw class identity", () => {
  const rows = weapons.map((w) => ({
    ...w,
    classLabel:
      w.category === "assault-rifle" ? "Assault rifles" : "Sniper rifles",
  }));
  assert.equal(
    dashboardWeaponOverview(
      rows,
      { acquisition: {} },
      { query: "Assault rifles" },
    ).matchingPending,
    10,
  );
});
