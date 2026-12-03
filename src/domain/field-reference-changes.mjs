import {
  validateFieldReference,
  referenceURL,
} from "../content/field-reference.mjs";
import { stableJSON } from "./page-document.mjs";
export function referenceChanges(current, proposed) {
  validateFieldReference(current);
  validateFieldReference(proposed);
  if (
    current.catalogId !== proposed.catalogId ||
    current.packId !== proposed.packId
  )
    throw Error("Source proposal belongs to another catalog");
  const before = new Map(current.records.map((r) => [r.id, r])),
    after = new Map(proposed.records.map((r) => [r.id, r])),
    rows = [];
  for (const record of proposed.records) {
    const old = before.get(record.id);
    if (!old) {
      rows.push({
        id: record.id,
        name: record.name,
        kind: "added",
        url: referenceURL(record),
        fields: [],
      });
      continue;
    }
    const fields = [
      "name",
      "description",
      "category",
      "control",
      "bonuses",
      "trait",
      "relations",
      "media",
      "sourceUrl",
      "verification",
    ]
      .filter(
        (key) =>
          stableJSON(old[key] ?? null) !== stableJSON(record[key] ?? null),
      )
      .map((key) => ({
        key,
        before: old[key] ?? null,
        after: record[key] ?? null,
        locked: old.locks?.includes(key) || false,
      }));
    if (fields.length)
      rows.push({
        id: record.id,
        name: old.name,
        kind: "changed",
        url: referenceURL(old),
        fields,
      });
  }
  for (const record of current.records)
    if (!after.has(record.id))
      rows.push({
        id: record.id,
        name: record.name,
        kind: "missing-retained",
        url: referenceURL(record),
        fields: [],
      });
  const oldRules = new Map(current.rulesets.map((r) => [r.id, r])),
    newRules = new Map(proposed.rulesets.map((r) => [r.id, r]));
  for (const id of new Set([...oldRules.keys(), ...newRules.keys()])) {
    const a = oldRules.get(id),
      b = newRules.get(id);
    const fields = [
      ...new Set([...Object.keys(a || {}), ...Object.keys(b || {})]),
    ]
      .filter(
        (key) => stableJSON(a?.[key] ?? null) !== stableJSON(b?.[key] ?? null),
      )
      .map((key) => ({
        key,
        before: a?.[key] ?? null,
        after: b?.[key] ?? null,
        locked: false,
      }));
    if (fields.length)
      rows.push({
        id,
        type: "ruleset",
        name: `Trait rules - ${id}`,
        kind: !a ? "added" : !b ? "missing-retained" : "changed",
        url: "/traits/builds/",
        fields,
      });
  }
  return {
    kind: "dmz-reference-change-review",
    version: 1,
    catalogId: current.catalogId,
    packId: current.packId,
    fromVersion: current.contentVersion,
    toVersion: proposed.contentVersion,
    rows,
    notice:
      "Review only. Missing records and manual locks are retained; no player state or source files were changed.",
  };
}
export function affectedReferencePlans(changes, workspace, plans) {
  const ids = new Set(changes.rows.map((r) => r.id));
  if (
    !workspace ||
    workspace.packId !== changes.packId ||
    plans.packId !== changes.packId
  )
    return [];
  const builds = new Set(
    workspace.builds
      .filter(
        (b) => ids.has(b.rulesetId) || b.selections.some((id) => ids.has(id)),
      )
      .map((b) => b.id),
  );
  return workspace.planAttachments
    .filter((a) => a.buildRef && builds.has(a.buildRef.buildId))
    .map((a) => {
      const p = plans.plans.find((p) => p.id === a.planId);
      return {
        id: a.planId,
        name: p?.name || "Unavailable plan",
        url: `/run-plan/?pack=${encodeURIComponent(workspace.packId)}&plan=${encodeURIComponent(a.planId)}`,
        status: "review",
      };
    });
}
