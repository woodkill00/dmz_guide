import { mountLayoutSystem } from "./layout-system.mjs";
import { rememberFeature } from "./navigation-state.mjs";
import { ID } from "../content/limits.mjs";
import { setupNavigationMenu } from "./navigation-menu.mjs";
setupNavigationMenu();
mountLayoutSystem(document);

// Carry only a bounded catalog identity, never query text or private player data.
const pack =
  document.body.dataset.navPack ||
  new URL(location.href).searchParams.get("pack");
export function applyNavigationPack(pack, root = document) {
  if (pack && pack.length <= 100 && ID.test(pack)) {
    for (const anchor of root.querySelectorAll(
      ".site-nav a[href], .site-header .brand, [data-workspace-link]",
    )) {
      const target = new URL(anchor.href, location.href);
      if (
        target.origin !== location.origin ||
        target.pathname.startsWith("/map/") ||
        target.pathname.startsWith("/local-services/")
      )
        continue;
      target.searchParams.set("pack", pack);
      anchor.href = target.href;
    }
  }
}
applyNavigationPack(pack);

if (document.body.dataset.page) rememberFeature(document.body.dataset.page);
document.addEventListener("keydown", (event) => {
  if (
    !event.isComposing &&
    (event.ctrlKey || event.metaKey) &&
    !event.shiftKey &&
    !event.altKey &&
    event.key.toLowerCase() === "k"
  ) {
    const search = document.querySelector(".site-nav [data-feature-id=search]");
    if (search) {
      event.preventDefault();
      search.click();
    }
  }
});

document.addEventListener("click", (event) => {
  const a = event.target.closest("a[data-feature-id]");
  if (a) rememberFeature(a.dataset.featureId);
});

// Repository validation can take several seconds on a large checkout. Keep
// native navigation and unsaved-draft guards, but acknowledge the owner's click.
let authorOpening = null;
function clearAuthorOpening() {
  if (!authorOpening) return;
  const { anchor, label, notice, timer } = authorOpening;
  clearTimeout(timer);
  anchor.textContent = label;
  anchor.removeAttribute("aria-busy");
  notice.remove();
  authorOpening = null;
}
window.addEventListener("pageshow", clearAuthorOpening);
document.addEventListener("click", (event) => {
  const anchor = event.target.closest?.("a[data-edit-record]");
  if (
    !anchor ||
    event.button !== 0 ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    event.altKey ||
    anchor.hasAttribute("download") ||
    (anchor.target && anchor.target !== "_self")
  )
    return;
  const target = new URL(anchor.href, location.href);
  if (
    target.origin !== location.origin ||
    target.pathname !== "/local-services/author/"
  )
    return;
  queueMicrotask(() => {
    if (event.defaultPrevented) return;
    clearAuthorOpening();
    const label = anchor.textContent;
    anchor.textContent = "Opening editor…";
    anchor.setAttribute("aria-busy", "true");
    const notice = document.createElement("small");
    notice.dataset.authorOpening = "";
    notice.setAttribute("role", "status");
    notice.textContent = "Loading this item's repository editor…";
    anchor.after(notice);
    const timer = setTimeout(() => {
      notice.textContent =
        "Still opening the editor. If it does not load, start npm run author in the repository and try again.";
      anchor.textContent = label;
      anchor.removeAttribute("aria-busy");
    }, 8000);
    authorOpening = { anchor, label, notice, timer };
  });
});
