import test from "node:test";
import assert from "node:assert/strict";
import {
  readActivity,
  enableActivity,
  recordActivity,
  clearActivity,
  ACTIVITY_KEY,
} from "../../src/storage/activity-journal.mjs";
import {
  startActivity,
  appendActivity,
  validateActivity,
} from "../../src/domain/activity-journal.mjs";
const now = Date.now(),
  receipt = (n) => ({
    version: 1,
    owner: "armory",
    key: "main",
    revision: n,
    savedAt: new Date(now + n).toISOString(),
  });
test("125 history reads never enable writes and advisory storage failure cannot escape", () => {
  const previous = globalThis.localStorage,
    values = new Map();
  let writes = 0;
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      writes++;
      values.set(key, value);
    },
    removeItem: (key) => values.delete(key),
  };
  try {
    assert.equal(readActivity(), null);
    recordActivity(receipt(1));
    assert.equal(writes, 0);
    enableActivity();
    assert.equal(writes, 1);
    recordActivity({
      ...receipt(2),
      savedAt: new Date(Date.now() + 10).toISOString(),
    });
    assert.equal(readActivity().entries.length, 1);
    clearActivity();
    assert.equal(values.has(ACTIVITY_KEY), false);
    globalThis.localStorage.getItem = () => {
      throw Error("denied");
    };
    assert.doesNotThrow(() => recordActivity(receipt(3)));
  } finally {
    if (previous === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = previous;
  }
});
test("125 opt-in receipts are bounded metadata, deduplicated and have no pre-install history", () => {
  let log = startActivity(new Date(now).toISOString());
  assert.equal(log.entries.length, 0);
  log = appendActivity(log, receipt(1));
  assert.equal(log.entries.length, 1);
  assert.deepEqual(appendActivity(log, receipt(1)), log);
  for (let i = 2; i <= 105; i++) log = appendActivity(log, receipt(i));
  assert.equal(log.entries.length, 100);
  assert.equal(log.entries[0].revision, 6);
  assert.equal(validateActivity(log), log);
  assert.throws(
    () =>
      appendActivity(log, {
        ...receipt(106),
        savedAt: new Date(now - 1000).toISOString(),
      }),
    /before/i,
  );
  assert.throws(() =>
    validateActivity({ ...log, entries: [{ ...receipt(1), item: "private" }] }),
  );
});
