import { servicePath } from "../domain/local-services.mjs";
import { isLootType } from "../domain/loot-types.mjs";
import { authorPath } from "../content/author-target.mjs";
import { verificationHref } from "../domain/verification-cases.mjs";
import { escapeHTML as e, publicTitle, recordUrl } from "./render.mjs";

export const guidancePath = (key, id) =>
  `/contribute/${encodeURIComponent(key)}/${encodeURIComponent(id).replace(/%3A/gi, "--")}/`;
export function renderAuthorActions(record, { edit, images, compose = null }) {
  const verify = verificationHref({
    owner: "catalog",
    packId: record.pack.id,
    collection:
      {
        item: "items",
        recipe: "recipes",
        objective: "objectives",
        guide: "guides",
        map: "maps",
        location: "locations",
      }[record.recordType] || "items",
    recordId: record.id,
  });
  const setup = compose
    ? "<small>Editor offline? Run <code>npm run author</code> in this checkout · port4174. No automatic service startup.</small>"
    : "";
  return `<aside class="record-author-actions" aria-label="Repository editing"><a class="button" href="${e(verify)}">Verify information</a>${compose ? `<a class="button primary" data-compose-record href="${e(compose)}">Edit page</a>` : ""}<a class="button" data-edit-record href="${e(edit)}">${isLootType(record.id) ? "Edit loot type" : record.recordType === "item" ? "Edit this item" : "Edit this record"}</a><a class="button" data-edit-images href="${e(images)}">${isLootType(record.id) ? "Add photos" : "Add/change image"}</a><p>Local Content Studio · review and save to your repository, not your private player profile.</p>${setup}</aside>`;
}
export function renderAuthorGuidance(record, packKey) {
  const target = { packKey, packId: record.pack.id, id: record.id };
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><a href="${e(recordUrl(record))}">Return to record</a></nav><h1>Edit ${e(publicTitle(record))}</h1><p class="lede">This website is read-only. Edit this record in your own local source checkout using Content Studio.</p><section class="panel"><h2>Start your local Content Studio</h2><ol><li>Use a current writable source checkout of DMZ Guide, not the static ZIP. Keep unrelated changes safe when updating it.</li><li>With Node.js 22 or newer, open a terminal in the repository folder and run <code>npm ci</code>, then <code>npm run author</code>.</li><li>Leave the terminal running. Once it prints the local Studio address, choose an action below. These links use the local service directory and configured companion address; they do not start the editor.</li></ol><p>No public content changes until you explicitly save repository files, rebuild, review and share them through Git. No account or private profile import is needed.</p><dl><dt>Catalog</dt><dd>${e(record.pack.id)} (${e(packKey)})</dd><dt>Stable record ID</dt><dd>${e(record.id)}</dd></dl></section>${[
    "edit",
    "images",
    "remove",
  ]
    .map((intent) => {
      const path = authorPath({ ...target, intent });
      return `<section class="panel" id="${intent}"><h2>${intent === "remove" ? "Preview removal" : intent === "edit" ? "Edit this record" : "Add or change its pictures"}</h2><p>${intent === "remove" ? "Opens a reference-aware removal preview for this exact record. Referenced records cannot be removed. Cancel leaves the draft unchanged; confirmation removes only from the draft until you validate and explicitly save. Repository recovery remains available. Private player inventory is never changed." : intent === "edit" ? "Opens the matching saved record and its guided fields." : "Opens this record at the picture controls. Replace its primary image or add more pictures; other records keep their existing images. Use only pictures you may redistribute."}</p><a class="button primary" data-open-local="${intent}" href="${e(servicePath("author", path))}" rel="noreferrer">Open ${intent === "remove" ? "removal preview" : intent === "edit" ? "this record" : "picture controls"} in local Content Studio ↗</a><details><summary>Using a different port, or link did not open?</summary><p>Start the author server first. For a custom port, append this exact destination to the local address printed by your server (replace its trailing slash). Do not use a public or shared server.</p><code class="author-destination">${e(path)}</code><p>If the catalog or record is missing, update the source checkout. The editor will not substitute another record.</p></details></section>`;
    })
    .join("")}`;
}
