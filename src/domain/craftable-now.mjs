import { craftContext } from "./craft-transaction.mjs";
import { requirementFacts } from "../content/validate.mjs";
import { collectionVisibility } from "./collection-visibility.mjs";
import {
  inventoryBlueprintAvailable,
  automaticIngredientBlueprint,
} from "./inventory-presentation.mjs";
import { itemUses } from "./item-uses.mjs";
import { ID } from "../content/limits.mjs";
import { stockLimit } from "./profile.mjs";
const safe = (n) =>
  Number.isSafeInteger(n) && n >= 0 && n <= Number.MAX_SAFE_INTEGER;
function costs(pack, recipe, batches = 1) {
  const rows = new Map();
  let unknown = recipe.ingredientsKnown !== true;
  for (const raw of recipe.inputs) {
    const r = requirementFacts(pack, raw);
    if (
      !safe(r.quantity) ||
      r.quantity === 0 ||
      !["consumed", "retained"].includes(r.consumption)
    ) {
      unknown = true;
      continue;
    }
    const row = rows.get(r.itemId) || {
      id: r.itemId,
      consumed: 0,
      retained: 0,
    };
    if (r.consumption === "consumed") row.consumed += r.quantity * batches;
    else row.retained = Math.max(row.retained, r.quantity);
    if (!safe(row.consumed + row.retained))
      throw Error("Craft quantity overflow");
    rows.set(r.itemId, row);
  }
  return { rows: [...rows.values()], unknown };
}
function blueprint(pack, profile, recipe, uses) {
  const item = pack.items.find((i) => i.id === recipe.output.itemId);
  return (
    !inventoryBlueprintAvailable(item, uses.get(item?.id)) ||
    profile.itemBlueprints?.[item.id] === true ||
    !!automaticIngredientBlueprint(pack, profile, item)
  );
}
export function craftableNow(pack, profile) {
  const context = craftContext(pack, profile),
    uses = itemUses(pack, profile),
    result = [];
  for (const recipe of context.visibility.recipes.values()) {
    if (recipe.eligibility === "carried") continue;
    try {
      const c = costs(pack, recipe);
      let maximum = null,
        unknown = c.unknown,
        finite = false,
        missing = [];
      for (const r of c.rows) {
        const held = profile.inventory[r.id],
          reserve = profile.reserves[r.id] || 0;
        if (!safe(held) || !safe(reserve)) {
          unknown = true;
          missing.push({ id: r.id, quantity: null });
          continue;
        }
        const available = Math.max(0, held - reserve);
        if (available < r.retained) {
          maximum = 0;
          finite = true;
        }
        if (r.consumed > 0) {
          const count = Math.floor(
            Math.max(0, available - r.retained) / r.consumed,
          );
          maximum = maximum === null ? count : Math.min(maximum, count);
          finite = true;
        }
        const q = Math.max(0, r.consumed + r.retained - available);
        if (q) missing.push({ id: r.id, quantity: q });
      }
      const preview = context.evaluate(recipe.id, 1, { materialize: false });
      const owned = blueprint(pack, profile, recipe, uses),
        reasons = [...preview.reasons];
      if (!owned) reasons.push("Blueprint not marked owned");
      if (!finite) reasons.push("No finite limiting resource is documented");
      if (!safe(recipe.output.quantity) || recipe.output.quantity === 0)
        throw Error("Invalid recipe yield");
      const materials =
        unknown || !finite ? null : maximum * recipe.output.quantity;
      if (materials !== null && !safe(materials))
        throw Error("Craft output overflow");
      const output = pack.items.find((i) => i.id === recipe.output.itemId),
        held = profile.inventory[output.id];
      const selfInput = recipe.inputs.some((i) => i.itemId === output.id);
      if (selfInput)
        reasons.push(
          "Cyclic output/input recipe requires separate verification",
        );
      let executable = null;
      if (
        owned &&
        preview.ready &&
        materials !== null &&
        !selfInput &&
        safe(held)
      ) {
        const capacity = Math.floor(
          Math.max(0, stockLimit(profile, output) - held) /
            recipe.output.quantity,
        );
        const batches = Math.min(maximum, capacity, 1000000);
        executable =
          batches === 0
            ? 0
            : context.evaluate(recipe.id, batches, { materialize: false }).ready
              ? batches * recipe.output.quantity
              : null;
        if (batches < maximum)
          reasons.push(
            "Executable count is limited by output storage capacity or batch limits",
          );
      }
      result.push({
        id: recipe.id,
        itemId: recipe.output.itemId,
        name: recipe.name,
        materialCount: materials,
        executableCount: executable,
        blueprintOwned: owned,
        missing,
        reasons: [...new Set(reasons)],
        status: !finite
          ? "unbounded"
          : reasons.length
            ? "review"
            : materials > 0
              ? "craftable"
              : "short",
      });
    } catch (reason) {
      result.push({
        id: recipe.id,
        itemId: recipe.output.itemId,
        name: recipe.name,
        materialCount: null,
        executableCount: null,
        blueprintOwned: false,
        missing: [],
        reasons: [reason.message],
        status: "review",
      });
    }
  }
  return result.sort((a, b) => a.name.localeCompare(b.name));
}
export function jointCraftTrial(pack, profile, goals) {
  if (!Array.isArray(goals) || goals.length > 100)
    throw Error("Choose at most 100 trial goals");
  const ids = new Set(),
    priorities = new Set();
  for (const g of goals) {
    if (
      !g ||
      Object.keys(g).sort().join() !==
        "additionalQuantity,intentId,itemId,printerScope,priority,selectedRecipeId" ||
      typeof g.intentId !== "string" ||
      !/^[a-f0-9-]{36}$/i.test(g.intentId) ||
      !ID.test(g.itemId) ||
      !(g.selectedRecipeId === null || ID.test(g.selectedRecipeId)) ||
      !["fob", "x01"].includes(g.printerScope) ||
      ids.has(g.intentId) ||
      !Number.isSafeInteger(g.priority) ||
      g.priority < 0 ||
      g.priority > 99 ||
      priorities.has(g.priority) ||
      !Number.isSafeInteger(g.additionalQuantity) ||
      g.additionalQuantity < 1 ||
      g.additionalQuantity > 1000000
    )
      throw Error("Invalid or duplicate trial target");
    ids.add(g.intentId);
    priorities.add(g.priority);
  }
  const producedTotals = {},
    consumedTotals = {};
  const visibility = collectionVisibility(pack, profile),
    uses = itemUses(pack, profile),
    context = craftContext(pack, profile),
    pool = { ...profile.inventory },
    protectedStock = {},
    rows = [],
    needed = new Map();
  for (const g of [...goals].sort((a, b) => a.priority - b.priority)) {
    const recipe = visibility.recipes.get(g.selectedRecipeId);
    if (
      g.printerScope !== "fob" ||
      !recipe ||
      recipe.eligibility === "carried" ||
      recipe.output.itemId !== g.itemId
    ) {
      rows.push({
        ...g,
        status: "blocked",
        missing: [],
        reasons: [
          "Choose a compatible FOB recipe. X01 carried materials and secure slots use the separate X01 run planner.",
        ],
      });
      continue;
    }
    try {
      if (recipe.inputs.some((input) => input.itemId === recipe.output.itemId))
        throw Error("Recipe cycle: output is also an input");
      if (!safe(recipe.output.quantity) || !recipe.output.quantity)
        throw Error("Recipe output quantity unknown");
      const batches = Math.ceil(g.additionalQuantity / recipe.output.quantity),
        c = costs(pack, recipe, batches),
        missing = [],
        reasons = [];
      const proof = context.evaluate(recipe.id, Math.min(batches, 1000000), {
        materialize: false,
      });
      if (c.unknown)
        reasons.push("An ingredient amount or consumption rule is unknown");
      for (const row of c.rows) {
        consumedTotals[row.id] = (consumedTotals[row.id] || 0) + row.consumed;
        const held = pool[row.id],
          reserve = profile.reserves[row.id] || 0,
          keep = Math.max(protectedStock[row.id] || 0, row.retained);
        const available = safe(held) ? Math.max(0, held - reserve) : null;
        const shortage =
          available === null
            ? null
            : Math.max(0, row.consumed + keep - available);
        missing.push({
          id: row.id,
          quantity: shortage,
          required: row.consumed + row.retained,
          held: available,
        });
        const need = needed.get(row.id) || {
          id: row.id,
          consumed: 0,
          retained: 0,
          unknown: false,
        };
        need.consumed += row.consumed;
        need.retained = Math.max(need.retained, row.retained);
        need.unknown ||= shortage === null || c.unknown;
        if (!safe(need.consumed + need.retained))
          throw Error("Joint craft quantity overflow");
        needed.set(row.id, need);
        if (available !== null) {
          pool[row.id] = Math.max(
            0,
            held - Math.min(row.consumed, Math.max(0, available - keep)),
          );
          protectedStock[row.id] = Math.min(available, keep);
        }
      }
      const owned = blueprint(pack, profile, recipe, uses);
      if (!owned) reasons.push("Blueprint not marked owned");
      reasons.push(
        ...proof.reasons.filter((r) => !r.includes("Insufficient stock")),
      );
      if (missing.some((m) => m.quantity === null))
        reasons.push("Some ingredient stock is unknown");
      if (missing.some((m) => m.quantity > 0))
        reasons.push("Insufficient stock after earlier priority goals");
      const output = pack.items.find((i) => i.id === recipe.output.itemId),
        produced = batches * recipe.output.quantity;
      if (!safe(produced)) throw Error("Joint craft output overflow");
      producedTotals[output.id] = (producedTotals[output.id] || 0) + produced;
      const held = profile.inventory[output.id];
      if (!safe(held)) reasons.push("Output stock is unknown");
      else if (
        Math.max(0, held - (consumedTotals[output.id] || 0)) +
          producedTotals[output.id] >
        stockLimit(profile, output)
      )
        reasons.push("Combined outputs exceed the item's storage capacity");
      rows.push({
        ...g,
        batches,
        produced: batches * recipe.output.quantity,
        status: reasons.length ? "review" : "ready",
        missing,
        reasons: [...new Set(reasons)],
      });
    } catch (reason) {
      rows.push({
        ...g,
        status: "blocked",
        missing: [],
        reasons: [reason.message],
      });
    }
  }
  const combined = [...needed.values()].map((r) => {
    const held = profile.inventory[r.id],
      required = r.consumed + r.retained;
    return {
      ...r,
      required,
      held: held ?? null,
      missing:
        r.unknown || !safe(held)
          ? null
          : Math.max(0, required + (profile.reserves[r.id] || 0) - held),
    };
  });
  return {
    rows,
    combined,
    notice:
      "Priority-ordered planning only; previews do not consume stock. This is not a global optimum.",
    packId: pack.id,
    contentVersion: pack.contentVersion,
    profileRevision: profile.revision,
  };
}
