import test from "node:test";
import assert from "node:assert/strict";
import {
  proposalForClaim,
  emptySourceReviewLog,
  recordSourceDecision,
  verifySourceDecisions,
} from "../../src/domain/source-review-log.mjs";
const claim = {
  id: "claim:a",
  entityId: "item:a",
  field: "damage",
  sourceId: "source:a",
  value: 20,
  status: "observed",
};
async function review(proposed, decision = "opened-studio") {
  return recordSourceDecision(emptySourceReviewLog("fixture:pack"), {
    claimId: claim.id,
    candidateDigest: "a".repeat(64),
    decision,
    at: "2026-12-03T00:00:00Z",
    citation: null,
    sourceDate: null,
    currentBuild: "1",
    candidateBuild: "1",
    proposed: await proposalForClaim(proposed),
    verifiedAt:
      decision === "verified-in-catalog" ? "2026-12-03T00:00:00Z" : null,
  });
}
test("full source proposal refuses equal-value provenance/target/field mismatches", async () => {
  for (const patch of [
    { sourceId: "source:b" },
    { entityId: "item:b" },
    { field: "range" },
    { value: { amount: 20, qualifier: "new" } },
  ]) {
    const candidate = { ...claim, ...patch },
      log = await review(candidate);
    const old = await verifySourceDecisions(log, {
      id: "fixture:pack",
      claims: [claim],
    });
    assert.equal(old.log.entries[0].decision, "opened-studio");
    const actual = await verifySourceDecisions(log, {
      id: "fixture:pack",
      claims: [candidate],
    });
    assert.equal(actual.log.entries[0].decision, "verified-in-catalog");
  }
});
test("canonical proposals support deletion, property order and bounded large values", async () => {
  const removed = await review(null);
  assert.equal(
    (
      await verifySourceDecisions(removed, {
        id: "fixture:pack",
        claims: [claim],
      })
    ).changed,
    false,
  );
  assert.equal(
    (await verifySourceDecisions(removed, { id: "fixture:pack", claims: [] }))
      .log.entries[0].decision,
    "verified-in-catalog",
  );
  assert.equal(
    await proposalForClaim({ value: { b: 2, a: 1 }, id: "claim:a" }),
    await proposalForClaim({ id: "claim:a", value: { a: 1, b: 2 } }),
  );
  assert(
    (await proposalForClaim({ ...claim, value: "x".repeat(10000) })).length <
      2000,
  );
});
test("later catalog mismatch invalidates verified badges; legacy partial proposals stay readable but do not certify", async () => {
  const log = await review(claim, "verified-in-catalog");
  const invalidated = await verifySourceDecisions(log, {
    id: "fixture:pack",
    claims: [{ ...claim, sourceId: "source:other" }],
  });
  assert.equal(invalidated.log.entries[0].decision, "opened-studio");
  assert.equal(invalidated.log.entries[0].verifiedAt, null);
  log.entries[0].proposed = JSON.stringify({ value: 20, status: "observed" });
  const legacy = await verifySourceDecisions(log, {
    id: "fixture:pack",
    claims: [claim],
  });
  assert.equal(legacy.log.entries[0].decision, "opened-studio");
});
