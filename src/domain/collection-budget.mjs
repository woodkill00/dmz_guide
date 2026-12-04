import { collectionNeeds } from "./collection-needs.mjs";
import { upgradeBudget } from "./upgrade-budget.mjs";
import { createCollectionContributorResolver } from "./collection-contributors.mjs";
import { upgradeNeeds } from "./upgrade-needs.mjs";
// Same combined upgrade/mission/recipe projection used by Inventory; no writes/prints.
export function collectionBudget(
  pack,
  profile,
  { includeBuildTargets = false } = {},
) {
  let needs;
  if (includeBuildTargets) {
    const budget = upgradeBudget(pack, profile);
    const all = {
      status: budget.status,
      partial: budget.partial,
      used: new Set(budget.items.map((r) => r.id)),
      rows: new Map(
        budget.items.map((r) => [
          r.id,
          {
            knownConsumed: r.consumed + r.provisional,
            knownRetained: r.retained,
            required: r.required,
            quantityUnknown: r.unknown,
            contributors: r.contributorRefs.map((c) => ({
              ...c,
              partial: r.partial || r.unknown,
            })),
          },
        ]),
      ),
    };
    const planning = { ...profile, routes: { ...profile.routes } };
    for (const id of Object.keys(profile.buildTargets || {})) {
      const recipes = pack.recipes.filter(
        (r) => r.output.itemId === id && r.eligibility !== "carried",
      );
      if (
        planning.routes[id] &&
        recipes.length === 1 &&
        recipes[0].id !== planning.routes[id]
      )
        planning.routes[id] = recipes[0].id;
    }
    const collection = collectionNeeds(
      pack,
      planning,
      { all },
      {
        reported: true,
        manualTargets: profile.buildTargets,
        excludeCarried: true,
      },
    );
    needs = { all, collection, listedCollection: collection };
  } else needs = upgradeNeeds(pack, profile);
  const resolveContributors = createCollectionContributorResolver(
    pack,
    profile,
  );
  const objectiveIds = new Set(pack.objectives.map((r) => r.id));
  const items = new Map(pack.items.map((i) => [i.id, i]));
  const unavailableTargets =
    includeBuildTargets &&
    Object.keys(profile.buildTargets || {}).some(
      (id) => !needs.collection.get(id)?.additional,
    );
  return {
    status: needs.all.status,
    ...(includeBuildTargets
      ? {
          scope: "all-goals",
          unavailableTargets,
          additionalTargets: [...needs.collection.values()].filter(
            (r) => r.additional,
          ).length,
        }
      : {}),
    partial:
      needs.all.partial ||
      unavailableTargets ||
      !!needs.collection.limited ||
      (includeBuildTargets &&
        [...needs.collection.values()].some((r) => r.unknown || r.provisional)),
    items: [...needs.listedCollection.values()]
      .filter((r) => r.used && items.has(r.id))
      .map((r) => {
        const item = items.get(r.id),
          held = profile.inventory[r.id] ?? null;
        return {
          ...r,
          name: item.name,
          unit: item.unit,
          held,
          reserve: r.reserve ?? profile.reserves[r.id] ?? 0,
          partial: r.unknown || !!r.provisional || !!r.craftEstimate,
          knownRequired:
            !needs.collection.blocked &&
            !needs.collection.limited &&
            Number.isSafeInteger(r.consumed + r.retained) &&
            r.consumed + r.retained <= 1e12
              ? r.consumed + r.retained
              : 0,
          missing: r.missing ?? (r.knownMissing > 0 ? r.knownMissing : null),
          contributors: [...r.names],
          contributorRefs: resolveContributors([
            ...(r.causes || []),
            ...[...(r.rootIds || [])].map((id) => ({
              kind: objectiveIds.has(id) ? "objective" : "item",
              id,
            })),
          ]),
          lowerBound: r.missing == null && r.knownMissing > 0,
        };
      }),
  };
}
