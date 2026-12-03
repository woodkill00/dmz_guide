import { assert, boundedWalk, ID, parseBounded } from "./limits.mjs";
export const FIELD_REFERENCE_LIMIT = 8 * 1024 * 1024;
const types = new Set(["trait", "operator", "skin", "vehicle"]);
const object = (v, allowed, required = []) => {
  assert(
    v && !Array.isArray(v) && typeof v === "object",
    "Expected reference object",
  );
  assert(
    Object.keys(v).every((k) => allowed.includes(k)) &&
      required.every((k) => Object.hasOwn(v, k)),
    "Unknown or missing reference field",
  );
};
const text = (v, max = 20000) =>
  assert(
    typeof v === "string" &&
      v.length <= max &&
      !/[\u0000-\u0008\u000b\u000c\u000e-\u001f<>]/.test(v),
    "Invalid reference text",
  );
const identity = (v) =>
  assert(
    typeof v === "string" && v.length <= 100 && ID.test(v),
    "Invalid reference identity",
  );
const list = (v, max) =>
  assert(Array.isArray(v) && v.length <= max, "Reference list exceeds bounds");
export function fieldSourceURL(value) {
  try {
    const u = new URL(value);
    return (
      u.origin === "https://dmzhub.gg" &&
      !u.username &&
      !u.password &&
      !u.search &&
      !u.hash &&
      /^\/(traits|operators|skins|vehicles|locations|bosses|missions)(\/[-a-z0-9]+)*$/.test(
        u.pathname,
      ) &&
      u.href === value
    );
  } catch {
    return false;
  }
}
export function referenceURL(record) {
  assert(types.has(record.type), "Unsupported reference type");
  identity(record.id);
  return `/${record.type === "skin" ? "operators/skins" : record.type + "s"}/${record.id.replace(":", "--")}/`;
}
export function validateFieldReference(catalog, { packs = null } = {}) {
  boundedWalk(catalog);
  assert(
    new TextEncoder().encode(JSON.stringify(catalog)).length <=
      FIELD_REFERENCE_LIMIT,
    "Reference catalog exceeds 8 MiB",
  );
  object(
    catalog,
    [
      "schemaVersion",
      "catalogId",
      "packId",
      "contentVersion",
      "capturedAt",
      "game",
      "sourceReferences",
      "rulesets",
      "records",
      "enrichments",
      "coverage",
    ],
    [
      "schemaVersion",
      "catalogId",
      "packId",
      "contentVersion",
      "capturedAt",
      "game",
      "sourceReferences",
      "rulesets",
      "records",
      "enrichments",
      "coverage",
    ],
  );
  assert(catalog.schemaVersion === 1, "Unsupported reference schema");
  identity(catalog.catalogId);
  identity(catalog.packId);
  text(catalog.contentVersion, 100);
  assert(
    Number.isFinite(Date.parse(catalog.capturedAt)),
    "Invalid capture time",
  );
  object(catalog.game, ["id", "mode", "build"], ["id", "mode", "build"]);
  Object.values(catalog.game).forEach((v) => text(v, 100));
  list(catalog.sourceReferences, 100);
  for (const s of catalog.sourceReferences) {
    object(s, ["id", "url", "capturedAt", "status"], ["id", "url"]);
    text(s.id, 100);
    assert(fieldSourceURL(s.url), "Invalid source URL");
    if (s.status) text(s.status, 100);
    if (s.capturedAt)
      assert(Number.isFinite(Date.parse(s.capturedAt)), "Invalid source date");
  }
  list(catalog.rulesets, 100);
  const rules = new Set();
  for (const r of catalog.rulesets) {
    object(
      r,
      [
        "id",
        "version",
        "trees",
        "points",
        "perTree",
        "prestigeSlots",
        "sourceUrl",
        "verification",
      ],
      [
        "id",
        "version",
        "trees",
        "points",
        "perTree",
        "prestigeSlots",
        "sourceUrl",
        "verification",
      ],
    );
    identity(r.id);
    assert(!rules.has(r.id), "Duplicate ruleset");
    rules.add(r.id);
    text(r.version, 100);
    list(r.trees, 20);
    r.trees.forEach((t) => text(t, 100));
    for (const k of ["points", "perTree", "prestigeSlots"])
      assert(
        r[k] === null ||
          (Number.isSafeInteger(r[k]) && r[k] >= 0 && r[k] <= 1000),
        "Invalid trait rules",
      );
    assert(fieldSourceURL(r.sourceUrl), "Invalid rules source");
    text(r.verification, 100);
  }
  list(catalog.records, 4096);
  const ids = new Set();
  for (const r of catalog.records) {
    object(
      r,
      [
        "id",
        "type",
        "name",
        "description",
        "sourceUrl",
        "verification",
        "relations",
        "media",
        "category",
        "control",
        "operatorId",
        "bonuses",
        "trait",
        "mapId",
        "floor",
        "locks",
      ],
      [
        "id",
        "type",
        "name",
        "description",
        "sourceUrl",
        "verification",
        "relations",
        "media",
      ],
    );
    identity(r.id);
    assert(!ids.has(r.id), "Duplicate reference identity");
    ids.add(r.id);
    assert(
      types.has(r.type) && r.id.includes(`:${r.type}-`),
      "Invalid reference type or stable identity",
    );
    text(r.name, 200);
    assert(r.name.trim(), "Reference name required");
    text(r.description, 2000);
    text(r.verification, 100);
    assert(fieldSourceURL(r.sourceUrl), "Invalid record source");
    for (const k of ["category", "control", "bonuses", "mapId", "floor"])
      if (r[k] !== undefined) text(r[k], 2000);
    if (r.operatorId !== undefined) identity(r.operatorId);
    list(r.media, 16);
    for (const image of r.media) {
      object(
        image,
        ["path", "alt", "sourceUrl", "sha256"],
        ["path", "alt", "sourceUrl", "sha256"],
      );
      assert(
        /^\/assets\/field-reference\/[a-z0-9-]+\.(png|webp|jpg)$/.test(
          image.path,
        ),
        "Unsafe reference image",
      );
      text(image.alt, 500);
      assert(fieldSourceURL(image.sourceUrl), "Invalid image source");
      assert(/^[a-f0-9]{64}$/.test(image.sha256), "Invalid image digest");
    }
    list(r.relations, 100);
    for (const rel of r.relations) {
      object(
        rel,
        [
          "targetType",
          "targetId",
          "packId",
          "mapId",
          "floor",
          "sourceUrl",
          "status",
        ],
        ["targetType", "targetId", "packId", "sourceUrl", "status"],
      );
      identity(rel.targetId);
      identity(rel.packId);
      if (rel.status === "resolved")
        assert(rel.packId === catalog.packId, "Foreign resolved relation");
      assert(
        ["resolved", "unresolved"].includes(rel.status),
        "Invalid relation status",
      );
      assert(
        [
          "trait",
          "operator",
          "skin",
          "vehicle",
          "location",
          "objective",
          "item",
          "boss",
        ].includes(rel.targetType),
        "Invalid relation type",
      );
      assert(fieldSourceURL(rel.sourceUrl), "Invalid relation source");
      for (const k of ["mapId", "floor"])
        if (rel[k] !== undefined) text(rel[k], 100);
    }
    if (r.trait !== undefined) {
      object(
        r.trait,
        ["rulesetId", "tree", "cost", "prerequisites", "exclusive", "slot"],
        ["rulesetId", "tree", "cost", "prerequisites", "exclusive", "slot"],
      );
      assert(r.type === "trait", "Unexpected trait fields");
      assert(
        r.trait.rulesetId === null || rules.has(r.trait.rulesetId),
        "Missing trait ruleset",
      );
      text(r.trait.tree, 100);
      assert(
        r.trait.cost === null ||
          (Number.isSafeInteger(r.trait.cost) &&
            r.trait.cost >= 0 &&
            r.trait.cost <= 1000),
        "Invalid trait cost",
      );
      for (const k of ["prerequisites", "exclusive"]) {
        list(r.trait[k], 100);
        r.trait[k].forEach(identity);
      }
      assert(
        r.trait.slot === null ||
          (typeof r.trait.slot === "string" && r.trait.slot.length <= 100),
        "Invalid trait slot",
      );
    }
    if (r.locks !== undefined) {
      list(r.locks, 20);
      assert(
        r.locks.every((k) =>
          [
            "name",
            "description",
            "category",
            "control",
            "bonuses",
            "trait",
            "relations",
            "media",
          ].includes(k),
        ),
        "Invalid field lock",
      );
    }
  }
  for (const r of catalog.records) {
    if (r.operatorId)
      assert(
        catalog.records.some(
          (o) => o.id === r.operatorId && o.type === "operator",
        ),
        "Missing skin operator",
      );
    for (const rel of r.relations)
      if (rel.status === "resolved" && types.has(rel.targetType))
        assert(
          rel.packId === catalog.packId &&
            catalog.records.some(
              (t) =>
                t.id === rel.targetId &&
                t.type === rel.targetType &&
                (!rel.mapId || t.mapId === rel.mapId) &&
                (!rel.floor || t.floor === rel.floor),
            ),
          "Unresolved reference relation",
        );
    if (packs)
      for (const rel of r.relations.filter(
        (rel) => rel.status === "resolved" && !types.has(rel.targetType),
      )) {
        const pack = packs.find((p) => p.id === rel.packId),
          group = {
            location: "locations",
            objective: "objectives",
            item: "items",
            boss: "bosses",
          }[rel.targetType],
          target = pack?.[group]?.find((t) => t.id === rel.targetId);
        assert(
          target &&
            (!rel.mapId || target.mapId === rel.mapId) &&
            (!rel.floor || target.coordinates?.floor === rel.floor),
          "Unresolved canonical relation or map/floor mismatch",
        );
      }
  }
  list(catalog.enrichments, 4096);
  for (const row of catalog.enrichments) {
    object(
      row,
      ["id", "packId", "mapId", "floor", "description", "sourceUrl", "status"],
      ["id", "packId", "sourceUrl", "status"],
    );
    identity(row.id);
    identity(row.packId);
    assert(row.packId === catalog.packId, "Foreign enrichment");
    assert(fieldSourceURL(row.sourceUrl), "Invalid enrichment source");
    for (const k of ["mapId", "floor", "description", "status"])
      if (row[k] !== undefined) text(row[k]);
  }
  list(catalog.coverage, 20);
  for (const row of catalog.coverage) {
    object(
      row,
      ["section", "status", "observed", "declared", "reason"],
      ["section", "status", "observed", "declared", "reason"],
    );
    text(row.section, 100);
    assert(
      ["complete", "partial", "blocked", "unsupported"].includes(row.status),
      "Invalid source coverage",
    );
    assert(
      Number.isSafeInteger(row.observed) &&
        row.observed >= 0 &&
        row.observed <= 4096,
      "Invalid observed count",
    );
    assert(
      row.declared === null ||
        (Number.isSafeInteger(row.declared) &&
          row.declared >= row.observed &&
          row.declared <= 10000),
      "Invalid declared count",
    );
    text(row.reason, 2000);
  }
  return catalog;
}
export const parseFieldReference = (text, options = {}) =>
  validateFieldReference(parseBounded(text, FIELD_REFERENCE_LIMIT), options);
