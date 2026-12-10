# Verification and convergence

December 9: [Map and reference refresh evidence](refresh-2026-12-09.md), including applied changes, source limitations, independent review and exact test/convergence results.

## Current result: same-page editing

### Released weapons: now imported and visible

JAK12(Shotgun) and ZLRTalonhawk(Melee) are now in the canonical item catalog,37-weapon intelligence/acquisition rosters and their individual weapon pages. Official December1announcement supplies identity, EventPass unlock and shared reference values. The Blixem JAK12blueprint and JAKBarrage conversion are attributed to that source; unreported damage/attachment effects remain absent. CODCentral's December6guides supply25camo rows each. Fifty new128px swatches were fetched from the registered provider path, checked for dimensions/MIME/hash and stored only in the existing ignored local cache.

Existing35weapon entries,85blueprints,643attachments and35camo records remain structurally unchanged (independent comparison against HEAD). New totals:37weapons,86blueprints,644attachments,925camo rows. The starter item catalog is382records after adding two weapon items; all380prior items, including owner-edited Detonators and the four owner-classified items, are unchanged. Catalog version2026.12.08.2 and the three joined source files were saved in one author-store transaction with source-file fingerprints and joined validation. No player storage was written.

Exact current37-weapon validation retains historical35-entry progress parsing. A regression confirms existing manual extraction counts and camo completion survive without mutating the workspace. Reported classGold/33-weapon completionist gates stay unchanged.

Validation:37focused weapon/acquisition/camo/progress runtime tests pass;38Python weapon database tests pass;12topology/budget tests pass. Isolated live Chromium browser journey passes37-card visibility, both new weapon pages, manual ownership/extraction counters, camo completion, new swatch decoding and reload/navigation persistence while retaining a seeded prior M4count. Screenshots are ignored test artifacts. Guide builds2441routes plus404; maps build and unified server reports ready; UI audit passes2442routes and45stylesheets.

Convergence: the first build hit the unchanged12MiB topology limit because every weapon page repeated the complete selector's control inventory. Identical shared selector inventories are now retained once at the Weapons directory, using balanced disclosure extraction and exact control equality. Different/local controls and all original ID/section/link audits remain. Missing-owner/variant/broken-link tests pass. Snapshot size is11,550,650bytes under12,582,912; no budget was raised. Independent topology review found no actionable issue and ran10tests successfully.

Limits: detailed standard-attachment compatibility and live DMZ damage for the new weapons are not independently verified; primary weapon artwork can use the existing missing-art fallback. Existing staged comparator/patch proposals are not silently applied. No commit/push/merge claimed.

### December8 owner-classified additions

T012 adds Agentic Targeting Core as Event items, and Gilded Guardian of Allegiance, R-18 Grade3Bio-Toxin and Rex's Goggles as Sellable items. Identities/source hints are source-backed and classifications carry the owner's dated observation. Prices, rarities and pictures are not invented. The existing author store atomically saved content version2026.12.08.1; all376previous items compare equal afterward, including Detonators. Seventeen relevant runtime tests pass. See item-classifications-20261208.md for the bounded change and updated current-catalog count assertions.

### Status-only save display repair

The owner saved Detonators as verified; read-only inspection confirmed the repository record and page transaction already contained that change. The item heading used global statusLabel, which renamed verified to Source-backed/live-build-unverified. A focused regression failed before the fix. Item headings now show the literal saved record status separately from game-build scope; global source-status labels remain unchanged elsewhere. Inline confirmation includes the saved status, and in-place rendering uses the confirmed record even if the running writer predates a reader rebuild. No owner facts were edited by the agent.

Four action/attribution/status tests pass. The isolated inline browser fixture now also changes only status to verified and checks persistence and the visible heading after saving; it passes. Guide rebuild succeeds; the live canonical Detonators page shows Record status: Verified. Saved private catalog snapshots remain separate as documented below.

The owner superseded separate-editor navigation with inline editing. Item pages now open schema-driven fields with Save item and Cancel, retaining their URL. All item properties, optional fields and existing picture references use the shared guided controls; identities remain read-only. New-picture uploads and editing linked recipe/upgrade definitions are separate advanced tools, not duplicated as item properties.

The local guide enables the bounded same-origin writer with `--item-editing` (included in `npm run local`). It reuses page preview/commit, revision checks and journal/operation receipts, retaining existing page layout. Optional item `lootSources` overrides are the only schema addition; provider snapshots are unchanged. Edited hints are labeled separately from provider claims. No player schema migration or owner profile write occurs. Static serving without the flag has no item writer.

