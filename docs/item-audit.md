# Item audit workspace

Open `/items/audit/`, or use **Reference → Add or edit items**. The existing `/items/manage/` entry opens the same audit workspace.

Each catalog is divided into independently expandable categories. Search matches names, aliases, category and rarity. Use **Missing category, rarity or description only** to focus on those basic gaps. This filter does not certify that an item is complete or correct.

Expand **All information** for recorded fields and source references, or **Used in** for related recipes and objectives. Follow a related record to edit that definition rather than duplicating it on the item.

Choose **Edit fields and update rules**. Start the optional local editor with `npm run author` if prompted. The editor also contains an **Item audit workspace** for switching records. Unsaved edits retain the existing navigation warning.

Edit facts under **Data & requirements**. Missing category, rarity and description can be filled in; all structured fields and pictures retain the existing editor tools. For changed facts, expand **Advanced version & source editing** and choose a new content version. Review changes, then save to the local repository. This does not commit or publish them and does not change player quantities or completion.

## Source update rules

Rules apply to individual top-level fields. **Review source** is the default. **Keep manual value** preserves the current value, including an intentionally absent value. Rules use the same preview, save, revision checks and recovery transaction as the page itself.

The configured TroubleChute item importer checks these rules under the repository writer lock and rejects stale proposals. When a customized item's unlocked fields differ, the import stops before writing: review the proposed facts and save approved changes in the item editor first. Manual locks do not verify a fact. Unsupported scripts and direct file edits cannot enforce these rules; this feature does not add background synchronization.

Existing page documents without rules remain supported. Invalid, mismatched, orphaned or stale documents block imports rather than silently discarding protection. Existing repository authoring recovery instructions still apply.
