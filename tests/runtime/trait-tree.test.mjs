import test from "node:test";
import assert from "node:assert/strict";
import catalog from "../../content/references/field-reference.json" with { type: "json" };
import { traitTreeBranches } from "../../src/domain/trait-tree.mjs";
import { renderTraitTree } from "../../src/ui/trait-tree.mjs";

test("source-observed trait tree preserves named placements and unidentified slots", () => {
  const branches = traitTreeBranches(catalog);
  assert.equal(branches.length, 4);
  assert.deepEqual(
    branches.slice(0, 3).map((b) => b.nodes.length),
    [22, 22, 22],
  );
  const nodes = branches.flatMap((b) => b.nodes);
  assert.equal(nodes.filter((n) => n.record).length, 18);
  assert.equal(nodes.filter((n) => !n.record).length, 51);
  const named = nodes.find((n) => n.record?.name === "Equipment Professional");
  assert.equal(named.tier, 3);
  assert.equal(named.x, 30);
  assert.equal(nodes.find((n) => n.record?.name === "Thermal Padding").tier, 9);
  assert.equal(branches[3].edges.length, 0);
  assert(nodes.filter((n) => !n.record).every((n) => n.recordId === null));
  const before = JSON.stringify(catalog);
  renderTraitTree(catalog, { builder: true });
  assert.equal(
    JSON.stringify(catalog),
    before,
    "display must not invent gameplay prerequisites/costs",
  );
});

test("tree has keyboard buttons, bounded zoom controls, source credit and missing-record fallback", () => {
  const partial = structuredClone(catalog);
  partial.records = partial.records.filter(
    (r) => r.name !== "Equipment Professional",
  );
  const html = renderTraitTree(partial);
  assert(html.includes('aria-label="Zoom in trait tree"'));
  assert(html.includes('aria-label="Trait tree branches"'));
  assert(html.includes('aria-label="Trait details"'));
  assert(html.includes("https://dmzhub.gg/traits"));
  assert(!html.includes('data-tree-record="dmz:trait-equipment-professional"'));
  const edited = structuredClone(catalog);
  edited.records.find((r) => r.id === "dmz:trait-equipment-professional").name =
    '<img onerror="bad">';
  assert(!renderTraitTree(edited).includes('<img onerror="bad">'));
});
