import test from "node:test";
import assert from "node:assert/strict";
import { loadFixturePack } from "../helpers/catalog.mjs";
import {
  locationDirectory,
  storyDirectory,
  mapFeatureDirectory,
} from "../../src/domain/field-reference-navigation.mjs";
import snapshot from "../../tools/hajin-map/src/x01/dmzhub-snapshot.json" with { type: "json" };
test("real location directory preserves all canonical identities and unknown placement", () => {
  const p = loadFixturePack("official-starter"),
    rows = locationDirectory(p);
  assert.equal(rows.length, 13);
  assert.equal(new Set(rows.map((r) => r.id)).size, 13);
  assert(rows.every((r) => r.placement === null && r.reason));
  assert.equal(locationDirectory(p, { mapId: "missing:map" }).length, 0);
  assert.deepEqual(
    p.locations.map((r) => r.coordinates),
    Array(13).fill(null),
  );
});
test("story discovery uses existing story objectives rather than inventing a second progress identity", () => {
  const p = loadFixturePack("official-starter"),
    rows = storyDirectory(p, { reveal: true });
  assert.equal(rows.length, 6);
  assert(
    rows.every((r) =>
      p.objectives.some((o) => o.id === r.id && o.track === "dmz-story"),
    ),
  );
  assert(rows.every((r) => r.href.startsWith("/objectives/")));
});
test("X01 directory reuses exact registered marker identities and both floor bindings", () => {
  const rows = mapFeatureDirectory(snapshot);
  assert.equal(rows.length, 125);
  assert.deepEqual([...new Set(rows.map((r) => r.floor))].sort(), ["1", "2"]);
  for (const row of rows) {
    const marker = snapshot.markers.find((m) => m.id === row.id),
      url = new URL(row.href, "https://guide.invalid");
    assert.equal(url.pathname, "/map/x01/");
    assert.equal(url.searchParams.get("marker"), marker.id);
    assert.equal(url.searchParams.get("floor"), String(marker.floor));
  }
  const changed = structuredClone(snapshot);
  changed.markers[0].floor = 3;
  assert.throws(() => mapFeatureDirectory(changed), /Invalid/);
});

test("reference audit lists admitted gaps and Story controls wait for profile initialization", async () => {
  const { readFile } = await import("node:fs/promises"),
    { fixtureCatalog } = await import("../helpers/catalog.mjs");
  const catalog = JSON.parse(
    await readFile("content/references/field-reference.json", "utf8"),
  );
  const { featurePages } = await import(
      "../../src/ui/field-reference-page.mjs"
    ),
    { featurePages: reviewPages } = await import(
      "../../src/ui/reference-changes-page.mjs"
    );
  const pages = featurePages(fixtureCatalog.packs, {
    fieldReference: catalog,
    catalog: fixtureCatalog,
  });
  assert.match(
    pages.find((p) => p.path === "/missions/story/").body,
    /id="reference-reveal" disabled data-startup-disabled/,
  );
  const audit = reviewPages(fixtureCatalog.packs, {
    fieldReference: catalog,
  })[0].body;
  assert(audit.includes("Reference fields to review"));
  assert(audit.includes(encodeURIComponent("adapter=field-reference")));
  assert(audit.includes("Image"));
});
