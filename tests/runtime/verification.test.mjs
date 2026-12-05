import test from "node:test";
import assert from "node:assert/strict";
import {
  verificationCase,
  subjectKey,
  filterVerificationSubjects,
  duplicateVerificationCandidates,
  verificationHash,
  verificationHref,
  resolveVerificationTarget,
  nextVerificationField,
} from "../../src/domain/verification-cases.mjs";
import { protocolFor } from "../../src/domain/verification-protocols.mjs";
import {
  emptyVerificationLog,
  validateVerificationDecision,
  appendVerificationDecision,
  mergeVerificationLogs,
  decisionFreshness,
  legacyVerificationPreview,
  validateVerificationLog,
  boundedVerification,
  safeEvidenceURL,
  verifyArchiveCoverage,
  verificationImageHashes,
} from "../../src/domain/verification-decisions.mjs";
import {
  mapVerificationSubjects,
  routeVerificationSubjects,
} from "../../src/domain/verification-adapters.mjs";
import {
  weaponMeasurementSummary,
  verificationRequirementImpact,
} from "../../src/domain/verification-impact.mjs";
import {
  syntheticSubject,
  syntheticEvidence,
  syntheticDecision,
} from "../fixtures/verification/records.mjs";

test("compact verification navigation resolves exact identities and fails closed on ambiguity", () => {
  const subject = syntheticSubject(),
    other = syntheticSubject("item", { name: "Different" });
  other.key = subject.key + "different";
  const params = new URL(
    verificationHref(subject.key, "rarity"),
    "https://example.invalid",
  ).searchParams;
  assert.equal(
    resolveVerificationTarget(params, [subject, other]),
    subject.key,
  );
  assert.equal(params.get("field"), "rarity");
  assert.ok(verificationHref(subject.key).length < 60);
  assert.throws(
    () => resolveVerificationTarget(params, [subject, { ...subject }]),
    /ambiguous/,
  );
  assert.throws(() => resolveVerificationTarget(params, []), /missing/);
  assert.equal(
    resolveVerificationTarget(new URLSearchParams({ subject: subject.key }), [
      subject,
    ]),
    subject.key,
  );
});
test("field-focused next case preserves pictures and skips current reviewed fields", async () => {
  const subject = syntheticSubject(),
    empty = emptyVerificationLog();
  assert.equal(
    await nextVerificationField(subject, empty, "picture"),
    "picture",
  );
  const active = await verificationCase(subject, "picture"),
    review = appendVerificationDecision(empty, syntheticDecision(active));
  assert.equal(await nextVerificationField(subject, review, "picture"), null);
  assert.equal(
    await nextVerificationField(subject, review, "", "picture"),
    "identity",
  );
  subject.record.assetId = "synthetic:new-image";
  assert.equal(
    await nextVerificationField(subject, review, "picture"),
    "picture",
  );
});
test("archive coverage requires every exact saved event and draft", async () => {
  const active = await verificationCase(syntheticSubject(), "rarity"),
    decision = syntheticDecision(active);
  const value = appendVerificationDecision(emptyVerificationLog(), decision);
  const backup = {
    format: "dmz-verification-notes",
    version: 1,
    partition: "synthetic",
    value: structuredClone(value),
  };
  assert.equal(verifyArchiveCoverage(value, backup, "synthetic"), true);
  assert.throws(
    () =>
      verifyArchiveCoverage(
        value,
        { ...backup, value: emptyVerificationLog() },
        "synthetic",
      ),
    /every/,
  );
  assert.throws(
    () => verifyArchiveCoverage(value, backup, "other"),
    /exact catalog/,
  );
  assert.deepEqual(verificationImageHashes(value), []);
});
test("named but unaligned normalized sources cannot approve precise placements", () => {
  const snapshot = {
    mapId: "hajin",
    coordinateVersion: "uncalibrated-provider",
    records: [{ id: "synthetic", x: 0.4, y: 0.5 }],
  };
  assert.equal(
    mapVerificationSubjects(snapshot, "synthetic")[0].registered,
    false,
  );
  snapshot.coordinateVersion = "hajin-official-v1-4096";
  assert.equal(
    mapVerificationSubjects(snapshot, "synthetic")[0].registered,
    true,
  );
});

