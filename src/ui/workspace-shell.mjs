import { workspacePreferences } from "../domain/site-workflows.mjs";
import { navigationConfig } from "./feature-registry.mjs";
export const UI_CONTRACT = "071-v1";
export const primaryHubs = Object.freeze(navigationConfig.modernPrimary);

export function featureHub(feature) {
  const id = typeof feature === "string" ? feature : feature?.id;
  if (id === "home") return "Home";
  if (
    [
      "dmz-guide",
      "locations",
      "traits",
      "operators",
      "vehicles",
      "story-missions",
      "keys",
      "missions",
      "progression",
      "guides",
      "catalog",
      "maps",
      "boss-checklist",
      "tool-missions",
      "tool-reference-library",
      "data-review",
    ].includes(id)
  )
    return "DMZ Guide";
  if (
    [
      "dmz-fob",
      "craftable-now",
      "planner",
      "inventory",
      "track-items",
      "collection",
      "needed",
      "quick-collect",
      "field-desk",
      "run-plan",
      "x01-printer",
      "x01-printer-run",
      "items",
      "item-maintenance",
      "upgrades",
      "recipes",
      "tool-collections",
    ].includes(id)
  )
    return "DMZ FOB";
  if (
    [
      "dmz-weapons",
      "weapons",
      "armory",
      "armory-workbench",
      "weapon-acquisition",
      "weapon-camos",
      "weapon-updates",
    ].includes(id)
  )
    return "DMZ Weapons";
  if (
    [
      "map-workspace",
      "reference-changes",
      "settings",
      "editor",
      "local",
      "studio",
      "community",
      "features",
      "search",
      "sitemap",
      "help",
      "quality",
    ].includes(id)
  )
    return "Tools";
  return "Map";
}
export function featureLabel(f, config = navigationConfig) {
  return (
    config.featureLabels[f.id] ??
    (config.modernPrimary.includes(f.id)
      ? config.hubs.find((hub) => hub.key === featureHub(f))?.label
      : null) ??
    config.primary.find((entry) => entry.id === f.id)?.label ??
    f.label
  );
}

export function mountWorkspaceShell(root = document, { mounted = true } = {}) {
  const html = root.documentElement;
  if (html?.dataset.uiVariant !== "modern") return () => {};
  const abort = new AbortController(),
    signal = abort.signal;
  let preference = { version: 1, density: "comfortable" },
    writable = true;
  const surface = html.dataset.uiSurface,
    validSurface = ["guide", "map", "safe-runs", "studio", "manager"].includes(
      surface,
    ),
    key = `dmz-ui-display-v1.${surface}`;
  if (!validSurface) writable = false;
  try {
    const raw = validSurface
      ? root.defaultView.localStorage.getItem(key)
      : null;
    if (raw !== null) {
      writable = false;
      if (new TextEncoder().encode(raw).byteLength <= 16384) {
        const p = JSON.parse(raw);
        if (
          p &&
          p.version === 1 &&
          Object.keys(p).sort().join(",") === "density,version" &&
          ["comfortable", "compact"].includes(p.density)
        ) {
          preference = { version: 1, density: p.density };
          writable = true;
        }
      }
    }
  } catch {
    writable = false;
  }

  try {
    const shared = root.defaultView.localStorage.getItem("dmz-workspace-ui-v1");
    if (shared !== null)
      preference.density = workspacePreferences(shared).density;
  } catch {}
  html.dataset.workspaceDensity = preference.density;
  html.dataset.density = preference.density;
  for (const button of root.querySelectorAll("[data-ui-density]")) {
    const paint = () => {
      button.textContent =
        html.dataset.density === "compact"
          ? "Comfortable spacing"
          : "Compact spacing";
      button.setAttribute(
        "aria-pressed",
        String(html.dataset.density === "compact"),
      );
    };
    paint();
    root.defaultView.addEventListener(
      "workspace-density",
      (event) => {
        if (["compact", "comfortable"].includes(event.detail?.density)) {
          html.dataset.density = event.detail.density;
          paint();
        }
      },
      { signal },
    );
    button.addEventListener(
      "click",
      () => {
        html.dataset.density =
          html.dataset.density === "compact" ? "comfortable" : "compact";
        try {
          if (writable)
            root.defaultView.localStorage.setItem(
              key,
              JSON.stringify({ version: 1, density: html.dataset.density }),
            );
          else
            button.title =
              "Spacing changed for this page; existing display settings were preserved.";
        } catch {
          button.title =
            "Spacing changed for this page; storage is unavailable.";
        }
        html.dataset.workspaceDensity = html.dataset.density;
        root.defaultView.dispatchEvent(
          new CustomEvent("workspace-density", {
            detail: { density: html.dataset.density },
          }),
        );
        paint();
      },
      { signal },
    );
  }
  const menu = root.querySelector(".ui-mobile-sections");
  if (menu) {
    const summary = menu.querySelector("summary"),
      breakpoint = root.defaultView.matchMedia("(max-width:700px)");
    const syncMenu = () => {
      menu.open = !breakpoint.matches;
      html.dataset.uiNavigationLayout = breakpoint.matches
        ? "mobile"
        : "desktop";
    };
    syncMenu();
    breakpoint.addEventListener("change", syncMenu, { signal });
    menu.addEventListener(
      "keydown",
      (e) => {
        if (breakpoint.matches && e.key === "Escape" && menu.open) {
          e.preventDefault();
          menu.open = false;
          summary?.focus();
        }
      },
      { signal },
    );
    root.addEventListener(
      "pointerdown",
      (e) => {
        if (breakpoint.matches && menu.open && !menu.contains(e.target))
          menu.open = false;
      },
      { signal },
    );
    root.addEventListener(
      "focusin",
      (e) => {
        if (breakpoint.matches && menu.open && !menu.contains(e.target))
          menu.open = false;
      },
      { signal },
    );
    menu.addEventListener(
      "click",
      (e) => {
        if (breakpoint.matches && e.target.closest("a[href]"))
          menu.open = false;
      },
      { signal },
    );
  }
  html.dataset.uiShellMounted = UI_CONTRACT;
  if (mounted) {
    html.dataset.uiMounted = UI_CONTRACT;
    html.dataset.uiAdapter =
      html.dataset.uiSurface === "guide" ? "guide-shell" : "shell-only";
  }
  return () => abort.abort();
}
