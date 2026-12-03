import test from "node:test";
import assert from "node:assert/strict";
import catalog from "../../content/references/field-reference.json" with { type: "json" };
import {
  newReferenceState,
  validateReferenceState,
  buildReference,
} from "../../src/domain/field-reference-state.mjs";
import { describeTraitComparison } from "../../src/domain/trait-comparison.mjs";
import { referenceCompleteness } from "../../src/domain/reference-completeness.mjs";
import { dashboardTile } from "../../src/ui/dashboard-page.mjs";
test("preset display metadata does not invalidate accepted selections or invent costs", async () => {
  const s = newReferenceState(catalog),
    b = {
      id: crypto.randomUUID(),
      name: "Solo",
      buildRevision: 1,
      rulesetId: catalog.rulesets[0].id,
      rulesetVersion: catalog.rulesets[0].version,
      selections: ["dmz:trait-equipment-professional"],
    };
  s.builds = [b];
  const before = await buildReference(s, b);
  b.preset = true;
  b.purpose = "Solo";
  validateReferenceState(s);
  assert.deepEqual(await buildReference(s, b), before);
  const result = describeTraitComparison(catalog, b, {
    ...b,
    name: "Other",
    selections: ["dmz:trait-quick-fix-pro", "dmz:trait-unavailable"],
  });
  assert.equal(result.left.unknownCosts, 1);
  assert.equal(result.left.knownPoints, 0);
  assert.equal(result.right.unknownCosts, 1);
  assert(result.rows.some((r) => r.name.includes("Unavailable trait")));
  b.purpose = "Invented";
  assert.throws(() => validateReferenceState(s));
});
test("source quality keeps missing, conflict, reported and verified separate from local images", () => {
  const fixture = {
    records: [
      {
        id: "test:reported",
        verification: "source-reported",
        description: "Source fact",
        type: "operator",
        media: [],
        relations: [],
      },
      {
        id: "test:verified",
        verification: "verified",
        description: "Recorded",
        type: "operator",
        media: [],
        relations: [],
      },
      {
        id: "test:conflict",
        verification: "conflicting",
        description: "Two claims",
        type: "operator",
        media: [],
        relations: [],
      },
    ],
  };
  const rows = referenceCompleteness(fixture, {
    records: { "test:reported": { assetIds: ["test"] } },
  });
  assert.equal(rows[0].quality, "reported");
  assert.equal(rows[0].publicImage, false);
  assert.equal(rows[0].localImage, true);
  assert.deepEqual(rows[0].missing, []);
  assert.equal(rows[1].quality, "verified");
  assert.equal(rows[2].quality, "conflicting");
  assert(rows[1].missing.includes("Artwork"));
});
test("dashboard item next actions preserve identity and do not invent map placement", () => {
  const p = {
    id: "test:pack",
    items: [
      { id: "test:item", name: "Example", rarity: "common", description: "" },
    ],
    locations: [],
    recipes: [],
  };
  const html = dashboardTile(
    { id: "test:item", name: "Example", remaining: 3 },
    p,
    "needed",
    "fixture",
  );
  assert(
    html.includes("/quick-collect/?pack=test%3Apack&amp;item=test%3Aitem"),
  );
  assert(html.includes(">Inspect</a>"));
  assert(!html.includes(" map</a>"));
  assert.equal(
    (html.match(/<button/g) || []).length,
    (html.match(/<\/button>/g) || []).length,
  );
});
