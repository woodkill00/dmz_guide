import test from "node:test";
import assert from "node:assert/strict";
import { candidateWindow } from "../src/safe-run/candidate-window.ts";
test("125 candidate paging bounds display without dropping full candidate identity or order", () => {
  const records = Array.from({ length: 141 }, (_, i) => ({
    key: "synthetic-" + i,
  }));
  const before = structuredClone(records),
    first = candidateWindow(records, 0),
    last = candidateWindow(records, 99);
  assert.equal(first.rows.length, 40);
  assert.equal(first.total, 141);
  assert.equal(first.pages, 4);
  assert.equal(last.page, 3);
  assert.equal(last.start, 120);
  assert.equal(last.rows.length, 21);
  assert.deepEqual(
    [0, 1, 2, 3].flatMap((page) => candidateWindow(records, page).rows),
    records,
  );
  assert.deepEqual(records, before);
});
test("125 empty/search-reduced windows clamp old display pages and keep sources intact", () => {
  assert.equal(candidateWindow([{ key: "one" }], 3).page, 0);
  assert.deepEqual(candidateWindow([], 3).rows, []);
  assert.equal(candidateWindow([], 3).pages, 1);
  assert.throws(() => candidateWindow([], 0, 1000), /size/);
});
