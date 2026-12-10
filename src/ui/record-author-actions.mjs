import { isLootType } from "../domain/loot-types.mjs";
import { escapeHTML as e } from "./render.mjs";
export function renderAuthorActions(record, { edit, images, compose = null }) {
  const item = record.recordType === "item";
  const editAction = `<a class="button${item ? " primary" : ""}" data-edit-record href="${e(edit)}">${isLootType(record.id) ? "Edit loot type" : item ? "Edit item" : "Edit this record"}</a>`;
  const composeAction = compose
    ? `<a class="button${item ? "" : " primary"}" data-compose-record href="${e(compose)}">${item ? "Edit page layout" : "Edit page"}</a>`
    : "";
  const setup = compose
    ? "<small>Editor offline? Run <code>npm run author</code> in this checkout · port4174. No automatic service startup.</small>"
    : "";
  return `<aside class="record-author-actions" aria-label="Repository editing">${item ? editAction + composeAction : composeAction + editAction}<a class="button" data-edit-images href="${e(images)}">${isLootType(record.id) ? "Add photos" : "Add/change image"}</a><p>Save content to your local repository. Inventory and progress are separate.</p>${setup}</aside>`;
}
