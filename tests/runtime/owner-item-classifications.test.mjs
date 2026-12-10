import test from "node:test";
import assert from "node:assert/strict";
import { loadFixturePack } from "../helpers/catalog.mjs";
import { itemSection } from "../../src/domain/inventory-items.mjs";
import { allRecords, renderDetail } from "../../src/ui/render.mjs";

test("December owner-classified items are distinct, attributed, editable records without invented prices or rarity", () => {
  const pack = loadFixturePack("official-starter");
  for (const [id, category] of [
    ["mw4:agentic-targeting-core", "Event items"],
    ["mw4:gilded-guardian-of-allegiance", "Sellable items"],
    ["mw4:r-18-grade-3-bio-toxin", "Sellable items"],
    ["mw4:rex-goggles", "Sellable items"],
  ]) {
    const matches = pack.items.filter((item) => item.id === id);
    assert.equal(matches.length, 1);
    const item = matches[0];
    assert.equal(item.category, category);
    assert.equal(itemSection(item), category);
    assert(
      item.sourceIds.includes("source:owner-item-classifications-20261208"),
    );
    assert.equal(item.rarity, undefined);
    assert.equal(item.assetId, undefined);
    assert.deepEqual(item.stats, []);
    assert.equal(item.status, "observed");
    const record = allRecords([pack]).find((row) => row.id === id);
    assert(renderDetail(record, [pack]).includes(category));
  }
  const gilded = pack.items.find(
    (item) => item.id === "mw4:gilded-guardian-of-allegiance",
  );
  assert.match(gilded.description, /Announced/);
  assert.match(gilded.description, /December 15/);
});
