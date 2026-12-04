import { parseListContext } from "../domain/home-progress.mjs";
// Display context only. No inventory, progress, private notes or numeric editors.
const directories = new Set([
  "/keys/",
  "/items/",
  "/catalog/",
  "/weapons/",
  "/armory/",
  "/upgrades/",
  "/missions/",
  "/progression/",
  "/search/",
  "/features/",
  "/recipes/",
  "/guides/",
  "/maps/",
  "/collection/",
  "/traits/",
  "/operators/",
  "/operators/skins/",
  "/vehicles/",
  "/locations/",
  "/missions/story/",
  "/track/items/",
  "/inventory/",
  "/quick-collect/",
  "/needed/",
]);
const ids = [
  "key-search",
  "key-type",
  "key-location",
  "key-view",
  "catalog-search",
  "catalog-type",
  "catalog-sort",
  "catalog-pack",
  "progress-query",
  "progress-track",
  "progress-source",
  "progress-status",
  "progress-state",
  "unified-query",
  "unified-type",
  "feature-query",
  "reference-query",
  "reference-category",
  "reference-map",
  "reference-floor",
  "collect-query",
  "collect-scope",
  "collect-crafting",
  "inventory-query",
  "inventory-section",
  "inventory-view",
  "inventory-use-filter",
  "inventory-sort",
  "inventory-density",
  "track-items-query",
  "track-items-pack",
  "needed-query",
  "needed-category",
  "needed-scope",
  "needed-hide-covered",
  "needed-page",
];
const context = new URL(location.href).searchParams.get("pack") || "default",
  key = "dmz-list-context:" + location.pathname,
  detailKey = "dmz-return-directory";
const reference = document.querySelector("[data-reference-kind]");
const version = () =>
  reference?.dataset.referenceVersion ||
  document.body.dataset.catalogVersion ||
  document.querySelector("[data-track-items-pack]:not([hidden])")?.dataset
    .listVersion ||
  "";
let restoreObserver = null;
const stopRestore = () => {
  restoreObserver?.disconnect();
  restoreObserver = null;
};
let edited = false,
  disposed = false,
  restored = false;
const identity = (n) =>
  n.id ||
  n.dataset.keyGroup ||
  n.dataset.upgradeFamily ||
  n.dataset.neededGroupKey ||
  "";
