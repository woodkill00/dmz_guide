import { validateQualityLog } from "./site-quality.mjs";
import { weaponURL } from "./weapon-routes.mjs";
import { parseBounded } from "../content/limits.mjs";
import { hashBytes } from "../content/portable.mjs";
import { validateReferenceState } from "./field-reference-state.mjs";

export const WORKSPACE_MODULES = Object.freeze({
  reference: {
    label: "Traits, skins and linked craft targets",
    restore: "/traits/builds/#reference-backups",
  },
  profile: {
    label: "Guide profile",
    restore: "/settings/",
  },
  field: {
    label: "Field backup with photos",
    restore: "/field-desk/#field-backups",
  },
  audit: {
    label: "Mission editorial audit",
    restore: "/missions/audit/",
  },
  plans: {
    label: "Named run plans",
    restore: "/run-plan/",
  },
  map: {
    label: "Map private workspace",
    restore: "/map/?tool=backups",
  },
  quality: {
    label: "Content quality editorial notes",
    restore: "/quality/",
  },
  armory: {
    label: "Armory workspace",
    restore: weaponURL("", "backups"),
  },
});
const MAX_BYTES = 32 * 1024 * 1024;
const MAX_PART = 20 * 1024 * 1024;
const encoder = new TextEncoder();

function checkedOrigin(value) {
  if (value === null) return null;
  try {
    const url = new URL(value);
    if (
      typeof value !== "string" ||
      !["http:", "https:"].includes(url.protocol) ||
      url.origin !== value
    )
      throw Error();
    return value;
  } catch {
    throw Error("Invalid workspace origin metadata");
  }
}

export function moduleKind(value) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw Error("Choose a supported JSON workspace export");
  if (value.kind === "dmz-field-reference") {
    validateReferenceState(value);
    return "reference";
  }
  if (
    value.version === 1 &&
    Object.keys(value).sort().join() === "entries,version"
  ) {
    validateQualityLog(value);
    return "quality";
  }
  if (value.kind === "dmz-field-backup" && value.version === 1) return "field";
  if (value.kind === "dmz-private-map-workspace" && value.schemaVersion === 1)
    return "map";
  if (value.format === "dmz-armory-backup" && value.version === 1)
    return "armory";
  if (value.kind === "dmz-run-plans" && value.version === 1) return "plans";
  if (
    value.version === 1 &&
    value.pageSet === "hajin-launch" &&
    Array.isArray(value.entries)
  )
    return "audit";
  if (
    Number.isSafeInteger(value.schemaVersion) &&
    value.packId &&
    value.inventory &&
    value.completion
  )
    return "profile";
  throw Error(
    "Unsupported workspace export; keep the original file for its owner tool",
  );
}

const parse = (text, max = MAX_PART) =>
  parseBounded(text, max, {
    depth: 24,
    nodes: 250000,
    string: max,
  });

/** Bundle only files explicitly selected by the owner. No cross-origin reads. */
export async function createWorkspaceManifest(
  files,
  { exportOrigin = globalThis.location?.origin ?? null } = {},
) {
  checkedOrigin(exportOrigin);
  if (!Array.isArray(files) || !files.length || files.length > 8)
    throw Error("Choose one to eight workspace exports");
  const modules = [],
    seen = new Set();
  let total = 0;
  for (const file of files) {
    if (
      typeof file.name !== "string" ||
      !file.name ||
      file.name.length > 120 ||
      /[\\/\u0000-\u001f]/.test(file.name) ||
      typeof file.text !== "string"
    )
      throw Error("Invalid workspace file");
    const bytes = encoder.encode(file.text);
    if (!bytes.length || bytes.length > MAX_PART)
      throw Error("Workspace module exceeds 20 MiB");
    total += bytes.length;
    if (total > MAX_BYTES) throw Error("Workspace bundle exceeds 32 MiB");
    const payload = parse(file.text);
    const id = moduleKind(payload);
    if (seen.has(id))
      throw Error(`Choose only one ${WORKSPACE_MODULES[id].label} export`);
    seen.add(id);
    modules.push({
      id,
      name: file.name,
      origin: checkedOrigin(file.origin ?? null),
      provenance: file.origin == null ? "unknown" : "recorded",
      bytes: bytes.length,
      sha256: await hashBytes(bytes),
      text: file.text,
    });
  }
  const bundle = {
    kind: "dmz-workspace-manifest",
    version: 1,
    createdAt: new Date().toISOString(),
    exportOrigin,
    modules,
    omitted: Object.keys(WORKSPACE_MODULES).filter((id) => !seen.has(id)),
    notice:
      "Private files. Each owner tool validates and restores its module separately; this bundle does not perform a cross-origin transaction.",
  };
  if (encoder.encode(JSON.stringify(bundle)).length > 36 * 1024 * 1024)
    throw Error("Serialized workspace bundle exceeds 36 MiB");
  return bundle;
}

/** Recompute every digest before offering any module for owner-side restore. */
export async function inspectWorkspaceManifest(bundle) {
  if (
    !bundle ||
    bundle.kind !== "dmz-workspace-manifest" ||
    bundle.version !== 1 ||
    !Array.isArray(bundle.modules) ||
    !bundle.modules.length ||
    bundle.modules.length > 8 ||
    !Array.isArray(bundle.omitted)
  )
    throw Error("Unsupported workspace manifest");
  checkedOrigin(bundle.exportOrigin ?? null);
  const seen = new Set();
  let total = 0;
  for (const row of bundle.modules) {
    if (
      !row ||
      !WORKSPACE_MODULES[row.id] ||
      seen.has(row.id) ||
      ![undefined, "unknown", "recorded"].includes(row.provenance) ||
      (row.provenance === "recorded" && row.origin == null) ||
      (row.provenance === "unknown" && row.origin !== null) ||
      typeof row.name !== "string" ||
      !row.name ||
      row.name.length > 120 ||
      /[\\/\u0000-\u001f]/.test(row.name) ||
      typeof row.text !== "string" ||
      !Number.isSafeInteger(row.bytes) ||
      row.bytes < 1 ||
      row.bytes > MAX_PART ||
      !/^[a-f0-9]{64}$/.test(row.sha256)
    )
      throw Error("Invalid workspace module metadata");
    checkedOrigin(row.origin ?? null);
    seen.add(row.id);
    const bytes = encoder.encode(row.text);
    total += bytes.length;
    if (
      total > MAX_BYTES ||
      bytes.length !== row.bytes ||
      (await hashBytes(bytes)) !== row.sha256 ||
      moduleKind(parse(row.text)) !== row.id
    )
      throw Error("Workspace module digest or type changed; nothing restored");
  }
  const expectedOmitted = Object.keys(WORKSPACE_MODULES).filter(
    (id) => !seen.has(id),
  );
  const legacyOmitted = expectedOmitted.filter((id) => id !== "reference");
  if (
    JSON.stringify(bundle.omitted) !== JSON.stringify(expectedOmitted) &&
    !(
      !seen.has("reference") &&
      JSON.stringify(bundle.omitted) === JSON.stringify(legacyOmitted)
    )
  )
    throw Error("Workspace omission list does not match bundled files");
  return {
    modules: bundle.modules.map((row) => ({
      id: row.id,
      label: WORKSPACE_MODULES[row.id].label,
      bytes: row.bytes,
      origin: row.origin,
      provenance: row.provenance ?? "legacy-unverified",
      restore: WORKSPACE_MODULES[row.id].restore,
      requiresOwnerValidation: true,
    })),
    omitted: expectedOmitted,
    totalBytes: total,
    exportOrigin: bundle.exportOrigin ?? null,
  };
}
