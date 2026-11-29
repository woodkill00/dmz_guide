import icons from "../content/item-icons.json" with { type: "json" };

async function loadAuditIcons(root) {
  // Local collected art is optional. Never read or create a player profile.
  if (!location.pathname.startsWith("/items/")) return;
  if (!root.querySelector("[data-inventory-icon]")) return;
  try {
    const response = await fetch("/local-item-icons-available.json");
    if (!response.ok) return;
    const files = new Set(await response.json());
    for (const cell of root.querySelectorAll("[data-inventory-icon]")) {
      const id =
        icons.items[cell.dataset.iconPack]?.[cell.dataset.inventoryIcon];
      const asset = icons.assets[id];
      if (
        !asset ||
        !files.has(asset.file) ||
        !/^[a-zA-Z0-9_.-]+$/.test(asset.file)
      )
        continue;
      const img = document.createElement("img");
      img.loading = "lazy";
      img.alt = asset.name;
      img.width = 48;
      img.height = 48;
      img.onload = () => {
        img.onload = null;
        cell.replaceChildren(img);
        cell.dataset.iconStatus = "ready";
        cell.title = asset.name;
      };
      img.onerror = () => img.remove();
      cell.append(img);
      img.src = "/local-item-icons/" + asset.file;
    }
  } catch {
    /* Keep the explicit missing-image placeholder. */
  }
}
export function installItemAudit(root = document) {
  void loadAuditIcons(root);
  for (const img of root.querySelectorAll("[data-picture-preview]")) {
    const missing = () => {
      if (!img.parentElement) return;
      img.hidden = true;
      const message = document.createElement("small");
      message.textContent = "Local picture unavailable on this machine.";
      img.parentElement.replaceWith(message);
    };
    img.addEventListener("error", missing, { once: true });
    if (img.complete && !img.naturalWidth) missing();
  }
  for (const input of root.querySelectorAll("[data-item-audit-search]")) {
    const filter = () => {
      const q = input.value.trim().toLowerCase();
      let n = 0;
      for (const c of root.querySelectorAll("[data-audit-card]")) {
        c.hidden =
          !c.dataset.search.includes(q) ||
          (root.querySelector("[data-audit-gaps]")?.checked &&
            Number(c.dataset.gaps) === 0);
        if (!c.hidden) n++;
      }
      for (const d of root.querySelectorAll("[data-audit-category]")) {
        d.hidden = ![...d.querySelectorAll("[data-audit-card]")].some(
          (c) => !c.hidden,
        );
        if (q && !d.hidden) d.open = true;
      }
      root.querySelector("[data-item-audit-count]").textContent = n + " items";
    };
    input.addEventListener("input", filter);
    root.querySelector("[data-audit-gaps]")?.addEventListener("change", filter);
    filter();
  }
}
installItemAudit();
