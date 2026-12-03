import layout from "../content/trait-tree-layout.json" with { type: "json" };

export function traitDirectoryGroups(catalog) {
  const order = [
    "Warfighter",
    "Scout",
    "Survivalist",
    "Prestige",
    "Random Skills",
  ];
  const groups = new Map();
  for (const record of catalog.records.filter((r) => r.type === "trait")) {
    const name = record.trait?.tree || "Unassigned";
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(record);
  }
  return [
    ...order,
    ...[...groups.keys()]
      .filter((name) => !order.includes(name))
      .sort((a, b) => a.localeCompare(b, "en")),
  ]
    .filter((name) => groups.has(name))
    .map((name) => ({
      name,
      tone:
        order.includes(name) && name !== "Random Skills"
          ? name.toLowerCase()
          : "neutral",
      records: [...groups.get(name)].sort(
        (a, b) =>
          a.name.localeCompare(b.name, "en") || a.id.localeCompare(b.id, "en"),
      ),
    }));
}

// Source-observed display positions only. Never feed these edges to game-rule validation.
export function traitTreeBranches(catalog) {
  const records = new Map(
    catalog.records.filter((r) => r.type === "trait").map((r) => [r.id, r]),
  );
  return layout.branches.map((branch) => {
    const nodes = branch.nodes.map((n) => {
      const record = records.get(n.recordId);
      return {
        ...n,
        recordId: record ? n.recordId : null,
        record,
        y: 100 - ((n.tier - 0.5) * 100) / branch.tiers,
      };
    });
    const edges = [],
      connections = [];
    if (branch.key !== "prestige") {
      for (const from of nodes) {
        for (const to of nodes.filter((n) => n.tier === from.tier + 1)) {
          const middle = (from.y + to.y) / 2;
          connections.push({ from: from.key, to: to.key });
          edges.push(
            `${from.x},${from.y} ${from.x},${middle} ${to.x},${middle} ${to.x},${to.y}`,
          );
        }
      }
    }
    return { ...branch, nodes, edges, connections };
  });
}
