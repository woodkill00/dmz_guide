// Software verification metadata only; never reads a player's browser state.
import { rename } from "node:fs/promises";
export async function finalizeVisualEvidence({
  writeEvidence,
  closeBrowser,
  stopServer,
  priorError,
}) {
  let firstError = priorError;
  for (const task of [writeEvidence, closeBrowser, stopServer]) {
    try {
      await task();
    } catch (error) {
      firstError ??= error;
    }
  }
  if (firstError) throw firstError;
}
export async function replaceVisualReport(
  from,
  to,
  {
    move = rename,
    delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  } = {},
) {
  for (let attempt = 0; ; attempt++) {
    try {
      await move(from, to);
      return;
    } catch (error) {
      if (!["EPERM", "EBUSY"].includes(error.code) || attempt === 5)
        throw error;
      await delay(50 * (attempt + 1));
    }
  }
}
export const visualProfiles = [
  ["phone-small", 320, "dark", 100, false, "no-preference"],
  ["phone-light", 390, "light", 100, false, "no-preference"],
  ["tablet", 768, "dark", 100, false, "no-preference"],
  ["compact-rail", 900, "dark", 100, true, "no-preference"],
  ["desktop-dark", 1440, "dark", 100, false, "no-preference"],
  ["wide", 1920, "dark", 100, false, "no-preference"],
  ["phone-text", 320, "dark", 200, false, "no-preference"],
  ["desktop-text", 1440, "light", 200, false, "no-preference"],
  ["reduced-tablet", 768, "light", 100, false, "reduce"],
  ["desktop-rail", 1440, "light", 100, true, "no-preference"],
].map(([id, width, theme, text, collapsed, motion]) => ({
  id,
  width,
  height: 900,
  theme,
  text,
  collapsed,
  motion,
}));

// Reviewed inventory: selection of a representative must not auto-approve a new family.
const families = new Set([
  "source-updates",
  "reference-changes",
  "craftable-now",
  "locations",
  "story-missions",
  "traits",
  "operators",
  "vehicles",
  "404",
  "armory",
  "armory-workbench",
  "catalog",
  "collection",
  "community",
  "contribute",
  "data-review",
  "dmz-fob",
  "dmz-guide",
  "editor",
  "features",
  "field-desk",
  "guides",
  "help",
  "home",
  "inventory",
  "item-maintenance",
  "items",
  "keys",
  "local",
  "location",
  "map",
  "map-workspace",
  "maps",
  "mission-audit",
  "missions",
  "needed",
  "objective",
  "planner",
  "progression",
  "quality",
  "quick-collect",
  "recipes",
  "run-plan",
  "search",
  "settings",
  "sitemap",
  "track-items",
  "upgrades",
  "weapon-camos",
  "workspace-backup",
  "x01-printer",
  "x01-printer-run",
]);

export function visualManifest({ features, topology, resolve }) {
  const targets = new Map(),
    excluded = [];
  const add = (href, feature, family) => {
    const url = new URL(href, "http://visual.invalid");
    if (
      url.origin !== "http://visual.invalid" ||
      !href.startsWith("/") ||
      href.startsWith("/local-services/")
    )
      throw Error("Nonpublic visual target: " + href);
    const key = url.pathname + url.search + url.hash;
    if (!targets.has(key))
      targets.set(key, {
        href: key,
        features: [],
        families: [],
        expectedStatus: 200,
      });
    const row = targets.get(key);
    if (feature && !row.features.includes(feature)) row.features.push(feature);
    if (family && !row.families.includes(family)) row.families.push(family);
  };
  for (const f of features) {
    if (!["guide", "map"].includes(f.kind)) {
      if (!["studio", "manager"].includes(f.kind))
        throw Error("Unclassified visual feature kind: " + f.kind);
      excluded.push({
        id: f.id,
        reason: "Requires opt-in owner/companion service",
        href: resolve(f),
      });
      continue;
    }
    add(resolve(f), f.id);
  }
  const representatives = new Map();
  let builtRoutes = 0;
  for (const row of topology.nodes.filter((n) => n.id.startsWith("route:"))) {
    builtRoutes++;
    if (!families.has(row.family))
      throw Error("Unclassified visual family: " + row.family);
    if (!representatives.has(row.family))
      representatives.set(row.family, row.href);
  }
  for (const [family, href] of representatives) add(href, null, family);
  return {
    discoveredFeatures: features.length,
    builtRoutes,
    familyCount: representatives.size,
    targets: [...targets.values()],
    excluded,
  };
}

