# Local Hajin map workspace

See [field command tools](field-command.md) for match mode, presets, accuracy, route suggestions, relationships and playback, and the [reference library](reference-library.md) for source research and refreshes.

The optional workspace under `tools/hajin-map/` carries the owner's separate local viewer into this repository. It does not replace the guide's native `/maps/` list/map, catalog or Content Studio. It has its own dependency lock and loopback server. Public guide build/release commands do not bundle this workspace or its owner-local resources.

## Start it

Use Node 22.18+ or Node 24. From the repository root:

```text
npm run map:install
npm run map:dev
```

Open the printed URL, normally http://127.0.0.1:5175/. Keep the terminal running. An occupied port reports an error instead of terminating another process. The normal guide and Studio keep their existing ports and commands.

The workspace intentionally ships without downloaded game imagery, icon files or point datasets. Missing local inputs produce visible retry states; this is not a complete real-map distribution. Owners with separately reviewed local resources can copy them to:

```text
tools/hajin-map/public/maps/hajin/v1/background.webp
tools/hajin-map/public/maps/hajin/official/markers.json
tools/hajin-map/public/maps/hajin/official/icons/
```

These paths are ignored. Never force-add unknown-rights assets, private screenshots or game datasets. The Hajin research acquisition scripts are not distributed here. X01 has a separate exact-source local capture command below. Public redistribution permission remains unverified and is not granted by this integration, external source links or attribution. See [asset policy](licensing-and-assets.md).

### X01 secondary map

Open **More → X01 Black Site** or `http://127.0.0.1:5175/x01-workspace.html` for the X01 planning workbench. It compares both source layers on a calibrated display frame, offers a side-by-side source view, lets you review likely matches, and keeps private POIs, photos, observations and schematic waypoints in a separate browser workspace. Click a crowded marker to choose from the nearby-marker list; right-click the map or use **Add my POI** to save a point. Each selected marker has a floor-aware link. Review decisions never delete either source record; Same only dims the COD Central copy. The source maps remain available at `x01.html` and `x01-dmzhub.html`, including the COD Central A–J / 0–8 grid switch. X01 private state does not read or change Hajin routes or backups.

To refresh X01 source data, create a new validated JSON snapshot using the capture commands below, then use **Review source update** in the workbench. Review the added, removed, moved, renamed and changed-floor counts before Apply. The import changes only this browser's X01 copy; a changed snapshot clears prior duplicate decisions for recheck. **Backup and restore** exports private POIs, photos, observations, route order, reviewed matches and applied source snapshots as one JSON file. Preview a restore before replacing the browser's private X01 state. Keep the backup private because it contains your notes and photos. The routes show possible stair or ascender pairings inferred from nearby source markers and dashed schematic legs, not validated corridors, door access or travel time. Record real-match outcomes in **Gameplay observations** with the game build and date; the [X01 verification matrix](x01-workbench-verification.md) and [gameplay worksheet](gameplay-verification.md) distinguish automated checks from actual in-game checks.

The committed COD Central snapshot contains 48 source-reported marker positions. Its floor images are local-only and ignored by Git. To download the two pinned WebP rasters for your own viewer, run from `tools/hajin-map/`:

```text
node scripts/capture-x01.mjs --assets
```

The script fetches only the exact COD Central X01 page and two pinned raster URLs, validates size/type/hash, updates the source marker snapshot and writes images under `public/maps/x01/codcentral/`. Inspect the snapshot diff before committing a later refresh. If the source image hash changes, the command stops for review.

The separate DMZHub snapshot contains125 public source features:76 on the first floor and49 on the second. Live comparison on2026-11-29 found no marker/category/floor changes. Normal headed Edge can access the public feeds even when direct/headless requests receive403; no bypass, account token or personal browser profile is used.

From the repository root, with Edge and map dependencies installed, run:

```powershell
.\scripts\refresh-dmzhub.ps1
```

This stages fresh metadata/markers and validates/reviews the draft. It does not automatically apply source changes or update image files. `-ReviewOnly` checks the existing draft offline; `-Assets` explicitly also runs the existing local-only tile/icon downloader. They cannot be combined. Capture preflight rejects linked or unsafe output paths; optional asset downloads use the existing collector and are not a crash-atomic asset transaction.

