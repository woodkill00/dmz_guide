import { compareTraitBuilds, validateTraitBuild } from "./trait-builds.mjs";
export function describeTraitComparison(
  catalog,
  left,
  right,
  currentVersion = null,
) {
  const difference = compareTraitBuilds(left, right),
    records = new Map(
      catalog.records.filter((r) => r.type === "trait").map((r) => [r.id, r]),
    );
  const describe = (build) => {
    const rows = build.selections.map((id) => records.get(id));
    return {
      name: build.name || "Current draft",
      knownPoints: rows.reduce((sum, r) => sum + (r?.trait?.cost ?? 0), 0),
      unknownCosts: rows.filter((r) => r?.trait?.cost == null).length,
      validation: validateTraitBuild(
        catalog,
        build.selections,
        build.rulesetId || catalog.rulesets[0]?.id,
        build.rulesetVersion ?? null,
        { currentVersion: currentVersion || catalog.rulesets[0]?.version },
      ),
    };
  };
  return {
    left: describe(left),
    right: describe(right),
    rows: [...new Set([...left.selections, ...right.selections])]
      .map((id) => {
        const r = records.get(id);
        return {
          id,
          name: r?.name || `Unavailable trait (${id})`,
          tree: r?.trait?.tree || "Unknown",
          effect: r?.description || "Effect not documented",
          left: left.selections.includes(id),
          right: right.selections.includes(id),
          kind: difference.shared.includes(id)
            ? "Shared"
            : difference.onlyLeft.includes(id)
              ? "Current only"
              : "Comparison only",
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name, "en")),
  };
}
