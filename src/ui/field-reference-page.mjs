import { escapeHTML as e, recordUrl } from "./render.mjs";
import {
  locationDirectory,
  storyDirectory,
  mapFeatureDirectory,
} from "../domain/field-reference-navigation.mjs";
import { referenceURL } from "../content/field-reference.mjs";
import { guidancePath } from "./author-actions.mjs";
import x01Snapshot from "../../tools/hajin-map/src/x01/dmzhub-snapshot.json" with { type: "json" };
import { mapPath } from "../domain/map-routes.mjs";
import { renderTraitTree } from "./trait-tree.mjs";
import { traitDirectoryGroups } from "../domain/trait-tree.mjs";
const serial = (v) => JSON.stringify(v).replaceAll("<", "\\u003c");
export const referenceShell = (
  packs,
  title,
  description,
  body,
  { kind = "", catalog = null } = {},
) =>
  `<header class="page-heading"><p class="eyebrow">FIELD REFERENCE</p><h1>${e(title)}</h1><p>${e(description)}</p></header><section class="field-reference" data-reference-kind="${e(kind)}" data-reference-version="${e(catalog?.contentVersion || "")}"><div class="profile-toolbar"><label>Catalog<select id="pack-select">${packs.map((p) => `<option value="${e(p.id)}">${e(p.title)}</option>`).join("")}</select></label>${["locations", "story", "trait", "operator", "vehicle", "skins"].includes(kind) ? `<label>Search<input id="reference-query" type="search" placeholder="Name or description"></label><label>Category<select id="reference-category"><option value="">All categories</option></select></label>` : ""}</div><p id="pack-note" hidden></p><p id="save-status" role="status" aria-live="polite"></p><p id="error" role="alert" tabindex="-1" hidden></p><p id="reference-count" role="status"${["locations", "story", "trait", "operator", "vehicle", "skins", "craftable"].includes(kind) ? "" : " hidden"}></p>${body}</section>${catalog ? `<script type="application/json" id="field-reference-data">${serial(catalog)}</script>` : ""}`;
