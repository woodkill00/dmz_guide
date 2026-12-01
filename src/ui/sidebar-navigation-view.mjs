import { sidebarModel, sidebarSection } from "../domain/sidebar-navigation.mjs";
import { features, featureForPage } from "./feature-registry.mjs";
import { renderWorkspaceTools } from "./site-tools.mjs";
import { resolvePresentation } from "./presentation-config.mjs";
const e = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export function renderSidebar({
  page,
  surface,
  mapBase,
  extra,
  href,
  navigation,
}) {
  const model = sidebarModel(features, navigation.sidebar),
    rawCurrent =
      featureForPage(page) ||
      (surface === "manager"
        ? features.find((f) => f.id === "armory")
        : extra.find((p) => p.page === page)),
    current = features.find(
      (f) =>
        f.id ===
        (model.config.aliases[rawCurrent?.id] ||
          rawCurrent?.id ||
          rawCurrent?.page),
    ),
    active = sidebarSection(current?.id || page);
  const labels = {
    missions: "All Orders",
    inventory: "Inventory",
    "weapon-acquisition": "Acquisition",
    "weapon-camos": "Camos",
    weapons: "Weapon reference",
    "dmz-fob": "FOB overview",
    "x01-printer-run": "X01 printer runs",
  };
  const link = (
    f,
    label = navigation.featureLabels[f.id] ?? labels[f.id] ?? f.label,
    icon = "",
  ) => {
    const url = href(f),
      external =
        /^(https?:|\/local-services\/)/.test(url) ||
        (f.id === "boss-checklist" &&
          ["map", "help"].includes(surface) &&
          resolvePresentation(page === "safe-runs" ? "safe-runs" : "map")
            .variant === "legacy");
    return `<a data-feature-id="${e(f.id)}" href="${e(url)}"${f.id === current?.id ? ' aria-current="page"' : ""}${icon ? ` title="${e(label)}"` : ""}${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${icon ? `<span class="sidebar-icon" aria-hidden="true">${e(icon)}</span><span class="sidebar-root-label">${e(label)}</span>` : e(label)}</a>`;
  };
  const groups = (section) =>
    section.groups
      .map((g) =>
        g.direct
          ? g.items.map((f) => `<li>${link(f)}</li>`).join("")
          : `<li><details data-sidebar-branch="${e(g.id)}"${g.items.some((f) => f.id === current?.id) ? " open" : ""}><summary>${e(g.label)}</summary><ul>${g.items.map((f) => `<li>${link(f)}</li>`).join("")}</ul></details></li>`,
      )
      .join("");
  return `<nav class="site-nav${surface !== "guide" ? " companion-nav" : ""}" aria-label="Main navigation" data-navigation-surface="${e(surface)}" data-ui-navigation="sidebar" data-navigation-presentation="sidebar"><div class="site-sidebar-heading"><a href="${e(href(features.find((f) => f.id === "home")))}" class="sidebar-brand">DMZ<span> FIELD GUIDE</span></a></div><div class="sidebar-scroll"><a class="sidebar-search" title="Search everything" data-feature-id="search" href="${e(href(features.find((f) => f.id === "search")))}">Search everything</a><label class="sidebar-filter" hidden>Find a link<input type="search" maxlength="100" data-sidebar-filter placeholder="Filter sections…"></label><p data-sidebar-empty role="status" hidden>No matching links. Clear the filter to see all.</p><ul class="sidebar-tree">${model.sections
    .map(
      (s) =>
        `<li class="sidebar-section" data-sidebar-section="${s.id}"${active === s.id ? ' data-sidebar-active="true"' : ""}>${link(s.feature, s.label, s.icon)}${
          s.groups.length
            ? `<details data-sidebar-branch="${s.id}"${active === s.id ? " open" : ""}><summary aria-label="${e(s.label)} subsections">▾</summary><ul>${groups(s)}${s.id === "orders" ? "<li data-sidebar-orders></li>" : ""}${
                ["track", "reference"].includes(s.id)
                  ? extra
                      .filter(
                        (p) =>
                          (p.page === "run-plan"
                            ? s.id === "track"
                            : s.id === "reference") &&
                          !features.some((f) => f.path === p.path),
                      )
                      .map(
                        (p) =>
                          `<li>${link({ id: p.page, path: p.path, kind: "guide" }, p.title)}</li>`,
                      )
                      .join("")
                  : ""
              }</ul></details>`
            : ""
        }</li>`,
    )
    .join(
      "",
    )}</ul></div><div class="sidebar-utilities">${["map", "help"].includes(surface) ? '<button type="button" id="theme-toggle">Light mode</button>' : ""}<button type="button" data-sidebar-reset hidden>Reset navigation</button>${renderWorkspaceTools({ surface, mapBase })}<p data-sidebar-notice role="status"></p></div></nav>`;
}
