# Independent implementation review — Feature 120

Reviewer: /root/review_120_delivery. Date: 2026-12-01. Reviewed uncommitted feature120 in branch feature/120-collapsible-site-navigation, HEAD/base fcdd399c5bf7b3bc58a9b78a3b22269123a53c62. Existing119 and unrelated work were treated as preserved dependencies, not reviewed as new120 changes. Only this reviewer-owned report is edited.

Applied project dmz-review guidance. Reviewed sidebar model/config/view/controller/CSS; layout-system and accepted-catalog link owner; routing/template adapters; shared-control topology accounting; spec/plan/contracts and actual ignored test receipts. No publication or merge approval.

## Standards findings

None additional in this bounded source review. Stable URLs remain with featureURL/navigationHref, one collapse owner is retained, CSP is not relaxed, public catalog requests are same-origin/path/byte bounded, and imports/menu actions do not acquire player-state mutation ownership. The exact-file CSS/DOM feature admissions are documented independently rather than rewriting historical109/119 caps.

## Spec findings

R7 — Medium: unrelated other-tab section choices can be overwritten. In src/client/sidebar-navigation.mjs, the storage listener returns when focus is anywhere inside nav. That valid external state is never queued/reconciled when focus leaves. The next local native details toggle rebuilds manual from every currently open local DOM branch, then saves the entire stale list. This contradicts data-model.md's reconciliation of unchanged branches while preserving an active interaction.

Independent disposable Chromium reproduction against the current local public site: open the X01 planner in two tabs in the same fresh context; focus B's filter without typing; open Manage in A; then open Maps in B. Before B's toggle the shared key contains [track, track.upgrades-crafting, manage]; afterward it contains [maps, track, track.upgrades-crafting]. Manage was dropped despite not being changed in B. No inventory/progression data was involved. Source and reproduction support preference loss, not a broader player-data-loss claim.

Required repair: merge only the explicitly toggled branch against the latest validated saved branch list (retaining current-session fallback after failed writes) and reconcile valid pending external changes once focus/filter interaction completes. Preserve no-read-time-write and invalid-storage retention. Add this two-tab regression before closure.

## Independently checked and accepted

- [x] Explicit config coverage and parent/alias validation; independently ran sidebar/navigation-tools runtime checks:8 passed,0 failed.
- [x] Same-origin page links, standalone/service adapters, canonical weapon aliases and contextual owner paths remain explicit.
- [x] Async Order links use a bounded public catalog loader, current href acceptance, per-load epoch, and filter-preserving append; stale results cannot mix catalogs.
- [x] Mobile uses native dialog/inert/focus return and a stable trigger; desktop branch/anchor responsibilities are separate. Existing explicit Reset layout events are preserved separately from navigation-only reset.
- [x] Desktop collapse no longer changes an inherited width variable on html; only actual size owners change. This is a sound performance repair by source; measured final timing is still required.
- [x] Keyboard rail labels are implemented as bounded focus-visible text, and mobile launcher geometry participates in occupied-top measurement while desktop rail is excluded.
- [x] Historical shared topology controls are accounted once while per-route controls and every shell anchor audit are retained.
- [x] Full runtime receipt1289/1289, map unit306/306 and existing X01 three-engine receipt inspected; main marker receipt explicitly covers one main-map case per engine. Separate Safe Run receipt covers two active-optimization five-second cases per engine. Those scopes must remain distinguished.
- [x] R7 cross-tab reconciliation repair and exact reproduction pass.
- [x] Final three-engine sidebar/browser/performance terminal and post-repair evidence verified from final receipts.

## Acceptance limits

No real-device Android, actual assistive-technology or genuine400%browser-zoom proof was performed by this reviewer. Viewport/text zoom tests are not those certifications. Planning-verification prose is still historical until implementer writes current verification. New common/link-observer/CSS optimizations need their targeted browser receipts; a prior full-runtime pass alone does not certify later UI behavior.

Verdict: source implementation is otherwise coherent in this review; R7 and final browser evidence remain open. No production file was changed by the reviewer.

## R7 closure re-review

The explicit branch edit now merges against the latest validated persisted list, with current-session fallback once writes/reads fail. Separate appliedPreferences and pendingPreferences preserve temporary active ancestry and defer external closure while focus/filter is inside navigation; focusout reconciles after that interaction ends. Both explicit reset actions clear pending/applied state.

Independently reran the original fresh two-tab Chromium reproduction against the rebuilt public local page: after B focuses filter, A opens Manage and B opens Maps, saved openSections contains both manage and maps. A then closes Manage while B retains navigation focus: B keeps it open until focus moves to #main, then closes it. Output was merged[manage,maps], deferred=true, reconciled=false. Independently reran sidebar/navigation-tools runtime checks:9passed,0failed. The new browser regression covers this same sequence. R7 is closed; no remaining source blocker found in this bounded review. Final three-engine/performance receipts remain a separate evidence gate.

## Explicit map-repaint protocol assessment

The original466ms guide/navigation fixture does not measure a newly introduced full map-canvas width change. Inspected ignored receipts: equivalent legacy body/canvas resize503/860/846/814ms; candidate scoped toggles900/905/859ms. The candidate's maximum905 versus reference860 is about1.052, while the retained map resize owner alone already exceeds466. This supports a separately reviewed120 operation budget, not rewriting109 evidence or claiming the failed466 map-repaint check passed.