Current evidence:

- Four isolated API tests pass: exact item save/restart; invalid identity/invalid fields/cross-origin/stale writes rejected; opt-in disabled; committed-save/read-failure retry rejects a different unsaved draft; 66 open/close cycles release sessions without writing.
- Three action/attribution tests pass, including explicit empty and escaped manual loot overrides without provider misattribution.
- 23 focused API/editor/server/map integration tests pass. Fifteen existing item/source/shell tests pass.
- Isolated Chromium inline journey passes: same URL, editable fields, in-page section navigation preserves draft, Cancel does not save, invalid draft survives, Save persists and updates visible name/description, no overflow at320/390/1440px. Only a disposable synthetic checkout is written.
- Guide builds2425routes plus404; unified map builds; UI audit passes45stylesheets with a separate4096byte budget for the867byte new stylesheet. Historical CSS limits remain unchanged.
- Live Detonators at127.0.0.1:4173 opens inline with editable description and enabled Save; Cancel removes the form. No real facts were saved during that live check. Guide restarted at the same origin with inline editing enabled after confirming no repository recovery/active save.
- Independent reviewer item127_review closed the retry, bounded-session and attribution findings; independently ran6API/action tests then3action/attribution tests. No remaining scoped code/security/data finding. Exact browser evidence is implementer-run and recorded above.

Limits: Save updates the current page and repository files; other static pages/reloads require rebuilding. A player's saved catalog/profile is not silently rebound. New-photo uploads remain in advanced picture tools. No commit/push/merge or public authentication rollout is claimed.

## Historical intermediate stage (superseded)

2026-12-05, uncommitted branch 127 based on main 0a3242a.

- 28 focused runtime tests pass: source identities/attribution, source text, authored-description precedence, all item shells, editor identities and contextual actions.
- Existing Chromium item-workspace browser journey passes: native/saved-catalog parity, isolated stock/build/Quick collect, exact edit target, widths 320–1920px, light/dark, 200% zoom and reduced motion.
- Guide builds 2425 routes plus 404. Unified map build passes. UI audit passes with 2426 routes and 44 stylesheets. Syntax and whitespace checks pass.
- Live fresh-browser check: Detonators shows visible Edit item; clicking opens the local Studio with `mw4:ingredient-detonators` selected and fields rendered. No real edits saved.
- Live `/quality/verify/` returns 404; `/map/` and `/local/` return 200 without verification navigation. Author restarted only after recovery reported no pending operation or lock.
- Independent reviewer `item127_review` requested primary-action, reference-link and browser-expectation repairs. All repaired and re-reviewed: no remaining standards/spec findings; reviewer independently ran 10 focused tests successfully.

Convergence appended T006 when the existing isolated picture-save test failed its historical assumption that the catalog has no bundled assets (it now has 26). Its fixture is now explicitly stripped of prior pictures, leaving the synthetic upload/save assertions intact. Rerun passes: exact item selection, edited text, PNG upload, repository save, restart, image bytes/description and saved preview. All saves use a disposable fixture checkout. No remaining implementation task is open.

At this intermediate stage there was no catalog/schema/profile migration and no newly fabricated fact. The gathered256-identity source snapshot was retained; this was not a claim that every game item or missing field had source coverage. The current inline revision adds the optional lootSources field described above. No commit, push or merge has been performed.

## Reported Edit item failure

Owner reported Detonators edit did not seem to work. Fresh-browser reproduction reached the correct local editor with fields visible. A timed repeat measured approximately 10 seconds for target validation before HTML and a further 10 seconds for catalog loading. This reproduces a silent loading interval, not a confirmed broken destination. Added immediate native-navigation feedback and an eight-second troubleshooting message, preserving modified clicks and canceled/guarded navigation. T007 tracks a deliberately held-response browser reproduction and an actual exact-record opening; no owner writes occur. Nine focused navigation/item runtime tests pass. A VM fixture was extended with the browser pageshow event API introduced by the feedback.

`node tests/browser/item-edit-opening.mjs` passes: immediate visible feedback while the service response is deliberately held, reset on returning, then the actual Detonators editor opens with the exact immutable ID. The check uses a new browser context and performs no saves. Guide rebuild and UI audit pass. The measured catalog-loading cost is not eliminated by this feedback repair; an additional issue on the owner's browser remains unconfirmed without its resulting error/address.
