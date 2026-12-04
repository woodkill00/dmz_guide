import { extractionCount } from "./weapon-acquisition.mjs";
// Presentation only: the caller supplies its established class/name order.
export function dashboardWeaponOverview(
  weapons,
  snapshot,
  { query = "", limit = 8 } = {},
) {
  if (
    typeof query !== "string" ||
    query.length > 200 ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > 200
  )
    throw Error("Invalid weapon overview filters");
  const q = query.trim().toLowerCase(),
    pending = [],
    completed = [];
  for (const weapon of weapons) {
    if (
      !`${weapon.name} ${weapon.category} ${weapon.classLabel || ""}`
        .toLowerCase()
        .includes(q)
    )
      continue;
    (extractionCount(snapshot?.acquisition?.[weapon.id]) >= 3
      ? completed
      : pending
    ).push(weapon);
  }
  return {
    pending: pending.slice(0, limit),
    matchingPending: pending.length,
    completed,
  };
}