The bounded, hash-bound last-check receipt is ignored `.local/x01-dmzhub/last-check.json`. A newer check date does not invent a changed source record: timestamp-only/order-only captures report unchanged, and the checked-in snapshot stays intact. Invalid/stale drafts preserve the previous receipt. If material changes are found, open the unified [X01 workbench](http://127.0.0.1:4173/map/x01/), expand **Review source update**, select **DMZHub**, choose `.local/x01-dmzhub/snapshot.json`, then **Review file** and **Apply reviewed update**. This applies through the existing private-workspace controls, not a repository commit. Provider frame/revision changes stop for adapter review. The provider-only viewer remains at `/map/x01-dmzhub.html`.

The original collector remains available from `tools/hajin-map/`:

```text
node scripts/capture-dmzhub-x01.mjs --assets
```

This opens the normal DMZHub page in a headed Playwright browser, captures its public metadata and both complete floor feeds, validates the bounded point/line geometry, and downloads32 level-2 tiles and the referenced WebP icons under ignored `public/maps/x01/dmzhub/`. It writes a review draft to ignored `.local/x01-dmzhub/snapshot.json`; prefer the root launcher for its additional path checks and receipt. If the public page cannot load, capture stops and existing source data remains available. The root launcher stops before reviewing an unsuccessful capture. Both X01 pages keep their marker lists available when local images are absent. Their markers are shown on their own provider images; cross-provider matches are not inferred from names or grid labels. See the [COD Central assessment](../specs/074-x01-secondary-map/sources.md), [DMZHub coverage assessment](../specs/075-x01-dmzhub-coverage/analysis.md) and [refresh workflow](../specs/116-dmzhub-refresh/spec.md).

When current Hajin capture assets are installed, both X01 views reuse Hajin's active symbols and pin shape for matching Exfil, Ammo Armor Cache, Safe, Bounty, Spawn and Key types. Emergency Exfil uses the Exfil symbol while keeping its own label. Key Rooms and other X01-only types retain their source icons. If a Hajin icon is missing, the X01 view falls back to its source symbol; no Hajin workspace state is read or changed.

## Map controls

### Safe-run map

Open **More → Safe runs**, or `http://127.0.0.1:5175/safes.html`, for a separate safe-planning page. It reuses your local Hajin terrain and current reviewed captures without changing main-map layers or private routes. It lists positioned source-reported safe candidates, not a certified complete/live safe catalog. Sources and capture dates are shown on the page. If a capture fails validation or cannot reload, the previous valid run stays available; a fresh page shows a retry message.

Open **More → Loot runs**, or `http://127.0.0.1:5175/loot.html`, for a separate route through positioned safes and clinics. You can choose a spawn or manual start, select either type of stop, reorder the visit list, and request an efficient nearest-neighbor order with direct lines or the partial local road network. Blue C markers identify clinics; red safe markers flag source-reported access restrictions. Loot Run keeps its own saved plan and does not change Safe Run or main-map state. Its source coverage and route costs have the same limitations as Safe Run; the suggested order is not a guaranteed shortest or safest path.

Loot Run also offers **Skip source-reported restricted safes**, **Visit clinics first**, and a shorter route limit. These choices leave your selected list intact and show how many stops are deferred or filtered. Unknown safe access stays unknown. Use **Gameplay checks** to record a dated found/not-found/blocked result and notes for a stop; these are private observations, not changes to source claims. Export the checks to keep an independent copy. After editing roads in **Main map → Planner → Road network**, export the owned network and import it through **Loot Run → Route choices → Road network for this run**. The import is validated and retained in this browser. It replaces Loot Run's separate starter road file only for that page; missing road legs remain disclosed. A real-match pass is still required to confirm locations, access and passability.

Choose a reported spawn, use **Pick start on map**, right-click terrain, or enter canonical image X/Y. Check the safes you want; search does not change selection. **Optimize order** calculates a deterministic nearest-neighbor open route with no return to the start. Drag visit rows or use their up/down buttons to set a manual order; changing the start or selecting more safes preserves that order until Optimize. Remove individual stops or Deselect all to clear the run. Fit run frames selected stops. Run preferences persist separately in this browser; they are not a backup or part of the main workspace’s private route export.

Direct lines show image-pixel planning distance, not traversable roads, meters or travel time. Road mode uses `/maps/hajin/roads.local.json`, a separate validated but partial/unverified local network; it does not read private road edits. Solid gold lines are available road paths, dashed pale lines off-road connectors, and missing legs are left undrawn and named in the visit summary. No globally shortest route, live positioning, safe access or current match availability is promised.

**Red safe markers with an ! badge** flag explicit source-reported access restrictions. Labels distinguish **Key required**, **Locked room**, **Puzzle-gated vault**, and **Conflicting access reports** in the safe list, visit order and popup. Excluded safes keep their gray fill and a red access border. Gold means access is not recorded, not that a safe is unlocked. Ambiguous/negated/other-building/nearby-room/key-drop notes are not treated as entry requirements; unsupported double negatives stay unknown. The captured reports currently identify Haejeok Radio Station and Hoesik Supply Room as keyed access, while bank-vault puzzle reports are labelled separately.

Key-guide links appear only when a positive named key/room report also matches that key's recorded calibrated grid. Grid or proximity alone never assigns a key or proves a safe is inside a room. These are source-reported associations, not independently verified current-match requirements. Open the popup’s **Access evidence** for source and capture date. Search includes access labels/key names; **Locate** or a visit-order entry opens the exact safe popup even when markers overlap. Reloading captures recomputes these derived labels and links; nothing is added to private key ownership, inventory, route preferences or main-map state.

Matching normalized names within 24 image pixels and compatible floors share a display marker. Differently named nearby source entries remain separate with a possible-overlap warning: inspect them and deselect entries you consider the same physical safe. No source evidence is deleted. Reference-only unregistered points stay unplotted. At most 200 safe candidates and 200 spawns are accepted, with 64 selected stops per run. Larger fresh candidate sets start unselected; new entries that would overflow 64 stay unselected with an explanation. Existing manual order/exclusions are preserved.

**Reload local captures** rereads reviewed files only; use the main map’s update workflow to acquire new source captures. Permission for collection does not imply permission to publish the downloaded assets. For synthetic three-browser safe-run verification, run `npm --prefix tools/hajin-map run test:safes`; domain tests are included in `npm run map:test`.

Map key always opens the legend directly, including before Layers. Clicking Map key again leaves it visible. Close with × or Escape within the panel. Every supplied category shows its icon, name and count; zero-count categories remain listed without invented markers. Individual checkboxes and Show all / Hide all share state with Sources & Layers.

The map key's controls and layer list scroll independently. Drag the divider between them to adjust their height; keyboard users can focus it and use Up/Down, Home or End. Both sections remain reachable on narrow or short viewports. The split is temporary and does not change source visibility, map position or workspace data.

The same section controls are shared by every map page with a left sidebar. **Safe runs** has three scrollable sections: Start/routing, Safe candidates, and Visit order/source notes, with two resize dividers. Dragging a divider moves space between its two neighboring sections. Tab to a section to scroll it with the keyboard, or Tab to its divider and use Up/Down, Home/End. Escape cancels an active drag. Sizing adjusts to the available height and enlarged text; focused controls keep space for their focus outline. On phones the bounded planner follows the map, so you can scroll the document between them and scroll within each planner section. These adjustments are current-session display state only.

Sources & Layers organizes imported points by website and category. Visibility changes retain a source's custom mix. Selecting one icon from a hidden source displays that category alone. Preferences are browser-local; storage failure falls back safely, and browser storage is not a backup. Private authored markers and Reviewed map have their own controls. My workspace provides point editing, icons, source inspection/calibration, evidence review and private backups; see the [workspace workflow](../tools/hajin-map/README.md).

Drag, scroll or pinch to navigate; keyboard arrows pan and +/− zoom. Reset fits the complete image. Coordinates are background-relative, not an independently verified in-game grid. Baked-in source shading is not live match information. Source claims/positions require their own evidence and asset rights.

## Verify it without game assets

```text
npm run map:test
npm run map:build
npm --prefix tools/hajin-map exec playwright install chromium
npm run map:test:browser
```

Alternatively set `CHROMIUM_PATH` to an installed compatible Chromium/Edge executable before the browser check. The browser runner starts and closes its own loopback server on 5275 and uses clearly labeled synthetic records and original raster bytes. It never fetches source-site resources. Evidence is local/ignored under `tools/hajin-map/.local/browser-checks/`. Synthetic evidence does not establish factual map accuracy, rights clearance, physical-device quality or public launch readiness.

Snapshot reads are capped at 2 MiB with a 10-second deadline, 100 categories and 5,000 records. Category IDs are at most 80 characters, names 120, groups 80, icon paths 260; record IDs are at most 100 and names 200. Image fetch/decode is bounded by 15 seconds and 32 MiB. Invalid maps/versions/positions and unsafe icon paths reject the snapshot. No imported script is executed.

Original integration scope is in [feature 019](../specs/019-local-map-workspace/spec.md). Current source/private-workspace acceptance and remaining external gates are in [feature020 evidence](../specs/020-map-source-fusion/verification.md). Run the repository's unchanged native checks separately; workspace tests do not substitute for them.

## Find and review locations

**Find locations** opens Explore for cross-site/private search, jump highlights, duplicate details, saved viewing presets, completeness checks, private discrepancy notes and backup status. Matching-row `*` controls open source/position comparisons; mistaken matches can be kept separate without deleting any evidence. Jumping to a hidden result preserves your layer selection. Backups include authored usability metadata while restricted captures remain external dependencies. See [feature021 acceptance](../specs/021-map-usability/verification.md) and the [workspace workflow](../tools/hajin-map/README.md).


## Source links and local updates (feature022)

Click a website name in Website layers, its icon key or its snapshot group to open that website's map in a new tab. The separate checkbox still controls visibility.

In the owner-enabled local viewer, choose **Update map sources** in Map key. It checks Call of Duty, CODMunity, WZStats, CODCentral and MapGenie (when configured) only after that action. Review each site's added/changed/missing locations, category changes and expandable icon notes; choose **Apply source update** or dismiss it. Site errors retain the last good capture. A changed source image or coordinate frame requires alignment review instead of applying the old calibration. Existing icon art is reused when an inert current-page icon is unavailable; new types get an explicitly reported generic fallback.

Updates retain source-specific evidence and older snapshots. Existing name-and-location duplicate checks still hide copied markers without deleting source records. Repeated identical source content reuses its workspace capture, including a fresh check after failed activation. Your private points, icons, flags and views remain separate.

The browser saves its workspace first, then the server activates the capture files. If that second step fails, **Resume pending update** retries activation without importing again. Reserved jobs and the pending receipt survive browser/server restart. If another update superseded it, keep your workspace evidence, clear the pending receipt and run a fresh check. **Manage staged updates** can dismiss abandoned previews. A damaged browser receipt has an explicit metadata-discard action; this leaves workspace data intact. Do not clear browser storage as an update-recovery shortcut.

The update API runs only in Vite development on `http://127.0.0.1:5175`, with same-origin checks and a per-server token. It is absent from the production/static/preview server. Existing local source setup is required: `VITE_LOCAL_PROVIDER_SNAPSHOTS=1` and `DMZ_ENABLE_SOURCE_UPDATES=1` in ignored `tools/hajin-map/.env.development.local`, the reviewed provider manifest/registrations and an ignored `public/maps/hajin/update-authorization.local.json`. That authorization file records version1, an authorized subset of the five fixed source IDs, the canonical image digest, reviewed provider image URLs/SHA256 values and all256 distinct original official zoom4 tile URLs/SHA256 values. Obtain these from reviewed local inputs, never from the replacement being checked. Install this tool's Playwright Chromium if needed: from `tools/hajin-map`, run `npx playwright install chromium`. No Python/OpenCV runtime is needed for updates.

Capture generations, pointers, permission declarations, raw downloads and browser receipts stay private/ignored. A check permits at most5000 records and100 categories per site, with bounded downloads/time and two waiting previews. Workspace retention remains20 snapshots/20000 source records/20MiB; exceeding it blocks the save and preserves active data. Download a private backup and review old snapshots before pruning. The updater retains generation files because browser evidence can reference them. After64 local check jobs it asks for maintenance rather than growing staging indefinitely: with all map servers stopped and backups saved, review `.local/source-updates/*.json`; old cancelled/activated job bookkeeping may be removed after confirming no pending receipt references it. Keep generation assets referenced by the current/previous pointers or any saved workspace.

After a server crash during a file transition, stop **all** map servers before removing only `tools/hajin-map/.local/source-updates/update.lock`, then restart. A live lock is never stolen automatically. The previous pointer remains in `previous-captures.local.json`; generation files are immutable. Source collection permission is owner-local and does not authorize public redistribution.


## Tactical coordinate grid (feature023)

The local map now shows A1–J9 cells, grid lines and labels such as **G6** by default. Use **Coordinate grid (A–J /1–9)** in Map key to hide/show it. This preference is independent of website layer masks and Show/Hide all, so you can keep a reference grid while changing icons.

The footer shows the grid reference under your pointer, or at the map center after panning, alongside separately labelled image pixel coordinates. Unlabelled margins show `—`. Grid lines do not intercept clicks or right-click POI creation. The grid remains aligned through zoom, pan, reset, resizing and fullscreen.

Alignment follows [CODCentral's drawn tactical grid](https://codcentral.net/blog/mw4-dmz-map/) registered to the existing official terrain image. It uses the source's inset/cropped footprint, rather than dividing the entire4096 image into equal sections. The source registration has a measured maximum residual of4.337 canonical image pixels; independent in-game screenshot verification is not claimed. Some upstream marker grid strings conflict with the source's own drawn lines, so the viewer computes the footer reference geometrically and retains original source claims unchanged. Source imagery and private smoke screenshots remain ignored.


## MapGenie integration (feature024)

[MapGenie Hajin](https://mapgenie.io/call-of-duty-modern-warfare-4/maps/hajin-dmz) joins the website layers with its own category masks, source icons, name-and-location duplicate checks and update previews. The authorized local capture contains283 entries:162 terrain markers and121 mission/item reference cards. Reference cards are searchable in Explore with notes, but have no terrain pins.

The live updater was applied and repeated for all five sites; unchanged captures were reused without adding snapshots or records. Existing four-source configurations remain valid. New installations still require owner-local authorization, reviewed tile fingerprints and digest-bound `providers/mapgenie/registration.local.json`; downloaded assets are not distributed in Git. Changed imagery/frame/schema retains the last good capture.

Five raw source captures can each contain5000 records, but the combined source view/search/duplicate budget remains20000. Imported workspace heads take priority. Remaining captures prefer selected websites, then the official source, with MapGenie last on ties. Whole excess captures show an unavailable warning and remain retained; select the desired website and hide another if needed to make room. No partial source truncation or record deletion occurs. Private workspace/history limits remain unchanged.

## Create your own SVG icons (feature025)

Open **My workspace → Icons → Create SVG icon**. Choose General, Loot cache, Medical, Danger, Objective or Extraction, then change the frame/symbol, colors, border width, symbol size and rotation. An optional1–3letter/number label replaces the symbol. The enlarged preview and32px previews on dark/light backgrounds show how it will look.

Enter an accessible description and choose **Save icon to library**. In My points, select it under **Icon override**, or use the saved icon's **Set category icon** action for a category default. **Edit a copy** opens a saved design for a new variant; existing points keep their original appearance. Identical image content reuses the existing library entry; a raster-only match gains the editable settings without changing its image or references.

**Download SVG** saves a scalable self-contained vector. **Download PNG** saves a transparent256px image. SVG creation uses original built-in shapes; arbitrary SVG uploads and freehand/path editing are outside this version. Existing PNG/JPEG/WebP uploads remain available. Only one icon form can be edited at a time: save or use **Cancel draft / preview** to switch forms without silently discarding edits.

Editable designs remain local and are included in private backups alongside the marker PNGs. Existing raster-only backups still restore. The library retains its32icon/8MiB limit. Cancellation and failed saves preserve existing icons; a storage failure retains the draft for retry/export. Before reverting to an older application that cannot read recipes, keep a new private backup; an older-format copy must omit only optional `icons[].design` fields while retaining all image data/IDs/references.

## In-app help (feature026)

Use **Help** in the local map header, or open http://127.0.0.1:5175/help.html. The handbook explains navigation/grid, website masks, duplicate checks, source updates/recovery, custom points/icons, Explore/saved views/discrepancies, source review/calibration, comparison backgrounds and private backups. Its contents links jump to each topic; tool links open the corresponding panel directly without running an update, changing filters or saving data.

Help opens in a separate tab to preserve an existing draft. Tool links return to the map in the help tab; use one map tab for saving at a time. The page remains readable without JavaScript or downloaded terrain and is included in the local workspace production build. Unknown/duplicate tool parameters are ignored; workspace startup failures show an explanation. No public deployment is implied.

## Advanced search and private fieldwork (feature027)

Find locations now searches notes/evidence/captions as well as names/categories/sites, with phrases, bounded typo matches, source/category/type/floor/build/visibility/location/verification filters and grouped source copies. Capture map center, enter grid/XY or use a result's Nearby button; set radius/sort nearest, select a title/Jump to highlight the location. Distances are canonical image pixels. Query examples: `near:G6 clinic`, `"blue door"`, `source:mapgenie has:location`, `floor:2`. Standalone G6 restricts to the cell; near:G6 uses its center without restricting to it. Category suggestions are bounded to200; any exact typed category remains searchable. Query limits256characters/eightterms; lists page50results. Approximate/group work limits are reported without deleting evidence. Source claims are explicitly unverified; Observed refers to owned gameplay observations.

Health shows actual backup/count budgets, source freshness, protected prune/stage/backup links, storage estimates and a metadata-only recovery manifest. Read recent update history fetches bounded job summaries through the same-origin/token-protected GET endpoint; it never prepares a source check or deletes files. Background image presence is checked separately; source files and generations remain external dependencies, not automatically garbage-collected across unknown profiles/backups. Ask browser to protect storage is advisory, never a substitute for a backup.

Private points support an observation date, sanitized captioned screenshots and optional routes/areas. Screenshot input8MiB/8192px/32MiPixels, outputPNG<=1600px/2MiB (adaptive downsize),4perpoint/32total/8MiB, within the20MiBbackup. Keep full-resolution originals separately. Geometry2/3..200vertices per route/area,500shapes/20000vertices total; shared canvas rendering, mean-vertex search anchor, editable numeric vertices/map picking, image-pixel lengths only. Old points/backups remain valid; optional owned fields travel private backups. Older versions need an older-format backup copy without unsupported optional fields; preserve the original backup.

Icons support reusable saved-design starters,50-state designer undo/redo and recipe-only JSON packs (32entries/256KiB) with preview/atomic import/dedup. ArbitrarySVG input remains unsupported. Test-only @axe-core/playwright/axe-core4.14.0 retain theirMPL-2.0 license; no runtime inclusion.

Run `npm --prefix tools/hajin-map run test:engines` for Chromium/Firefox/WebKit smoke and Chromium WCAG-tagged axe scans. Physical touch devices, actual screen readers and gameplay accuracy are separate manual checks; use the [verification worksheet](../specs/027-field-guide-upgrades/manual-verification.md). Existing local-only source permissions do not imply redistribution or deployment.

## Map planner (feature029)
Open `/?tool=planner` for private tracking/confidence, duplicate queue, road routes, road-network authoring, gameplay shortcuts and public-view link previews. Popup Add waypoint/My tracking actions work from source and owned/reviewed/search markers. Drag stops or use Up/Down; source-bound stops retain exact-capture references and become unresolved after changes instead of following moved source data silently.

Road routing requires an explicit connected canonical-image graph. Unknown roads are not inferred from POI positions or sent to Earth routing services. Solid lines are shortest geometry on known allowed edges; off-road connectors are dashed, limited160pixels, and no safe access/meters/ETA is claimed. Disconnected, missing or changed stops report leg errors. Optional owner-local `public/maps/hajin/roads.local.json` is a separately retained partial/unverified visual reference, ignored and excluded from backups by default. Road-editor owned/imported networks are backed up. Trace/preview files up to2MiB,5000nodes/10000edges/20000vertices; explicit endpoints/junctions only, with direction/block controls. Real road passability and bridges/gates need gameplay evidence.

Tracking is additional owned evidence, not promotion of source possible-spawn claims. Owner-confirmed requires a date and evidence. Duplicate decisions are reversible and capture-bound; stale ones are inactive. Density grouping lists every admitted visible record and retains source filters. Public links carry only position/zoom and source-scoped website/category masks; unknown/private/unavailable targets disable Apply. They omit private queries/routes/coordinates/tracking/screenshots. Update review lists stable-ID additions, moves, renames and removals, capped/paged before existing explicit application.

### Visible waypoint tracking (feature030)
The map Routes button opens the current saved route directly. Numbered stops have progress popups; the on-map panel provides Show next, Mark next reached, Reset progress and revision-bound session Undo reset. Reached tokens bind to location/version, not row index; reordering retains progress and reselecting a changed source clears it. The active route and reached flags persist in private backups. Missing/stale next stops cannot be focused or marked until resolved. Progress is a manual owner action, separate from source activity claims and live player position. Existing partial road coverage limits remain.

The on-map tracker has Minimize tracker / Show waypoints controls. The compact restore button stays available, remembers the display choice across reloads where localStorage is available, and never changes saved route/progress/source masks. Storage failures retain a usable in-memory toggle.

### Move small map menus
Drag the dotted handle on map navigation, map tools, My workspace, Routes, the waypoint tracker or gameplay toolbar to move it out of your way. Each position is saved in this browser and restored after refresh. The tracker keeps its position while minimized or expanded. Window changes keep menus within the map; larger menus scroll.

Keyboard: Tab to a Move handle, then use arrow keys (10 pixels) or Shift+arrow (1 pixel). Home resets that menu to its responsive default; double-click the handle also resets it. Escape cancels an unfinished drag. Positions are display preferences, separate from map-data backups and progress. If browser storage is unavailable, movement still works for the current session. The docked map key, modal editors and location popups retain their existing layout.

## Shared page navigation
The guide, interactive map, map Help, Content Studio and its saved previews share the Main navigation menu. More includes Interactive map and Map help. Links back to the guide use its default local address127.0.0.1:4173; links from the guide to the map use127.0.0.1:5175. Start the corresponding app before following these links; no service is probed automatically. Cross-app links and Help from the map open a new tab so current drafts remain available. Pack selection stays on guide links and is not copied into companion-app URLs. The menu wraps on narrow screens and remains available without JavaScript on static pages.

### Waypoint and tracking menus
The expanded movable tracker includes an active-route selector and a scrollable ordered stop list. Show centers a stop; Remove deletes only that route stop. Click a numbered map waypoint for its Remove waypoint action. Clear all waypoints asks for confirmation and clears only the selected route’s stops/progress, keeping its settings and other routes. Minimize tracker still preserves placement and progress. In Tracking / confidence, saved entries are paginated with show/edit/remove actions; unavailable or older-capture entries remain removable. Clear all tracking confirms before removing private flags and evidence notes; it leaves routes, custom points, source locations and layers alone.

## Match operations (035)

Planner section includes Match journal, Road verification, Workspace search, Update impacts, Route alternatives and Backup guide. Journals preserve starting route/objective snapshots and capture end progress separately. Record later route versions explicitly; review temporary marks before ending and promote selected marks as owned POIs. Exports contain owner text, manual coordinates and capture references. Use the [gameplay worksheet](gameplay-verification.md) during actual play; real-game checks remain unverified until observed.

Road reports require date, matching graph fingerprint and explicit gameplay attestation for passable/blocked. Stale reports do not recolor replacement geometry. Manual-stop dragging is opt-in; source stops stay protected. An explicit replacement asks you to pick a new owned detour, without copying source coordinates/title into exported manual stops. Insert after a chosen stop, duplicate with cleared progress, or compare routing modes, gaps and pixel lengths.

Workspace search opens exact editors and road reports. Source-update previews show affected references; repair rebinds only one selected current reference, archives old tracking evidence, resets confidence/date/visit/check flags, retains favorite and sets revisit. Historical journals never retarget automatically. Repair history pins its old source captures until explicitly removed.

Backup guide displays the recorded download receipt and restore walkthrough. Existing backup previews show added/changed/removed objects and settings before the protected replace action; cancellation saves nothing. Missing source files remain separate dependencies. Old backups are supported; new operations fields require the updated reader.

## Map field toolkit (034)

Use Planner section to reach Missions, Collections, Field tools, Recovery, Packs, Settings and Source comparison. Missions are private owner-authored checklists, not verified game requirements. Link objectives to source/owned references or picked map points, mark them done and create an ordered route. Collections show independent overlays, preserve source masks, and can generate routes from selected members. Waypoint/tracking search/status filters and selection controls support confirmed bulk removal and collection membership.

Field tools measures picked or typed X/Y paths in image pixels; copy includes grid/X/Y with a manual fallback. Right-click/long-press opens quick actions. Temporary note/danger/rally marks and measurements are page-session-only and clear on reload. Field mode exposes compact shortcuts and progress; keyboard shortcuts outside editors are Alt+R/T/M/K for Routes/Tools/Missions/Settings. Settings changes marker size, resets draggable menus and shows additional colored saved routes. Only the active route owns numbered/progress actions.

Route reliability reports unresolved stops, leg errors and off-road lengths, with inspect actions. Avoid individual known graph edges for the active route; avoidance is SHA-256 bound to the complete network and refuses changed networks until reset/review. Intermediate waypoints and existing road tracing provide preferred-path control. This does not fill missing topology or verify gameplay passability; seed coverage remains partial/unverified. Source comparison is conservative name/category/location corroboration or nearby disagreement, never verified truth; existing duplicate review and source-update preview remain authoritative entry points.

Owned POIs retain screenshots/floor/build and add tags/building/approach/last-checked fields. Deleted points stay in a20-entry/2MiB bin (serialized screenshots count), assets remain pinned and global budgets still apply. Full bins block deletion until explicitly managed; restore preserves IDs/metadata. Recovery Undo uses the immediately preceding whole-workspace revision; another commit replaces that snapshot. Backup reminders and durable downloads remain available.

Selection packs require explicit selection, include selected owned screenshots/referenced owned icons only, never provider snapshots/tiles/icons. Unselected owned references may remain unresolved. Up to8MiB, strict preview/asset validation and atomic guarded Apply. Repeated identical imports add zero duplicates; changed authored content becomes a separate item. Existing IDs are remapped and included owned references follow the remap only if their identity was current; stale references remain unresolved. New optional fields require this updated reader; old backups still import, and rollback to an older strict reader requires a pre-feature backup. Local private files stay out of Git.

If a deleted point cannot fit in the recovery bin, the point deletion preview also offers **Delete without recovery copy**, with a separate confirmation. This keeps the existing bin intact and does not claim secure erasure: the previous saved revision or downloaded backups may still contain the point.

The map key starts with Combined map categories: a switch selects the matching named category across captured sources, with a mixed checkbox when only some are selected. Expand each website to see its visibility, link and category switches. Duplicate comparison remains separate and does not delete records. Hide map key retracts the menu and expands the map; Map key restores it without resetting its scroll. Marker cards stay inside the map without moving the camera, and remain open while panning. Selected details opens the optional extra summary. Explicit filter or data changes close an outdated selection.

Combined map categories and every website section each have their own Show all / Hide all buttons. Combined changes imported categories across available sites; website buttons only change that site. Expand the category sublists to adjust individual categories and groups. Private/reviewed layers and search are unchanged by these buttons. Snapshot category controls live inside their website section.

## Marker editing from the map

Click a marker, then choose **Edit** beside **Back** in the left panel. Edit the name, type/category, image X/Y, notes, evidence, floor/build, verification, icon and available gameplay/screenshot/geometry fields, then choose **Save changes**. Cancel leaves stored data unchanged; unsaved edits retain the existing departure guard.

Imported and reviewed markers save as a linked private override in My points. Their original capture/review data remains unchanged, and the original marker is suppressed while the override exists. Re-editing updates the same point. Deleting the override through My points restores the source representation. Overrides follow the My points toggle and their original website/category (or reviewed-map) toggle. Source IDs/capture attribution are retained as provenance, not editable claim fields. Backups from this updated app retain the link and edited fields; older apps may reject the new optional origin field.
# Overview groups and route candidate lists (feature125)

At overview zoom, **Group nearby** combines nearby source symbols for display. Select a numbered group with the mouse, Enter or Space to zoom into its markers. Switch the checkbox off for individual symbols. Website/category masks still apply; source totals count original records. Selected points and active route stops remain individual, and private/reviewed points keep their editing controls. This preference does not merge or rewrite captured data.

Safe Run and Loot Run show40 candidate rows per page. Previous/Next and search expose the complete list; paging never changes the chosen route. Selected checkboxes stay in place during updates. With JavaScript disabled, map shells link to the readable public location catalog; it does not contain private workspace points or every current source capture.

# DMZHub comparison and source checks (feature117)

Open the map's **DMZHub · source status** disclosure in map updates, or above either X01 view. **Check maps** uses a fresh normal Edge session to collect public map data. **Check references** checks the finite public catalog directories. A visible Edge window is intentional; no personal browser profile is used. Cancellation stops the owned check and retains previous successful data. Source challenges remain blocked; no challenge bypass is attempted.

**Review X01 draft** on the workbench loads the existing preview; inspect it and explicitly Apply to your private workspace. It never updates a catalog or inventory automatically. Exact source-marker links are available from X01 details. **Compare reference data** opens searchable provider sections and item identity/alias matches with current-versus-provider field differences and links to existing pages/editors. A match is not factual approval. Unavailable canonical data, printer scope, ownership, incomplete pagination and directory-only content are labelled.

Ignored local candidates are bounded under `.local/dmzhub117/live/`; raw research remains local. Status distinguishes captured data, attempted/blocked checks, live X01 comparison and the older offline file-review receipt. Hajin uses a separately reviewed, domain-limited raster registration:677 positions are mapped and seven full geometries remain explicitly unplaced. The whole-image registration gate is unchanged. The regular map includes DMZHub as a sixth source with its own category masks and existing name/location duplicate suppression. Status reports the active layer's validated counts. No player progress is stored here.

For a source-only owner-local preview, run `node tools/hajin-map/scripts/install-dmzhub-hajin.mjs`; add `--activate` to explicitly activate that reviewed result through the existing source-update transaction. The command preserves other source heads and writes rollback copies under ignored `.local/dmzhub117/activation-backups/`. Normal **Update map sources** now includes configured DMZHub and rechecks its64tile fingerprints, reviewed evidence and full-shape support before staging. Changed frames keep the previous capture. It never changes inventory/progression or browser masks.
