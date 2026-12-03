import { referenceCompleteness } from "../domain/reference-completeness.mjs";
import localArtwork from "../content/field-reference-images.json" with { type: "json" };
import { servicePath } from "../domain/local-services.mjs";
import { specialEditorURL } from "../../scripts/page-adapters.mjs";
import { escapeHTML as e } from "./render.mjs";
import { referenceURL } from "../content/field-reference.mjs";
import { referenceShell } from "./field-reference-page.mjs";
import { features, featureURL } from "./feature-registry.mjs";
export function featurePages(packs, { fieldReference }) {
  const updates = featureURL(features.find((f) => f.id === "tool-updates"));
  const completeness = referenceCompleteness(fieldReference, localArtwork);
  const audit = `<details class="panel" id="reference-completeness"><summary>Reference fields to review · ${completeness.filter((row) => row.missing.length).length} / ${fieldReference.records.length}</summary><p>Source reports and personal observations are separate. Image coverage distinguishes local files from public media approval. Local artwork is not public redistribution approval. Verified means the catalog's recorded verification label, not an automatic game check.</p><div class="reference-quality-tools"><label>Quality<select id="reference-quality-filter"><option value="all">All records</option><option value="missing">Missing information</option><option value="conflicting">Conflicting reports</option><option value="reported">Source-reported</option><option value="verified">Catalog-marked verified</option><option value="unknown">Unknown evidence</option></select></label><label>Find record<input id="reference-quality-query" type="search"></label><output id="reference-quality-count">${completeness.length} records</output></div><div class="reference-grid">${completeness.map(({ record: r, missing, quality, localImage, publicImage }) => `<article class="field-reference-card reference-quality-row" data-quality="${quality}" data-missing="${missing.length > 0}" data-quality-name="${e(r.name.toLowerCase())}"><h3><a href="${e(referenceURL(r))}">${e(r.name)}</a></h3><small>${e(r.type)} · ${e(quality)}</small><p>${e(missing.length ? "Missing: " + missing.join(" · ") : "No missing fields detected in this audit")}</p><p>${e(r.description || "Description not recorded")}</p><small>${localImage ? "Local artwork registered" : "No local artwork registered"} · ${publicImage ? "Public media recorded" : "Public media approval not recorded"}</small><a class="button" href="${e(servicePath("author", specialEditorURL({ adapter: "field-reference", scope: { catalogId: "field-reference" }, recordId: r.id })))}">Edit record</a></article>`).join("")}</div></details>`;
  return [
    {
      path: "/reference/changes/",
      page: "reference-changes",
      title: "Reference source review",
      styles: ["/assets/src/ui/field-reference.css"],
      scripts: ["/assets/src/client/reference-changes.mjs"],
      body: referenceShell(
        packs,
        "Reference source review",
        "Compare a proposed reference snapshot with the current catalog. Manual locks and missing records remain visible; nothing is applied automatically.",
        `<p><a class="button" href="${updates}">Check configured map/reference sources</a><a class="button" href="/traits/builds/#reference-backups">Reference backups</a></p><label>Proposed reference catalog<input id="reference-proposal" type="file" accept=".json,application/json"></label><button type="button" id="reference-proposal-cancel">Cancel preview</button><button type="button" id="reference-proposal-export" hidden>Export public change report</button><p id="reference-proposal-status" role="status"></p><div id="reference-proposal-private"></div><div id="reference-proposal-rows"></div>${audit}`,
        { kind: "changes", catalog: fieldReference },
      ),
    },
  ];
}
