# Implementation verification — 2026-12-01

Status: implemented and running locally on feature/120-collapsible-site-navigation. All scoped independent findings closed in implementation-review.md. No commit, push, merge, publication or account operation performed. Unrelated119/118/deferred user-task work retained.

## Delivered behavior

One shared registry-derived sidebar serves guide, unified/standalone maps, Studio/manager and saved previews. Seven roots and Search preserve all93registry identities through canonical/context/directory ownership. Separate root links and native disclosures, multiple open branches, filtering, desktop rail/focus labels, mobile modal drawer with native keyboard/touch behavior, valid Order chapter links, active hashes/map tools and manager ancestry are implemented. Existing source routing, pack context, pins/recent/save verification/theme/density/recovery owners remain authoritative. Content presentation flags were not changed.

Global collapse remains in dmz-layout-109. Branch edits merge latest valid preferences; focused/filtering tabs defer incoming closure. Storage failures retain usable session state. Ordinary navigation does not reset gameplay or map data. Explicit Reset layout retains map-panel position/width events; Reset navigation affects only navigation. Marker details survive global resizing. Mobile occupied header clearance is measured.

## Actual checks and receipts

Ignored logs are in .local/navigation120/; browser screenshots and geometry/performance JSON are there too.

The final browser receipt completed with exit0 after both the map-heading selector isolation and explicit mobile drawer Tab-boundary repair. Chromium, Firefox and WebKit each passed the complete sidebar suite. The final guide and map builds include both repairs. Separate marker, planner and tracker receipts below were captured before these narrow repairs; no later rerun of those separate suites is claimed.

- Full root runtime checkpoint:1289/1289passed,0failures/skips/cancellations (runtime-final.log). Final bounded branch/common-link/CSS corrections after that checkpoint were tested by targeted current runtime and actual browser workflows; no full-suite rerun after every CSS change is claimed.
- Final targeted sidebar/navigation runtime:10/10passed (targeted-final.log), independently rerun by reviewer; legacy/current focused navigation/profile/topology regressions34/34passed at their integration checkpoint (focused-final.log).
- Map unit:306/306passed (map-tests.log); no map business/calculation model changed.
- Final sidebar suite: Chromium, Firefox and WebKit allpassed with successful terminal (browser-final.log). Covers hierarchy, rail, explicit drawer boundary focus/Tab/reverse and native Escape, touch, no-JS, blocked writes, actual profile preservation, accepted/rejected catalog context, delayed-response/filter races, two-tab merging/focus reconciliation,29real chapters,320/390/768/1024/1440widths,200%text, reset isolation and12route geometries. Matched map performance includes all samples, canvas rectangles and projected-layer state pairs.
- Main-map real marker test:one case per engine, allthreepassed with navigation collapse/expand, exact camera/data preservation and five-second visible details (marker-final.log).
- Safe Run:two active-optimization popup cases per engine (desktop/mobile), allthreepassed with navigation interactions and five-second visibility/bounds (safe-marker-final.log). Do not conflate these counts with main-map cases.
- X01 page/dashboard regression:allthreeenginespassed (x01-final.log), including ingredient cards, four-slot return cap, settings/failure boundaries and no inventory writes.
- Quick tracker/unified weapons Chromium regression passed: staged quantities/save/reload, mirrored category inputs, stable repeated increment controls, invalid-reserve recovery, dirty-navigation guard, stale-save protection, dense-entry view, compact calculations and responsive dark/light pages. Current unified weapon workflow also passed128layouts and manual/extraction/blueprint/attachment/camo persistence and failure recovery (tracker-final.log). Historical33-roster/global50physical-row selectors were migrated to their current owners; checks retain50unique identities and add mirrored-value assertions.
- Guide build2280routes+404 and unified map buildpassed (build-final.log,maps-build-final.log). Changes during an earlier build were correctly rejected with previous output retained; final build was serialized without source edits.
- Format checkpassed; repository checks0failures; UI auditpassed (format-final.log,repository-final.log,audit-final.log); git diff --check clean.

## Measured budgets and limitations

Default navigation311elements<=350; expanded Orders375–377<=reviewed400. Matched non-navigation fixture DOM ratios remain<=1.2 (largest observed~1.031). Source CSS: unchanged historical sheets423747<=423763; exact119sheet6160<=7000; exact120sheet10556<=12000; total440463. Historical budget fixtures were not rewritten.

Keep466ms for guide/native menu work and fast-map admission. Heavy map width reallocation has an explicit reviewed operation-specific admission: same-page canvas-only reference, three samples per collapse/expand direction, exact matching rectangles/projected layer state, candidate max<=1.2reference max and<=2000ms. WebKit main-map examples reviewed: collapse1036/reference1021ms, expand1048/reference1004ms; maximum synchronous menu work34ms. This is measured headless desktop repaint behavior, not a claim of instant paint or physical-device speed. Complete final values live in engine-geometry.json receipts.

Physical Android, actual assistive technology and genuine400%browser zoom remain unverified follow-ups.200%text/320px reflow/touch emulation do not replace them. DMZHub live visuals were challenged; only public page text informed the pattern, and no provider code/art was copied. Missing local item artwork keeps existing placeholders.

## Preservation and recovery

Ignored checkpoint .local/navigation120/checkpoint records basefcdd399, tracked binary patch hash, copied public untracked119/120files and per-path SHA256manifest. It excludes browser/private data. RECOVERY.txt requires reviewing/restoring selected files rather than applying the whole old patch over new work. All tests used disposable contexts; owner inventory, credentials and browser profile were not accessed. New source remains uncommitted.

## Historical planning evidence

# Planning verification — 2026-11-30

Scope: planning only; no feature120 production files, browser profiles or progress changed. Current branch remains feature/119-x01-printer-runs; its uncommitted implementation and unrelated118/user-task files are preserved. Active ignored Spec Kit pointer selects120. Proposed120branch is not created yet.

Executed pinned setup-plan.sh, setup-tasks.sh and check-prerequisites.sh with explicit120feature selection; no extension hooks file exists. Generated design/tasks and performed consistency analysis, owning-artifact repairs and independent planning review. No implement/converge runtime execution or publication claimed.

Checks: registry capture matches all93current feature IDs exactly, unique and SHA256-matched to working source.16implementation tasks remain unchecked. Markdown relative links and UTF-8 check passed. node scripts/check-python.mjs reports0repository failures; git diff --check passed. Ignored local120-repository-final.log records repository result. These checks do not replace future source/build/browser validation.

Online source: DMZHub home source text confirms Collapse and nested navigation groups. Fresh disposable Playwright Chromium reference visit hit a Cloudflare challenge; real reference visuals/dimensions/mobile behavior remain unverified. W3C primary disclosure/modal/reflow guidance informed our proposed interaction contract. No provider artwork/code imported.

Independent reviewer reviewed all design artifacts/current owners, verified93identity/hash coverage and found R1dependencycycle/R2Resetlayoutsemanticconflict. Both repaired and rereviewed; review.md records no remaining planning blocker. Implementation, full surface regression, visual/AT/device checks and acceptance remain future work. No UIchange is running from120yet.