export function continuityIssues(
  samples,
  {
    anchor = true,
    panel = true,
    open = true,
    allowOpening = false,
    mutations = [],
    truncated = false,
  } = {},
) {
  if (!samples.length) return ["no-samples"];
  if (truncated) return ["mutation-records-truncated"];
  if (allowOpening) {
    const firstVisible = samples.findIndex((row) => row.visible && row.open);
    if (firstVisible < 0) return ["panel-never-appeared"];
    const since = samples[firstVisible].at;
    samples = samples.slice(firstVisible);
    mutations = mutations.filter((m) => since === undefined || m.at >= since);
    if (samples.length < 30) return ["insufficient-visible-frames"];
  }
  const issues = new Set(),
    first = samples[0];
  for (const row of samples) {
    if (panel && !row.visible) issues.add("panel-disappeared");
    if (open && row.open !== first.open) issues.add("open-state-reversed");
    if (
      anchor &&
      (Math.abs(row.x - first.x) > 1 || Math.abs(row.y - first.y) > 1)
    )
      issues.add("anchor-jumped");
    if (row.scrollWidth > row.width + 1) issues.add("document-overflow");
    if (first.theme && row.theme !== first.theme) issues.add("theme-flashed");
  }
  if (mutations.some((m) => m.panelRemoved || m.panelHidden))
    issues.add("panel-disappeared");
  if (mutations.some((m) => m.openRemoved)) issues.add("open-state-reversed");
  return [...issues];
}

export function destinationIssues({
  expected,
  actual,
  documents,
  hashOnly = false,
}) {
  const want = new URL(expected),
    got = new URL(actual),
    issues = [];
  if (
    want.origin !== got.origin ||
    want.pathname !== got.pathname ||
    want.hash !== got.hash
  )
    issues.push("wrong-destination");
  if (want.searchParams.get("pack") !== got.searchParams.get("pack"))
    issues.push("lost-context");
  const query = (url) =>
    [...url.searchParams].sort(
      ([ak, av], [bk, bv]) => ak.localeCompare(bk) || av.localeCompare(bv),
    );
  if (JSON.stringify(query(want)) !== JSON.stringify(query(got)))
    issues.push("wrong-query");
  if (hashOnly ? documents.length !== 0 : documents.length > 1)
    issues.push("duplicate-document");
  return issues;
}

export function visualTotals(eligible, rows) {
  const passed = rows.filter((r) => r.status === "passed").length,
    failed = rows.filter((r) => r.status === "failed").length;
  const attempted = passed + failed,
    notRun = Math.max(0, eligible - attempted),
    complete = notRun === 0 && attempted === eligible;
  return {
    eligible,
    attempted,
    passed,
    failed,
    notRun,
    complete,
    ok: complete && failed === 0,
  };
}

// Runs inside a disposable page. Samples only geometry/state, never form values.
export function installFrameProbe({
  selector,
  anchorSelector = "main,#app",
  frames = 45,
}) {
  const samples = [];
  const mutations = [];
  let stopped = false;
  let truncated = false;
  const observer = new MutationObserver((entries) => {
    for (const [entryIndex, entry] of entries.entries()) {
      const target = document.querySelector(selector),
        affects = entry.target === target || entry.target.contains?.(target);
      const removed = [...entry.removedNodes].some(
        (n) => n.matches?.(selector) || n.querySelector?.(selector),
      );
      const next = entries
        .slice(entryIndex + 1)
        .find(
          (e) =>
            e.target === entry.target &&
            e.attributeName === entry.attributeName,
        );
      const newPresent = next
        ? next.oldValue !== null
        : entry.target.hasAttribute?.(entry.attributeName);
      if (!affects && !removed) continue;
      if (mutations.length >= 100) {
        truncated = true;
        continue;
      }
      mutations.push({
        at: performance.now(),
        type: entry.type,
        attribute: entry.attributeName,
        connected: document.querySelector(selector)?.isConnected === true,
        panelRemoved: [...entry.removedNodes].some(
          (n) => n.matches?.(selector) || n.querySelector?.(selector),
        ),
        panelHidden:
          !!affects &&
          ((entry.attributeName === "hidden" &&
            entry.oldValue === null &&
            newPresent) ||
            (entry.attributeName === "style" &&
              /(?:opacity\s*:\s*0(?:\s*[;}]|\s*$)|display\s*:\s*none|visibility\s*:\s*hidden)/.test(
                entry.oldValue || "",
              ))),
        openRemoved:
          entry.target === target &&
          entry.attributeName === "open" &&
          entry.oldValue !== null &&
          !newPresent,
      });
    }
  });
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["hidden", "open", "class", "style"],
    attributeOldValue: true,
  });
  const promise = new Promise((resolve) => {
    const tick = () => {
      const target = document.querySelector(selector),
        a = document.querySelector(anchorSelector),
        r = a?.getBoundingClientRect();
      let opaque = true;
      for (let node = target; node; node = node.parentElement) {
        if (Number(getComputedStyle(node).opacity) === 0) {
          opaque = false;
          break;
        }
      }
      const rects =
        target &&
        (target.getClientRects().length > 0 ||
          (getComputedStyle(target).display === "contents" &&
            [...target.querySelectorAll("*")]
              .slice(0, 100)
              .some((e) => e.getClientRects().length > 0)));
      samples.push({
        at: performance.now(),
        visible:
          !!target &&
          opaque &&
          rects &&
          getComputedStyle(target).visibility !== "hidden",
        open: target?.open ?? true,
        x: r?.x ?? 0,
        y: r?.y ?? 0,
        width: innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        theme: document.documentElement.dataset.theme,
      });
      if (stopped || samples.length >= frames) {
        observer.disconnect();
        resolve(samples);
      } else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  window.__visualProbe = {
    promise,
    mutations,
    get truncated() {
      return truncated;
    },
    stop() {
      stopped = true;
    },
  };
}
