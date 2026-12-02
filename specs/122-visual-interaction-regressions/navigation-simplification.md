# Sitewide navigation simplification

Approved scope: user accepted keeping map destinations/help globally, moving map maintenance behind Manage, and requested the same cleanup across every menu. No feature deletion, route changes, private-data migration, account or publication work.

## Requirements

- N1 Keep all seven main sections and their route identities. Registered submenu leaves fall from79to33, including registration of the existing Run plan route (previously an extra guide-only link); actual guide/map lists become consistent. chapter lists remain29on demand, not counted as static leaves.
- N2 Maps: direct Hajin/X01/Safe Run Map/Loot Run Map/Map help only. Map operations stay inside the map; add one compact Advanced tool selector for all45authored navigation targets.
- N3 Track: six direct daily pages (Inventory, Items by rarity, Quick collect, Needed, Upgrades, Boss checklist), collapsed Crafting (recipes/X01recipes/runplanner) and Planning (next run/field desk/collection/FOB overview). Orders keeps direct Progress plus Hajin/X01 chapter lists. Weapons retains only Camos below its workspace. Reference exposes Item reference, Keys, Guides directly.
- N4 Manage: retain editing/audit groups, direct Map administration, backup/recovery and help/directory links. Reuse /map-workspace/ as the administration hub, replace its outdated separate-server introduction with current unified startup guidance, and retain setup/backup information. Group source/road/backup/content tools there using generated feature URLs.
- N5 Preserve all93existing registry identities and legacy URLs; register the already-shipped /run-plan/ page as feature94 to remove guide-only extra-link behavior. Hidden sidebar shortcuts remain in the feature directory and/or map toolbar; old branch preference IDs remain valid. No aliases are destroyed. The feature directory presents canonical features and omits record-context-only entries; retain historical names as searchable text where appropriate.
- N6 Footer Workspace keeps save notices, view controls, backups, all-feature discovery and recent work; remove repeated Home/Search/Maps-and-runs links. Do not alter player progress or preferences schema.

## Design and implementation

Separate sidebarHidden presentation IDs from existing contextual record IDs. Keep all raw group ownership/IDs for coverage and saved-view compatibility; resolve only visible items. Use direct groups for short lists and preserve existing IDs when relabeling Crafting/Planning. Move map-workspace identity to a direct Manage group. Define a small shared map administration grouping from existing IDs; do not create a new feature identity/route. Render reusable link buttons inside collapsed administration groups. All-feature cards use configured display labels and filter aliases/contextual records without modifying registry/search identities. Map toolbar Advanced gets a native labelled selector and explicit Open tool button; only validated ToolTarget values are accepted, and opening a view never triggers collection/mutation.

## Verification and risk controls

- Actual baseline stored in ignored navigation-before.json; create failing model/render checks before implementation.
- Test all94ownerships (93existing plus Run plan),87canonical directory cards, canonical discovery, every45authored tool target, dynamic labels/routes, legacy branch IDs, no duplicate overview groups and no missing core pages.
- Preserve the historical full-tool-link/privacy contract by checking the complete directory and administration hub rather than requiring every shortcut in global menus. Update expectations only for approved presentation changes.
- Browser desktop/mobile and enlarged-text checks on guide/map/help/companion renderers, dropdown/rail/search alignment, direct chapter links, admin hub routes and map-local tool selector. Real tool activation must preserve drafts/no automatic source updates.
- Run affected runtime and map checks, build guide/maps, formatting/UI audit, meaningful original navigation regressions and independent standards/requirements review. Retain failures, do not loosen time/overflow/CSP budgets.
- Account/owner service links remain classified optional and are not launched merely by navigation tests. No user browser profile access. Pixel captures use synthetic data and Chrome/Firefox; WebKit stays no-capture.


## Plan review repairs

- Apply sidebarHidden/alias/context policy to both legacy fallback secondary-menu renderers, preserving their existing primary layout/route lookup. Modern primary weapon hub uses its canonical armory identity. No visible tools-only list remains in a fallback menu.
- All-feature cards keep aliases' historical names in the canonical card search corpus; registry/search identities and old pinned/URL targets remain valid.
- Test directory/admin links after client enhancement, private-pack exclusion on map/service links and proper companion gateway handling.
- Test reload/handoff/filter/cross-tab/Reset with old hidden/direct branch IDs. Raw group IDs remain unchanged; new Manage map-administration group is additive.
- Toolbar selector calls existing main.ts openWorkflow callback through mountFieldToolbar; exercise all45actual targets, especially layers/key/grid/updates/map, and dirty-draft guard cancellation/continuation. Reuse existing Backups departure-guard test with the new explicit selector action.
- Replace three redundant Advanced shortcuts with the single selector/Open action (retain Reset panel layout) so the popup does not grow taller. Test keyboard/Escape/mobile/enlarged-text bounds.
