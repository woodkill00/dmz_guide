import test from "node:test";
import assert from "node:assert/strict";
import catalog from "../../content/references/field-reference.json" with { type: "json" };
import { traitDirectoryGroups } from "../../src/domain/trait-tree.mjs";
import { renderTraitDirectory } from "../../src/ui/field-reference-page.mjs";

test("trait directory separates categories without missing or duplicating identities", () => {
  const before = JSON.stringify(catalog),
    groups = traitDirectoryGroups(catalog);
  assert.deepEqual(
    groups.map((g) => [g.name, g.records.length]),
    [
      ["Warfighter", 6],
      ["Scout", 6],
      ["Survivalist", 6],
      ["Prestige", 12],
      ["Random Skills", 48],
    ],
  );
  const actual = groups.flatMap((g) => g.records.map((r) => r.id));
  assert.equal(actual.length, 78);
  assert.equal(new Set(actual).size, 78);
  assert.deepEqual(
    actual.slice().sort(),
    catalog.records
      .filter((r) => r.type === "trait")
      .map((r) => r.id)
      .sort(),
  );
  for (const group of groups)
    assert.deepEqual(
      group.records.map((r) => r.name),
      group.records.map((r) => r.name).sort((a, b) => a.localeCompare(b, "en")),
    );
  const html = renderTraitDirectory(catalog);
  assert.equal((html.match(/data-trait-directory-group=/g) || []).length, 5);
  assert.equal((html.match(/data-reference-card /g) || []).length, 78);
  assert(html.includes('<h4><a href="/traits/'));
  assert.equal(JSON.stringify(catalog), before);
});

test("unknown edited trait categories retain their records in neutral sections", () => {
  const edited = structuredClone(catalog);
  edited.records.find((r) => r.type === "trait").trait.tree =
    "<Other & edited>";
  const groups = traitDirectoryGroups(edited);
  assert.equal(groups.flatMap((g) => g.records).length, 78);
  assert(groups.find((g) => g.name === "<Other & edited>"));
  const html = renderTraitDirectory(edited);
  assert(!html.includes("<Other & edited>"));
  assert(html.includes("&lt;Other &amp; edited&gt;"));
});
