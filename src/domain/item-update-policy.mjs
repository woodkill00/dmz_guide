import { assert } from "../content/limits.mjs";
export const ITEM_FIELDS = [
  "name",
  "aliases",
  "category",
  "rarity",
  "description",
  "unit",
  "stats",
  "locationIds",
  "locations",
];
export function validateFieldPolicies(p) {
  assert(
    p && typeof p === "object" && !Array.isArray(p),
    "Invalid field policies",
  );
  for (const [k, v] of Object.entries(p))
    assert(
      ITEM_FIELDS.includes(k) && ["manual", "review"].includes(v),
      "Invalid field policy",
    );
  return p;
}
export function protectItemFields(before, after, policies = {}) {
  validateFieldPolicies(policies);
  const next = structuredClone(after);
  assert(before.id === after.id, "Item identity changed");
  for (const [k, v] of Object.entries(policies))
    if (v === "manual") {
      if (Object.hasOwn(before, k)) next[k] = structuredClone(before[k]);
      else delete next[k];
    }
  return next;
}
