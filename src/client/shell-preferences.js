// Classic, self-hosted prepaint shell. Reads preferences and the route; never writes storage.
(() => {
  const html = document.documentElement;
  const syncWeaponSection = () => {
    const section = html.dataset.weaponSection;
    if (!section) return;
    const workspace = document.querySelector(
      ".weapon-workspace[data-selected-weapon]",
    );
    if (workspace && workspace.dataset.weaponSection !== section)
      workspace.dataset.weaponSection = section;
  };
  let collapsed = false;
  try {
    html.dataset.theme =
      localStorage.getItem("dmz-theme") === "light" ? "light" : "dark";
  } catch {
    html.dataset.theme = "dark";
  }
  try {
    const raw = localStorage.getItem("dmz-layout-109");
    if (raw !== null && raw.length <= 1024) {
      const value = JSON.parse(raw);
      if (
        value &&
        value.version === 1 &&
        Object.keys(value).sort().join(",") === "navigationCollapsed,version" &&
        typeof value.navigationCollapsed === "boolean"
      )
        collapsed = value.navigationCollapsed;
    }
  } catch {
    /* Same safe expanded default as the layout controller. */
  }
  let tree = null,
    scrollTop = 0;
  try {
    const raw = localStorage.getItem("dmz-navigation-tree-v1");
    if (raw !== null && new TextEncoder().encode(raw).length <= 8192) {
      const value = JSON.parse(raw);
      if (
        value?.version === 1 &&
        Object.keys(value).sort().join(",") === "openSections,version" &&
        Array.isArray(value.openSections) &&
        value.openSections.length <= 32 &&
        new Set(value.openSections).size === value.openSections.length
      )
        tree = value.openSections;
    }
  } catch {
    /* Keep the server-rendered active section. */
  }
  try {
    const raw = sessionStorage.getItem("dmz-sidebar-scroll-v1");
    if (raw !== null && /^\d{1,6}$/.test(raw)) scrollTop = Number(raw);
  } catch {
    /* Storage is optional. */
  }
  let handoff = null;
  try {
    const raw = sessionStorage.getItem("dmz-sidebar-navigation-v1");
    if (raw !== null && new TextEncoder().encode(raw).length <= 8192) {
      const value = JSON.parse(raw);
      if (
        value &&
        Object.keys(value).sort().join() ===
          "openSections,ordersHeight,path,scrollTop,version" &&
        value.version === 1 &&
        typeof location !== "undefined" &&
        value.path === location.pathname + location.search &&
        Array.isArray(value.openSections) &&
        value.openSections.length <= 32 &&
        new Set(value.openSections).size === value.openSections.length &&
        Number.isInteger(value.scrollTop) &&
        value.scrollTop >= 0 &&
        value.scrollTop <= 999999 &&
        Number.isInteger(value.ordersHeight) &&
        value.ordersHeight >= 0 &&
        value.ordersHeight <= 20000
      )
        handoff = value;
    }
  } catch {
    /* An invalid/blocked handoff keeps normal direct-entry behavior. */
  }
  html.dataset.sidebarCollapsed = String(collapsed);
  // Reserve only the requested weapon panel before deferred modules run.
  // Without JavaScript the attribute is absent and all reference panels remain readable.
  if (
    typeof location !== "undefined" &&
    /^\/armory\/[a-z0-9-]+\/$/.test(location.pathname)
  ) {
    const weaponSection = () => {
      const hash = location.hash.slice(1);
      const sections = [
        "acquisition",
        "camos",
        "owned-attachments",
        "builder",
        "compare",
        "evidence",
        "reference",
        "backups",
      ];
      html.dataset.weaponSection = sections.includes(hash)
        ? hash
        : hash.startsWith("camo:") || hash === "camo-sources"
          ? "camos"
          : [
                "gunsmith",
                "codmunity-data",
                "attachments",
                "patch-history",
                "weapon-intel",
              ].includes(hash) || /^attachment-[a-z0-9-]+$/.test(hash)
            ? "reference"
            : "acquisition";
      syncWeaponSection();
    };
    weaponSection();
    globalThis.addEventListener?.("hashchange", weaponSection);
  }
  const media = matchMedia("(max-width:56rem)");
  const apply = () => {
    syncWeaponSection();
    if (html.dataset.sidebar === "ready") return;
    const nav = document.querySelector(
      '.site-nav[data-navigation-presentation="sidebar"]',
    );
    if (!nav) return;
    const allowed = new Set((nav.dataset.sidebarBranches || "").split(","));
    const transferred = handoff?.openSections.every(
      (id) => typeof id === "string" && allowed.has(id),
    );
    if (transferred) {
      if (!nav.dataset.sidebarTouched)
        for (const branch of nav.querySelectorAll(
          "details[data-sidebar-branch]",
        ))
          branch.open = handoff.openSections.includes(
            branch.dataset.sidebarBranch,
          );
      const orders = nav.querySelector("[data-sidebar-orders]");
      if (orders && !orders.dataset.loaded && handoff.ordersHeight)
        orders.style.minBlockSize = handoff.ordersHeight + "px";
    } else if (tree?.every((id) => typeof id === "string" && allowed.has(id))) {
      for (const branch of nav.querySelectorAll(
        "details[data-sidebar-branch]",
      )) {
        if (tree.includes(branch.dataset.sidebarBranch)) branch.open = true;
      }
    }
    const filter = nav.querySelector("[data-sidebar-filter]");
    if (filter) {
      filter.parentElement.hidden = false;
      filter.disabled = true;
    }
    const scroll = nav.querySelector(".sidebar-scroll");
    if (scroll && !nav.dataset.sidebarTouched)
      scroll.scrollTop = transferred ? handoff.scrollTop : scrollTop;
    const native = document.querySelector("[data-sidebar-native]");
    html.dataset.sidebarCollapsed = String(collapsed && !native?.checked);
    nav.dataset.sidebarCollapsed = String(collapsed && !native?.checked);
    nav.dataset.sidebarMobile = String(media.matches);
  };
  const observer = new MutationObserver(apply);
  observer.observe(html, { childList: true, subtree: true });
  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"])
    document.addEventListener(
      type,
      (event) => {
        const nav = event.target.closest?.(
          '[data-navigation-presentation="sidebar"]',
        );
        if (nav) nav.dataset.sidebarTouched = "true";
      },
      { passive: true, capture: true },
    );
  document.addEventListener("change", (event) => {
    if (event.target.matches?.("[data-sidebar-native]")) apply();
  });
  // Styles can finish after the navigation markup (notably in Firefox).
  // Restore scroll after its final dimensions exist, still before module startup.
  document.addEventListener("load", apply, true);
  media.addEventListener("change", apply);
  document.addEventListener(
    "DOMContentLoaded",
    () => {
      apply();
      observer.disconnect();
      document.removeEventListener("load", apply, true);
      media.removeEventListener("change", apply);
    },
    { once: true },
  );
  apply();
})();
