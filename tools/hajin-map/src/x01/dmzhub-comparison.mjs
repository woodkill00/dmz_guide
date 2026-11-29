const normalized = (v) =>
  String(v)
    .normalize("NFKC")
    .toLocaleLowerCase("en")
    .replace(/\s+/g, " ")
    .trim();
export function compareIdentity(record, canonical = []) {
  const candidates = canonical.filter((c) =>
    [c.name, ...(c.aliases ?? [])].some(
      (n) => normalized(n) === normalized(record.name),
    ),
  );
  const differences = [];
  if (candidates.length === 1 && record.type !== "recipes")
    for (const field of ["rarity", "category", "description"]) {
      const source = record.facts?.[field],
        value = source && typeof source === "object" ? source.name : source,
        current = candidates[0][field];
      if (
        typeof value === "string" &&
        typeof current === "string" &&
        normalized(value) !== normalized(current)
      )
        differences.push({ field, current, source: value });
    }
  return {
    state:
      candidates.length === 1
        ? differences.length
          ? "differences"
          : "identity match"
        : candidates.length
          ? "ambiguous"
          : "source only",
    ids: candidates.map((c) => c.id),
    differences,
    facts:
      record.type === "recipes"
        ? "Unknown printer/map scope; quantities require review."
        : "Provider claims require review.",
  };
}
