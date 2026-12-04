import { spoilerGuard } from "./progression.mjs";
import { recordDetailHref } from "./mission-links.mjs";
export function createCollectionContributorResolver(pack, profile) {
  const guard = spoilerGuard(pack, profile.spoilers);
  const indexes = {
    objective: new Map(pack.objectives.map((r) => [r.id, r])),
    recipe: new Map(pack.recipes.map((r) => [r.id, r])),
    item: new Map(pack.items.map((r) => [r.id, r])),
  };
  return (entries) => {
    const seen = new Set(),
      result = [];
    for (const entry of entries) {
      const record = indexes[entry.kind]?.get(entry.id),
        key = entry.kind + ":" + entry.id;
      if (
        !record ||
        seen.has(key) ||
        (!profile.spoilers &&
          (record.spoiler ||
            guard.limited ||
            guard.contains(record.id) ||
            guard.contains(record.name)))
      )
        continue;
      seen.add(key);
      result.push({
        kind: entry.kind,
        id: record.id,
        name: record.name,
        href: recordDetailHref(pack.id, record.id),
      });
    }
    return result;
  };
}
export function collectionContributorRefs(pack, profile, entries) {
  return createCollectionContributorResolver(pack, profile)(entries);
}
export function matchesCollectionSearch(row, query) {
  return [
    row.name,
    ...(row.contributors || []),
    ...(row.contributorRefs || []).map((ref) => ref.name),
  ]
    .join(" ")
    .toLowerCase()
    .includes(query.trim().toLowerCase());
}
