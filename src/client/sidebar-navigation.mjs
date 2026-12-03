import {
  readSidebarBranches,
  readSidebarHandoff,
  sidebarBranches,
  mergeSidebarBranch,
} from "../domain/sidebar-navigation.mjs";
const key = "dmz-navigation-tree-v1";
const mounted = new WeakMap();
export function mountSidebar(
  root,
  { toggle, reset, getCollapsed, setCollapsed, schedule },
) {
  const nav = root.querySelector('[data-navigation-presentation="sidebar"]');
  if (!nav || mounted.has(root)) return mounted.get(root) || (() => {});
  const scroller = nav.querySelector(".sidebar-scroll");
  const saveScroll = () => {
    if (!scroller?.getClientRects().length) return;
    try {
      win.sessionStorage.setItem(
        "dmz-sidebar-scroll-v1",
        String(Math.min(999999, Math.max(0, Math.round(scroller.scrollTop)))),
      );
    } catch {
      /* View state must not block navigation. */
    }
  };
  const restoreScroll = () => {
    try {
      const raw = win.sessionStorage.getItem("dmz-sidebar-scroll-v1");
      if (raw !== null && /^\d{1,6}$/.test(raw))
        scroller.scrollTop = Number(raw);
    } catch {
      /* Optional per-tab view preference. */
    }
  };
  const nativeToggle = root.querySelector("[data-sidebar-native]");
  const nativeWasOpen = nativeToggle?.checked === true;
  const nativeScrollTop = scroller?.scrollTop || 0;
  const win = root.defaultView,
    html = root.documentElement,
    events = new AbortController(),
    signal = events.signal;
  const branches = () => [
    ...nav.querySelectorAll("details[data-sidebar-branch]"),
  ];
  let manual = [],
    writable = true,
    applying = false,
    filtering = false;
  try {
    manual = readSidebarBranches(win.localStorage.getItem(key));
  } catch {
    writable = false;
  }
  let handoff = null;
  try {
    handoff = readSidebarHandoff(
      win.sessionStorage.getItem("dmz-sidebar-navigation-v1"),
      win.location.pathname + win.location.search,
    );
    win.sessionStorage.removeItem("dmz-sidebar-navigation-v1");
  } catch {
    /* Optional one-shot view state; stored branch preferences stay intact. */
  }
  const transferred = handoff && new Set(handoff.openSections);
  let restoringHandoff = true,
    transferredOrders = transferred;
  if (transferred && nav.dataset.sidebarTouched)
    for (const branch of branches()) {
      if (branch.open) transferred.add(branch.dataset.sidebarBranch);
      else transferred.delete(branch.dataset.sidebarBranch);
    }
  const discardHandoff = () => {
    handoff = null;
    transferredOrders = null;
    nav
      .querySelector("[data-sidebar-orders]")
      ?.style.removeProperty("min-block-size");
  };
  const appliedPreferences = new Set(manual);
  let pendingPreferences = null;
  const notice = nav.querySelector("[data-sidebar-notice]");
  const save = () => {
    try {
      if (writable)
        win.localStorage.setItem(
          key,
          JSON.stringify({ version: 1, openSections: manual }),
        );
    } catch {
      writable = false;
    }
    if (!writable)
      notice.textContent =
        "Menu changes apply to this session. Saved preferences were retained.";
  };
  const apply = (initial = false) => {
    applying = true;
    for (const d of branches()) {
      const active =
        initial &&
        (!!d.querySelector('[aria-current="page"]') ||
          d.dataset.sidebarBranch ===
            nav.querySelector('[data-sidebar-active="true"]')?.dataset
              .sidebarSection);
      d.open =
        initial && restoringHandoff && transferred
          ? transferred.has(d.dataset.sidebarBranch)
          : manual.includes(d.dataset.sidebarBranch) || active;
      d.dataset.sidebarApplied = String(d.open);
    }
    applying = false;
  };
  const reconcile = (next) => {
    discardHandoff();
    let deferred = false;
    applying = true;
    for (const d of branches()) {
      const id = d.dataset.sidebarBranch,
        desired = next.includes(id);
      if (appliedPreferences.has(id) === desired) continue;
      if (!desired && d.contains(root.activeElement)) {
        deferred = true;
        continue;
      }
      d.open = desired;
      d.dataset.sidebarApplied = String(desired);
      if (desired) appliedPreferences.add(id);
      else appliedPreferences.delete(id);
    }
    applying = false;
    manual = next;
    pendingPreferences = deferred ? next : null;
  };
  nav.addEventListener(
    "focusout",
    () =>
      win.queueMicrotask(() => {
        if (
          pendingPreferences !== null &&
          !filtering &&
          !nav.contains(root.activeElement)
        )
          reconcile(pendingPreferences);
      }),
    { signal },
  );
  const filter = nav.querySelector("[data-sidebar-filter]");
  filter.parentElement.hidden = false;
  filter.disabled = false;
  const resetNav = nav.querySelector("[data-sidebar-reset]");
  resetNav.hidden = false;
  const placeholder = root.createComment("Sidebar home");
  nav.before(placeholder);
  const oldControls = toggle.parentElement;
  const launcher = root.createElement("div");
  launcher.className = "sidebar-launcher";
  launcher.setAttribute("role", "region");
  launcher.setAttribute("aria-label", "Navigation controls");
  nav.before(launcher);
  launcher.append(toggle);
  const launcherLabel = root.createElement("span");
  launcherLabel.className = "sidebar-launcher-label";
  launcherLabel.textContent =
    "DMZ · " +
    (nav.querySelector('[data-sidebar-active="true"] .sidebar-root-label')
      ?.textContent || "Field Guide");
  launcher.append(launcherLabel);
  const utilityPanel = nav.querySelector(".workspace-tools-panel");
  utilityPanel.append(reset, resetNav);
  const theme =
    nav.querySelector("#theme-toggle") || root.querySelector("#theme-toggle");
  if (theme) utilityPanel.prepend(theme);
  const dialog = root.createElement("dialog");
  dialog.className = "sidebar-dialog";
  dialog.setAttribute("aria-label", "Site navigation");
  root.body.append(dialog);
  const close = root.createElement("button");
  close.type = "button";
  close.className = "sidebar-close";
  close.textContent = "Close menu";
  close.hidden = true;
  nav.querySelector(".site-sidebar-heading").append(close);
  const mobile = win.matchMedia("(max-width: 56rem)");
  const oldPadding = root.body.style.paddingInlineStart;
  const paintLabels = () => {
    const label = mobile.matches
      ? "Menu"
      : getCollapsed()
        ? "Expand menu"
        : "Collapse menu";
    toggle.textContent = "☰";
    toggle.title = label;
    toggle.setAttribute("aria-label", label);
    toggle.setAttribute(
      "aria-expanded",
      String(mobile.matches ? dialog.open : !getCollapsed()),
    );
    html.dataset.sidebarCollapsed = String(getCollapsed());
    nav.dataset.sidebarCollapsed = String(getCollapsed());
    nav.dataset.sidebarMobile = String(mobile.matches);
    // CSS owns the responsive, non-inherited body inset, including before matchMedia fires.
    if (root.body.style.paddingInlineStart)
      root.body.style.paddingInlineStart = "";
    html.dataset.sidebarMobile = String(mobile.matches);
    schedule();
  };
  let priorOverflow = null;
  const restore = () => {
    if (priorOverflow !== null) {
      root.body.style.overflow = priorOverflow;
      priorOverflow = null;
    }
    placeholder.after(nav);
    close.hidden = true;
    html.dataset.sidebarDrawer = "false";
    paintLabels();
  };
  const dismiss = () => {
    saveScroll();
    if (dialog.open) dialog.close();
    restore();
    toggle.focus({ preventScroll: true });
  };
  const open = (nativeScroll) => {
    priorOverflow = root.body.style.overflow;
    root.body.style.overflow = "hidden";
    dialog.append(nav);
    close.hidden = false;
    html.dataset.sidebarDrawer = "true";
    dialog.showModal();
    paintLabels();
    if (typeof nativeScroll === "number") scroller.scrollTop = nativeScroll;
    else restoreScroll();
    close.focus({ preventScroll: true });
  };
  toggle.addEventListener(
    "click",
    (event) => {
      event.stopImmediatePropagation();
      if (mobile.matches) {
        if (dialog.open) dismiss();
        else open();
      } else {
        if (nav.contains(root.activeElement))
          toggle.focus({ preventScroll: true });
        setCollapsed(!getCollapsed());
        paintLabels();
      }
    },
    { signal },
  );
  close.addEventListener("click", dismiss, { signal });
  dialog.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Tab" || !dialog.open) return;
      const controls = [
        ...dialog.querySelectorAll(
          'a[href],button:not(:disabled),input:not(:disabled),summary,[tabindex="0"]',
        ),
      ].filter(
        (element) =>
          element.tabIndex >= 0 &&
          element.getClientRects().length > 0 &&
          getComputedStyle(element).visibility !== "hidden",
      );
      const first = controls[0],
        last = controls.at(-1);
      if (!first) {
        event.preventDefault();
        return;
      }
      if (event.shiftKey && root.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && root.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    },
    { signal },
  );
  dialog.addEventListener(
    "cancel",
    (e) => {
      e.preventDefault();
      dismiss();
    },
    { signal },
  );
  dialog.addEventListener(
    "click",
    (e) => {
      if (e.target === dialog) {
        const r = nav.getBoundingClientRect();
        if (e.clientX > r.right || e.clientX < r.left) dismiss();
      }
    },
    { signal },
  );
  dialog.addEventListener(
    "close",
    () => {
      if (nav.parentElement === dialog) restore();
    },
    { signal },
  );
  nav.addEventListener(
    "click",
    (event) => {
      const a = event.target.closest("a[href]");
      if (a) saveScroll();
      if (
        a &&
        !event.defaultPrevented &&
        !filtering &&
        event.button === 0 &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.shiftKey &&
        !event.altKey &&
        !a.hasAttribute("download") &&
        (!a.target || a.target === "_self")
      ) {
        try {
          const target = new URL(a.href, win.location.href);
          if (
            target.origin === win.location.origin &&
            target.pathname + target.search !==
              win.location.pathname + win.location.search
          ) {
            win.sessionStorage.setItem(
              "dmz-sidebar-navigation-v1",
              JSON.stringify({
                version: 1,
                path: target.pathname + target.search,
                openSections: branches()
                  .filter((d) => d.open)
                  .map((d) => d.dataset.sidebarBranch),
                scrollTop: Math.min(
                  999999,
                  Math.max(0, Math.round(scroller.scrollTop)),
                ),
                ordersHeight: Math.min(
                  20000,
                  Math.max(
                    0,
                    Math.ceil(
                      nav
                        .querySelector("[data-sidebar-orders]")
                        ?.getBoundingClientRect().height || 0,
                    ),
                  ),
                ),
              }),
            );
          }
        } catch {
          /* Invalid links or blocked storage must never block navigation. */
        }
      }
      if (a && dialog.open)
        win.queueMicrotask(() => {
          if (!event.defaultPrevented) dismiss();
        });
    },
    { signal },
  );
  nav.addEventListener(
    "dmz-current-navigation",
    () => {
      if (dialog.open) dismiss();
    },
    { signal },
  );
  nav.addEventListener(
    "toggle",
    (event) => {
      const d = event.target;
      if (!d.matches("details[data-sidebar-branch]") || applying || filtering)
        return;
      if (d.dataset.sidebarApplied === String(d.open)) return;
      d.dataset.sidebarApplied = String(d.open);
      let latest = manual;
      if (writable)
        try {
          latest = readSidebarBranches(win.localStorage.getItem(key));
        } catch {
          writable = false;
        }
      reconcile(mergeSidebarBranch(latest, d.dataset.sidebarBranch, d.open));
      save();
    },
    { signal, capture: true },
  );
  filter.addEventListener(
    "input",
    () => {
      filtering = !!filter.value.trim();
      const terms = filter.value
        .toLowerCase()
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      let matches = 0;
      for (const a of nav.querySelectorAll(".sidebar-tree a")) {
        a.hidden = !terms.every((t) => a.textContent.toLowerCase().includes(t));
        const li = a.closest("li");
        if (!li.matches(".sidebar-section")) li.hidden = a.hidden;
        if (!a.hidden) matches++;
      }
      for (const d of branches().reverse()) {
        if (filtering) {
          d.open = !!d.querySelector("a:not([hidden])");
          d.dataset.sidebarApplied = String(d.open);
          if (d.parentElement.matches("li:not(.sidebar-section)"))
            d.parentElement.hidden = !d.open;
        } else
          for (const li of d.querySelectorAll("li[hidden]")) li.hidden = false;
      }
      for (const section of nav.querySelectorAll(".sidebar-section"))
        section.hidden = filtering && !section.querySelector("a:not([hidden])");
      if (!filtering) {
        for (const el of nav.querySelectorAll(".sidebar-tree [hidden]"))
          el.hidden = false;
        apply();
      }
      nav.querySelector("[data-sidebar-empty]").hidden =
        !filtering || matches > 0;
    },
    { signal },
  );
  resetNav.addEventListener(
    "click",
    () => {
      discardHandoff();
      manual = [];
      appliedPreferences.clear();
      pendingPreferences = null;
      writable = true;
      filter.value = "";
      filter.dispatchEvent(new win.Event("input"));
      setCollapsed(false);
      save();
      apply(true);
      paintLabels();
    },
    { signal },
  );
  reset.addEventListener(
    "click",
    () => {
      discardHandoff();
      manual = [];
      appliedPreferences.clear();
      pendingPreferences = null;
      writable = true;
      save();
      apply(true);
      paintLabels();
    },
    { signal },
  );
  mobile.addEventListener(
    "change",
    () => {
      if (dialog.open) dismiss();
      if (nav.contains(root.activeElement))
        toggle.focus({ preventScroll: true });
      paintLabels();
    },
    { signal },
  );
  win.addEventListener(
    "storage",
    (event) => {
      if (event.key !== key || !writable) return;
      try {
        const next = readSidebarBranches(event.newValue);
        if (filtering || nav.contains(root.activeElement))
          pendingPreferences = next;
        else reconcile(next);
      } catch {
        notice.textContent =
          "Other-tab menu preferences could not be read. Current menu retained.";
      }
    },
    { signal },
  );
  win.addEventListener("pageshow", paintLabels, { signal });
  // Read only the public catalog used by the Orders page; never fabricate pages.
  const orders = nav.querySelector("[data-sidebar-orders]");
  let ordersEpoch = 0;
  const publicJSON = async (url, maximum) => {
    const response = await win.fetch(url, { signal });
    if (!response.ok) throw Error("Catalog unavailable");
    const reader = response.body.getReader(),
      decoder = new TextDecoder();
    let size = 0,
      text = "";
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maximum) {
          await reader.cancel();
          throw Error("Catalog limit exceeded");
        }
        text += decoder.decode(value, { stream: true });
      }
      text += decoder.decode();
      return JSON.parse(text);
    } finally {
      reader.releaseLock();
    }
  };
  const loadOrders = async () => {
    if (!orders || orders.dataset.loaded) return;
    orders.dataset.loaded = "true";
    const epoch = ++ordersEpoch;

    try {
      const link = nav.querySelector('[data-feature-id="missions"]');
      const base = new URL(link.href, win.location.href);
      if (
        base.origin !== win.location.origin ||
        base.pathname === "/local-services/guide/"
      ) {
        orders.textContent = "Order page lists are available in All Orders.";
        return;
      }
      const indexURL = new URL("/assets/content/manifest.json", base);
      const index = await publicJSON(indexURL, 65536);
      const rows = index.catalogs;
      const requested = base.searchParams.get("pack");
      if (requested) base.searchParams.set("pack", requested);
      const row = rows?.find(
        (p) => p.id === (requested || "official:mw4-dmz-starter"),
      );
      if (!row) throw Error("Catalog unavailable");
      const packURL = new URL(row.url || row.path, base);
      if (
        packURL.origin !== base.origin ||
        !packURL.pathname.startsWith("/assets/content/packs/") ||
        !packURL.pathname.endsWith(".json") ||
        packURL.search ||
        packURL.hash
      )
        throw Error("Invalid catalog path");
      const pack = await publicJSON(packURL, 6 * 1024 * 1024);
      if (
        pack.id !== row.id ||
        !Array.isArray(pack.objectives) ||
        pack.objectives.length > 5000
      )
        throw Error("Invalid Order catalog");
      // The catalog's actual page records are resolved by the existing sequence helper below.
      const { orderPageLinks } = await import("../domain/sidebar-orders.mjs");
      if (epoch !== ordersEpoch || signal.aborted) return;
      const entries = orderPageLinks(pack);
      if (!entries.length) throw Error("No Order pages in catalog");
      for (const area of ["hajin", "x01"]) {
        const pages = entries.filter((p) => p.area === area);
        if (!pages.length) continue;
        const d = root.createElement("details");
        d.dataset.sidebarBranch = "orders." + area;
        const summary = root.createElement("summary");
        summary.textContent = area === "x01" ? "X01 pages" : "Hajin pages";
        const ul = root.createElement("ul");
        for (const p of pages) {
          const li = root.createElement("li"),
            a = root.createElement("a");
          const target = new URL(p.path, base);
          target.search = base.search;
          a.href = target.pathname + target.search;
          a.textContent = p.label;
          li.append(a);
          ul.append(li);
        }
        d.append(summary, ul);
        orders.append(d);
        d.open = transferredOrders
          ? transferredOrders.has(d.dataset.sidebarBranch)
          : manual.includes(d.dataset.sidebarBranch);
        d.dataset.sidebarApplied = String(d.open);
      }
      if (filtering) filter.dispatchEvent(new win.Event("input"));
    } catch (error) {
      if (epoch === ordersEpoch && error.name !== "AbortError")
        orders.textContent =
          "Page list unavailable. Open All Orders for the current catalog.";
    } finally {
      if (epoch === ordersEpoch && !signal.aborted) {
        orders.style.minBlockSize = "";
        transferredOrders = null;
        if (handoff && !nav.dataset.sidebarTouched)
          scroller.scrollTop = handoff.scrollTop;
      }
    }
  };
  nav.querySelector('[data-sidebar-branch="orders"]')?.addEventListener(
    "toggle",
    (event) => {
      if (event.target.open) void loadOrders();
    },
    { signal },
  );
  const ordersLink = nav.querySelector('[data-feature-id="missions"]');
  let lastOrdersHref = ordersLink?.href;
  const catalogObserver = new win.MutationObserver(() => {
    if (!ordersLink || ordersLink.href === lastOrdersHref) return;
    lastOrdersHref = ordersLink.href;
    ordersEpoch++;
    if (orders) {
      const loaded = orders.dataset.loaded;
      orders.replaceChildren();
      delete orders.dataset.loaded;
      if (loaded || nav.querySelector('[data-sidebar-branch="orders"]')?.open)
        void loadOrders();
    }
  });
  if (ordersLink)
    catalogObserver.observe(ordersLink, {
      attributes: true,
      attributeFilter: ["href"],
    });
  const syncHash = () => {
    const here = new URL(win.location.href);
    const candidates = [...nav.querySelectorAll("[data-feature-id]")].filter(
      (a) => {
        const url = new URL(a.href, here);
        return (
          url.origin === here.origin &&
          url.pathname === here.pathname &&
          url.hash === here.hash &&
          url.searchParams.get("tool") === here.searchParams.get("tool")
        );
      },
    );
    const match =
      candidates.find(
        (a) => a.closest(".sidebar-tree") && !a.querySelector(".sidebar-icon"),
      ) || candidates.find((a) => a.closest(".sidebar-tree"));
    if (match) {
      for (const a of nav.querySelectorAll('[aria-current="page"]'))
        a.removeAttribute("aria-current");
      match.setAttribute("aria-current", "page");
      for (const section of nav.querySelectorAll("[data-sidebar-section]"))
        section.dataset.sidebarActive = String(section.contains(match));
    }
    if (!filtering) apply(true);
  };
  win.addEventListener("hashchange", syncHash, { signal });
  win.addEventListener("popstate", syncHash, { signal });

  syncHash();
  apply(true);
  if (!nav.dataset.sidebarTouched) {
    if (handoff) scroller.scrollTop = handoff.scrollTop;
    else restoreScroll();
  }
  paintLabels();
  html.dataset.sidebar = "ready";
  restoringHandoff = false;
  if (nativeToggle) nativeToggle.checked = false;
  if (nativeWasOpen) {
    if (mobile.matches) open(nativeScrollTop);
    else {
      setCollapsed(false);
      paintLabels();
    }
  }
  // Server-rendered current sections may already be open before listeners mount.
  if (nav.querySelector('[data-sidebar-branch="orders"]')?.open)
    void loadOrders();
  // Keep SSR/native fallback nodes intact until setup and any native handoff succeed.
  const retiredChrome = [];
  for (const node of [
    nav.dataset.navigationSurface === "guide"
      ? root.querySelector(".site-header")
      : null,
    root.querySelector(".sidebar-fallback"),
  ]) {
    if (!node) continue;
    const focused = node.contains(root.activeElement),
      marker = root.createComment("Native navigation fallback");
    node.replaceWith(marker);
    retiredChrome.push({ node, marker });
    if (focused) toggle.focus({ preventScroll: true });
  }
  const dispose = () => {
    ordersEpoch++;
    catalogObserver.disconnect();
    events.abort();
    if (dialog.open) dialog.close();
    restore();
    root.body.style.paddingInlineStart = oldPadding;
    oldControls.append(toggle, reset);
    launcher.remove();
    dialog.remove();
    close.remove();
    placeholder.remove();
    delete html.dataset.sidebar;
    delete html.dataset.sidebarMobile;
    delete html.dataset.sidebarCollapsed;
    for (const { node, marker } of retiredChrome)
      if (marker.parentNode) marker.replaceWith(node);
    mounted.delete(root);
  };
  mounted.set(root, dispose);
  return dispose;
}
