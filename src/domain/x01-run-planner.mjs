import reference from "../content/x01-printer.json" with { type: "json" };

export const plannerReference = reference;
const vestId = "mw4:x01-3-5-plate-armor-vest";
const vest = reference.recipes.find((r) => r.itemId === vestId);
const items = new Map();
for (const recipe of reference.recipes) {
  items.set(recipe.itemId, {
    id: recipe.itemId,
    name: recipe.name,
    category: recipe.category,
  });
  for (const m of recipe.materials)
    if (!items.has(m.itemId))
      items.set(m.itemId, {
        id: m.itemId,
        name: m.name,
        category: "Ingredients",
      });
}
export const plannerItems = [...items.values()].sort((a, b) =>
  a.name.localeCompare(b.name),
);
const reportedStacks = [vestId, ...vest.materials.map((m) => m.itemId)];
const integer = (n, min, max) =>
  Number.isSafeInteger(n) && n >= min && n <= max;
const requireValue = (value) => {
  if (!value)
    throw Error("Invalid X01 packing settings. Use the displayed limits.");
};
export function defaultRunSettings() {
  return {
    version: 1,
    secureSlots: 4,
    reservedSlots: 0,
    workingSlots: 2,
    stackLimits: Object.fromEntries(
      plannerItems.map((i) => [i.id, i.category === "Ingredients" ? 10 : 1]),
    ),
    yields: Object.fromEntries(reference.recipes.map((r) => [r.itemId, 1])),
    confirmedStacks: [...reportedStacks],
    confirmedYields: [vestId],
  };
}
export function validateRunSettings(v) {
  requireValue(v && typeof v === "object" && !Array.isArray(v));
  const keys = [
    "version",
    "secureSlots",
    "reservedSlots",
    "workingSlots",
    "stackLimits",
    "yields",
    "confirmedStacks",
    "confirmedYields",
  ];
  requireValue(
    Object.keys(v).length === keys.length &&
      keys.every((k) => Object.hasOwn(v, k)),
  );
  requireValue(
    v.version === 1 &&
      integer(v.secureSlots, 2, 4) &&
      integer(v.reservedSlots, 0, v.secureSlots) &&
      integer(v.workingSlots, 0, 12),
  );
  const map = (value, ids) =>
    requireValue(
      value &&
        typeof value === "object" &&
        !Array.isArray(value) &&
        Object.keys(value).length === ids.length &&
        ids.every(
          (id) => Object.hasOwn(value, id) && integer(value[id], 1, 10),
        ),
    );
  const itemIds = plannerItems.map((i) => i.id),
    recipeIds = reference.recipes.map((r) => r.itemId);
  map(v.stackLimits, itemIds);
  map(v.yields, recipeIds);
  for (const [list, ids] of [
    [v.confirmedStacks, itemIds],
    [v.confirmedYields, recipeIds],
  ])
    requireValue(
      Array.isArray(list) &&
        list.length <= ids.length &&
        new Set(list).size === list.length &&
        list.every((id) => ids.includes(id)),
    );
  return v;
}
export function editRunSetting(settings, kind, id, value) {
  const next = structuredClone(validateRunSettings(settings));
  if (kind === "stack") {
    requireValue(items.has(id));
    next.stackLimits[id] = value;
    next.confirmedStacks = next.confirmedStacks.filter((i) => i !== id);
  } else if (kind === "yield") {
    requireValue(reference.recipes.some((r) => r.itemId === id));
    next.yields[id] = value;
    next.confirmedYields = next.confirmedYields.filter((i) => i !== id);
  } else throw Error("Unknown packing setting");
  return validateRunSettings(next);
}
export function planPrinterRun(recipe, settings) {
  validateRunSettings(settings);
  const known = reference.recipes.find((r) => r.itemId === recipe?.itemId);
  requireValue(
    known &&
      Array.isArray(recipe.materials) &&
      recipe.materials.length === known.materials.length &&
      recipe.materials.every(
        (m, i) =>
          m.itemId === known.materials[i].itemId &&
          m.quantity === known.materials[i].quantity,
      ),
  );
  const free = settings.secureSlots - settings.reservedSlots;
  const stack = (id) => settings.stackLimits[id],
    yieldCount = settings.yields[known.itemId],
    outStack = 1;
  const ids = known.materials.map((m) => m.itemId);
  const estimated =
    ids.some((id) => !settings.confirmedStacks.includes(id)) ||
    !settings.confirmedYields.includes(known.itemId);
  const ownerReported =
    known.itemId === vestId &&
    !estimated &&
    yieldCount === 1 &&
    outStack === 1 &&
    known.materials.every((m) => stack(m.itemId) === 10);
  const max = Math.min(
    Math.floor((free * outStack) / yieldCount),
    ...known.materials.map((m) =>
      Math.floor((free * stack(m.itemId)) / m.quantity),
    ),
  );
  const simulate = (n) =>
    Array.from({ length: n + 1 }, (_, k) => {
      const remaining = known.materials.map((m) => ({
        itemId: m.itemId,
        name: m.name,
        quantity: m.quantity * (n - k),
        slots: Math.ceil((m.quantity * (n - k)) / stack(m.itemId)),
      }));
      const outputQuantity = k * yieldCount,
        outputSlots = Math.ceil(outputQuantity / outStack);
      return {
        printed: k,
        remaining,
        outputQuantity,
        outputSlots,
        totalSlots:
          remaining.reduce((sum, m) => sum + m.slots, 0) + outputSlots,
      };
    });
  let crafts = 0,
    steps = simulate(0),
    endpointCrafts = 0;
  for (let n = 1; n <= max; n++) {
    const trial = simulate(n);
    if (trial[0].totalSlots > free || trial.at(-1).outputSlots > free) continue;
    endpointCrafts = n;
    if (trial.every((s) => s.totalSlots <= free + settings.workingSlots)) {
      crafts = n;
      steps = trial;
    }
  }
  const materials = known.materials.map((m) => ({
    ...m,
    quantity: m.quantity * crafts,
    stackLimit: stack(m.itemId),
    slots: Math.ceil((m.quantity * crafts) / stack(m.itemId)),
  }));
  const split = (itemId, name, quantity, limit) =>
    Array.from({ length: Math.ceil(quantity / limit) }, (_, i) => ({
      itemId,
      name,
      quantity: Math.min(limit, quantity - i * limit),
    }));
  const entry = materials.flatMap((m) =>
    split(m.itemId, m.name, m.quantity, m.stackLimit),
  );
  const quantity = crafts * yieldCount,
    exit = split(known.itemId, known.name, quantity, outStack),
    peakSlots = Math.max(...steps.map((s) => s.totalSlots));
  return {
    itemId: known.itemId,
    name: known.name,
    category: known.category,
    crafts,
    quantity,
    materials,
    entry,
    exit,
    steps,
    freeSecureSlots: free,
    peakSlots,
    temporarySlots: Math.max(0, peakSlots - free),
    estimated,
    ownerReported,
    endpointQuantity: endpointCrafts * yieldCount,
    reason: quantity
      ? endpointCrafts > crafts
        ? "Working space limits this run."
        : "Maximum for these bag and stack settings."
      : free < known.materials.length
        ? `Needs at least ${known.materials.length} free secure slots for the ingredient types.`
        : "No complete print fits these entry, return and working-space limits.",
  };
}
