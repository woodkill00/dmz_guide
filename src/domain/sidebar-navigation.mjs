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
      groups.has(id) ||
      (g.includeRoot !== undefined && typeof g.includeRoot !== "boolean")
    )
      throw Error("Invalid sidebar group parent");
    groups.add(id);
  }
  const hidden = config.sidebarHidden === undefined ? [] : config.sidebarHidden;
  if (
    !Array.isArray(hidden) ||
    new Set(hidden).size !== hidden.length ||
    hidden.some((id) => !known.has(id))
  )
    throw Error("Invalid hidden sidebar feature");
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
              (id !== section.featureId || group.includeRoot === true) &&
              isSidebarFeature(id, config),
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

// One navigation's view state only; never inventory or progress.
export function readSidebarHandoff(raw, path) {
  if (raw === null) return null;
  if (
    typeof raw !== "string" ||
    new TextEncoder().encode(raw).byteLength > 8192
  )
    throw Error("Invalid navigation handoff");
  const value = JSON.parse(raw);
  if (
    !value ||
    Object.keys(value).sort().join() !==
      "openSections,ordersHeight,path,scrollTop,version" ||
    value.version !== 1 ||
    typeof value.path !== "string" ||
    !value.path.startsWith("/") ||
    value.path.startsWith("//") ||
    !Number.isInteger(value.scrollTop) ||
    value.scrollTop < 0 ||
    value.scrollTop > 999999 ||
    !Number.isInteger(value.ordersHeight) ||
    value.ordersHeight < 0 ||
    value.ordersHeight > 20000
  )
    throw Error("Invalid navigation handoff");
  readSidebarBranches(
    JSON.stringify({ version: 1, openSections: value.openSections }),
  );
  return value.path === path ? value : null;
}

export function isSidebarFeature(id, config = sidebarConfig) {
  return (
    !config.aliases[id] &&
    !config.contextual.includes(id) &&
    !(config.sidebarHidden || []).includes(id)
  );
}
export function directoryFeatures(entries = features, config = sidebarConfig) {
  return entries.filter(
    (f) => !config.aliases[f.id] && !config.contextual.includes(f.id),
  );
}
export function directoryAliases(
  id,
  entries = features,
  config = sidebarConfig,
) {
  return entries.filter((f) => {
    let next = config.aliases[f.id];
    const seen = new Set();
    while (next && !seen.has(next)) {
      if (next === id) return true;
      seen.add(next);
      next = config.aliases[next];
    }
    return false;
  });
}

export function navigationFeatureGroup(feature, config = sidebarConfig) {
  const owner = config.groups.find((g) =>
    g.featureIds.includes(feature.id),
  )?.section;
  return owner === "manage" ? "Manage" : feature.group;
}
