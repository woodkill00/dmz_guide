import { features } from "../ui/feature-registry.mjs";
import { sidebarConfig } from "../ui/sidebar-config.mjs";

export function sidebarModel(entries = features, config = sidebarConfig) {
  const known = new Map(entries.map((f) => [f.id, f]));
  if (known.size !== entries.length) throw Error("Duplicate feature identity");
  const sections = new Set();
  for (const s of config.sections) {
    if (
      !/^[a-z][a-z-]*$/.test(s.id) ||
      sections.has(s.id) ||
      !known.has(s.featureId) ||
      typeof s.label !== "string" ||
      !s.label.trim()
    )
      throw Error("Invalid sidebar section");
    sections.add(s.id);
  }
  const groups = new Set();
  for (const g of config.groups) {
    const id = g.section + "." + g.id;
    if (
      (!sections.has(g.section) && g.section !== "utilities") ||
      groups.has(id)
    )
      throw Error("Invalid sidebar group parent");
    groups.add(id);
  }
  for (const id of config.contextual)
    if (!known.has(id)) throw Error("Invalid contextual feature");
  for (const [id, target] of Object.entries(config.aliases)) {
    if (!known.has(id) || !known.has(target))
      throw Error("Invalid sidebar alias");
    const seen = new Set([id]);
    let next = target;
    while (next) {
      if (seen.has(next)) throw Error("Cyclic sidebar alias");
      seen.add(next);
      next = config.aliases[next];
    }
  }
  const covered = new Set();
  for (const group of config.groups)
    for (const id of group.featureIds) {
      if (!known.has(id) || covered.has(id))
        throw Error("Unknown or duplicate sidebar item: " + id);
      covered.add(id);
    }
  for (const id of known.keys())
    if (!covered.has(id)) throw Error("Unassigned sidebar feature: " + id);
  const resolvedSections = config.sections.map((section) => ({
    ...section,
    feature: known.get(section.featureId),
    groups: config.groups
      .filter((g) => g.section === section.id)
      .map((group) => ({
        ...group,
        id: section.id + "." + group.id,
        items: group.featureIds
          .filter(
            (id) =>
              id !== section.featureId &&
              !config.aliases[id] &&
              !config.contextual.includes(id),
          )
          .map((id) => known.get(id)),
      }))
      .filter((g) => g.items.length),
  }));
  return { sections: resolvedSections, covered, config };
}
export function sidebarSection(id) {
  return (
    sidebarConfig.groups.find((g) => g.featureIds.includes(id))?.section ||
    {
      "run-plan": "track",
      item: "reference",
      recipe: "track",
      weapon: "weapons",
      guide: "reference",
      objective: "orders",
      location: "reference",
      map: "reference",
      source: "reference",
      contribute: "manage",
      404: "manage",
    }[id] ||
    null
  );
}
export const sidebarBranches = new Set([
  ...sidebarConfig.sections.map((s) => s.id),
  ...sidebarConfig.groups.map((g) => g.section + "." + g.id),
  "orders.hajin",
  "orders.x01",
]);
export function readSidebarBranches(raw) {
  if (raw === null) return [];
  if (
    typeof raw !== "string" ||
    new TextEncoder().encode(raw).byteLength > 8192
  )
    throw Error("Invalid sidebar preferences");
  const p = JSON.parse(raw);
  if (
    !p ||
    p.version !== 1 ||
    Object.keys(p).sort().join() !== "openSections,version" ||
    !Array.isArray(p.openSections) ||
    p.openSections.length > 32 ||
    new Set(p.openSections).size !== p.openSections.length ||
    p.openSections.some((id) => !sidebarBranches.has(id))
  )
    throw Error("Invalid sidebar preferences");
  return p.openSections;
}
export function mergeSidebarBranch(openSections, id, open) {
  readSidebarBranches(JSON.stringify({ version: 1, openSections }));
  if (!sidebarBranches.has(id) || typeof open !== "boolean")
    throw Error("Invalid branch edit");
  return open
    ? [...new Set([...openSections, id])]
    : openSections.filter((value) => value !== id);
}
