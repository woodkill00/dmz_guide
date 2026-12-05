import { subjectKey } from "../../../src/domain/verification-cases.mjs";
export function syntheticSubject(kind = "item", record = {}) {
  const ref = {
    owner: "catalog",
    packId: "synthetic:verification",
    collection: kind === "recipe" ? "recipes" : "items",
    recordId: "synthetic:material",
  };
  return {
    ref,
    key: subjectKey(ref),
    name: "Synthetic material · NOT GAME DATA",
    kind,
    category: "Synthetic",
    mapId: "",
    floorId: "",
    packId: ref.packId,
    aliases: ["synthetic alias"],
    record: {
      id: ref.recordId,
      name: "Synthetic material",
      rarity: "common",
      ...record,
    },
    sources: [
      {
        id: "synthetic-source",
        url: "https://example.invalid/fixture",
        date: "2026-12-05",
      },
    ],
    context: { mode: "dmz", build: "unknown" },
    dependencies: {},
    readerURL: "/items/synthetic--material/",
    editorURL: "/quality/verify/",
  };
}
export function syntheticEvidence(changes = {}) {
  return {
    id: "1".repeat(32),
    type: "source-capture",
    url: "https://example.invalid/fixture",
    origin: "synthetic original",
    observedAt: "2026-12-05T12:00:00Z",
    capturedAt: "2026-12-05T12:00:00Z",
    mode: "dmz",
    build: "unknown",
    method: "Synthetic software evidence; not game data",
    notes: "",
    images: [],
    conditions: {},
    ...changes,
  };
}
export function syntheticDecision(active, changes = {}) {
  return {
    id: "2".repeat(32),
    caseId: active.id,
    subjectKey: active.subjectKey,
    field: active.field,
    binding: active.binding,
    protocolVersion: 1,
    previousEventId: null,
    recordedAt: "2026-12-05T12:00:00Z",
    workflow: "reviewed",
    conclusion: "source-reported",
    reason: "Synthetic comparison for software testing only",
    evidence: [syntheticEvidence()],
    ...changes,
  };
}
