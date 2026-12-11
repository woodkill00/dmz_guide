import { e } from "./render.mjs";
import { sourceDomains } from "../domain/source-status.mjs";

export function featurePages() {
  return [
    {
      path: "/sources/updates/",
      page: "source-updates",
      title: "Source updates",
      scripts: ["/assets/src/client/source-updates.mjs"],
      styles: ["/assets/src/ui/source-updates.css"],
      body: `<header class="page-heading"><p class="eyebrow">MANAGE / SOURCES</p><h1>Source updates</h1><p>Local check results, captures and staged changes. Review each source before adding changes.</p></header>
<section class="panel"><button id="source-status-refresh" type="button">Refresh status</button><p id="source-status-message" role="status">Owner-local results have not been loaded. Tool links work without them.</p><p class="muted">Refresh reads saved results only. It does not run collectors or change your progress.</p></section>
<div class="source-update-grid" id="source-status-domains">${sourceDomains.map((d) => `<section class="panel source-update-card" data-source-domain="${d.id}" aria-labelledby="source-${d.id}"><h2 id="source-${d.id}">${e(d.label)}</h2><p>${e(d.scope)}</p><div data-source-results><p>Local results unavailable.</p></div><nav aria-label="${e(d.label)} source tools">${d.tools.map(([label, href]) => `<a class="button" href="${e(href)}">${e(label)}</a>`).join(" ")}</nav></section>`).join("")}</div>`,
    },
  ];
}
