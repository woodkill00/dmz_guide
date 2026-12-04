import test from "node:test";
import assert from "node:assert/strict";
import { projectMarkerDisplay } from "../src/map/display-projection.ts";
const bounds = { minX: 0, minY: 0, maxX: 500, maxY: 500 };
const points = [
  { id: "a", x: 10, y: 10, floor: "surface" },
  { id: "b", x: 20, y: 20, floor: "surface" },
  { id: "c", x: 12, y: 12, floor: "upper" },
  { id: "d", x: 900, y: 900, floor: "surface" },
];
test("125 map overview groups nearby compatible-floor records and preserves every displayed identity", () => {
  const before = structuredClone(points),
    view = projectMarkerDisplay(points, { bounds, zoom: -1 });
  assert.equal(view.groups.length, 1);
  assert.deepEqual(
    view.groups[0].members.map((r) => r.id),
    ["a", "b"],
  );
  assert.deepEqual(
    view.singles.map((r) => r.id),
    ["c"],
  );
  assert.equal(view.culled, 1);
  assert.deepEqual(points, before);
  assert.deepEqual(
    projectMarkerDisplay([...points].reverse(), { bounds, zoom: -1 }),
    view,
    "input order cannot change the display grouping",
  );
  const detail = projectMarkerDisplay(points, { bounds, zoom: 0 });
  assert.equal(detail.groups.length, 0);
  assert.deepEqual(
    detail.singles.map((r) => r.id),
    ["a", "b", "c"],
  );
});
test("125 selected/route/editable points bypass grouping and bounds culling", () => {
  const records = [
    ...points,
    { id: "private", x: 1000, y: 1000, floor: "surface", editable: true },
  ];
  const view = projectMarkerDisplay(records, {
    bounds,
    zoom: -1,
    pinnedIds: new Set(["a", "d"]),
  });
  assert.equal(view.groups.length, 0);
  assert.deepEqual(
    view.singles.map((r) => r.id),
    ["a", "b", "c", "d", "private"],
  );
  assert.equal(view.culled, 0);
});
test("125 projection rejects duplicate identities and invalid geometry rather than inventing placement", () => {
  assert.throws(
    () => projectMarkerDisplay([points[0], points[0]], { bounds, zoom: -1 }),
    /identity/,
  );
  assert.throws(
    () =>
      projectMarkerDisplay([{ id: "bad", x: NaN, y: 4 }], { bounds, zoom: -1 }),
    /coordinate/,
  );
  assert.throws(
    () =>
      projectMarkerDisplay(points, {
        bounds: { ...bounds, maxX: -1 },
        zoom: -1,
      }),
    /bounds/,
  );
  assert.throws(
    () =>
      projectMarkerDisplay([{ id: "bad-floor", x: 1, y: 2, floor: NaN }], {
        bounds,
        zoom: -1,
      }),
    /floor/,
  );
  assert.throws(
    () =>
      projectMarkerDisplay(points, { bounds, zoom: 1, detailZoom: Infinity }),
    /options/,
  );
});
test("125 image-map detail zoom uses its explicit CRS threshold", () => {
  assert.equal(
    projectMarkerDisplay(points, { bounds, zoom: 2, detailZoom: 3 }).groups
      .length,
    1,
  );
  assert.equal(
    projectMarkerDisplay(points, { bounds, zoom: 3, detailZoom: 3 }).groups
      .length,
    0,
  );
});
