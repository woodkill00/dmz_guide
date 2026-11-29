import { mapURL, guideURL } from "../site-paths.ts";
import { boundedBytes } from "../map/bounded-input.ts";
import { compareIdentity, type CanonicalItem } from "./dmzhub-comparison.mjs";
type Row = {
  id: string;
  name: string;
  url: string;
  facts: Record<string, unknown>;
};
type Section = {
  status: string;
  observed?: number;
  capturedAt?: string;
  stale?: boolean;
  registration?: string;
  records?: Row[];
  snapshot?: unknown;
  diagnostic?: string;
};
type Status = {
  enabled: boolean;
  hajinLayer?: { state: string; mapped?: number; unplaced?: number };
  busy?: boolean;
  token: string;
  job?: { id: string; state: string; message?: string };
  sections: Record<string, Section>;
  lastAttempt?: Record<string, Section>;
  comparison?: { status: string; comparedAt: string };
  offlineComparison?: { status: string; comparedAt: string };
};
const element = <K extends keyof HTMLElementTagNameMap>(tag: K, text = "") => {
  const e = document.createElement(tag);
  e.textContent = text;
  return e;
};
const norm = (v: string) =>
  v.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
export function mountDMZHubStatus(parent: Element) {
  const box = element("details"),
    summary = element("summary", "DMZHub · source status"),
    line = element("p", "Checking local service…"),
    actions = element("div"),
    check = element("button", "Check maps"),
    refs = element("button", "Check references"),
    cancel = element("button", "Cancel check"),
    review = element("button", "Review X01 draft"),
    compare = element("button", "Compare reference data"),
    body = element("div");
  box.dataset.dmzhubStatus = "";
  line.setAttribute("role", "status");
  box.style.maxWidth = "calc(min(100%, 42rem))";
  box.style.overflowWrap = "anywhere";
  for (const b of [check, refs, cancel, review, compare]) {
    b.type = "button";
    b.disabled = true;
  }
  actions.style.display = "flex";
  actions.style.flexWrap = "wrap";
  actions.style.gap = "calc(.25rem + .1vw)";
  actions.append(check, refs, cancel, review, compare);
  box.append(summary, line, actions, body);
  const header = parent.closest("header");
  if (header) header.after(box);
  else parent.append(box);
  let state: Status | undefined,
    timer: ReturnType<typeof setTimeout> | undefined,
    disposed = false,
    busy = false;
  const abort = new AbortController();
  async function request(path: string, action?: unknown) {
    const r = await fetch(mapURL(`/__dmzhub/${path}`), {
      cache: "no-store",
      signal: abort.signal,
      ...(action
        ? {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "x-dmzhub-token": state?.token ?? "",
            },
            body: JSON.stringify(action),
          }
        : {}),
    });
    if (!r.ok) throw Error("Local action unavailable.");
    const text = new TextDecoder().decode(await boundedBytes(r, 4000000));
    return JSON.parse(text);
  }
  function schedule() {
    clearTimeout(timer);
    if (!disposed && state?.job?.state === "running")
      timer = setTimeout(() => void refresh(), 1000);
  }
  async function refresh() {
    try {
      state = (await request("status")) as Status;
      if (disposed) return;
      const parts = Object.entries(state.sections).map(
        ([id, s]) =>
          `${id}: ${s.observed ?? 0} · ${s.stale ? "stale · " : ""}${s.status}${s.registration && !(id === "hajin" && state?.hajinLayer?.state === "active-domain") ? ` · ${s.registration}` : ""}${s.capturedAt ? ` · captured ${s.capturedAt.slice(0, 10)}` : ""}`,
      );
      line.textContent = [
        state.hajinLayer?.state === "active-domain"
          ? `Hajin layer active · ${state.hajinLayer.mapped} mapped · ${state.hajinLayer.unplaced} retained unplaced`
          : state.hajinLayer?.state === "unavailable"
            ? "Hajin layer needs source validation"
            : "Hajin layer not installed",
        state.job
          ? `${state.job.state}: ${state.job.message ?? "Checking public source…"}`
          : "No live check this session.",
        ...parts,
        ...Object.entries(state.lastAttempt ?? {})
          .filter(([, s]) => ["blocked", "unsupported"].includes(s.status))
          .map(([id, s]) => `${id}: ${s.status} · previous data retained`),
        state.comparison
          ? `X01 local comparison: ${state.comparison.status} · ${state.comparison.comparedAt}`
          : "X01 local comparison not yet run.",
        state.offlineComparison
          ? `Offline file review: ${state.offlineComparison.status} · ${state.offlineComparison.comparedAt} (not a live check)`
          : "",
      ].join(" | ");
      if (!state.enabled)
        line.textContent +=
          " Enable owner-local source updates to collect. Existing data is retained.";
      check.disabled = refs.disabled =
        !state.enabled || !!state.busy || state.job?.state === "running";
      cancel.disabled = state.job?.state !== "running";
      review.disabled =
        !state.sections["x01-black-site"] ||
        state.comparison?.status === "stale";
      compare.disabled = !Object.keys(state.sections).some(
        (k) => !["hajin", "x01-black-site"].includes(k),
      );
      schedule();
    } catch {
      if (!disposed)
        line.textContent =
          "Source checks need the owner-enabled local server. Existing maps remain available.";
    }
  }
  async function action(scope: string) {
    if (busy) return;
    busy = true;
    check.disabled = refs.disabled = true;
    try {
      await request("check", { scope });
      await refresh();
    } catch {
      line.textContent = "Check could not start; previous data retained.";
    } finally {
      busy = false;
    }
  }
  check.onclick = () => void action("maps");
  refs.onclick = () => void action("references");
  cancel.onclick = async () => {
    if (!state?.job) return;
    try {
      await request("cancel", { jobId: state.job.id });
      await refresh();
    } catch {
      line.textContent =
        "Active job changed. Refresh status before cancelling.";
    }
  };
  review.onclick = async () => {
    try {
      const draft = await request("draft"),
        snapshot = draft.sections?.["x01-black-site"]?.snapshot;
      if (!snapshot || draft.comparison?.status === "stale") throw Error();
      const file = document.querySelector<HTMLInputElement>("#wb-update-file"),
        source = document.querySelector<HTMLSelectElement>("#wb-update-source");
      if (file && source) {
        const dt = new DataTransfer();
        dt.items.add(
          new File([JSON.stringify(snapshot)], "dmzhub-x01-review.json", {
            type: "application/json",
          }),
        );
        source.value = "hub";
        source.dispatchEvent(new Event("change"));
        file.files = dt.files;
        file.dispatchEvent(new Event("change"));
        const button =
          document.querySelector<HTMLButtonElement>("#wb-update-review");
        button?.closest("details")?.setAttribute("open", "");
        button?.click();
        button?.focus();
        line.textContent =
          "Draft loaded into existing preview. Review changes, then explicitly Apply.";
      } else {
        const a = element("a", "Open X01 workbench to review this draft");
        a.href = mapURL("/x01-workspace.html");
        body.replaceChildren(a);
      }
    } catch {
      line.textContent = "Draft unavailable; check again. No changes applied.";
    }
  };
  compare.onclick = async () => {
    try {
      const draft = await request("draft");
      body.replaceChildren();
      const search = element("input");
      search.type = "search";
      search.placeholder = "Search provider records";
      search.setAttribute("aria-label", "Search DMZHub reference comparison");
      const results = element("div");
      body.append(search, results);
      let index: {
        type: string;
        title: string;
        url: string;
        recordId: string;
        packId: string;
      }[] = [];
      let canonical: CanonicalItem[] = [];
      let objectives: CanonicalItem[] = [];
      let packId = "";
      try {
        const r = await fetch(guideURL("/assets/content/unified-search.json"), {
          signal: abort.signal,
        });
        if (r.ok) {
          const t = new TextDecoder().decode(await boundedBytes(r, 4000000));
          index = JSON.parse(t).entries ?? [];
        }
        const p = await fetch(
          guideURL("/assets/content/packs/official-starter.json"),
          { signal: abort.signal },
        );
        if (p.ok) {
          const pack = JSON.parse(
            new TextDecoder().decode(await boundedBytes(p, 4000000)),
          );
          canonical = pack.items ?? [];
          objectives = pack.objectives ?? [];
          packId = pack.id;
        }
      } catch {}
      if (!canonical.length)
        body.append(
          element(
            "p",
            "Canonical catalog unavailable. Identity comparison is unavailable; provider claims remain unreviewed.",
          ),
        );
      const render = () => {
        results.replaceChildren();
        for (const [name, section] of Object.entries(
          draft.lastAttempt ?? draft.sections,
        ) as [string, Section][]) {
          const group = element("details"),
            head = element(
              "summary",
              `${name} · ${section.status} · ${section.observed ?? 0}`,
            );
          group.append(head);
          if (section.diagnostic)
            group.append(element("p", section.diagnostic));
          const records = (draft.sections[name]?.records ?? []) as Row[];
          const matching = records.filter((r) =>
            norm(r.name).includes(norm(search.value)),
          );
          group.append(
            element(
              "p",
              `${matching.length} matching records · first 50 shown`,
            ),
          );
          for (const row of matching.slice(0, 50)) {
            const card = element("details"),
              title = element("summary", row.name),
              a = element("a", "Provider reference ↗");
            if (/^https:\/\/dmzhub\.gg\/[a-z0-9/-]+$/.test(row.url)) {
              a.href = row.url;
              a.target = "_blank";
              a.rel = "noopener noreferrer";
            }
            card.append(title, a);
            const candidates =
              name === "weapons"
                ? index
                    .filter((i) => i.type === "weapon")
                    .map((i) => ({ id: i.url, name: i.title }))
                : ["upgrades", "missions", "orders", "orders-x01"].includes(
                      name,
                    )
                  ? objectives
                  : canonical;
            const compared = compareIdentity(
              { ...row, type: name },
              candidates,
            );
            const matches = index.filter(
              (i) =>
                (i.packId === packId && compared.ids.includes(i.recordId)) ||
                (name === "weapons" && compared.ids.includes(i.url)),
            );
            card.append(element("p", `${compared.state} · ${compared.facts}`));
            for (const difference of compared.differences)
              card.append(
                element(
                  "p",
                  `${difference.field}: current “${difference.current}” → provider “${difference.source}” · review in editor; manual locks remain unchanged.`,
                ),
              );
            for (const m of matches.slice(0, 5)) {
              const link = element("a", `Open / edit ${m.title}`);
              link.href = guideURL(m.url);
              card.append(link);
            }
            if (Array.isArray(row.facts.orderSummaries))
              for (const summary of row.facts.orderSummaries as {
                name: string;
              }[]) {
                const related = index.filter(
                  (i) =>
                    i.type === "mission" &&
                    i.packId === packId &&
                    norm(i.title) === norm(summary.name),
                );
                if (related.length === 1) {
                  const link = element("a", `Open / edit ${summary.name}`);
                  link.href = guideURL(related[0].url);
                  card.append(element("p"), link);
                }
              }
            if (name === "recipes")
              card.append(
                element(
                  "p",
                  "Printer/map scope and blueprint ownership unknown. Ingredient amounts are provider claims.",
                ),
              );
            const list = element("dl");
            let displayed = 0;
            const facts = (value: unknown, path = "", depth = 0) => {
              if (depth > 5 || displayed >= 100) return;
              if (value !== null && typeof value === "object") {
                for (const [k, v] of Object.entries(value).slice(0, 40)) {
                  if (
                    ["seo", "image_url", "created_at", "updated_at"].includes(k)
                  )
                    continue;
                  facts(v, path ? `${path} · ${k}` : k, depth + 1);
                }
              } else {
                displayed++;
                list.append(
                  element("dt", path.replaceAll("_", " ")),
                  element(
                    "dd",
                    value === null ? "Unknown" : String(value).slice(0, 1500),
                  ),
                );
              }
            };
            facts(row.facts);
            card.append(list);
            if (displayed >= 100)
              card.append(
                element(
                  "p",
                  "Additional fields are available in the provider reference.",
                ),
              );
            group.append(card);
          }
          results.append(group);
        }
      };
      search.oninput = render;
      render();
    } catch {
      line.textContent =
        "Reference data is unavailable; previous data retained.";
    }
  };
  box.addEventListener("toggle", () => {
    if (box.open) void refresh();
  });
  void refresh();
  const dispose = () => {
    disposed = true;
    clearTimeout(timer);
    abort.abort();
    box.remove();
  };
  window.addEventListener("pagehide", dispose, { once: true });
  return () => {
    window.removeEventListener("pagehide", dispose);
    dispose();
  };
}
