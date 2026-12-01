# Proposed sidebar structure

The following is a presentation hierarchy. All URLs are resolved by stable feature IDs at render time. Subsections are disclosures; anchors remain normal links. Home is one link plus optional existing pin/recent shortcuts, not a forced empty accordion.

- Home — dashboard; pinned and recent shortcuts when available.
- Maps — Hajin, X01, Safe Run, Loot Run; Map tools (layers, key, grid, locations, custom POIs, icons, backgrounds); Routing and field tools; map workspace/help.
- Track — Overview / FOB; Inventory; Items by rarity; Needed; Quick collect; Upgrades; Crafting (recipes, collection, X01 recipes, X01 printer runs); Field desk/run plans; Bosses and session tracking.
- Orders — All Orders; Hajin pages1–24; X01 pages1–5; Progression; map mission tracker. Page/mission children are drawn from the current catalog and show page numbers as well as titles. Do not duplicate the entire mission directory as permanently expanded links.
- Weapons — one unified workspace; Acquisition, Camos, Reference as valid in-page links; weapon source updates under its tools subsection. Per-weapon editing and attachments stay in each existing weapon page/workspace.
- Reference — DMZ Guide overview; Items; Keys (existing Hajin/X01 grouping remains in its page); Guides; Locations/map directory; Catalog; reference library.
- Manage — Profiles/backups; map backups/recovery; Content and editors; Data audit and updates; Community/help/site map/All features. Authoring links retain their owner-enabled startup behavior.
- Utilities — Search, theme, density, layout reset, collapse/expand; optional pins/recent use their existing owner. No utility duplicates a main page action.

Do not show alias entries as four identical Weapons links. Canonical aliases remain in inventory/feature search and resolve their existing destinations/hashes. Contextual local-reader/record editor links remain in owning pages and All features rather than pretending that an empty record URL is useful.

navigation-inventory.json records every current feature ID's proposed placement and discoverability. It is a planning capture, not a second runtime route table. Initial main-section labels are proposed; changing labels must not change feature IDs or stored shortcuts.

## Interaction and visual outline

Expanded: brand at top, collapse control, compact Search link/filter, roots and indented children; small utility/footer area. No large marketing/header note above content. Current page uses text/shape and aria-current in addition to color. Each parent row has a separate route anchor and disclosure button. Multiple groups can stay open.
Collapsed: narrow icon rail with full accessible names and focus/hover labels; root icons navigate to their existing overview pages. Expand first to browse children; no fragile hover submenu. Expansion restores branch choices and never moves to a new page.
Mobile: one compact bar with brand, page context and Menu; modal drawer contains the same hierarchy. Drawer close is always visible. The content regains full width when closed.

Local tabs remain only when they change meaningful views on that page. Repeated global Track tabs can be retired after sidebar coverage and journey parity. The feature directory stays available for less frequent tools and complete discovery.

Nonregistry extension: Next run plan belongs under Track / Field desk and plans using the existing extra-page resolver. Generated item/recipe/mission/location/weapon pages inherit the explicit owning section and stay linked from their real directories. This route-family coverage is separate from the93-feature capture. Workspace save/remote-change/recovery status stays accessible in compact utilities through its current owner.
