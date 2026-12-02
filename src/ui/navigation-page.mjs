import { renderMapAdministration } from "./map-administration-page.mjs";
import { servicePath } from "../domain/local-services.mjs";
import { renderTopologyReview } from "./topology-view.mjs";
import mapDestinations from "./map-destinations.json" with { type: "json" };
import {
  allRecords,
  e,
  isFixture,
  pageHeading,
  publicTitle,
  recordUrl,
} from "./render.mjs";

export function renderSiteMap(pages, packs) {
  const mapLinks = [...mapDestinations.tools, ...mapDestinations.planner]
    .map(
      ([id, label]) =>
        `<li><a href="/map/?tool=${e(encodeURIComponent(id))}" target="_blank" rel="noopener noreferrer">${e(label)}</a></li>`,
    )
    .join("");
  const workspaces = pages.filter(
    (page) =>
      !page.compatibilityFor &&
      (/^\/[a-z-]*\/$/.test(page.path) || page.path === "/"),
  );
  return `${pageHeading("FIND YOUR WAY", "Site map", "Every guide workspace and bundled content record, organized by catalog. Private records are only available in your private reader.")}${renderTopologyReview()}<section id="site-page-directory" class="panel" data-ui-directory data-ui-directory-pagination="true" aria-label="Guide pages"><h2>Guide pages</h2><ul class="sitemap-links" data-ui-directory-rows>${workspaces.map((page) => `<li data-ui-directory-row><a data-workspace-link href="${e(page.path)}">${e(page.title)}</a></li>`).join("")}</ul></section><section class="panel"><h2>Map tools and trackers</h2><p>These open the interactive map on this site. Start the unified local site with npm run local.</p><ul class="sitemap-links">${mapLinks}</ul><p><a href="${servicePath("author", "/")}" target="_blank" rel="noopener noreferrer">Content Studio · separate local app ↗</a></p></section><section><h2>Content records</h2><p>Catalogs remain separate. Fixture records are fictional; source reports do not establish current-build accuracy.</p>${packs
    .map(
      (pack) =>
        `<details class="panel sitemap-pack" data-ui-directory data-ui-directory-pagination="true" aria-label="${e(pack.title)} records"><summary>${e(pack.title)}${isFixture(pack) ? " · FICTIONAL FIXTURES" : ""}</summary><p>${e(pack.coverage.note)}</p><ul class="sitemap-links" data-ui-directory-rows>${allRecords(
          [pack],
        )
          .map(
            (record) =>
              `<li data-ui-directory-row><a href="${e(recordUrl(record))}">${e(publicTitle(record))}</a> <span class="muted">${e(record.recordType)}</span></li>`,
          )
          .join("")}</ul></details>`,
    )
    .join("")}</section>`;
}
export function renderMapWorkspace() {
  return renderMapAdministration();
}
