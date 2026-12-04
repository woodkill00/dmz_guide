import test from "node:test";
import assert from "node:assert/strict";
import {
  snapshotQualityRecord,
  qualityRecoveryCandidate,
} from "../../src/domain/quality-recovery.mjs";
test("damaged editorial snapshots retain supported structured data without invoking accessors", () => {
  const raw = {
    revision: "bad",
    value: {
      version: 99,
      entries: [],
      note: "<script>inert</script>",
      missing: undefined,
      number: -0,
    },
  };
  const text = snapshotQualityRecord(raw);
  assert.match(text, /dmz-quality-recovery/);
  assert.match(text, /inert/);
  assert.match(text, /undefined/);
  assert.match(text, /-0/);
  assert.equal(snapshotQualityRecord({ ...raw }), text);
  assert.equal(raw.revision, "bad");
  assert.throws(() => snapshotQualityRecord(new Map()), /Unsupported/);
  const cyclic = {};
  cyclic.self = cyclic;
  assert.throws(() => snapshotQualityRecord(cyclic), /Unsupported|limit/);
  let invoked = false;
  const getter = {
    get secret() {
      invoked = true;
      return "not read";
    },
  };
  assert.throws(() => snapshotQualityRecord(getter), /Unsupported/);
  assert.equal(invoked, false);
  assert.throws(
    () => snapshotQualityRecord({ x: "x".repeat(1100000) }),
    /limit|exceeds/,
  );
});
test("editorial replacement requires matching complete export and validated notes", () => {
  const snapshot = snapshotQualityRecord({
      revision: "bad",
      value: { version: 99 },
    }),
    candidate = { version: 1, entries: [] };
  assert.throws(
    () => qualityRecoveryCandidate(candidate, snapshot, null),
    /export/,
  );
  assert.throws(
    () => qualityRecoveryCandidate(candidate, snapshot, snapshot + " "),
    /export/,
  );
  assert.throws(
    () =>
      qualityRecoveryCandidate({ version: 5, entries: [] }, snapshot, snapshot),
    /Quality/,
  );
  assert.deepEqual(
    qualityRecoveryCandidate(candidate, snapshot, snapshot),
    candidate,
  );
});