function save() {
  if (!directories.has(location.pathname)) return;
  const fields = {};
  // A loading/save guard may temporarily disable or detach display filters.
  // Keep their last scoped values; never read numeric editors outside this allowlist.
  try {
    const raw = sessionStorage.getItem(key);
    const prior = raw && parseListContext(raw, ids);
    if (
      prior &&
      prior.context ===
        (new URL(location.href).searchParams.get("pack") || "default") &&
      prior.pack === (document.querySelector("#pack-select")?.value || "") &&
      prior.contentVersion === version()
    )
      Object.assign(fields, prior.fields);
  } catch {}
  for (const id of ids) {
    const el = document.getElementById(id);
    if (el && !(el.disabled && Object.hasOwn(fields, id)))
      fields[id] =
        el.type === "checkbox" ? String(el.checked) : el.value.slice(0, 200);
  }
  const value = {
    version: 1,
    contentVersion: version(),
    context: new URL(location.href).searchParams.get("pack") || "default",
    pack: document.querySelector("#pack-select")?.value || "",
    fields,
    groups: [
      ...document.querySelectorAll(
        "details[data-key-group],details[data-upgrade-family],details[data-needed-group-key]",
      ),
    ]
      .slice(0, 128)
      .map((n) => [identity(n), n.open]),
    scroll: Math.max(0, Math.min(1e7, scrollY)),
  };
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {}
}
function restore() {
  if (disposed || restored || edited || !directories.has(location.pathname)) {
    stopRestore();
    return;
  }
  if (document.querySelector("main")?.getAttribute("aria-busy") === "true")
    return;
  const pack = document.querySelector("#pack-select");
  if (
    pack &&
    (pack.disabled || (!reference && !document.body.dataset.catalogVersion))
  )
    return;
  if (reference && reference.dataset.referenceReady !== "true") return;
  if (
    document.querySelector(".track-items-directory") &&
    document.querySelector(".track-items-directory").dataset.ready !== "true"
  )
    return;
  if (
    document.querySelector("#inventory-query") &&
    !document.querySelector("#inventory-fields")?.children.length
  )
    return;
  if (
    document.querySelector("#key-workspace") &&
    !document.querySelector('main[data-key-workspace-ready="true"]')
  )
    return;
  if (
    document.querySelector("#unified-search") &&
    !document.querySelector("#unified-results")?.children.length
  )
    return;
  let v;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw || raw.length > 32768) {
      stopRestore();
      return;
    }
    v = parseListContext(raw, ids);
    if (
      !v ||
      v.context !== context ||
      v.pack !== (pack?.value || "") ||
      v.contentVersion !== version() ||
      !v.fields ||
      typeof v.fields !== "object" ||
      !Array.isArray(v.groups) ||
      v.groups.length > 128
    ) {
      stopRestore();
      return;
    }
  } catch {
    stopRestore();
    return;
  }
  if (Object.keys(v.fields).some((id) => document.getElementById(id)?.disabled))
    return;
  restored = true;
  stopRestore();
  for (const [id, val] of Object.entries(v.fields)) {
    if (!ids.includes(id) || typeof val !== "string" || val.length > 200)
      continue;
    const el = document.getElementById(id);
    if (
      !el ||
      el.disabled ||
      (el.tagName === "SELECT" && ![...el.options].some((o) => o.value === val))
    )
      continue;
    if (el.type === "checkbox") {
      if (!["true", "false"].includes(val)) continue;
      el.checked = val === "true";
    } else el.value = val;
  }
  const form = document.querySelector(
    "#key-filters,#catalog-filters,#progress-filters,#unified-search",
  );
  form?.dispatchEvent(new Event("input", { bubbles: true }));
  if (!form)
    (
      document.getElementById("reference-query") ||
      document.getElementById("inventory-query") ||
      document.getElementById("track-items-query") ||
      document.getElementById("collect-query") ||
      document.getElementById("feature-query")
    )?.dispatchEvent(new Event("input", { bubbles: true }));
  for (const id of [
    "collect-scope",
    "collect-crafting",
    "inventory-sort",
    "inventory-section",
    "inventory-view",
    "inventory-use-filter",
    "inventory-density",
    "track-items-pack",
  ]) {
    if (v.fields[id] !== undefined)
      document
        .getElementById(id)
        ?.dispatchEvent(new Event("change", { bubbles: true }));
  }
  document.dispatchEvent(
    new CustomEvent("dmz-list-context-restored", {
      detail: { fields: v.fields },
    }),
  );
  for (const pair of v.groups) {
    if (!Array.isArray(pair) || pair.length !== 2) continue;
    const [id, open] = pair;
    if (typeof id !== "string" || id.length > 200 || typeof open !== "boolean")
      continue;
    for (const n of document.querySelectorAll(
      "details[data-key-group],details[data-upgrade-family],details[data-needed-group-key]",
    ))
      if (identity(n) === id) n.open = open;
  }
  requestAnimationFrame(() => {
    if (!disposed && !edited && Number.isFinite(v.scroll))
      scrollTo({
        top: Math.max(0, Math.min(1e7, v.scroll)),
        behavior: "instant",
      });
  });
}
if (directories.has(location.pathname)) {
  for (const type of ["input", "change"])
    document.addEventListener(type, (e) => {
      if (e.isTrusted) {
        edited = true;
        stopRestore();
        if (ids.includes(e.target.id)) save();
      }
    });
  document.addEventListener(
    "toggle",
    (event) => {
      if (
        edited &&
        !disposed &&
        event.target.matches?.(
          "details[data-key-group],details[data-upgrade-family],details[data-needed-group-key]",
        )
      )
        save();
    },
    true,
  );
  for (const type of ["pointerdown", "keydown"])
    document.addEventListener(
      type,
      (event) => {
        if (event.isTrusted) {
          edited = true;
          stopRestore();
        }
      },
      true,
    );
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      disposed = false;
      restored = true;
    }
  });
  restoreObserver = new MutationObserver(restore);
  restoreObserver.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: [
      "disabled",
      "aria-busy",
      "data-catalog-version",
      "data-reference-ready",
      "data-ready",
      "data-list-version",
    ],
  });
  window.addEventListener("pagehide", () => {
    disposed = true;
    stopRestore();
    save();
  });
  document.addEventListener("click", (e) => {
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)
      return;
    const a = e.target.closest("a[href]");
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
    const u = new URL(a.href, location.href);
    if (
      u.origin !== location.origin ||
      directories.has(u.pathname) ||
      u.pathname === location.pathname
    )
      return;
    save();
    try {
      sessionStorage.setItem(
        detailKey,
        JSON.stringify({
          from: location.pathname,
          to: u.pathname,
          context:
            document.querySelector("#pack-select")?.value ||
            new URL(location.href).searchParams.get("pack") ||
            "default",
        }),
      );
    } catch {}
  });
  restore();
} else {
  try {
    const raw = sessionStorage.getItem(detailKey),
      v = raw && raw.length < 1024 ? JSON.parse(raw) : null;
    if (
      v &&
      v.to === location.pathname &&
      directories.has(v.from) &&
      typeof v.context === "string" &&
      v.context.length <= 100
    ) {
      const a = document.createElement("a");
      a.className = "return-results";
      a.textContent = "← Back to results";
      a.href =
        v.from +
        (v.context !== "default"
          ? "?pack=" + encodeURIComponent(v.context)
          : "");
      document.querySelector("main")?.prepend(a);
    }
  } catch {}
}