Conditional protocol approval: retain466ms for guide two-frame interactions and synchronous menu-handler work. For an affected map route with an equivalent measured reference, collect three reference canvas-only resize and three candidate native-toggle-plus-two-frame samples under the same browser, viewport, loaded payload, camera and before/after canvas bounds. Require max(candidate)<=min(1.2*max(reference),2000ms). Record all samples and geometry/source identity, not just final ratios. Prefer a same-current-page canvas-only reference, or prove legacy-reference geometry equality. Do not extend this exemption to unmatched routes or change historical109/119 budget files. The~0.9second map repaint is a disclosed measured cost, not a fast-first-paint claim.

This protocol adaptation must be recorded in owning plan/analysis before its test rerun. It is approved as a new-operation comparison because the previous reference did not resize the map, rather than as an unreviewed relaxation after red. Final measured candidate compliance remains pending.

## Final evidence closure — 2026-12-01

Inspected the actual final browser terminal: Chromium, Firefox and WebKit all pass the shared sidebar and adverse workflows. These cover accepted/rejected catalog switches through the real common owner, actual profile preservation, stale responses and active filtering, repaired two-tab preference merging, native keyboard/modal focus, touch emulation, blocked storage/no-JS behavior, viewport/text-zoom and twelve route geometries. This is executed browser evidence, not a source-only approval.

Inspected tests/browser/sidebar-map-performance.mjs and each engine's matched geometry JSON. The reference uses the same loaded page/canvas, equivalent body padding change and two-frame measure. Every candidate before/after canvas rectangle and projected-layer state is asserted identical to its reference; three samples are recorded in each direction. Menu synchronous maxima are34ms or less. Main-map candidate maxima: Chromium182.7ms/162.5ms, Firefox434ms/444ms, WebKit1036ms/1048ms (collapse/expand). WebKit matched reference maxima are1021ms/1004ms, ratios1.015/1.044. Thus the actual slow map passes the reviewed1.2comparison and2000ms hard cap; ordinary fast maps stay admitted by the unchanged466ms limit. The fast-map admission is legitimate for already-passing historical work and does not claim a~1second full-map repaint is sub466ms.

Final marker receipts: one main-map case per engine with sidebar toggle/camera/data and five-second selected-detail preservation; separately two Safe Run active-optimization popup cases per engine. Final X01 planner receipt passes all three engines. Existing tracker receipt passes quantity/save/reload/stale/invalid-reserve and dense-row cases, and delegates retired weapon roster coverage to the stronger current unified workspace workflow, which passes128layouts and manual/attachment/camo persistence. Its50unique-ID fixture retains an explicit mirrored-row sync assertion rather than dropping mirrored inventory behavior.

Final format, repository and audit receipts pass. Audited CSS source scopes are unchanged historical423747<=423763,119sheet6160<=7000 and120sheet10551<=12000. Default navigation311<=350 and expanded375–377<=400 stay within approved bounds. The prior full root suite1289/1289 remains scoped to its actual execution; the post-R7 nine targeted tests and final multi-engine adverse workflows cover subsequent repairs. No CI, publication or physical-device acceptance is inferred.

Final verdict: R7 and the reviewed performance-protocol evidence gate are closed. No remaining implementation/review blocker found within feature120's stated browser scope. Physical Android, real assistive-technology and genuine400%browser zoom remain explicitly unverified follow-up work, not passing automated evidence. No source files, player state or release actions were changed by this reviewer.

## Final map-heading binding repair

Reviewed the narrow final rename: global navigation's renderer, controller query and stylesheet now consistently use site-sidebar-heading; the legacy map's sidebar-heading declaration and document query remain unchanged. This removes a genuine document-wide selector collision without transferring the map-key measurement owner. The new runtime assertion forbids the old class in global navigation, and the real main-map browser check requires the legacy heading to be under #app and outside .site-nav. Independently reran affected sidebar/navigation-tools runtime checks:10passed,0failed. Source rename is coherent; post-rename final browser/build receipt must supersede prior results before claiming final delivery.

## Native dialog Tab-wrap repair review

The final browser run exposed an actual Tab escape despite native modality. Reviewed the bounded repair in sidebar-navigation.mjs: it handles only Tab while the dialog is open, recomputes visible enabled tabbable controls in DOM order for each event, and wraps last-to-first or first-to-last for Shift+Tab. It retains the native dialog, Escape/cancel handling, inert background, explicit Close and trigger focus return. Its listener shares the controller abort signal. The current nav's anchors/buttons/search input/native summaries are all covered; hidden disclosure descendants are filtered by actual rectangles/tabIndex/visibility. No new source issue found. The post-fix Chromium full sidebar receipt passes actual forward and reverse Tab assertions. Remaining post-fix Firefox/WebKit terminal evidence is still pending at this source-review checkpoint.

The latest CSS audit is440463total, with unchanged historical423747,119sheet6160 and120sheet10556bytes. The heading rename is a deliberate collision repair and is not a new unrelated layout feature. No provider/player data or publication action was touched.

## Post-heading and focus-wrap final closure

Inspected the actual post-repair terminal: Chromium, Firefox and WebKit each pass the adverse and complete sidebar workflows, including native forward/reverse Tab containment, current map-heading ownership, mobile/rail hierarchy and twelve route geometries. This supersedes the intermediate pending-browser statements above. The implementer reports the owned runner exited0; terminal output shows all six expected engine/workflow PASS lines. The final scoped source repairs have their affected ten-test runtime pass, rebuilt guide/maps, and passing format/repository/CSS audit receipts.

Final bounded verdict: no remaining feature120 implementation/design review blocker found. R7, map-repaint protocol evidence, map-heading binding and modal focus-wrap are closed. Historical full-suite and marker receipts retain their precise earlier scopes; no physical-device/AT/genuine400%zoom or GitHubCI/publication claim is added. Reviewer changed only this record.
