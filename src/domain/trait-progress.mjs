import layout from "../content/trait-tree-layout.json" with { type: "json" };
import { traitTreeBranches } from "./trait-tree.mjs";
import { ID } from "../content/limits.mjs";
const slots = new Map(
  layout.branches.flatMap((b) =>
    b.nodes.filter((n) => !n.recordId).map((n) => [n.key, b.key]),
  ),
);
const validId = (id) =>
  typeof id === "string" && id.length <= 100 && ID.test(id);
const exact = (v, keys) =>
  v &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  Object.keys(v).sort().join() === keys.slice().sort().join();
export function validateTraitProgress(p) {
  if (
    !exact(p, ["version", "unlocked", "revealed"]) ||
    p.version !== 1 ||
    !Array.isArray(p.unlocked) ||
    p.unlocked.length > 4096 ||
    new Set(p.unlocked).size !== p.unlocked.length ||
    !p.unlocked.every(validId) ||
    !Array.isArray(p.revealed) ||
    p.revealed.length > 51
  )
    throw Error("Invalid personal trait progress");
  if (
    new Set(p.revealed.map((r) => r?.slotId)).size !== p.revealed.length ||
    new Set(p.revealed.map((r) => r?.traitId)).size !== p.revealed.length ||
    p.revealed.some(
      (r) =>
        !exact(r, ["slotId", "traitId"]) ||
        !slots.has(r.slotId) ||
        !validId(r.traitId),
    )
  )
    throw Error("Invalid or duplicate revealed trait slot");
  return p;
}
export function readTraitProgress(workspace) {
  return workspace?.traitProgress || { version: 1, unlocked: [], revealed: [] };
}
export function updateTraitProgress(workspace, catalog, change) {
  const next = structuredClone(workspace),
    p = structuredClone(readTraitProgress(next));
  validateTraitProgress(p);
  const record = catalog.records.find(
    (r) => r.id === change.traitId && r.type === "trait",
  );
  if (change.type === "unlock") {
    if (!record || typeof change.value !== "boolean")
      throw Error("Choose an available trait and unlock state");
    p.unlocked = p.unlocked.filter((id) => id !== change.traitId);
    if (change.value) p.unlocked.push(change.traitId);
  } else if (change.type === "reveal") {
    const tree = slots.get(change.slotId);
    if (
      !tree ||
      !record ||
      record.trait?.tree !==
        (tree === "prestige" ? "Prestige" : "Random Skills")
    )
      throw Error("This revealed trait does not belong in this slot");
    p.revealed = p.revealed.filter((r) => r.slotId !== change.slotId);
    p.revealed.push({ slotId: change.slotId, traitId: change.traitId });
  } else if (change.type === "clear") {
    if (!slots.has(change.slotId))
      throw Error("Only revealed slots can be cleared");
    p.revealed = p.revealed.filter((r) => r.slotId !== change.slotId);
  } else throw Error("Unknown trait progress action");
  next.traitProgress = validateTraitProgress(p);
  return next;
}
export function resolvedTraitBranches(catalog, workspace) {
  const p = readTraitProgress(workspace),
    revealed = new Map(p.revealed.map((r) => [r.slotId, r.traitId])),
    records = new Map(
      catalog.records.filter((r) => r.type === "trait").map((r) => [r.id, r]),
    );
  return traitTreeBranches(catalog).map((branch) => ({
    ...branch,
    nodes: branch.nodes.map((n) => {
      const observedId = revealed.get(n.key),
        record = observedId ? records.get(observedId) : n.record;
      return {
        ...n,
        sourceRecordId: n.recordId,
        canReveal: slots.has(n.key),
        record,
        recordId: record?.id || null,
        observed: !!observedId,
        unresolvedId: observedId && !record ? observedId : null,
        unlocked: !!record && p.unlocked.includes(record.id),
      };
    }),
  }));
}
