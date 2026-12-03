import test from "node:test";
import assert from "node:assert/strict";
import { buildBatch } from "../../scripts/build-batch.mjs";
test("candidate output batches drain in-flight writes before surfacing a failure", async () => {
  let active = 0,
    maximum = 0,
    finished = 0,
    started = 0;
  const failure = Error("Synthetic candidate write failure");
  await assert.rejects(
    buildBatch(
      Array.from({ length: 20 }, (_, i) => i),
      async (n) => {
        started++;
        active++;
        maximum = Math.max(maximum, active);
        try {
          await new Promise((r) => setTimeout(r, n === 0 ? 1 : 10));
          if (n === 0) throw failure;
        } finally {
          active--;
          finished++;
        }
      },
    ),
    (e) => e === failure,
  );
  assert.equal(active, 0);
  assert.equal(maximum, 8);
  assert.equal(started, 8);
  assert.equal(finished, 8);
});
test("candidate output batches visit every record exactly once", async () => {
  const done = [];
  await buildBatch(
    Array.from({ length: 25 }, (_, i) => i),
    async (n) => {
      done.push(n);
    },
  );
  assert.deepEqual(done, [...Array(25).keys()]);
});

test("synchronous candidate failure also drains previously started work", async () => {
  let finished = false;
  await assert.rejects(
    buildBatch([0, 1], (n) => {
      if (n === 1) throw Error("Synthetic sync failure");
      return new Promise((resolve) =>
        setTimeout(() => {
          finished = true;
          resolve();
        }, 10),
      );
    }),
    /Synthetic sync failure/,
  );
  assert(finished);
});
