import { servicePath } from "../domain/local-services.mjs";
import { renderItemIcon } from "./item-card.mjs";
import {
  escapeHTML as e,
  isFixture,
  displayRecord,
  recordUrl,
} from "./render.mjs";
import { authorPath, itemCreatePath } from "../content/author-target.mjs";
import {
  itemSection,
  itemRarity,
  compareItems,
} from "../domain/inventory-items.mjs";
const label = (k) =>
  k.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (x) => x.toUpperCase());
function value(v, lookup, depth = 0) {
  if (depth > 5) return "More detail in editor";
  if (v === null) return "Unknown";
  if (Array.isArray(v))
    return v.length
      ? "<ul>" +
          v
            .map((x) => "<li>" + value(x, lookup, depth + 1) + "</li>")
            .join("") +
          "</ul>"
      : "None recorded";
  if (typeof v === "object")
    return (
      "<dl>" +
      Object.entries(v)
        .map(
          ([k, x]) =>
            "<dt>" +
            e(label(k)) +
            "</dt><dd>" +
            value(x, lookup, depth + 1) +
            "</dd>",
        )
        .join("") +
      "</dl>"
    );
  const r = lookup.get(v);
  return r
    ? r.recordType === "asset"
      ? e(r.title || r.id)
      : r.recordType === "source"
        ? '<a href="' + e(r.url) + '">' + e(r.title) + "</a>"
        : '<a href="' + e(recordUrl(r)) + '">' + e(r.name || r.title) + "</a>"
    : e(String(v));
}
export function renderItemMaintenance(entries) {
  return (
    '<h1>Item audit</h1><p>Review item definitions, uses and evidence. Repository edits leave your inventory unchanged.</p><a class="button" href="/items/pictures/">Review collected pictures & sources</a><label>Find an item<input type="search" data-item-audit-search maxlength="200"></label><label><input type="checkbox" data-audit-gaps> Missing category, rarity or description only</label><p data-item-audit-count role="status"></p>' +
    entries
      .filter(({ pack }) => !isFixture(pack))
      .map(({ key, pack }) => {
        const lookup = new Map(
          [
            "items",
            "recipes",
            "objectives",
            "locations",
            "guides",
            "sources",
            "assets",
          ].flatMap((g) =>
            (pack[g] || [])
              .filter((r) => !r.spoiler)
              .map((r) => [
                r.id,
                {
                  ...r,
                  recordType:
                    g === "items"
                      ? "item"
                      : g === "objectives"
                        ? "objective"
                        : g.slice(0, -1),
                },
              ]),
          ),
        );
        const groups = new Map();
        for (const i of pack.items
          .filter((i) => !i.spoiler)
          .map((i) => displayRecord({ ...i, pack }))
          .sort(compareItems)) {
          const c = itemSection(i);
          if (!groups.has(c)) groups.set(c, []);
          groups.get(c).push(i);
        }
        return (
          '<section class="panel"><h2>' +
          e(pack.title) +
          '</h2><a data-add-item href="' +
          e(
            servicePath(
              "author",
              itemCreatePath({ packKey: key, packId: pack.id }),
            ),
          ) +
          '">Add item</a>' +
          [...groups]
            .map(
              ([c, items]) =>
                '<details class="panel" data-audit-category><summary>' +
                e(c) +
                " · " +
                items.length +
                '</summary><div class="card-grid">' +
                items
                  .map((i) => {
                    const gaps = ["category", "rarity", "description"].filter(
                      (k) => !i[k] || /^(unknown|unverified)$/i.test(i[k]),
                    );
                    const uses = ["recipes", "objectives"].flatMap((g) =>
                      (pack[g] || [])
                        .filter(
                          (r) =>
                            !r.spoiler &&
                            (r.inputs?.some((x) => x.itemId === i.id) ||
                              r.output?.itemId === i.id ||
                              r.requirements?.some((x) => x.itemId === i.id)),
                        )
                        .map((r) => ({ r, g })),
                    );
                    return (
                      '<article class="record-card" data-audit-card data-item-id="' +
                      e(i.id) +
                      '" data-gaps="' +
                      gaps.length +
                      '" data-search="' +
                      e(
                        (
                          i.name +
                          " " +
                          (i.aliases || []).join(" ") +
                          " " +
                          c +
                          " " +
                          itemRarity(i)
                        ).toLowerCase(),
                      ) +
                      '"><h3><a href="' +
                      e(recordUrl({ ...i, recordType: "item" })) +
                      '">' +
                      e(i.name) +
                      "</a></h3>" +
                      renderItemIcon(i, { packId: pack.id, size: "compact" }) +
                      "<p>" +
                      e(itemRarity(i)) +
                      (gaps.length ? " · Missing " + e(gaps.join(", ")) : "") +
                      '</p><a data-edit-item data-record-id="' +
                      e(i.id) +
                      '" href="' +
                      e(
                        servicePath(
                          "author",
                          authorPath({
                            packKey: key,
                            packId: pack.id,
                            id: i.id,
                            intent: "compose",
                          }),
                        ),
                      ) +
                      '">Edit fields and update rules</a><details><summary>All information</summary><dl>' +
                      Object.entries(i)
                        .filter(([k]) => !["pack", "recordType"].includes(k))
                        .map(
                          ([k, v]) =>
                            "<dt>" +
                            e(label(k)) +
                            "</dt><dd>" +
                            value(v, lookup) +
                            "</dd>",
                        )
                        .join("") +
                      "</dl></details><details><summary>Used in · " +
                      uses.length +
                      "</summary>" +
                      uses
                        .map(
                          ({ r, g }) =>
                            '<p><a href="' +
                            e(
                              recordUrl({
                                ...r,
                                recordType:
                                  g === "recipes" ? "recipe" : "objective",
                              }),
                            ) +
                            '">' +
                            e(r.name || r.title) +
                            "</a></p>",
                        )
                        .join("") +
                      "</details></article>"
                    );
                  })
                  .join("") +
                "</div></details>",
            )
            .join("") +
          "</section>"
        );
      })
      .join("")
  );
}