test("all subject protocols are unique and give actionable questions/cautions", () => {
  for (const kind of [
    "item",
    "recipe",
    "order",
    "upgrade",
    "location",
    "map",
    "marker",
    "key",
    "weapon",
    "attachment",
    "guide",
  ]) {
    const rows = protocolFor({ kind });
    assert.equal(new Set(rows.map((x) => x.id)).size, rows.length);
    assert.ok(
      rows.every((x) => x.question.length > 30 && x.caution.length > 20),
    );
  }
});
test("field binding excludes unrelated description changes but catches rarity changes", async () => {
  const s = syntheticSubject();
  const original = await verificationCase(s, "rarity");
  const unrelated = structuredClone(s);
  unrelated.record.description = "Different prose";
  unrelated.sources[0].description = "Unrelated changed paragraph";
  assert.equal(
    (await verificationCase(unrelated, "rarity")).binding,
    original.binding,
  );
  unrelated.record.rarity = "rare";
  assert.notEqual(
    (await verificationCase(unrelated, "rarity")).binding,
    original.binding,
  );
});
test("reused source capture ID cannot hide changed exact field claim", async () => {
  const s = syntheticSubject();
  s.sources[0].fieldClaims = { rarity: "old hash" };
  const before = await verificationCase(s, "rarity");
  s.sources[0].fieldClaims.rarity = "changed bytes";
  assert.notEqual(
    (await verificationCase(s, "rarity")).binding,
    before.binding,
  );
});
test("review axes, stable IDs, alias search and duplicate candidates do not merge records", async () => {
  const a = syntheticSubject(),
    b = syntheticSubject();
  b.ref = { ...b.ref, recordId: "synthetic:other", floorId: "2" };
  b.key = subjectKey(b.ref);
  b.floorId = "2";
  assert.notEqual(a.key, b.key);
  assert.equal(
    filterVerificationSubjects([a, b], { query: "synthetic alias" }).length,
    2,
  );
  assert.equal(
    duplicateVerificationCandidates([a, b], a)[0].automaticMerge,
    false,
  );
  const active = await verificationCase(a, "rarity");
  const decision = syntheticDecision(active);
  assert.equal(decisionFreshness(decision, active), "current");
  assert.equal(
    decisionFreshness({ ...decision, binding: "a".repeat(64) }, active),
    "stale",
  );
  assert.equal(decisionFreshness(decision, null), "unresolved-subject");
});
test("history append idempotency and conflicting imports preserve prior state", async () => {
  const active = await verificationCase(syntheticSubject(), "rarity"),
    d = syntheticDecision(active);
  const one = appendVerificationDecision(emptyVerificationLog(), d);
  assert.equal(appendVerificationDecision(one, d), one);
  assert.throws(
    () =>
      appendVerificationDecision(one, { ...d, reason: "Different payload" }),
    /conflict/,
  );
  const branch = appendVerificationDecision(emptyVerificationLog(), {
    ...d,
    id: "3".repeat(32),
  });
  const preview = mergeVerificationLogs(one, branch);
  assert.equal(preview.conflicts.length, 1);
  assert.equal(preview.value, one);
});
test("no evidence or wrong mode cannot become gameplay-confirmed", async () => {
  const active = await verificationCase(syntheticSubject(), "rarity");
  assert.throws(
    () =>
      validateVerificationDecision(
        syntheticDecision(active, {
          conclusion: "gameplay-observed",
          evidence: [],
        }),
      ),
    /DMZ observation/,
  );
  assert.throws(
    () =>
      validateVerificationDecision(
        syntheticDecision(active, {
          conclusion: "gameplay-observed",
          evidence: [
            syntheticEvidence({
              type: "gameplay-observation",
              mode: "multiplayer",
            }),
          ],
        }),
      ),
    /DMZ observation/,
  );
  assert.ok(
    validateVerificationDecision(
      syntheticDecision(active, {
        conclusion: "gameplay-observed",
        evidence: [syntheticEvidence({ type: "gameplay-observation" })],
      }),
    ),
  );
});
test("defer/not-applicable retain reasons and cannot inherit gameplay conclusion", async () => {
  const active = await verificationCase(syntheticSubject(), "rarity");
  assert.throws(
    () =>
      validateVerificationDecision(
        syntheticDecision(active, { workflow: "deferred" }),
      ),
    /Deferred/,
  );
  assert.ok(
    validateVerificationDecision(
      syntheticDecision(active, {
        workflow: "deferred",
        conclusion: "unassessed",
        evidence: [],
      }),
    ),
  );
  assert.throws(() =>
    validateVerificationDecision(
      syntheticDecision(active, { conclusion: "not-applicable", reason: "" }),
    ),
  );
});
test("copied source origins cannot claim independent corroboration", async () => {
  const active = await verificationCase(syntheticSubject(), "sources");
  const e = syntheticEvidence({
    conditions: { independentOrigin: "confirmed" },
  });
  assert.throws(
    () =>
      validateVerificationDecision(
        syntheticDecision(active, {
          conclusion: "source-corroborated",
          evidence: [e, { ...e, id: "3".repeat(32) }],
        }),
      ),
    /independent/,
  );
  assert.ok(
    validateVerificationDecision(
      syntheticDecision(active, {
        conclusion: "source-corroborated",
        evidence: [
          e,
          {
            ...e,
            id: "3".repeat(32),
            url: "https://other.invalid/fixture",
            origin: "Other reviewed original",
          },
        ],
      }),
    ),
  );
});
test("same source page with different origin labels cannot corroborate itself", async () => {
  const active = await verificationCase(syntheticSubject(), "sources");
  const e = syntheticEvidence({
    conditions: { independentOrigin: "confirmed" },
  });
  assert.throws(
    () =>
      validateVerificationDecision(
        syntheticDecision(active, {
          conclusion: "source-corroborated",
          evidence: [
            e,
            {
              ...e,
              id: "3".repeat(32),
              origin: "Different free-text label",
              url: e.url + "#section",
            },
          ],
        }),
      ),
    /independent/,
  );
});
test("weapon gameplay observations require conditions and trials; unknown health stays explicit", async () => {
  const active = await verificationCase(syntheticSubject("weapon"), "stats");
  const e = syntheticEvidence({ type: "gameplay-observation" });
  assert.throws(
    () =>
      validateVerificationDecision(
        syntheticDecision(active, {
          conclusion: "gameplay-observed",
          evidence: [e],
        }),
      ),
    /conditions/,
  );
  e.conditions = {
    stat: "shots to kill",
    variant: "Synthetic base",
    attachments: "none",
    rangeMeters: "10",
    hitRegion: "torso",
    targetHealth: "unknown",
    targetArmor: "unknown",
    trials: "1",
    timingMethod: "manual",
    uncertainty: "unknown",
  };
  assert.ok(
    validateVerificationDecision(
      syntheticDecision(active, {
        conclusion: "gameplay-observed",
        evidence: [e],
      }),
    ),
  );
  assert.equal(weaponMeasurementSummary(e).exactDamage, null);
});
test("legacy preview never fabricates evidence, and does not mutate source", () => {
  const entries = [
      { id: "old", state: "checked" },
      { id: "later", state: "fill-later" },
    ],
    before = JSON.stringify(entries);
  const rows = legacyVerificationPreview(entries, () => null);
  assert.equal(rows[0].conclusion, "unassessed");
  assert.equal(rows[1].workflow, "deferred");
  assert.equal(JSON.stringify(entries), before);
});
test("untrusted URLs, nesting, unknown fields and oversized notes are rejected", async () => {
  assert.equal(safeEvidenceURL("javascript:alert(1)"), false);
  assert.equal(safeEvidenceURL("https://user:pass@example.com"), false);
  let value = {};
  for (let i = 0; i < 20; i++) value = { nested: value };
  assert.throws(() => boundedVerification(value), /complex/);
  assert.throws(() =>
    boundedVerification(JSON.parse('{"__proto__":{"pollute":true}}')),
  );
  const d = syntheticDecision(
    await verificationCase(syntheticSubject(), "rarity"),
  );
  assert.throws(() =>
    validateVerificationDecision({ ...d, reason: "x".repeat(4001) }),
  );
  assert.throws(() =>
    validateVerificationLog({
      ...emptyVerificationLog(),
      inventory: { cash: 1 },
    }),
  );
});
test("X01 floors and entrance identities remain distinct, floor image changes stale placement", async () => {
  const snapshot = {
    mapId: "x01",
    coordinateVersion: "source-x01-v1",
    source: "https://example.invalid/x01",
    capturedAt: "2026-12-05",
    floors: [
      { id: 1, name: "First", sha256: "old" },
      { id: 2, name: "Second" },
    ],
    markers: [
      { id: "door-1", name: "Synthetic room", x: 0.5, y: 0.5, floor: 1 },
      { id: "door-2", name: "Synthetic room", x: 0.5, y: 0.5, floor: 2 },
    ],
  };
  const rows = mapVerificationSubjects(snapshot, "synthetic");
  assert.notEqual(rows[0].key, rows[1].key);
  assert.equal(
    duplicateVerificationCandidates(rows, rows[0])[0].sameFloor,
    false,
  );
  const before = await verificationCase(rows[0], "position");
  snapshot.floors[0].sha256 = "new";
  assert.notEqual(
    (
      await verificationCase(
        mapVerificationSubjects(snapshot, "synthetic")[0],
        "position",
      )
    ).binding,
    before.binding,
  );
  assert.equal(
    mapVerificationSubjects(
      { ...snapshot, coordinateVersion: undefined },
      "synthetic",
    )[0].registered,
    false,
  );
});
test("same graph edge ID with changed geometry invalidates only its route case", async () => {
  const graph = {
    mapId: "hajin",
    coordinateSpaceVersion: "hajin-official-v1-4096",
    edges: [
      {
        id: "a",
        from: "1",
        to: "2",
        direction: "both",
        blocked: false,
        points: [
          [0, 0],
          [1, 1],
        ],
      },
      {
        id: "b",
        from: "2",
        to: "3",
        direction: "both",
        blocked: false,
        points: [
          [1, 1],
          [2, 2],
        ],
      },
    ],
  };
  const old = await Promise.all(
    routeVerificationSubjects(graph).map((s) => verificationCase(s, "route")),
  );
  graph.edges[0].points[1] = [2, 1];
  const next = await Promise.all(
    routeVerificationSubjects(graph).map((s) => verificationCase(s, "route")),
  );
  assert.notEqual(old[0].binding, next[0].binding);
  assert.equal(old[1].binding, next[1].binding);
});
test("cost impact keeps unknown quantities and weapon trials cannot invent exact damage", () => {
  assert.deepEqual(
    verificationRequirementImpact(
      { inputs: [{ itemId: "synthetic:a", quantity: 2 }] },
      { inputs: [{ itemId: "synthetic:a", quantity: null }] },
    ),
    [{ itemId: "synthetic:a", before: 2, after: null, delta: null }],
  );
  assert.equal(weaponMeasurementSummary(syntheticEvidence()).exactDamage, null);
  assert.match(weaponMeasurementSummary(syntheticEvidence()).reason, /unknown/);
});
test("context, variant and targeted patch changes affect weapon stats without touching picture binding", async () => {
  const s = syntheticSubject("weapon", { official: { rpm: 600 } });
  s.dependencies = { stats: [{ variant: "apex", patch: "old" }] };
  const stat = await verificationCase(s, "stats"),
    picture = await verificationCase(s, "picture");
  s.dependencies.stats[0].patch = "new";
  assert.notEqual((await verificationCase(s, "stats")).binding, stat.binding);
  assert.equal((await verificationCase(s, "picture")).binding, picture.binding);
});
test("10,000 subjects searchable and deterministically sorted without mutation", () => {
  const s = syntheticSubject(),
    rows = Array.from({ length: 10000 }, (_, i) => ({
      ...s,
      key: String(i),
      name: "Synthetic " + (10000 - i),
    }));
  const before = rows[0].name,
    start = performance.now();
  const sorted = filterVerificationSubjects(rows, { query: "Synthetic" });
  assert.equal(sorted.length, 10000);
  assert.equal(sorted[0].name, "Synthetic 1");
  assert.equal(rows[0].name, before);
  assert.ok(performance.now() - start < 2000);
});
