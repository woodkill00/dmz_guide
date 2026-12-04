import { candidateWindow } from "./candidate-window.ts";
/** One view owner with explicit cleanup. Checkbox/Locate behavior stays in the run owner. */
export function mountCandidateList<T extends { key: string }>(
  root: HTMLElement,
  options: {
    buildRow: (record: T) => HTMLElement;
    updateRow: (row: HTMLElement, record: T) => void;
    size?: number;
  },
) {
  const list = document.createElement("div"),
    nav = document.createElement("nav"),
    previous = document.createElement("button"),
    next = document.createElement("button"),
    status = document.createElement("span");
  list.setAttribute("role", "list");
  nav.setAttribute("aria-label", "Route candidate pages");
  nav.className = "safe-actions";
  previous.type = next.type = "button";
  previous.textContent = "Previous candidates";
  next.textContent = "Next candidates";
  previous.dataset.candidatePage = "previous";
  next.dataset.candidatePage = "next";
  status.dataset.candidateRange = "";
  status.setAttribute("role", "status");
  status.tabIndex = -1;
  nav.append(previous, status, next);
  root.replaceChildren(list, nav);
  let rows: readonly T[] = [],
    page = 0,
    filterKey = "",
    disposed = false;
  const cache = new Map<string, { record: T; node: HTMLElement }>();
  function paint() {
    if (disposed) return;
    const view = candidateWindow(rows, page, options.size);
    page = view.page;
    const wanted = new Set(view.rows.map((record) => record.key));
    for (const [key, value] of cache)
      if (!wanted.has(key)) {
        value.node.remove();
        cache.delete(key);
      }
    view.rows.forEach((record, index) => {
      let entry = cache.get(record.key);
      if (!entry || entry.record !== record) {
        entry?.node.remove();
        const node = options.buildRow(record);
        node.dataset.candidateKey = record.key;
        node.setAttribute("role", "listitem");
        entry = { record, node };
        cache.set(record.key, entry);
      }
      options.updateRow(entry.node, record);
      if (list.children[index] !== entry.node)
        list.insertBefore(entry.node, list.children[index] || null);
    });
    if (!rows.length) {
      if (!list.querySelector("[data-candidate-empty]")) {
        const empty = document.createElement("p");
        empty.dataset.candidateEmpty = "";
        empty.textContent = "No route candidates match this search.";
        list.append(empty);
      }
    } else list.querySelector("[data-candidate-empty]")?.remove();
    status.textContent = `${rows.length ? view.start + 1 : 0}–${view.start + view.rows.length} of ${view.total} matching candidates`;
    previous.disabled = page === 0;
    next.disabled = page + 1 >= view.pages;
    nav.hidden = view.pages <= 1;
  }
  const turn = (delta: number, button: HTMLButtonElement) => {
    page += delta;
    paint();
    if (button.disabled || nav.hidden) status.focus({ preventScroll: true });
  };
  const backward = () => turn(-1, previous),
    forward = () => turn(1, next);
  previous.addEventListener("click", backward);
  next.addEventListener("click", forward);
  paint();
  return {
    show(records: readonly T[], key: string) {
      if (disposed) return;
      if (key !== filterKey) {
        page = 0;
        filterKey = key;
      }
      rows = records;
      paint();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      previous.removeEventListener("click", backward);
      next.removeEventListener("click", forward);
      cache.clear();
      rows = [];
      root.replaceChildren();
    },
  };
}
