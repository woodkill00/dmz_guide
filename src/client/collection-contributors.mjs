import { LIMITS } from "../content/limits.mjs";
/** One delegated owner. A native disclosure retains every admitted reference. */
export function mountCollectionContributors(root) {
  const views = new Map();
  let disposed = false;
  const toggle = (event) => {
    const details = event.target;
    if (
      disposed ||
      !(details instanceof HTMLDetailsElement) ||
      !root.contains(details) ||
      !details.open ||
      !details.hasAttribute("data-collection-lazy") ||
      views.has(details)
    )
      return;
    try {
      const raw = details.getAttribute("data-collection-lazy");
      if (raw.length > LIMITS.packBytes * 4) throw Error();
      const refs = JSON.parse(raw);
      if (
        !Array.isArray(refs) ||
        refs.length > LIMITS.records ||
        refs.some(
          (ref) =>
            !ref ||
            !["id", "kind", "name", "href"].every(
              (k) =>
                typeof ref[k] === "string" && ref[k].length <= LIMITS.string,
            ) ||
            !ref.href.startsWith("/") ||
            ref.href.startsWith("//") ||
            /[\\\u0000-\u0020]/.test(ref.href),
        )
      )
        throw Error();
      const list = document.createElement("ul"),
        nav = document.createElement("nav"),
        previous = document.createElement("button"),
        next = document.createElement("button"),
        status = document.createElement("span");
      nav.setAttribute("aria-label", "Contributor pages");
      previous.type = next.type = "button";
      previous.textContent = "Previous references";
      next.textContent = "Next references";
      previous.dataset.refPrevious = "";
      next.dataset.refNext = "";
      status.setAttribute("role", "status");
      status.tabIndex = -1;
      nav.append(previous, status, next);
      details.append(list, nav);
      let page = 0;
      const paint = () => {
        if (disposed || !root.contains(details)) return;
        const start = page * 100;
        list.replaceChildren();
        for (const ref of refs.slice(start, start + 100)) {
          const li = document.createElement("li"),
            link = document.createElement("a"),
            kind = document.createElement("small");
          link.dataset.collectionContributor = ref.kind + ":" + ref.id;
          link.href = ref.href;
          link.textContent = ref.name;
          kind.textContent =
            ref.kind === "item" ? "Additional build" : ref.kind;
          li.append(link, document.createTextNode(" "), kind);
          list.append(li);
        }
        status.textContent = `${Math.min(start + 1, refs.length)}–${Math.min(start + 100, refs.length)} of ${refs.length} references`;
        previous.disabled = page === 0;
        next.disabled = start + 100 >= refs.length;
        nav.hidden = refs.length <= 100;
      };
      previous.onclick = () => {
        if (page === 0) return;
        page--;
        paint();
        if (previous.disabled) status.focus({ preventScroll: true });
      };
      next.onclick = () => {
        if ((page + 1) * 100 >= refs.length) return;
        page++;
        paint();
        if (next.disabled) status.focus({ preventScroll: true });
      };
      views.set(details, () => {
        previous.onclick = next.onclick = null;
        list.remove();
        nav.remove();
      });
      paint();
    } catch {
      const p = document.createElement("p");
      p.textContent =
        "References exceed this catalog view or are invalid. Open item details or refresh the catalog.";
      details.append(p);
      views.set(details, () => p.remove());
    }
  };
  root.addEventListener("toggle", toggle, true);
  for (const details of root.querySelectorAll(
    "details[open][data-collection-lazy]",
  ))
    toggle({ target: details });
  const reset = () => {
    for (const cleanup of views.values()) cleanup();
    views.clear();
  };
  const dispose = () => {
    disposed = true;
    root.removeEventListener("toggle", toggle, true);
    reset();
  };
  dispose.reset = reset;
  return dispose;
}
