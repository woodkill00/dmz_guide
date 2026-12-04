import { ID, assert, boundedWalk } from "../content/limits.mjs";
import { qualityFingerprint } from "./site-quality.mjs";

const digest = (value) =>
  typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
const date = (value) =>
  typeof value === "string" &&
  value.length <= 40 &&
  Number.isFinite(Date.parse(value));
const text = (value, max) => typeof value === "string" && value.length <= max;
const exact = (value, keys) =>
  value &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.keys(value).sort().join() === keys.sort().join();

export function emptySourceReviewLog(packId) {
  return { kind: "dmz-source-review-log", version: 1, packId, entries: [] };
}

export function validateSourceReviewLog(value, packId) {
  boundedWalk(value, { depth: 5, nodes: 3000, string: 2200 });
  assert(
    exact(value, ["kind", "version", "packId", "entries"]) &&
      value.kind === "dmz-source-review-log" &&
      value.version === 1 &&
      value.packId === packId &&
      ID.test(packId),
    "Invalid source review log",
  );
  assert(
    Array.isArray(value.entries) && value.entries.length <= 100,
    "Source review log limit exceeded",
  );
  const keys = new Set();
  for (const row of value.entries) {
    assert(
      exact(row, [
        "claimId",
        "candidateDigest",
        "decision",
        "at",
        "citation",
        "sourceDate",
        "currentBuild",
        "candidateBuild",
        "proposed",
        "verifiedAt",
      ]) &&
        text(row.claimId, 100) &&
        ID.test(row.claimId) &&
        digest(row.candidateDigest) &&
        ["rejected", "opened-studio", "verified-in-catalog"].includes(
          row.decision,
        ) &&
        date(row.at) &&
        (row.citation === null ||
          (text(row.citation, 500) && /^https?:\/\//.test(row.citation))) &&
        (row.sourceDate === null || text(row.sourceDate, 40)) &&
        text(row.currentBuild, 120) &&
        text(row.candidateBuild, 120) &&
        text(row.proposed, 2000) &&
        (row.verifiedAt === null || date(row.verifiedAt)) &&
        (row.decision === "verified-in-catalog" || row.verifiedAt === null),
      "Invalid source review decision",
    );
    const key = `${row.candidateDigest}:${row.claimId}`;
    assert(!keys.has(key), "Duplicate source review decision");
    keys.add(key);
  }
  assert(
    new TextEncoder().encode(JSON.stringify(value)).length <= 250000,
    "Source review log exceeds 250 KB",
  );
  return value;
}

export function recordSourceDecision(log, row) {
  validateSourceReviewLog(log, log.packId);
  const next = structuredClone(log);
  const index = next.entries.findIndex(
    (entry) =>
      entry.candidateDigest === row.candidateDigest &&
      entry.claimId === row.claimId,
  );
  if (index >= 0) next.entries.splice(index, 1);
  next.entries.push(row);
  while (next.entries.length > 100) next.entries.shift();
  return validateSourceReviewLog(next, log.packId);
}

// Hash the complete validated claim, not a truncated value/status snapshot.
export async function proposalForClaim(claim) {
  boundedWalk(claim ?? null, { depth: 16, nodes: 10000, string: 65536 });
  return JSON.stringify({
    kind: "dmz-claim-proposal",
    version: 1,
    sha256: await qualityFingerprint(claim ?? null),
  });
}
function fullProposal(raw) {
  try {
    const value = JSON.parse(raw);
    return (
      exact(value, ["kind", "version", "sha256"]) &&
      value.kind === "dmz-claim-proposal" &&
      value.version === 1 &&
      digest(value.sha256)
    );
  } catch {
    return false;
  }
}
export async function verifySourceDecisions(log, pack) {
  validateSourceReviewLog(log, pack.id);
  const next = structuredClone(log);
  let changed = false;
  for (const row of next.entries) {
    if (row.decision === "rejected") continue;
    const current =
      pack.claims?.find((claim) => claim.id === row.claimId) ?? null;
    const matches =
      fullProposal(row.proposed) &&
      (await proposalForClaim(current)) === row.proposed;
    if (matches && row.decision === "opened-studio") {
      row.decision = "verified-in-catalog";
      row.verifiedAt = new Date().toISOString();
      changed = true;
    } else if (!matches && row.decision === "verified-in-catalog") {
      row.decision = "opened-studio";
      row.verifiedAt = null;
      changed = true;
    }
  }
  return { log: validateSourceReviewLog(next, pack.id), changed };
}
