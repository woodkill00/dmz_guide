import test from "node:test";
import assert from "node:assert/strict";
import {
  decodeSection,
  routes,
} from "../../tools/hajin-map/server/dmzhub-reference.mjs";
test("observed public reference sections accept bounded directory identities, never invented mechanics", () => {
  assert.equal(routes.vehicles, "/vehicles");
  const r = decodeSection("vehicles", "", "2026-12-02T00:00:00Z", [
    { name: "Camper", url: "https://dmzhub.gg/vehicles/camper", facts: {} },
  ]);
  assert.equal(r.status, "partial");
  assert.equal(r.records[0].name, "Camper");
  assert.deepEqual(r.records[0].facts, {});
  assert.equal(decodeSection("traits", "").status, "unsupported");
  for (const url of [
    "https://evil.invalid/vehicles/camper",
    "https://user:secret@dmzhub.gg/vehicles/camper",
    "https://dmzhub.gg/operators/camper",
    "https://dmzhub.gg/vehicles/../items/camper",
    "https://dmzhub.gg/vehicles/camper?next=bad",
  ])
    assert.throws(() =>
      decodeSection("vehicles", "", "2026-12-02T00:00:00Z", [
        { name: "Camper", url, facts: {} },
      ]),
    );
});
