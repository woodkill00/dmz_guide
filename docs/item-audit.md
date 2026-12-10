# Item audit workspace

## Normal item editing

For everyday use, open the item's page and choose **Edit item**. Fields open directly on that page; edit them and choose **Save item** or **Cancel**. No separate editor is required. The form includes optional fields, aliases, statistics, source/loot information and existing picture references. Stable identity stays protected. Linked recipe/upgrade/order definitions and computed tracking counts belong to their own records.

Start the local site with `npm run local` to enable the in-page writer (`--item-editing`). Static releases stay read-only. Save uses the existing repository transaction/revision protections and updates the factual sections on the current page after confirmation. Inventory and progress remain unchanged. Rebuild the guide to update other pages and future static loads. A saved player catalog remains a snapshot until explicitly updated. **Edit page layout** and new-picture upload tools remain separate advanced actions; existing picture references can be edited in the inline fields.

Item pages retain the descriptions, loot hints, recipes, pictures and source links already gathered. There is no prerequisite verification desk or evidence questionnaire. Missing source facts can be entered manually; source coverage does not imply complete game coverage. The unmerged feature 126 verification workflow has been superseded by this simpler approach (feature 127).

The audit workspace below is optional, for bulk catalog maintenance.

Loading and saving can take several seconds on a large checkout. The inline form reports loading, saving and errors. A failure retains the draft. Cancel discards the draft; leaving with unsaved changes asks first. Captured provider snapshots remain intact when loot hints are manually overridden.

Open `/items/audit/`, or use **Reference → Add or edit items**. The existing `/items/manage/` entry opens the same audit workspace.

Each catalog is divided into independently expandable categories. Search matches names, aliases, category and rarity. Use **Missing category, rarity or description only** to focus on those basic gaps. This filter does not certify that an item is complete or correct.

Expand **All information** for recorded fields and source references, or **Used in** for related recipes and objectives. Follow a related record to edit that definition rather than duplicating it on the item.

Choose **Edit fields and update rules**. Start the optional local editor with `npm run author` if prompted. The editor also contains an **Item audit workspace** for switching records. Unsaved edits retain the existing navigation warning.

Edit facts under **Data & requirements**. Missing category, rarity and description can be filled in; all structured fields and pictures retain the existing editor tools. For changed facts, expand **Advanced version & source editing** and choose a new content version. Review changes, then save to the local repository. This does not commit or publish them and does not change player quantities or completion.

## Source update rules

Rules apply to individual top-level fields. **Review source** is the default. **Keep manual value** preserves the current value, including an intentionally absent value. Rules use the same preview, save, revision checks and recovery transaction as the page itself.

The configured TroubleChute item importer checks these rules under the repository writer lock and rejects stale proposals. When a customized item's unlocked fields differ, the import stops before writing: review the proposed facts and save approved changes in the item editor first. Manual locks do not verify a fact. Unsupported scripts and direct file edits cannot enforce these rules; this feature does not add background synchronization.

Existing page documents without rules remain supported. Invalid, mismatched, orphaned or stale documents block imports rather than silently discarding protection. Existing repository authoring recovery instructions still apply.
