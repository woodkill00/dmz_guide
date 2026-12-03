# Field reference and planning

Reference in the left menu contains Locations, Traits, Operators and Vehicles. Orders → Story missions reuses existing mission completion. Track → Crafting → Craftable now compares recipes with saved inventory. Manage → Data audit → Reference source review previews public catalog proposals.

Locations lists recorded Hajin places and separately lists registered X01 map features, with map and floor filters. Exact X01 links open the original map marker; Hajin entries without coordinates offer named-area search. No duplicate coordinates or trackers are created.

Trait builds can be named, compared, saved, exported and attached to a named run plan. Red/unknown validation is allowed as a draft. Missing source costs or rules prevent a ready claim. Corrected rules make accepted references require reconfirmation. Unavailable traits remain in saved selections until explicitly removed. Builds and skin ownership are stored separately from inventory; the whole-workspace file bundle now recognizes this eighth module. Export it from Trait builds → Backups. A broken/future record is preserved and can be quarantined only after an explicit valid recovery preview.

Craftable now distinguishes material coverage from confirmed eligibility. Add outputs to a priority-ordered trial, review shared ingredient shortages and save up to32 targets against an existing named plan. Quantities mean additional outputs regardless of existing owned products. Quick collect and the dashboard include active targets once per intent. Deleted or older-version parents retain their stored attachments but stop contributing current demand. A trial supports100 rows; it never consumes inventory. X01 carried materials and at most four secure returned items remain in the separate X01 printer run planner.

Reference source review accepts a bounded companion-catalog JSON file, displays public before/after facts and manual locks, and computes affected private plans locally. Export contains public differences only. It does not apply a source refresh or change progress. Open an existing detail page’s Edit action to make a reviewed repository correction; adding new catalog identities remains an admission task.

Coverage is partial:78 traits,36 operators,15 vehicles and7 observed skins. Individual trait costs and further skins remain unknown. Locally collected artwork is tracked separately from public media approval. See [source admission](../specs/123-connected-field-reference/source-admission.md). Public roster totals do not prove game completeness. Live blocked sources retain the previous catalog.


## Local DMZHub artwork

Collected 2026-12-02: 72 unique original raster files cover 73 entries (55 traits, 13 vehicles, five operators). Of the 136 admitted identities, 63 have no source portrait/icon, including all seven skins. Generic placeholders and skin bonus-trait icons are not treated as portraits. Missing artwork remains visibly unavailable.

The unified local site displays these files automatically on directory cards, detail pages and trait-build choices. Refresh the page after collection. Originals are retained in ignored `.local/field-reference-images/`; a second ignored copy uses the existing local map-provider asset mount. Neither copy is included in Git or the static guide release. Public/static hosts retain placeholders. Source metadata records attribution, exact observed URLs, hashes, format and dimensions separately from approved public media.

Run `npm run reference:images -- --verify` to check both local copies against the registry without network access. Explicit refresh commands are `npm run reference:images -- --section=traits --skip-details` (or `operators` / `vehicles`) and `npm run reference:images -- --skins-only`. Collection opens disposable, anonymous Edge windows; it does not use the owner's signed-in browser. Source failures retain previously valid artwork. No collection runs during build/start.

See [artwork evidence](../specs/123-connected-field-reference/media-verification.md) for coverage and tests. Local collection permission does not grant public redistribution rights.


## Trait tree

Open `/traits/` to explore the DMZHub-style tree; `/traits/builds/` adds the same tree above the existing saved-build planner. Warfighter, Scout and Survivalist retain their observed bottom-to-top nine-tier layout and red hexagonal, gold circular and teal rectangular nodes. The orange Prestige column contains three unidentified reveal slots. Branch buttons isolate a tree; zoom controls change diagram size within its own scroll region.

Hover or focus a named node to see its name. Click it to open a compact detail popup with its description, tree/cost information, source and full-record links. Close with Close, Escape or an outside click; moving the pointer away leaves it open. Mouse-wheel over the tree scrolls the page normally. Long popup text scrolls inside the popup. In the planner, Add/Remove changes the existing checkbox selection; save the named build as before. Enter/Space on a node moves keyboard focus to its detail action, and Tab keeps that inspected trait. Opening a saved build, New build and restore/reload use the same selected-node outlines. A checkmark and Add/Remove text accompany color.

Only18 fixed named placements are recorded. The48 random slots and three Prestige slots do not invent identities or prerequisite rules; costs remain unknown where not documented. Use the ordinary trait directory and builder lists for every admitted trait, including Random Skills and all known Prestige traits. With JavaScript disabled, the explicit directory link provides accessible record navigation.


The trait directory groups cards by Warfighter (red), Scout (gold), Survivalist (teal), Prestige (orange), then unassigned Random Skills (neutral white on dark). Names sort alphabetically within each section. Search/category filters update counts and hide empty sections. Unknown edited categories remain in their own neutral sections; no trait is discarded.


## Personal traits and connected workflows (feature124)

The?nodes can record a trait you observed in game: choose a Random Skills trait for a normal slot or a Prestige trait for a Prestige slot, then Save observation. Each trait can occupy only one observed slot. Fixed source nodes stay fixed. These observations remain private to this catalog workspace and do not rewrite source facts. Unavailable source IDs remain recoverable; Clear observation is explicit.

Unlocked means your personal record; selected means included in the current build. Neither action automatically changes the other. Add/Remove uses the same builder inputs as the lists. Highlighted connecting lines indicate adjacent selected nodes, not verified game prerequisites. Known points and unknown costs stay separate.

Save any named setup as a reusable preset with Solo/Looting/Combat/X01/Custom purpose. Use as new draft copies its choices into an unsaved new build. Comparison shows names, trees, documented effects, selection differences and partial totals, and refreshes as you change the draft. Existing plan links remain tied to the original saved build.

Slot observations, unlocks and preset metadata travel with the existing reference-workspace export/preview/restore and whole-workspace backup module. No new account or inventory tracker is created. If a personal save fails, the proposal remains available through Export unsaved draft and Reload saved traits, including after closing/reopening details. Closing a popup does not cancel a save already in progress; completion cannot reopen it. A failed draft must be exported/reloaded before making another personal change. All verification uses synthetic browser data; the separately deferred owner backup-recovery exercise remains deferred.

Dashboard item cards offer Collect and Inspect, plus possible-area links when recorded. Collect opens that item's current outstanding need or shared build-ingredient totals and uses the normal found-items writer. Navigation alone never adds stock or creates new demand. Existing upgrade/Order/manual/blueprint controls keep their single authoritative trackers.

Reference and tracker lists retain display filters/scroll in the current browser tab when navigating to records and returning. Quantity editors and unsaved inventory values are excluded. Reference source review now filters missing/conflicting/reported/catalog-marked-verified records and links exact edits; locally cached images do not imply public artwork approval.

Informational traits/item explanations share compact viewport-bounded dialogs and Close/Escape/outside-click focus return. Weapon inline details and map popups share viewport bounds; transactional confirmations keep explicit confirmation controls. Run `npm run test:connected` for the synthetic three-engine workflow suite; CI runs each engine in its existing fail-closed reference acceptance job.
