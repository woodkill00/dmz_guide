import { personalContext, searchPack } from "./personal-context.mjs";
import { searchProgress, matchesProgress } from "../domain/search-progress.mjs";
import { collectionBudget } from "../domain/collection-budget.mjs";
import { subscribeSaveReceipts } from "../storage/save-events.mjs";
export function mountSearchPersonal(host, refresh) {
  const enabled = document.createElement("input");
  enabled.type = "checkbox";
  enabled.id = "search-personal-enabled";
  const label = document.createElement("label");
  label.append(enabled, document.createTextNode("Use local progress"));
  const catalog = document.createElement("select");
  catalog.setAttribute("aria-label", "Local progress catalog");
  for (const p of JSON.parse(
    document.querySelector("#search-catalog-data").textContent,
  )) {
    const o = document.createElement("option");
    o.value = p.id;
    o.textContent = p.title;
    catalog.append(o);
  }
  const requested = new URL(location.href).searchParams.get("pack");
  catalog.value = [...catalog.options].some((o) => o.value === requested)
    ? requested
    : [...catalog.options].some((o) => o.value === "official:mw4-dmz-starter")
      ? "official:mw4-dmz-starter"
      : catalog.options[0]?.value;
  const filter = document.createElement("select");
  filter.setAttribute("aria-label", "Local progress filter");
  for (const [value, text] of [
    ["all", "All local statuses"],
    ["needed", "Needed or manuals below3"],
    ["completed", "Completed"],
    ["remaining", "Unfinished"],
    ["owned", "Owned"],
    ["unknown", "Unknown / unavailable"],
  ]) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = text;
    filter.append(option);
  }
  const status = document.createElement("p");
  status.setAttribute("role", "status");
  status.textContent =
    "Local progress off. Public index and requests contain no private progress.";
  host.append(label, catalog, filter, status);
  catalog.disabled = filter.disabled = true;
  let epoch = 0,
    current = null,
    stopped = false;
  const clear = () => {
    epoch++;
    current = null;
    refresh();
  };
  async function load() {
    clear();
    catalog.disabled = filter.disabled = !enabled.checked;
    if (!enabled.checked) {
      status.textContent = "Local progress off. Public index unchanged.";
      return;
    }
    const token = epoch;
    status.textContent = "Reading saved local progress…";
    try {
      const pack = await searchPack(catalog.value),
        context = await personalContext(pack);
      if (token !== epoch || stopped) return;
      const needs =
        context.profile &&
        context.profile.contentVersion === pack.contentVersion
          ? new Map(
              collectionBudget(pack, context.profile, {
                includeBuildTargets: true,
              }).items.map((r) => [r.id, r]),
            )
          : new Map();
      current = { pack, context, needs };
      status.textContent = `Local overlay only · ${pack.title} · ${context.failures ? "some saved trackers unavailable" : "saved trackers read"} · absent/stale data is unknown. Shared collection scope includes upgrades, missions and Want to build; Planner goals are excluded.`;
      refresh();
    } catch {
      if (token !== epoch || stopped) return;
      status.textContent =
        "Local progress unavailable; unknown results retained. No saved data changed.";
      refresh();
    }
  }
  enabled.onchange = catalog.onchange = load;
  filter.onchange = refresh;
  const changed = (receipt) => {
    if (
      enabled.checked &&
      !stopped &&
      (receipt.owner === "armory" ||
        (["profile", "reference"].includes(receipt.owner) &&
          receipt.key === catalog.value))
    )
      void load();
  };
  let unsubscribe = subscribeSaveReceipts(changed);
  window.addEventListener("pagehide", () => {
    stopped = true;
    epoch++;
    unsubscribe?.();
    unsubscribe = null;
  });
  window.addEventListener("pageshow", (e) => {
    stopped = false;
    if (e.persisted) {
      unsubscribe ??= subscribeSaveReceipts(changed);
      if (enabled.checked) void load();
    }
  });
  return {
    accept: (row) =>
      !enabled.checked ||
      matchesProgress(searchProgress(row, current ?? {}), filter.value),
    label: (row) =>
      enabled.checked ? searchProgress(row, current ?? {}).label : null,
  };
}
