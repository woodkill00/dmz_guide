import test from "node:test";
import assert from "node:assert/strict";
import {
  validateFieldReference,
  referenceURL,
} from "../../src/content/field-reference.mjs";
const catalog = () => ({
  schemaVersion: 1,
  catalogId: "dmz:field-reference",
  packId: "official:mw4-dmz-starter",
  contentVersion: "1",
  capturedAt: "2026-12-02T00:00:00Z",
  game: { id: "mw4", mode: "dmz", build: "unknown" },
  sourceReferences: [],
  rulesets: [],
  records: [],
  enrichments: [],
  coverage: [],
});
test("companion metadata stays separate and rejects undeclared or unsafe fields", () => {
  assert.equal(validateFieldReference(catalog()).records.length, 0);
  for (const mutation of [
    (c) => (c.schemaVersion = 2),
    (c) => (c.inventory = {}),
    (c) => c.records.push({ id: "dmz:bad", type: "weapon", name: "Bad" }),
    (c) =>
      c.sourceReferences.push({ id: "dmzhub", url: "javascript:alert(1)" }),
  ]) {
    const c = catalog();
    mutation(c);
    assert.throws(() => validateFieldReference(c));
  }
});
test("duplicate identities and unresolved references cannot produce misleading links", () => {
  const c = catalog();
  c.records = [
    {
      id: "dmz:vehicle-camper",
      type: "vehicle",
      name: "Camper",
      description: "",
      sourceUrl: "https://dmzhub.gg/vehicles",
      verification: "source-reported",
      relations: [],
      media: [],
      category: "Ground",
      control: "controllable",
    },
  ];
  assert.equal(referenceURL(c.records[0]), "/vehicles/dmz--vehicle-camper/");
  validateFieldReference(c);
  c.records.push({ ...c.records[0] });
  assert.throws(() => validateFieldReference(c), /duplicate/i);
});
