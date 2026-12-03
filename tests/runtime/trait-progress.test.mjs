import test from "node:test";
import assert from "node:assert/strict";
import catalog from "../../content/references/field-reference.json" with { type: "json" };
import {
  newReferenceState,
  validateReferenceState,
  parseReferenceState,
} from "../../src/domain/field-reference-state.mjs";
import {
  readTraitProgress,
  updateTraitProgress,
  resolvedTraitBranches,
} from "../../src/domain/trait-progress.mjs";
const base = () => newReferenceState(catalog);
test("old reference state stays unchanged; observed assignments and unlocks survive roundtrip independently", () => {
  const old = base(),
    text = JSON.stringify(old);
  assert.deepEqual(readTraitProgress(old), {
    version: 1,
    unlocked: [],
    revealed: [],
  });
  assert.equal(JSON.stringify(old), text);
  let s = updateTraitProgress(old, catalog, {
    type: "reveal",
    slotId: "warfighter-1",
    traitId: "dmz:trait-adrenaline-burst",
  });
  assert.equal(s.builds.length, 0);
  assert.equal(s.traitProgress.unlocked.length, 0);
  s = updateTraitProgress(s, catalog, {
    type: "unlock",
    traitId: "dmz:trait-adrenaline-burst",
    value: true,
  });
  validateReferenceState(s);
  assert.deepEqual(parseReferenceState(JSON.stringify(s)), s);
  const node = resolvedTraitBranches(catalog, s)
    .flatMap((b) => b.nodes)
    .find((n) => n.key === "warfighter-1");
  assert.equal(node.record.name, "Adrenaline Burst");
  assert.equal(node.observed, true);
  assert.equal(JSON.stringify(old), text);
});
test("fixed slots, wrong trees, duplicate normal/Prestige assignments and malformed progress are rejected", () => {
  let s = base();
  for (const change of [
    {
      type: "reveal",
      slotId: "warfighter-5",
      traitId: "dmz:trait-adrenaline-burst",
    },
    {
      type: "reveal",
      slotId: "prestige-1",
      traitId: "dmz:trait-adrenaline-burst",
    },
    { type: "reveal", slotId: "warfighter-1", traitId: "dmz:trait-quick-fix" },
  ])
    assert.throws(() => updateTraitProgress(s, catalog, change));
  s = updateTraitProgress(s, catalog, {
    type: "reveal",
    slotId: "warfighter-1",
    traitId: "dmz:trait-adrenaline-burst",
  });
  assert.throws(() =>
    updateTraitProgress(s, catalog, {
      type: "reveal",
      slotId: "scout-1",
      traitId: "dmz:trait-adrenaline-burst",
    }),
  );
  s = updateTraitProgress(s, catalog, {
    type: "reveal",
    slotId: "prestige-1",
    traitId: "dmz:trait-quick-fix-pro",
  });
  assert.throws(() =>
    updateTraitProgress(s, catalog, {
      type: "reveal",
      slotId: "prestige-2",
      traitId: "dmz:trait-quick-fix-pro",
    }),
  );
  for (const value of [
    { version: 2, unlocked: [], revealed: [] },
    { version: 1, unlocked: [], revealed: [], secret: true },
    { version: 1, unlocked: Array(4097).fill("dmz:trait-x"), revealed: [] },
  ])
    assert.throws(() =>
      validateReferenceState({ ...base(), traitProgress: value }),
    );
});
test("unavailable observation IDs remain exported and visibly unresolved, never silently discarded", () => {
  const s = updateTraitProgress(base(), catalog, {
    type: "reveal",
    slotId: "warfighter-1",
    traitId: "dmz:trait-adrenaline-burst",
  });
  const removed = structuredClone(catalog);
  removed.records = removed.records.filter(
    (r) => r.id !== "dmz:trait-adrenaline-burst",
  );
  const restored = parseReferenceState(JSON.stringify(s));
  assert.equal(
    restored.traitProgress.revealed[0].traitId,
    "dmz:trait-adrenaline-burst",
  );
  const n = resolvedTraitBranches(removed, restored)
    .flatMap((b) => b.nodes)
    .find((n) => n.key === "warfighter-1");
  assert.equal(n.unresolvedId, "dmz:trait-adrenaline-burst");
  assert.equal(n.record, undefined);
});
