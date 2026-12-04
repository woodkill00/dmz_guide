import test from "node:test";
import assert from "node:assert/strict";
import { captureReady } from "../browser/capture-readiness.mjs";
test("125 expected Home owner must mount before a capture can settle", async () => {
  let release;
  const gate = new Promise((resolve) => (release = resolve));
  let finished = false,
    waited = false;
  const page = {
    locator: (selector) => ({
      count: async () => (selector === "#dashboard" ? 1 : 0),
      waitFor: async () => {
        waited = true;
        await gate;
      },
    }),
    waitForFunction: async () => {},
    evaluate: async () => {},
  };
  const captured = captureReady(page).then(() => (finished = true));
  for (let i = 0; i < 12; i++) await Promise.resolve();
  assert(waited);
  assert.equal(finished, false);
  release();
  await captured;
  assert(finished);
});
