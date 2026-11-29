import { escapeHTML as e, isFixture, recordUrl } from "./render.mjs";
import { itemSection, compareItems } from "../domain/inventory-items.mjs";
import { authorPath } from "../content/author-target.mjs";
import { servicePath } from "../domain/local-services.mjs";
export function renderItemPictureReview(entries, receipt) {
  const groups = new Map();
  for (const entry of entries.filter(({ pack }) => !isFixture(pack))) {
    for (const item of entry.pack.items
      .filter((i) => !i.spoiler)
      .sort(compareItems)) {
      const key = entry.pack.title + " · " + itemSection(item);
      if (!groups.has(key)) groups.set(key, []);
      const pictures = receipt.pictures.filter((p) =>
        p.targets.some(
          (t) => t.packId === entry.pack.id && t.itemId === item.id,
        ),
      );
      groups.get(key).push({ entry, item, pictures });
    }
  }
  const extras = receipt.pictures.filter((p) => !p.targets.length);
  return `<h1>Item pictures & source review</h1><p>Local collection · ${e(receipt.capturedAt)}. Pictures and facts remain source-reported and unreviewed. Shared symbols are labelled; your inventory is unchanged.</p><nav class="record-author-actions"><a class="button" href="/items/audit/">Item audit</a><a class="button" href="/items/">Items</a></nav><p>${receipt.totals.items} catalog items · ${receipt.totals.discoveredPictures} picture records · ${Object.entries(
    receipt.totals.outcomes,
  )
    .map(([k, v]) => `${v} ${e(k)}`)
    .join(
      " · ",
    )}</p><label>Find an item<input type="search" data-item-audit-search maxlength="200"></label><label><input type="checkbox" data-audit-gaps> Missing picture only</label><p data-item-audit-count role="status"></p>${[...groups].map(([name, rows]) => `<details class="panel" data-audit-category><summary>${e(name)} · ${rows.length}</summary><div class="card-grid">${rows.map(({ entry, item, pictures }) => `<article class="record-card" data-audit-card data-gaps="${pictures.some((p) => ["downloaded", "verified-existing"].includes(p.outcome) && p.role === "item-art") ? 0 : 1}" data-search="${e((item.name + " " + (item.aliases || []).join(" ")).toLowerCase())}"><strong data-picture-title>${e(item.name)}</strong><p>${e(item.rarity || "Rarity not reported")}</p><div data-picture-content data-picture-pack="${e(entry.pack.id)}" data-picture-item="${e(item.id)}" data-reader-url="${e(recordUrl({ ...item, recordType: "item" }))}"><p>Open this category to load pictures and source facts.</p></div><span data-picture-editor data-edit-url="${e(servicePath("author", authorPath({ packKey: entry.key, packId: entry.pack.id, id: item.id, intent: "compose" })))}">Editor loads with pictures.</span></article>`).join("")}</div></details>`).join("")}<details class="panel" data-picture-extra><summary>Unmatched / additional source pictures · ${extras.length}</summary><p>Retained for review; no new catalog identities were created.</p><div class="card-grid" data-picture-extra-content></div></details><details class="panel"><summary>Source status and conflicting facts</summary><ul>${receipt.sources.map((s) => `<li><a href="${e(s.url)}">${e(s.provider)}</a> · ${e(s.outcome)}${s.reason ? " · " + e(s.reason) : ""}</li>`).join("")}${receipt.facts
    .filter((f) => f.outcome !== "applied")
    .map(
      (f) =>
        `<li>${e(f.name)} · ${e(f.field)} · ${e(f.outcome)}${f.retained ? " · kept " + e(f.retained) : ""}${f.resolution ? " · " + e(f.resolution) : ""}</li>`,
    )
    .join("")}</ul></details>`;
}
