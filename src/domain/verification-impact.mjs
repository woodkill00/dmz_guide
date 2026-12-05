import { verificationHash } from "./verification-cases.mjs";
import { newProfile } from "./profile.mjs";
import { upgradeNeeds } from "./upgrade-needs.mjs";
export function verificationCatalogImpact(before, after) {
  const describe = (pack) =>
    new Map(
      [...upgradeNeeds(pack, newProfile(pack)).listedCollection].map(
        ([id, v]) => [
          id,
          { required: v.required ?? null, missing: v.missing ?? null },
        ],
      ),
    );
  const old = describe(before),
    next = describe(after);
  return [...new Set([...old.keys(), ...next.keys()])]
    .filter(
      (id) =>
        JSON.stringify(old.get(id) || null) !==
        JSON.stringify(next.get(id) || null),
    )
    .map((id) => ({
      id,
      before: old.get(id) || null,
      after: next.get(id) || null,
    }));
}
export function verificationRelated(pack, record) {
  const records = [
    ...(pack.items || []),
    ...(pack.recipes || []),
    ...(pack.objectives || []),
    ...(pack.locations || []),
    ...(pack.guides || []),
  ];
  return records
    .filter(
      (r) =>
        r.id !== record.id &&
        [
          ...(r.inputs || []).map((i) => i.itemId),
          ...(r.requirements || []).map((i) => i.itemId),
          ...(r.prerequisites || []),
          ...(r.relatedIds || []),
          ...(r.locationIds || []),
          r.output?.itemId,
        ].includes(record.id),
    )
    .map((r) => ({
      id: r.id,
      name: r.name || r.title || r.id,
      requirements: r.requirements || r.inputs || [],
      output: r.output || null,
    }));
}
export async function verificationDependencyChanges(previous, current) {
  const changes = [];
  for (const key of new Set([
    ...Object.keys(previous),
    ...Object.keys(current),
  ]))
    if (
      (await verificationHash(previous[key] ?? null)) !==
      (await verificationHash(current[key] ?? null))
    )
      changes.push(key);
  return changes;
}
export function verificationRequirementImpact(before, after) {
  const counts = (r) =>
    new Map(
      (r.inputs || r.requirements || []).map((x) => [x.itemId, x.quantity]),
    );
  const old = counts(before),
    next = counts(after);
  return [...new Set([...old.keys(), ...next.keys()])]
    .map((itemId) => ({
      itemId,
      before: old.has(itemId) ? old.get(itemId) : 0,
      after: next.has(itemId) ? next.get(itemId) : 0,
    }))
    .filter((x) => x.before !== x.after)
    .map((x) => ({
      ...x,
      delta:
        Number.isFinite(x.before) && Number.isFinite(x.after)
          ? x.after - x.before
          : null,
    }));
}
export function weaponMeasurementSummary(evidence) {
  const c = evidence.conditions || {};
  const knownHealth =
    Number(c.targetHealth) > 0 && Number.isFinite(Number(c.targetHealth));
  return {
    mode: evidence.mode,
    build: evidence.build,
    exactDamage: null,
    reason: knownHealth
      ? "Observed trials retained; exact damage requires a controlled validated damage measurement, not just shots-to-kill."
      : "Target health is unknown. Shots-to-kill cannot establish exact damage.",
    trials: c.trials || "Not recorded",
    variant: c.variant || "Unknown",
  };
}