export function referenceCard(
  r,
  {
    packId,
    href = referenceURL(r),
    category = r.category || r.trait?.tree || r.type,
    extra = "",
    owner = "catalog",
    headingLevel = 2,
  } = {},
) {
  const image = r.media?.[0];
  const heading = headingLevel === 4 ? "h4" : "h2";
  return `<article class="field-reference-card" data-reference-card data-reference-owner="${e(owner)}" data-map="${e(r.mapName || "")}" data-floor="${e(r.coordinates?.floor || r.floor || "unknown")}" data-pack-id="${e(packId)}" data-category="${e(category)}" data-search="${e([r.name, r.description, category].join(" ").toLowerCase())}"><header>${image ? `<img src="${e(image.path)}" alt="${e(image.alt)}" width="40" height="40" loading="lazy">` : `<span class="reference-image-fallback" role="img" aria-label="Image not yet available" data-reference-image="${e(r.id)}" data-reference-image-name="${e(r.name)}">◇</span>`}<div><${heading}><a href="${e(href)}">${e(r.name)}</a></${heading}><small>${e(category || "Uncategorized")}</small></div></header>${r.description ? `<p>${e(r.description)}</p>` : ""}${extra}</article>`;
}
export function renderTraitDirectory(catalog) {
  return `<div id="reference-rows" class="trait-directory">${traitDirectoryGroups(
    catalog,
  )
    .map(
      (group) =>
        `<section class="trait-directory-section trait-directory-${group.tone}" data-trait-directory-group="${e(group.name)}"><h3>${e(group.name)} <small data-trait-group-count>${group.records.length}</small></h3><div class="reference-grid">${group.records.map((record) => referenceCard(record, { packId: catalog.packId, category: group.name, headingLevel: 4 })).join("")}</div></section>`,
    )
    .join("")}</div>`;
}
export function featurePages(packs, { fieldReference, catalog } = {}) {
  if (!fieldReference) throw Error("Reference catalog required");
  const options = {
    styles: [
      "/assets/src/ui/field-reference.css",
      "/assets/src/ui/trait-tree.css",
    ],
    scripts: ["/assets/src/client/field-reference.mjs"],
  };
  const locations = packs
    .flatMap((p) =>
      locationDirectory(p).map((r) =>
        referenceCard(
          { ...r, type: "location", media: [] },
          {
            packId: p.id,
            href: r.href,
            category: r.category || r.mapName,
            extra: `<small>${e(p.title)}</small><p><small>${e(r.mapName)} · ${e(r.coordinates?.floor || "Floor unrecorded")}</small></p><p class="reference-status">${e(r.reason || "Coordinates recorded")}</p>${r.mapId === "mw4:hajin" ? `<a class="button" href="${e(mapPath(`/?tool=explore&area=${encodeURIComponent(r.name)}`))}">Find named area on Hajin</a>` : ""}<a class="button" href="${e(guidancePath(catalog.entries.find((en) => en.pack.id === p.id).key, r.id))}#edit">Edit location</a>`,
          },
        ),
      ),
    )
    .join("");
  const stories = packs
    .flatMap((p) =>
      storyDirectory(p).map((r) =>
        referenceCard(
          { ...r, type: "objective", media: [] },
          {
            packId: p.id,
            href: r.href,
            category: "Story mission",
            extra: `<a class="button" href="${e(r.href)}">Steps &amp; progress</a>`,
          },
        ),
      ),
    )
    .join("");
  const pages = [
    {
      path: "/locations/",
      page: "locations",
      title: "Locations",
      body: referenceShell(
        packs,
        "Locations",
        "Find recorded places, related items and access information. Precise map placement is shown only when recorded.",
        `<div class="reference-map-filters"><label>Map<select id="reference-map"><option value="">All maps</option>${[...new Map(packs.flatMap((p) => locationDirectory(p).map((r) => [r.mapId, { name: r.mapName }]))).values()].map((m) => `<option value="${e(m.name || m.id)}">${e(m.name || m.id)}</option>`).join("")}</select></label></div><div class="reference-grid" id="reference-rows">${locations}</div>`,
        { kind: "locations" },
      ),
    },
    {
      path: "/missions/story/",
      page: "story-missions",
      title: "Story missions",
      body: referenceShell(
        packs,
        "Story missions",
        "Continue the existing mission record and progress. Unrecorded steps or rewards remain unknown.",
        `<button type="button" id="reference-reveal" disabled data-startup-disabled>Reveal story spoilers</button><noscript><p>Spoiler records require an explicit reveal in the existing mission reader. <a href="/missions/">Open Orders and Story workspace</a>.</p></noscript><div class="reference-grid" id="reference-rows">${stories}</div>`,
        { kind: "story" },
      ),
    },
  ];
  const locationPage = pages.find((p) => p.page === "locations");
  locationPage.body = locationPage.body.replace(
    '</select></label></div><div class="reference-grid" id="reference-rows">',
    '<option value="X01 Black Site">X01 Black Site</option></select></label><label>Floor<select id="reference-floor"><option value="">All floors</option><option value="unknown">Floor unrecorded</option><option value="1">First Floor</option><option value="2">Second Floor</option></select></label></div><div class="reference-grid" id="reference-rows">',
  );
  locationPage.body += `<h2>Registered X01 map features</h2><p>These links use existing source marker IDs and floors. They open the same map records; no duplicate guide locations or coordinates are created.</p><div class="reference-grid">${mapFeatureDirectory(
    x01Snapshot,
  )
    .map((r) =>
      referenceCard(
        { ...r, type: "location", media: [] },
        {
          packId: fieldReference.packId,
          href: r.href,
          category: r.category,
          owner: "map",
          extra: `<p>${e(r.mapName)} · ${e(r.floorName)} · #${e(r.id)}</p><a class="button" href="${e(r.href)}">Show exact map marker</a>`,
        },
      ),
    )
    .join("")}</div>`;
  for (const [type, title] of [
    ["trait", "Traits"],
    ["operator", "Operators"],
    ["vehicle", "Vehicles"],
  ]) {
    const records = fieldReference.records.filter((r) => r.type === type);
    const cards = records
      .map((r) => referenceCard(r, { packId: fieldReference.packId }))
      .join("");
    const directory =
      type === "trait"
        ? renderTraitDirectory(fieldReference)
        : `<div class="reference-grid" id="reference-rows">${cards || "<p>No reviewed records yet. Existing data is preserved when a source is unavailable.</p>"}</div>`;
    pages.push({
      path: `/${type}s/`,
      page: `${type}s`,
      title,
      body: referenceShell(
        packs,
        title,
        `Browse source-reported ${type}s and open each record for details, relationships and editing.`,
        `${type === "trait" ? '<p><a class="button primary" href="/traits/builds/">Build &amp; compare traits</a></p>' + renderTraitTree(fieldReference) + "<h2>Trait directory</h2>" : ""}${type === "operator" ? '<p><a class="button" href="/operators/skins/">Skin collection</a></p>' : ""}<details class="reference-coverage"><summary>Source coverage</summary><p>${e(fieldReference.coverage.find((c) => c.section === `${type}s`)?.reason || "Partial reference coverage; not live-game verification.")}</p><a href="${e(`https://dmzhub.gg/${type}s`)}" target="_blank" rel="noopener noreferrer">DMZHub source ↗</a></details>${directory}`,
        { kind: type, catalog: fieldReference },
      ),
    });
  }
  const skins = fieldReference.records.filter((r) => r.type === "skin");
  pages.push({
    path: "/operators/skins/",
    page: "operators",
    title: "Skin collection",
    body: referenceShell(
      packs,
      "Skin collection",
      "Track skin ownership separately from inventory and weapon manuals.",
      `<div class="reference-grid" id="reference-rows">${skins.map((r) => referenceCard(r, { packId: fieldReference.packId, extra: `<label><input type="checkbox" data-skin-owned="${e(r.id)}" disabled> Owned</label>` })).join("") || "<p>No individual skin identities have been admitted yet.</p>"}</div>`,
      { kind: "skins", catalog: fieldReference },
    ),
  });
  for (const r of fieldReference.records) {
    const related = r.relations
      .filter(
        (rel) =>
          rel.status === "resolved" && rel.packId === fieldReference.packId,
      )
      .map((rel) => {
        const target = fieldReference.records.find(
          (t) => t.id === rel.targetId && t.type === rel.targetType,
        );
        return target
          ? `<a class="button" href="${e(referenceURL(target))}">${e(target.name)}</a>`
          : "";
      })
      .join("");
    pages.push({
      path: referenceURL(r),
      page: `${r.type === "skin" ? "operator" : r.type}s`,
      packId: fieldReference.packId,
      title: r.name,
      body: referenceShell(
        packs,
        r.name,
        r.description || "Details not yet recorded.",
        `<nav class="breadcrumbs"><a href="/${r.type === "skin" ? "operators/skins" : r.type + "s"}/">All ${e(r.type)} records</a></nav><article class="panel"><span class="reference-image-fallback reference-artwork" role="img" aria-label="Image not yet available" data-reference-image="${e(r.id)}" data-reference-image-name="${e(r.name)}">◇</span><dl><dt>Evidence</dt><dd>${e(r.verification)}</dd>${r.control ? `<dt>Control</dt><dd>${e(r.control)}</dd>` : ""}${r.bonuses ? `<dt>Reported bonus</dt><dd>${e(r.bonuses)}</dd>` : ""}${r.trait ? `<dt>Tree</dt><dd>${e(r.trait.tree)}</dd><dt>Point cost</dt><dd>${r.trait.cost === null ? "Unknown" : e(r.trait.cost)}</dd>` : ""}</dl><a href="${e(r.sourceUrl)}" target="_blank" rel="noopener noreferrer">View source ↗</a>${r.type === "skin" ? `<label><input type="checkbox" data-skin-owned="${e(r.id)}" disabled> Owned</label>` : ""}${r.type === "trait" ? `<section class="trait-personal-controls" data-trait-personal="${e(r.id)}"><label><input type="checkbox" disabled> Unlocked · recorded by me</label><p role="status"></p><button type="button" data-trait-export hidden>Export unsaved draft</button><button type="button" data-trait-reload hidden>Reload saved traits</button></section>` : ""}<div class="reference-relations">${related}</div><div data-reference-editor="${e(r.id)}"></div></article>`,
        { kind: "detail", catalog: fieldReference },
      ),
    });
  }
  return pages.map((p) => ({ ...options, ...p }));
}
