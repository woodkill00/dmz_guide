export function validateTraitBuild(
  catalog,
  selections,
  rulesetId,
  acceptedVersion = null,
  { currentVersion = null } = {},
) {
  const invalid = [],
    unknown = [],
    counts = {},
    rules = catalog.rulesets.find((r) => r.id === rulesetId),
    records = new Map(
      catalog.records.filter((r) => r.type === "trait").map((r) => [r.id, r]),
    );
  if (
    !Array.isArray(selections) ||
    selections.length > 100 ||
    selections.some((id) => typeof id !== "string")
  )
    return {
      status: "invalid",
      reasons: ["Choose at most 100 trait identities"],
      points: 0,
      trees: {},
      prestige: 0,
    };
  if (new Set(selections).size !== selections.length)
    invalid.push("Duplicate trait selection");
  if (!rules) unknown.push("Ruleset unavailable");
  if (rules && rules.verification !== "verified")
    unknown.push("Ruleset is only partially documented");
  if (
    rules &&
    acceptedVersion !== null &&
    (currentVersion || rules.version) !== acceptedVersion
  )
    unknown.push("Ruleset changed; revalidate before accepting this build");
  let points = 0,
    prestige = 0;
  const slots = new Set(),
    selected = new Set(selections),
    visiting = new Set(),
    visited = new Set();
  function cycle(id) {
    if (visiting.has(id)) {
      invalid.push("Trait prerequisite cycle");
      return;
    }
    if (visited.has(id)) return;
    visiting.add(id);
    for (const parent of records.get(id)?.trait?.prerequisites || [])
      cycle(parent);
    visiting.delete(id);
    visited.add(id);
  }
  for (const id of selected) {
    const record = records.get(id),
      t = record?.trait;
    if (!t) {
      unknown.push("Selected trait is missing or undocumented");
      continue;
    }
    cycle(id);
    if (t.rulesetId !== rulesetId) {
      unknown.push(`${record.name || id}: incompatible ruleset`);
      continue;
    }
    if (!rules?.trees.includes(t.tree))
      unknown.push(`${record.name || id}: tree rules unknown`);
    for (const parent of t.prerequisites) {
      if (!records.has(parent)) unknown.push("Prerequisite record unavailable");
      else if (!selected.has(parent))
        invalid.push(`${record.name || id}: missing prerequisite`);
    }
    if (t.exclusive.some((other) => selected.has(other)))
      invalid.push(`${record.name || id}: mutually exclusive selection`);
    if (t.tree === "Prestige") {
      prestige++;
      if (t.slot === null) unknown.push("Prestige slot assignment unknown");
      else if (slots.has(t.slot))
        invalid.push("Prestige slot selected more than once");
      else slots.add(t.slot);
    } else if (!Number.isSafeInteger(t.cost) || t.cost < 0)
      unknown.push(`${record.name || id}: point cost unknown`);
    else {
      points += t.cost;
      counts[t.tree] = (counts[t.tree] || 0) + t.cost;
    }
  }
  if (rules) {
    if (rules.points === null) unknown.push("Total point limit unknown");
    else if (points > rules.points) invalid.push("Total point limit exceeded");
    if (rules.perTree === null) unknown.push("Per-tree limit unknown");
    else if (Object.values(counts).some((n) => n > rules.perTree))
      invalid.push("Per-tree point limit exceeded");
    if (rules.prestigeSlots === null && prestige)
      unknown.push("Prestige slot limit unknown");
    else if (prestige > rules.prestigeSlots)
      invalid.push("Prestige slot limit exceeded");
  }
  return {
    status: invalid.length ? "invalid" : unknown.length ? "unknown" : "valid",
    reasons: [...new Set([...invalid, ...unknown])],
    points,
    trees: counts,
    prestige,
    rulesetVersion: rules?.version || null,
  };
}
export function compareTraitBuilds(a, b) {
  const left = new Set(a.selections),
    right = new Set(b.selections);
  return {
    onlyLeft: [...left].filter((id) => !right.has(id)),
    onlyRight: [...right].filter((id) => !left.has(id)),
    shared: [...left].filter((id) => right.has(id)),
  };
}
