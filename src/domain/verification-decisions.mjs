import {
  VERIFICATION_LIMITS as L,
  requiredObservationConditions,
  verificationProtocols,
} from "./verification-protocols.mjs";
import { canonicalVerification } from "./verification-cases.mjs";
const plain = (v) =>
  v &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  Object.getPrototypeOf(v) === Object.prototype;
const text = (v, n, empty = false) =>
  typeof v === "string" &&
  v.length <= n &&
  (empty || v.trim().length > 0) &&
  !v.includes("\0");
const exact = (v, keys) =>
  plain(v) && Object.keys(v).sort().join() === keys.split(" ").sort().join();
export const validVerificationHash = (v) =>
  typeof v === "string" && /^[a-f0-9]{64}$/.test(v);
const id = (v) => typeof v === "string" && /^[a-f0-9]{32}$/.test(v);
export const verificationWorkflows = ["reviewed", "deferred", "blocked"];
export const verificationConclusions = [
  "unassessed",
  "source-reported",
  "source-corroborated",
  "gameplay-observed",
  "disputed",
  "rejected",
  "not-applicable",
];
export function verificationAssert(
  ok,
  message = "Invalid verification information; previous valid data retained.",
) {
  if (!ok) throw Error(message);
}
export function boundedVerification(value, bytes = L.exportBytes) {
  verificationAssert(
    new TextEncoder().encode(JSON.stringify(value)).length <= bytes,
    "Verification file exceeds the displayed limit.",
  );
  let nodes = 0;
  const walk = (v, depth) => {
    verificationAssert(
      depth <= L.depth && ++nodes <= 100000,
      "Verification structure is too complex.",
    );
    if (v && typeof v === "object") {
      verificationAssert(Array.isArray(v) || plain(v));
      for (const [k, x] of Object.entries(v)) {
        verificationAssert(
          !["__proto__", "prototype", "constructor"].includes(k),
        );
        walk(x, depth + 1);
      }
    } else
      verificationAssert(
        v === null ||
          typeof v === "boolean" ||
          (typeof v === "number" && Number.isFinite(v)) ||
          (typeof v === "string" && v.length <= 10000 && !v.includes("\0")),
      );
  };
  walk(value, 0);
  return value;
}
export function safeEvidenceURL(value) {
  try {
    const u = new URL(value);
    return (
      u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      value.length <= 2000 &&
      !/[\u0000-\u0020\u007f]/.test(value)
    );
  } catch {
    return false;
  }
}
export function validateEvidence(e) {
  verificationAssert(
    exact(
      e,
      "id type url origin observedAt capturedAt mode build method notes images conditions",
    ),
  );
  verificationAssert(
    id(e.id) && ["source-capture", "gameplay-observation"].includes(e.type),
  );
  verificationAssert(
    text(e.url, 2000, true) &&
      (!e.url || safeEvidenceURL(e.url)) &&
      text(e.origin, 200, true),
  );
  for (const k of ["observedAt", "capturedAt"])
    verificationAssert(
      typeof e[k] === "string" &&
        (/^\d{4}-\d\d-\d\dT/.test(e[k]) ||
          (k === "observedAt" &&
            /^\d{4}-\d\d-\d\d$/.test(e[k]) &&
            new Date(e[k]).toISOString().slice(0, 10) === e[k])) &&
        Number.isFinite(Date.parse(e[k])),
    );
  for (const k of ["mode", "build"]) verificationAssert(text(e[k], 200));
  verificationAssert(
    text(e.method, 1000) && text(e.notes, L.note, true) && plain(e.conditions),
  );
  verificationAssert(
    Object.keys(e.conditions).length <= 32 &&
      Object.entries(e.conditions).every(
        ([k, v]) => text(k, 60) && text(v, 1000, true),
      ),
  );
  verificationAssert(Array.isArray(e.images) && e.images.length <= L.images);
  for (const image of e.images) {
    verificationAssert(
      exact(image, "hash name role caption private rights") &&
        validVerificationHash(image.hash) &&
        text(image.name, 200) &&
        text(image.caption, 1000) &&
        text(image.rights, 1000, true) &&
        image.private === true &&
        ["item-art", "category-glyph", "context"].includes(image.role),
    );
  }
  return e;
}
export function validateVerificationDecision(d) {
  boundedVerification(d);
  verificationAssert(
    exact(
      d,
      "id caseId subjectKey field binding protocolVersion previousEventId recordedAt workflow conclusion reason evidence",
    ),
  );
  verificationAssert(
    Object.values(verificationProtocols).some((rows) =>
      rows.some((p) => p.id === d.field),
    ),
    "Unsupported verification field; preserve this file for a compatible protocol version.",
  );
  verificationAssert(
    id(d.id) &&
      text(d.caseId, 2000) &&
      text(d.subjectKey, 1800) &&
      text(d.field, 60) &&
      d.caseId === d.subjectKey + "#" + d.field &&
      validVerificationHash(d.binding),
  );
  verificationAssert(
    d.protocolVersion === 1 &&
      (d.previousEventId === null || id(d.previousEventId)) &&
      typeof d.recordedAt === "string" &&
      Number.isFinite(Date.parse(d.recordedAt)),
  );
  verificationAssert(
    verificationWorkflows.includes(d.workflow) &&
      verificationConclusions.includes(d.conclusion) &&
      text(d.reason, L.note),
  );
  verificationAssert(
    Array.isArray(d.evidence) &&
      d.evidence.length <= L.refs &&
      new Set(d.evidence.map((e) => e.id)).size === d.evidence.length,
  );
  d.evidence.forEach(validateEvidence);
  if (d.workflow !== "reviewed")
    verificationAssert(
      d.conclusion === "unassessed",
      "Deferred or blocked cases cannot certify a fact.",
    );
  if (d.conclusion === "gameplay-observed")
    verificationAssert(
      d.evidence.some(
        (e) => e.type === "gameplay-observation" && e.mode === "dmz",
      ),
      "A gameplay conclusion needs a direct DMZ observation with method, context and date.",
    );
  if (d.conclusion === "gameplay-observed") {
    const observations = d.evidence.filter(
      (e) => e.type === "gameplay-observation" && e.mode === "dmz",
    );
    verificationAssert(
      observations.some((e) =>
        requiredObservationConditions(d.field).every((k) =>
          e.conditions[k]?.trim(),
        ),
      ),
      "Complete the observation conditions (use explicit unknown where appropriate) before confirming this field.",
    );
    if (d.field === "stats")
      verificationAssert(
        observations.some(
          (e) =>
            e.conditions.stat?.trim() &&
            Number.isInteger(Number(e.conditions.trials)) &&
            Number(e.conditions.trials) >= 1,
        ),
        "Weapon observations need the specific measured stat and at least one recorded trial.",
      );
    if (d.field === "route")
      verificationAssert(
        observations.some(
          (e) =>
            e.conditions.graphBinding === d.binding &&
            e.conditions.segmentId ===
              decodeURIComponent(d.subjectKey.split("|")[3] || ""),
        ),
        "Route evidence must identify this exact segment and its current graph binding.",
      );
  }
  if (d.conclusion === "source-reported")
    verificationAssert(
      d.evidence.some((e) => e.type === "source-capture" && e.url),
      "A source check needs a source link and capture context.",
    );
  if (d.conclusion === "source-corroborated") {
    const origins = new Set(
      d.evidence
        .filter((e) => e.type === "source-capture" && e.url && e.origin.trim())
        .map((e) => e.origin.trim().toLowerCase()),
    );
    verificationAssert(
      origins.size >= 2 &&
        new Set(
          d.evidence
            .filter((e) => e.type === "source-capture" && e.url)
            .map((e) => new URL(e.url).origin + new URL(e.url).pathname),
        ).size >= 2 &&
        d.evidence
          .filter((e) => e.type === "source-capture" && e.origin.trim())
          .every((e) => e.conditions.independentOrigin === "confirmed"),
      "Corroboration needs at least two explicitly reviewed independent original sources.",
    );
  }
  return d;
}
export function decisionFreshness(decision, currentCase) {
  if (!currentCase) return "unresolved-subject";
  return decision.binding === currentCase.binding ? "current" : "stale";
}
export function decisionLabel(d, currentCase) {
  if (!d) return "Needs checking";
  if (decisionFreshness(d, currentCase) !== "current")
    return "Stale · check changed facts";
  if (d.workflow === "deferred") return "Check later";
  if (d.workflow === "blocked") return "Blocked";
  const labels = {
    unassessed: "Reviewed · no evidence conclusion",
    "source-reported": "Source checked",
    "source-corroborated": "Sources corroborated",
    "gameplay-observed": "Gameplay observed",
    disputed: "Disputed",
    rejected: "Claim rejected",
    "not-applicable": "Not applicable",
  };
  const measurement =
    d.field === "stats" && d.conclusion === "gameplay-observed"
      ? d.evidence.find(
          (e) => e.type === "gameplay-observation" && e.mode === "dmz",
        )?.conditions.stat
      : null;
  return (
    labels[d.conclusion] +
    (measurement ? " · observed " + measurement : "") +
    (d.conclusion === "gameplay-observed" &&
    d.evidence.some((e) => e.build === "unknown")
      ? " · build unknown"
      : "")
  );
}
export function latestVerificationDecision(log, caseId) {
  return log.decisions.findLast((d) => d.caseId === caseId) || null;
}
export function validateVerificationLog(log) {
  boundedVerification(log, L.logBytes);
  verificationAssert(
    exact(log, "version decisions drafts") &&
      log.version === 1 &&
      Array.isArray(log.decisions) &&
      log.decisions.length <= L.decisions &&
      Array.isArray(log.drafts) &&
      log.drafts.length <= L.drafts,
  );
  verificationAssert(
    new Set(log.decisions.map((d) => d.id)).size === log.decisions.length,
  );
  const previous = new Map();
  const evidenceIDs = new Map();
  for (const d of log.decisions) {
    validateVerificationDecision(d);
    for (const evidence of d.evidence) {
      const signature = JSON.stringify(canonicalVerification(evidence));
      verificationAssert(
        !evidenceIDs.has(evidence.id) ||
          evidenceIDs.get(evidence.id) === signature,
        "Evidence ID was reused with different content. Keep both files for reconciliation.",
      );
      evidenceIDs.set(evidence.id, signature);
    }
    verificationAssert(
      d.previousEventId === (previous.get(d.caseId) || null),
      "Decision history is broken. Import the complete partition.",
    );
    previous.set(d.caseId, d.id);
  }
  boundedVerification(log.drafts, L.draftBytes);
  const keys = new Set();
  for (const draft of log.drafts) {
    verificationAssert(
      exact(draft, "caseId subjectKey field binding step values") &&
        text(draft.subjectKey, 1800) &&
        text(draft.field, 60) &&
        draft.caseId === draft.subjectKey + "#" + draft.field &&
        validVerificationHash(draft.binding) &&
        Number.isInteger(draft.step) &&
        draft.step >= 0 &&
        draft.step < 5 &&
        plain(draft.values) &&
        !keys.has(draft.caseId),
    );
    keys.add(draft.caseId);
    const v = draft.values;
    verificationAssert(
      exact(
        v,
        "observed evidence-type mode build url origin method notes workflow conclusion reason caption image-role conditions images previousEvidence",
      ),
    );
    for (const k of [
      "observed",
      "evidence-type",
      "mode",
      "build",
      "url",
      "origin",
      "method",
      "notes",
      "workflow",
      "conclusion",
      "reason",
      "caption",
      "image-role",
    ])
      verificationAssert(
        text(v[k], k === "notes" || k === "reason" ? L.note : 2000, true),
      );
    // Reuse evidence validation for the image/condition boundary without
    // inventing a gameplay conclusion for an unfinished draft.
    validateEvidence({
      id: "0".repeat(32),
      type: "source-capture",
      url: v.url,
      origin: v.origin,
      observedAt: "2000-01-01T00:00:00Z",
      capturedAt: "2000-01-01T00:00:00Z",
      mode: v.mode || "unknown",
      build: v.build || "unknown",
      method: v.method || "Unfinished draft",
      notes: v.notes,
      images: v.images,
      conditions: v.conditions,
    });
    verificationAssert(
      Array.isArray(v.previousEvidence) && v.previousEvidence.length <= L.refs,
    );
    v.previousEvidence.forEach(validateEvidence);
  }
  return log;
}
export function emptyVerificationLog() {
  return { version: 1, decisions: [], drafts: [] };
}
export function verificationImageHashes(log, extra = []) {
  return [
    ...new Set([
      ...log.decisions.flatMap((d) =>
        d.evidence.flatMap((e) => e.images.map((i) => i.hash)),
      ),
      ...log.drafts.flatMap((d) =>
        [
          ...(d.values.images || []),
          ...(d.values.previousEvidence || []).flatMap((e) => e.images),
        ].map((i) => i.hash),
      ),
      ...extra.map((i) => i.hash),
    ]),
  ];
}
export function verifyArchiveCoverage(current, backup, partition) {
  boundedVerification(backup);
  verificationAssert(
    backup.format === "dmz-verification-notes" &&
      backup.version === 1 &&
      backup.partition === partition,
    "Choose the exported notes file for this exact catalog.",
  );
  validateVerificationLog(backup.value);
  validateVerificationLog(current);
  const same = (a, b) =>
    JSON.stringify(canonicalVerification(a)) ===
    JSON.stringify(canonicalVerification(b));
  verificationAssert(
    current.decisions.every((d) =>
      backup.value.decisions.some((b) => b.id === d.id && same(b, d)),
    ) &&
      current.drafts.every((d) =>
        backup.value.drafts.some((b) => b.caseId === d.caseId && same(b, d)),
      ),
    "The selected file does not contain every currently saved note and draft. Save drafts, export again and choose that file.",
  );
  return true;
}
export function appendVerificationDecision(log, decision) {
  validateVerificationLog(log);
  validateVerificationDecision(decision);
  const prior = log.decisions.find((d) => d.id === decision.id);
  if (prior) {
    verificationAssert(
      JSON.stringify(canonicalVerification(prior)) ===
        JSON.stringify(canonicalVerification(decision)),
      "Decision ID conflict; no overwrite.",
    );
    return log;
  }
  verificationAssert(
    decision.previousEventId ===
      (latestVerificationDecision(log, decision.caseId)?.id || null),
    "Another decision changed this case. Reload before saving.",
  );
  return validateVerificationLog({
    ...log,
    decisions: [...log.decisions, decision],
    drafts: log.drafts.filter((d) => d.caseId !== decision.caseId),
  });
}
export function mergeVerificationLogs(current, incoming) {
  validateVerificationLog(current);
  validateVerificationLog(incoming);
  let value = structuredClone(current);
  const conflicts = [];
  for (const d of incoming.decisions) {
    try {
      value = appendVerificationDecision(value, d);
    } catch (error) {
      conflicts.push({ id: d.id, reason: error.message });
    }
  }
  // Import is preview-only if any history conflicts; caller must not apply a partial log.
  return {
    value: conflicts.length ? current : value,
    conflicts,
    added: conflicts.length
      ? 0
      : value.decisions.length - current.decisions.length,
  };
}
export function legacyVerificationPreview(entries, resolve) {
  return entries.map((e) => ({
    legacyId: e.id,
    target: resolve(e) || null,
    workflow: ["later", "fill-later"].includes(e.state)
      ? "deferred"
      : "reviewed",
    conclusion: "unassessed",
    reason: "Legacy editorial mark; no gameplay evidence migrated.",
  }));
}
