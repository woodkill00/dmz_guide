import { assert, boundedWalk, ID, parseBounded } from "../content/limits.mjs";
import { hashBytes } from "../content/portable.mjs";
import { validateTraitBuild } from "./trait-builds.mjs";
import { validateTraitProgress } from "./trait-progress.mjs";
export const REFERENCE_STATE_BYTES = 1048576;
const uuid = (v) =>
  typeof v === "string" &&
  /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(
    v,
  );
const id = (v) => typeof v === "string" && v.length <= 100 && ID.test(v);
const text = (v, max = 100) =>
  typeof v === "string" &&
  v.length > 0 &&
  v.length <= max &&
  !/[<>\u0000-\u001f]/.test(v);
const integer = (v, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(v) && v >= 0 && v <= max;
function keys(v, allowed, required = allowed) {
  assert(
    v &&
      typeof v === "object" &&
      !Array.isArray(v) &&
      Object.keys(v).every((k) => allowed.includes(k)) &&
      required.every((k) => Object.hasOwn(v, k)),
    "Invalid reference workspace fields",
  );
}
function unique(rows, max, identity = (v) => v) {
  assert(
    Array.isArray(rows) &&
      rows.length <= max &&
      new Set(rows.map(identity)).size === rows.length,
    "Invalid reference list capacity or duplicate",
  );
}
export function newReferenceState({
  catalogId,
  packId,
  rulesetVersion = "unknown",
}) {
  return {
    kind: "dmz-field-reference",
    schemaVersion: 1,
    workspaceId: crypto.randomUUID(),
    revision: 0,
    catalogId,
    packId,
    rulesetVersion,
    builds: [],
    skinOwnership: [],
    planAttachments: [],
    activeBuildRef: null,
  };
}
export function validateBuildRef(ref) {
  keys(ref, [
    "workspaceId",
    "catalogId",
    "packId",
    "buildId",
    "buildRevision",
    "rulesetVersion",
    "selectionHash",
  ]);
  assert(
    uuid(ref.workspaceId) &&
      uuid(ref.buildId) &&
      id(ref.catalogId) &&
      id(ref.packId) &&
      integer(ref.buildRevision) &&
      ref.buildRevision > 0 &&
      text(ref.rulesetVersion) &&
      /^[a-f0-9]{64}$/.test(ref.selectionHash),
    "Invalid accepted build reference",
  );
  return ref;
}
export function validateReferenceState(s) {
  boundedWalk(s, { depth: 16, nodes: 20000, string: 20000 });
  assert(
    new TextEncoder().encode(JSON.stringify(s)).length <= REFERENCE_STATE_BYTES,
    "Reference workspace exceeds 1 MiB",
  );
  const required = [
    "kind",
    "schemaVersion",
    "workspaceId",
    "revision",
    "catalogId",
    "packId",
    "rulesetVersion",
    "builds",
    "skinOwnership",
    "planAttachments",
    "activeBuildRef",
  ];
  keys(s, [...required, "traitProgress"], required);
  if (s.traitProgress !== undefined) validateTraitProgress(s.traitProgress);
  assert(
    s.kind === "dmz-field-reference" && s.schemaVersion === 1,
    "Unsupported reference workspace schema; preserve original export",
  );
  assert(
    uuid(s.workspaceId) &&
      integer(s.revision) &&
      id(s.catalogId) &&
      id(s.packId) &&
      text(s.rulesetVersion),
    "Invalid reference workspace identity or revision",
  );
  unique(s.builds, 50, (b) => b.id);
  for (const b of s.builds) {
    const requiredBuild = [
      "id",
      "name",
      "buildRevision",
      "rulesetId",
      "rulesetVersion",
      "selections",
    ];
    keys(b, [...requiredBuild, "preset", "purpose"], requiredBuild);
    if (
      (b.preset !== undefined && typeof b.preset !== "boolean") ||
      (b.purpose !== undefined &&
        !["Solo", "Looting", "Combat", "X01", "Custom"].includes(b.purpose))
    )
      throw Error("Invalid trait preset metadata");
    assert(
      uuid(b.id) &&
        text(b.name, 80) &&
        integer(b.buildRevision) &&
        b.buildRevision > 0 &&
        id(b.rulesetId) &&
        text(b.rulesetVersion),
      "Invalid trait build",
    );
    unique(b.selections, 100);
    assert(b.selections.every(id), "Invalid trait selection");
  }
  unique(s.skinOwnership, 4096);
  assert(s.skinOwnership.every(id), "Invalid skin identity");
  unique(
    s.planAttachments,
    8,
    (a) => a.planId + "|" + a.packId + "|" + a.contentVersion,
  );
  for (const a of s.planAttachments) {
    keys(a, ["planId", "packId", "contentVersion", "buildRef", "craftTargets"]);
    assert(
      typeof a.planId === "string" &&
        /^[a-zA-Z0-9:._-]{1,120}$/.test(a.planId) &&
        a.packId === s.packId &&
        text(a.contentVersion, 120),
      "Invalid parent plan identity",
    );
    if (a.buildRef !== null) validateBuildRef(a.buildRef);
    unique(a.craftTargets, 32, (t) => t.intentId);
    assert(
      new Set(a.craftTargets.map((t) => t.priority)).size ===
        a.craftTargets.length,
      "Duplicate target priority",
    );
    for (const t of a.craftTargets) {
      keys(t, [
        "intentId",
        "itemId",
        "additionalQuantity",
        "selectedRecipeId",
        "printerScope",
        "priority",
      ]);
      assert(
        uuid(t.intentId) &&
          id(t.itemId) &&
          integer(t.additionalQuantity, 1000000) &&
          t.additionalQuantity > 0 &&
          (t.selectedRecipeId === null || id(t.selectedRecipeId)) &&
          ["fob", "x01"].includes(t.printerScope) &&
          integer(t.priority, 31),
        "Invalid craft target",
      );
    }
  }
  if (s.activeBuildRef !== null)
    assert(
      uuid(s.activeBuildRef) && s.builds.some((b) => b.id === s.activeBuildRef),
      "Invalid active build",
    );
  return s;
}
export const parseReferenceState = (text) =>
  validateReferenceState(
    parseBounded(text, REFERENCE_STATE_BYTES, {
      depth: 16,
      nodes: 20000,
      string: 20000,
    }),
  );
export async function buildReference(state, build) {
  validateReferenceState(state);
  assert(
    state.builds.some((b) => b.id === build.id),
    "Build not in this workspace",
  );
  return {
    workspaceId: state.workspaceId,
    catalogId: state.catalogId,
    packId: state.packId,
    buildId: build.id,
    buildRevision: build.buildRevision,
    rulesetVersion: build.rulesetVersion,
    selectionHash: await hashBytes(
      new TextEncoder().encode(JSON.stringify([...build.selections].sort())),
    ),
  };
}
export async function effectiveRulesVersion(catalog, rulesetId) {
  const rules = catalog.rulesets.find((r) => r.id === rulesetId);
  if (!rules) return "missing";
  const traits = catalog.records
    .filter((r) => r.type === "trait" && r.trait?.rulesetId === rulesetId)
    .map((r) => ({ id: r.id, trait: r.trait }))
    .sort((a, b) => a.id.localeCompare(b.id));
  const hash = await hashBytes(
    new TextEncoder().encode(JSON.stringify({ rules, traits })),
  );
  return `${rules.version.slice(0, 32)}:${hash.slice(0, 32)}`;
}
export async function resolveBuildReference(
  state,
  ref,
  { catalog = null } = {},
) {
  validateReferenceState(state);
  validateBuildRef(ref);
  if (
    ref.workspaceId !== state.workspaceId ||
    ref.catalogId !== state.catalogId ||
    ref.packId !== state.packId
  )
    return { status: "incompatible", reason: "Workspace or catalog differs" };
  const build = state.builds.find((b) => b.id === ref.buildId);
  if (!build)
    return { status: "missing", reason: "Referenced build is unavailable" };
  const actual = await buildReference(state, build);
  if (catalog) {
    if (
      catalog.catalogId !== state.catalogId ||
      catalog.packId !== state.packId
    )
      return { status: "incompatible", reason: "Current catalog differs" };
    const rules = catalog.rulesets.find((r) => r.id === build.rulesetId),
      version = await effectiveRulesVersion(catalog, build.rulesetId);
    if (
      !rules ||
      version !== ref.rulesetVersion ||
      build.selections.some(
        (id) => !catalog.records.some((r) => r.id === id && r.type === "trait"),
      )
    )
      return {
        status: "changed",
        reason:
          "Current rules or available traits changed; revalidate explicitly",
        build,
      };
  }
  if (
    actual.buildRevision !== ref.buildRevision ||
    actual.selectionHash !== ref.selectionHash ||
    actual.rulesetVersion !== ref.rulesetVersion ||
    state.rulesetVersion !== ref.rulesetVersion
  )
    return {
      status: "changed",
      reason: "Build selections or rules changed; reconfirm explicitly",
      build,
    };
  const readiness = catalog
    ? validateTraitBuild(catalog, build.selections, build.rulesetId).status
    : "unknown";
  return { status: "exact", build, readiness, ready: readiness === "valid" };
}
export function activeCraftTargets(state, plans, catalog) {
  validateReferenceState(state);
  if (
    plans.packId !== state.packId ||
    plans.contentVersion !== catalog.contentVersion ||
    (catalog.id || catalog.packId) !== state.packId
  )
    return [];
  const seen = new Set(),
    targets = [];
  for (const a of state.planAttachments) {
    if (
      a.packId !== plans.packId ||
      a.contentVersion !== plans.contentVersion ||
      !plans.plans.some((p) => p.id === a.planId)
    )
      continue;
    for (const t of [...a.craftTargets].sort(
      (x, y) => x.priority - y.priority,
    )) {
      if (seen.has(t.intentId)) continue;
      const item = catalog.items?.find((i) => i.id === t.itemId),
        recipe = catalog.recipes?.find(
          (r) => r.id === t.selectedRecipeId && r.output.itemId === t.itemId,
        );
      if (
        !item ||
        !recipe ||
        recipe.eligibility === "carried" ||
        t.printerScope !== "fob"
      )
        continue;
      seen.add(t.intentId);
      targets.push({
        ...t,
        demandId: `field-reference:${t.intentId}`,
        planId: a.planId,
      });
    }
  }
  return targets;
}
