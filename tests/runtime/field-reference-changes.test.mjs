import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  referenceChanges,
  affectedReferencePlans,
} from "../../src/domain/field-reference-changes.mjs";
const original = JSON.parse(
  await readFile(
    new URL("../../content/references/field-reference.json", import.meta.url),
  ),
);
test("source review retains locks and missing identities and exports only public claims", () => {
  const before = structuredClone(original),
    next = structuredClone(original),
    r = before.records[0];
  r.locks = ["description"];
  next.records[0].description = "Synthetic proposed public claim";
  next.records = next.records.filter((r) => r.id !== "dmz:vehicle-cargo-plane");
  const bytes = JSON.stringify(before);
  const report = referenceChanges(before, next);
  assert(
    report.rows.some((row) =>
      row.fields.some((f) => f.key === "description" && f.locked),
    ),
  );
  assert(report.rows.some((row) => row.kind === "missing-retained"));
  assert.equal(JSON.stringify(before), bytes);
  const workspace = {
      packId: before.packId,
      builds: [{ id: "private-build", selections: [r.id] }],
      planAttachments: [
        { planId: "private-plan", buildRef: { buildId: "private-build" } },
      ],
    },
    plans = {
      packId: before.packId,
      plans: [{ id: "private-plan", name: "PRIVATE-GOAL-NAME" }],
    };
  assert.equal(
    affectedReferencePlans(report, workspace, plans)[0].name,
    "PRIVATE-GOAL-NAME",
  );
  assert(!JSON.stringify(report).includes("PRIVATE-GOAL-NAME"));
  assert(!JSON.stringify(report).includes("private-build"));
});

test("ruleset-only corrections flag every build using that ruleset without exposing private plans", () => {
  const next = structuredClone(original);
  next.rulesets[0].points = 17;
  const report = referenceChanges(original, next);
  assert(
    report.rows.some(
      (r) => r.type === "ruleset" && r.fields.some((f) => f.key === "points"),
    ),
  );
  const workspace = {
    packId: original.packId,
    builds: [
      { id: "build", rulesetId: original.rulesets[0].id, selections: [] },
    ],
    planAttachments: [{ planId: "plan", buildRef: { buildId: "build" } }],
  };
  assert.equal(
    affectedReferencePlans(report, workspace, {
      packId: original.packId,
      plans: [{ id: "plan", name: "PRIVATE" }],
    }).length,
    1,
  );
  assert(!JSON.stringify(report).includes("PRIVATE"));
});
