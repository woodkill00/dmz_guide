# Navigation cleanup requirements review

Reviewer-owned independent read-only implementation review, 2026-12-01. No implementation repairs were made by this reviewer.

## Fixed point and scope

Base/head: `dd47bb3d698fda96233f8f8249b2b34ccbb02c41`, with the current uncommitted feature122 working tree. Active feature confirmed by `.specify/feature.json`: `specs/122-visual-interaction-regressions`. This is a working-tree review, not approval of a future commit or the unrelated earlier122 changes.

Requirements: `navigation-simplification.md` N1–N6 and tasks C22–C25. Exact implementation owners reviewed: `src/ui/sidebar-config.mjs`, `src/domain/sidebar-navigation.mjs`, `src/ui/sidebar-navigation-view.mjs`, `src/ui/site-navigation.mjs`, `src/ui/feature-registry.mjs`, `src/ui/workspace-shell.mjs`, `src/ui/hub-page.mjs`, `src/ui/navigation-page.mjs`, `src/ui/map-administration-page.mjs`, `src/ui/site-tools.mjs`, `src/client/navigation.mjs`, `src/client/site-tools.mjs`, `tools/hajin-map/src/map/field-toolbar.ts`, `tools/hajin-map/src/tool-links.ts`, `tools/hajin-map/src/main.ts`, and `tools/hajin-map/src/styles.css`. Test owners inspected include root navigation-simplification runtime/browser checks, navigation-tools/sidebar-navigation runtime checks, and map tool-menu/tool-links/ui-pane-modes checks. Earlier dirty work in overlapping files was distinguished from the cleanup where possible through source inspection and the supplied task scope.

## Spec findings

No supported blocking N1–N6 implementation finding identified in the reviewed source.

- N1/N3: Seven sections remain. The model exposes33 registered leaves, including registration of the existing Run plan route, with the required daily/direct pages and grouped Crafting/Planning pages. Orders chapters retain their separate dynamic owner.
- N2: The native labelled selector contains the45 authored targets, uses an explicit disabled-until-valid Open action, validates the selected value, and calls the existing toolbar callback. `main.ts` retains special dispatch for map/layers/key/grid/updates; normal targets still pass through the existing workspace draft/departure guard. Selector changes alone perform no action. The scoped `.nav-more > summary` change preserves sidebar disclosure text.
- N4: Existing `/map-workspace/` renders the administration hub through generated feature URLs, grouped maintenance links and unified startup/storage guidance.
- N5: All94 current registry entries have raw sidebar ownership. Hidden presentation entries remain in canonical discovery. Alias identities/routes remain registered; historical alias labels populate canonical search text. The existing93 identities are retained and the shipped Run plan route becomes identity94. Both compatibility menu enumerators now apply the visibility policy, resolving the earlier plan finding.
- N6: Workspace retains save notices, backup/recovery, discovery, density controls and recent work while removing repeated primary/map links. No progress-schema change was found in this scoped implementation.

## Standards findings

No additional supported blocking standards violation identified. The selector uses native form semantics, has an accessible name and explicit activation, and Escape closes Advanced and returns focus to its summary. Its available-height observer/listeners are disposed with the toolbar. Styling bounds the disclosure with scrolling rather than discarding tool options. Generated directory/admin map links remain excluded from private pack forwarding by the existing client policy. The replacement058 checks retain surface-specific Boss routing, Track presence and privacy assertions, and move complete45-target discovery to its owning directory rather than deleting that coverage.

## Evidence and limitations

Independently executed:

`node --test tests/runtime/navigation-simplification.test.mjs tests/runtime/navigation-tools.test.mjs tests/runtime/sidebar-navigation.test.mjs`

Result:16 tests passed,0 failed,0 skipped. This establishes the targeted model/render contracts, not browser behavior or all-route HTTP reachability.

Inspected local root cleanup browser receipt under `.local/visual122/navigation-cleanup/*/report.json`: recorded passed status, no error, and guide/map/help rows for three engines at desktop/mobile sizes. This receipt was produced by the implementation owner, not independently rerun here. Its source also checks enhanced directory links, historical-name discovery, administration links and200% administration overflow; WebKit takes no screenshots.

Initial review had only the three legacy tool-menu rows. The follow-up review below supersedes that pending modern/guard evidence status. Complete94-route browser reachability was not independently executed. No screenshots were independently visually inspected. Unrun checks remain limitations, not passes.

## Follow-up repair review

Reviewed the current `tools/hajin-map/src/workspace/app.ts` repair and toolbar geometry changes. Both ordinary and planner-section tool paths reopen the modern pane even when its underlying dialog is already open in Map view. These calls follow the existing dirty/departure checks; the repair does not bypass them, invoke saves, or replace guarded draft nodes. Existing same-tool behavior is unchanged.

`field-toolbar.ts` calculates available space from the actual disclosure top and the visual viewport bottom. ResizeObserver, resize, visual viewport and capture-phase document scroll listeners recompute that bound; cleanup disconnects/removes them. The selector CSS now resides in the existing budgeted `src/ui/responsive-repairs.css`, retaining bounded overflow scrolling. The current mobile test keeps the original x/right/bottom viewport bounds oracle, waits at most3000ms for owned layout reflow, also requires a usable disclosure height, and actually activates Health at200% text. This is a justified wait for asynchronous geometry, not a relaxed viewport tolerance. The test explicitly returns to Map view between targets, so the modern regression path is exercised repeatedly.

Inspected implementation-owner final receipts:

- `.local/visual122/nav-cleanup-tool-browser-final.log` and `tools/hajin-map/.local/122-tool-menu.json`: all six legacy/modern × Chromium/Firefox/WebKit rows pass45 actual targets each (270 matrix activations), unchanged workspace records, no mutation requests, mobile200 bounds and Escape focus return. The additional enlarged-text Health action is outside the270 count.
- `.local/visual122/nav-cleanup-pane-browser.log`: all three engines pass original-node/focus/camera/domain checks; source retains the real dirty departure guard and Stay assertions through the selector action.
- `.local/visual122/nav-cleanup-ui-audit3.log`: audit completes with94 features,2281 routes,40 stylesheets and the existing CSS budget accounting. This is audit inventory, not proof of browser HTTP reachability for every route.

Independently executed `node --test tests/runtime/safe-run-entry.test.mjs tests/runtime/navigation-directory.test.mjs`:9 passed,0 failed,0 skipped. The revised administration test checks generated Hajin/Safe/Loot identities/URLs, unified startup and separate backup/non-synchronization guidance, appropriately replacing the obsolete fixed safes.html startup expectation. The breadcrumb source now compares and renders configured feature labels; its current targeted tests pass.

No supported new blocking spec or standards finding identified. The integration owner reported the earlier full-runtime result as1319/1320 with the stale startup expectation failure retained, followed by a full rerun. The full-rerun log was still incomplete when inspected, so this review does not assert its final pass. Final full-suite/build/format results remain the integration owner's evidence responsibility; the browser receipts above were inspected, not independently rerun by this reviewer.

## Final scoped test-preservation review

Reviewed the specific original-suite expectation updates in `tests/browser/sidebar-adverse.mjs` and `tests/browser/sidebar-navigation.mjs`. No test-weakening finding identified:

- The adverse test now requires exactly two Hajin-identity anchors (Maps root and explicit Hajin leaf), checks both generated `/map/` paths and rejects private pack context on each. This preserves the original privacy assertion while covering the approved explicit destination introduced beneath Maps.
- The routes deep-link test now requires the Hajin global leaf to remain current, rejects a global tool-routes shortcut, and waits for the actual visible `#workspace-dialog[data-ui-tool-target="routes"]`. It preserves destination functionality while reflecting the approved map-local tool presentation. These scoped expectation edits do not remove timing, health or bounds assertions. Earlier readiness waits visible in the broader file diff predate these specific expectation repairs and are not newly certified by this note.

Inspected `.local/visual122/nav-cleanup-tool-enlarged-action.log`: all six UI/engine rows pass the current source's real Health activation at200% text and unchanged-save checks. Inspected `.local/visual122/nav-cleanup-live-routes.json`:93 entries record HTTP200; the sole unlaunched identity is Studio, explicitly classified as an optional owner author service. These are implementation-owner receipts. Their route inventory supersedes the earlier lack of recorded all-registry route status, while remaining distinct from independent browser interaction with every route. Physical Android and optional author-service launch remain unrun intentionally. Full runtime rerun still lacked its final summary when inspected; no final full-runtime pass is asserted here.

## C26 no-JavaScript navigation fixture follow-up

2026-12-02; HEAD `eac38c3134302009b9f704fea56f2233f8a27caf` plus the uncommitted test-only repair in `tools/hajin-map/scripts/navigation.browser.cjs:28`. Independently inspected that exact diff and implementation-owner focused red/green receipts at `.local/visual122/pr51-map-navigation-{red,green}.log`.

No weakening or new blocker found. At320px with JavaScript disabled, the approved native mobile menu initially hides navigation until its checkbox/label is activated. The old accessible-role assertion ran before opening it, so its zero-role result did not establish missing static navigation. The replacement first requires exactly one raw DOM navigation, requires the native Menu label visible, clicks that actual label, checks the checkbox became checked, then still requires exactly one accessible Main navigation and a visible Help link after native disclosure. Both map and Help pages are exercised. This adds observable user activation and preserves the original discoverability result at the correct state; it does not substitute raw-DOM existence for the final accessibility assertion.

The diff changes only that no-JavaScript fixture path. Unsaved-draft/store equality, cross-app keyboard/privacy assertions,320px/200% real-text/overflow checks and configured axe assertions are retained unchanged. The focused green log records both navigation-only checks passing after the recorded red0-versus1 failure. Those receipts were inspected rather than independently rerun here. Full map-browser and remote CI results are pending and are not certified by this narrow review; C26 closure requires their actual results.

## C28 saved-scroll fixture follow-up

2026-12-02; HEAD `1b5cfdfb4f6dffd583020de558fab2ea462ddcad` plus the uncommitted test-only change in `tests/browser/sidebar-entry-stability-run.mjs`. Independently inspected the exact diff and implementation-owner `.local/visual122/pr51-entry-{red,green}.log` receipts.

No weakened oracle or new requirements blocker found. The compact approved menu provides less content in the former seeded mobile state; the recorded red result restores55 where the fixture demands120, consistent with an insufficient scroll range. The repair expands the real Manage branch after the measured Weapons root, adding actual navigation content below that measurement. It then explicitly requires at least180px of available drawer scroll before testing restoration. This makes the fixture's required120/180 positions physically reachable rather than lowering either expected position or padding the UI with test-only elements.

The exact120 restoration,180 close/reopen and native user-wheel transfer expectations remain. Deferred before/during/after measurements,30-frame equality, content gutter/width checks and rail hover/keyboard label hit tests are unchanged. The inspected green log records Chromium/Firefox/WebKit menu-entry, mobile-menu and native-transfer passes (nine labelled checks). This reviewer did not rerun the browser command. The review covers this fixture correction only; remote CI for the new test revision and final merge remain the integration owner's responsibility, with no production repair or acceptance claim inferred.

## C29 broad-browser expectation follow-up

2026-12-02; HEAD `12509b9ac74e087edcde347bd493825264e1dfee` plus the uncommitted test-only changes in `tests/browser/gunsmith.mjs` and `tests/browser/navigation-directory.mjs`. Independently inspected the exact diffs, surrounding assertions and implementation-owner `.local/visual122/pr51-gunsmith-red.log` / `pr51-directory-red.log` receipts.

No weakened oracle or new blocker found. Gunsmith's old implicit `#acquisition` destination contradicts the approved C5–C7 name-entry behavior. The replacement requires exact canonical weapon pathname and an empty fragment, waits for the existing ready marker and requires the workspace heading visible before explicitly clicking Reference. It retains the subsequent reference/slot filter/build/no-write/layout/no-JavaScript assertions. This verifies canonical heading entry and DOM visibility; precise viewport/anchor stability remains the responsibility of the dedicated C5–C7 geometry tests and is not newly certified by `isVisible()` alone.

The directory assertion now compares the rendered current link with the configured feature label, preserving configuration ownership after the approved Items→Item reference presentation change. The later private pack-propagation wait uses stable items identity while still checking the same pack query. The administration primary-link assertion retains exact generated Hajin URL and count while dropping only the obsolete primary-button styling requirement. Its map sidebar destination and manual-waypoint/GPS wording assertions remain. The screenshot path opens the actual Local startup & storage disclosure through its summary and scrolls that content into view, replacing the removed notice selector; it remains conditional on the existing screenshot policy.

The recorded focused red receipts establish the old expectations failed on canonical no-fragment navigation and the configured Item reference label. They do not establish a green full browser result. The integration owner reported a preliminary owned run was interrupted to batch these known stale assumptions; that run is incomplete evidence. Full broad-browser and exact-head remote CI results remain pending for C29. This reviewer did not run tests, modify production/test code or authorize merge.

## C30 native-navigation helper follow-up

2026-12-02; HEAD `12509b9ac74e087edcde347bd493825264e1dfee` plus the uncommitted change in `tests/browser/workspace-controls.mjs`. Independently inspected its exact six-line diff, the no-JavaScript320px caller at `compact-ui.mjs:260–277`, and `.local/visual122/pr51-full-guide-browser2.log`.

No weakened oracle or new blocker found. For an explicitly native sidebar journey, the helper now clicks the visible real native Menu label only when its checkbox is unchecked. It leaves already-open native menus, desktop menus with a hidden fallback label and legacy navigation on their existing paths. It retains the original target attachment wait and actual summary-click traversal. There are no force clicks, programmatic checkbox changes, storage writes, relaxed timeouts or removed assertions. The caller still clicks Settings normally and requires exact `/settings/` navigation without JavaScript, so hidden/inert target failures remain observable.

The retained full-browser2 log records Gunsmith's64-layout/no-write/no-JavaScript checks passing after C29, followed later by the reproduced invisible Settings click in Compact UI. The new helper supplies the missing legitimate Menu-opening step rather than bypassing visibility. Full-browser2 is an overall failed result; owner-reported Navigation Directory success does not make that full run pass. Full-browser3 was still in progress when inspected, and no completed C30 browser/remote-CI pass is asserted here. This reviewer made no production/test edits and did not rerun the suite or authorize merge.

## C31 retained reference-map navigation follow-up

2026-12-02; HEAD `12509b9ac74e087edcde347bd493825264e1dfee` plus the uncommitted `tests/browser/reader-flow.mjs` expectation repair. Independently inspected the exact diff, source identity/ownership mapping and `.local/visual122/pr51-full-guide-browser3.log` failure receipt.

No weakened oracle or new requirements blocker found. Registry identity `maps` remains the native `/maps/` reference map, owned by the Reference database group and deliberately hidden from compact global navigation. Registry identity `hajin-map` is the separate interactive map, used by the Maps root. `sidebarSection` preserves raw ownership while the renderer assigns page-current only to an actual rendered matching feature. Therefore `/maps/` should show active Reference context without falsely marking Hajin current.

The replacement tests those semantics explicitly: Reference has active section state, the global navigation contains zero false page-current links, and the Maps root contains exactly one Hajin identity. The legacy navigation branch retains its original Maps summary assertion. Existing real/synthetic unplaced handling, filtered-empty map visibility and camera zoom assertions immediately preceding the change remain intact; no map functionality, route existence or timing/health assertion was removed.

The full-browser3 red log records the old wait for a nonexistent global current link timing out. The focused reader green run was still incomplete when inspected; this review does not certify its completion, a full-browser pass or exact-head remote CI. No production/test code was changed by this reviewer.

## C33 dense-marker pointer fidelity follow-up

2026-12-02; HEAD `8af73a7b769acb8ba2439ddc9bd9ab9ef9027ef9` plus the uncommitted `tests/browser/visual-regression-run.mjs` test repair. Independently inspected the exact diff and surrounding probe/selection-resize checks. The integration owner reported the Ubuntu Firefox failure as another synthetic marker intercepting locator activation after the initial hit test; this review did not independently retrieve that GitHub job.

No blocking oracle weakening found. The candidate search retains its actual elementFromPoint hit test and nearest-viewport-center ordering. Returning its point and using real mouse move/click avoids locator-induced scrolling while still exercising browser pointer dispatch. After movement, the test reads the current topmost marker at that point, requires a synthetic fixture title and verifies that title occurs in the resulting popup. It does not force a covered DOM node, dispatch a scripted click or remove visibility constraints. The action still runs inside the same90-frame continuity probe. Original popup-node identity, focus preservation, resize/bounds and subsequent journey checks remain unchanged.

Non-blocking precision note: `popup.textContent.includes(pointedTitle)` verifies title text inclusion, not exact identity where synthetic names share prefixes (for example91 and910). This is additional coverage beyond the former test, not a regression or reason to block this scoped repair; an exact popup heading/title comparison would support a stronger exact-identity assertion.

`.local/visual122/pr51-c33-firefox.log` was still at startup when inspected. The integration owner's completed original local browser-suite result at8af is distinct from this changed Firefox visual path; neither that report nor this source review certifies C33's focused/full/remote results. This reviewer did not run tests, modify production/test code or authorize merge.

## C33 precision resolution and C35 Keys readiness follow-up

2026-12-02; current HEAD `4849769967dbb0c435d2269008918e921bfa09b8`. The C33 optional precision note is resolved in current source: the test now compares `.map-marker-popup .marker-popup-title` text with `pointedTitle` using exact equality. `tools/hajin-map/src/map/marker-popup.ts:18–19` assigns that class and the exact title text, so prefix-related fixture names cannot satisfy a wrong marker identity. This source confirmation alone makes no new execution claim.

Independently inspected C35's exact uncommitted diff in `tests/browser/keys.mjs:108` and its surrounding journey. No weakened oracle or new blocker found. After native navigation to Hospital Chemical Lab, its static h1 does not establish that the dependent access section has rendered. The added default-timeout wait targets the same required heading subsequently counted, then preserves the original exact count-one assertion. Its default visible state also requires rendered usable content rather than merely permitting a missing/delayed section. A missing heading still fails within the existing timeout, and duplicates still fail strict matching/count checks.

The change adds only this readiness wait. Required-key chain ordering, Bring first/player-report/source context, link activation, subsequent filters, keyboard and layout assertions remain untouched. The integration owner reported the exact-head CI zero-versus-one failure at this boundary; this reviewer did not independently retrieve GitHub job143130409004. `.local/visual122/pr51-c35-engines.log` was at command startup when inspected, so focused/full Firefox/WebKit and new exact-head CI results remain pending in this review. No production/test code was changed and no suite or merge pass is certified by this note.

## C36 retained-map discovery journey follow-up

2026-12-02; HEAD `e19754e975d2aae25a16d623828de7311a7cef07` plus the uncommitted `tests/browser/engines.mjs` repair. Independently inspected the exact diff, surrounding390px journey, sidebar visibility configuration, generated feature-card identity and `.local/visual122/pr51-c36-focused.log` receipt.

No weakened oracle or new requirements blocker found. Native reference-map identity `maps` is intentionally hidden from the compact global sidebar but remains discoverable through All features, as N5 requires. The revised journey reveals the real global All features control, focuses/activates it with Enter, requires arrival at `/features/`, then focuses/activates the real maps feature card with Enter. This tests the approved discovery route rather than navigating directly or substituting the interactive Hajin map. The original native location-list readiness, zero-plotted assertion, screenshot policy and subsequent test owners are unchanged. No timeout, health gate or assertion was removed.

The inspected focused log records Firefox and WebKit real-keyboard directory-to-native-map passes. These are implementation-owner focused receipts, not a full engines-suite pass or independent rerun. The reported remote CI missing-global-maps stack was not independently retrieved here. The integration owner's interrupted Windows Firefox supplement with a repeated headless viewport stall remains incomplete evidence and is not treated as passing. Exact revised-head full/remote verification and merge remain outside this narrow source review; this reviewer made no production/test changes.

## C37 WebKit profile-toolbar overflow repair

2026-12-02; HEAD `8ece636c09202e7c408af0ac864ba5e75beda1ff` plus the uncommitted three-line `src/styles.css` rule and C37 task entry. Independently inspected the exact working diff, existing toolbar grid, actual label/select owners and `.local/visual122/pr51-webkit-overflow-{owners,candidates2}.log` diagnostics.

No supported requirements or fidelity blocker identified in this scoped production repair. The toolbar already uses a constrained `minmax(0,1fr)` grid; permitting its direct label grid item to shrink with `min-inline-size:0` addresses the intrinsic minimum-content contribution at its owning component. It changes neither native select semantics nor visible source labels, clipping/overflow policy, stored state or calculations. The direct-child selector applies consistently to profile-toolbar owners rather than adding a route-specific viewport exception. The existing desktop second column and text sizing remain.

The inspected owner diagnostics reproduce planner document width330 at320px/100% text and654 at200% text, identify the profile-toolbar label as the overflowing owner, and distinguish other sampled routes without overflow. The candidate receipt shows the label-only minimum-size change reducing the sampled390px planner document width to390; select-only alternatives do not solve that case. These candidate diagnostics support the owner/mechanism but are not a passing rerun of every320px/theme/text scenario or the original owner suite.

R2's small-width/enlarged-text requirements motivate this repair. R6 still requires honest route/profile-specific evidence and WebKit's no-capture policy; no WebKit pixels or physical-device result is implied. R7's original independent upgrade-journey assertions are unchanged: the working diff contains only stylesheet/task changes, with no reduced layout, timing, health or security gate. The original WebKit owner-journey rebuild/rerun and exact revised-head CI remain pending in this review. The integration owner's completed Firefox run at8ece is separate evidence, not certification of this new CSS. This reviewer did not execute tests, modify production/test code or authorize merge.

### C37 corrected diagnosis and current repair

This subsection supersedes the preceding candidate assessment. The integration owner reran the original WebKit owner journey and reported the label minimum-size candidate insufficient; it was not accepted verification. The proposed label rule has been removed, `src/styles.css` has no working diff, and the actual current repair is in the existing budgeted `src/ui/responsive-repairs.css`:

`.catalog-context:not([open]) > :not(summary) { display: none; }`

Independently inspected that exact diff and the two catalog-context construction owners in `src/client/catalog-context.mjs` and `src/client/quick-tracker.mjs`. They use native details with a summary followed by existing toolbar/coverage/backup controls. This rule faithfully excludes already-hidden closed disclosure children from layout/scroll contributions while keeping the summary visible. It does not match an open disclosure or alter child values, storage, event handlers or source data. The existing sidebar stylesheet uses the same native closed-details correction. No clipping or gate/assertion change is introduced.

No supported source-level requirements blocker found. The refined reported diagnosis is WebKit scroll-width contribution from native closed descendants, not an accepted label minimum-content fix. The original owner journey/build/audit rerun and exact-head CI remain pending, and prior candidate output must not be recorded as final green evidence. Include real opening, keyboard access to catalog/backup controls and closing at narrow/enlarged text in acceptance evidence; a closed-disclosure width pass alone cannot establish usable open controls. This reviewer did not rerun tests or modify production/test code.

### C37 final actual owner and verified local repair

This final subsection supersedes both earlier C37 candidate diagnoses and their proposed rules. Neither the minimum-size candidate nor the closed-disclosure candidate was accepted after the original owner reruns. Current CSSOM evidence in `.local/visual122/pr51-c37-label-rules.log` shows planner has no catalog-context wrapper and does have the quick-tracker navigation; its label's actual component rule makes it flex. All candidate additions to `src/styles.css` / `src/ui/responsive-repairs.css` have been removed.

Independently inspected the final sole production delta: in `src/ui/quick-tracker.css`'s existing `@media(max-width:700px)` label rule, replace `flex-wrap:wrap` with `display:block`, retaining `flex-basis:100%`. This restores block flow for the label text/native select on mobile, while retaining its semantic label relationship, full-width select, toolbar flex allocation and desktop styling. It introduces no clipping, script/state change or test exception. No supported R2/R6/R7 blocker found in this final scoped repair.

Inspected implementation-owner local receipts:

- `pr51-c37-build4.log`:2280 independent HTML routes plus404 built.
- `pr51-c37-audit4.log`: audit completes; historical CSS423746 bytes and total447173, one byte less than the earlier receipt, with no raised budget.
- `pr51-c37-{webkit,chromium}-owner3.log`: both original independent owner journeys pass, including the unchanged320/390px, light/dark,200%text/reduced-motion no-overflow and functional/state/recovery assertions. WebKit remains no-capture.
- `pr51-c37-controls-final.log`:18 labelled cases pass across Chromium/Firefox/WebKit × planner/inventory/progression ×100/200%text at320px. The checks exercise visible native selection/synthetic profile export, and actual open/close only where such a disclosure exists. This addresses the previous requested open-control evidence without inventing a planner disclosure.

These are inspected implementation-owner receipts, not independent reruns. They establish the final local repair's evidence separately from the failed candidates. The final CSS has not yet been certified by exact revised-head remote CI in this review; earlier green checks on8ece do not substitute for that. No production/test code was changed by this reviewer and no merge is authorized.

## C38 chapter/objective navigation sequencing

2026-12-02; HEAD `7225f27cb039b18ddffd54f21d7f6b434f11be61` plus the uncommitted `tests/browser/mission-chapter-links.mjs` readiness repair. Independently inspected the exact diff, surrounding original29-link/editor/save/reload journey and `.local/visual122/pr51-c38-mission-links.log`.

No weakened oracle or new requirements blocker found. The test now waits for each exact chapter pathname after native chapter-link activation, before reading its heading or activating the chapter's Gear Up link. It then waits for the exact objective pathname before retaining the original URL/editor-identity assertions. This prevents a still-in-flight chapter navigation or a same-named link on the prior document from satisfying the next step. It adds neither alternate acceptable destinations nor direct navigation/forced activation, sleeps, increased timeouts or dropped assertions. Both chapter sets and the original exact objective author target, pack/intent, notes/layout save/reload and error checks remain.

The integration owner reported remote WebKit chapter-versus-objective mismatch at this sequencing boundary; this reviewer did not independently retrieve GitHub job143181066393. The inspected focused log currently records Chromium's original29-link/editor journey passing; Firefox/WebKit were still pending when inspected. The repair's exact waits continue to fail wrong/missing navigation under existing default budgets. Full three-engine and revised-head CI outcomes remain execution gates, not passes inferred from this source review. No production/test changes or merge authorization were made by this reviewer.

## C39 parallel visual/navigation acceptance ownership

2026-12-02; HEAD `939f80c5b0965936e16406c3bed43b08f10ffa35` plus the uncommitted workflow/gate/contract-test/documentation changes. Independently inspected `.github/workflows/quality.yml`, `scripts/ci-suite-gate.mjs`, `tests/runtime/ci-quality-contract.test.mjs` and the C39 task/docs diff.

No supported coverage-loss or gate-weakening finding identified. All nine additive visual/navigation commands move verbatim to a separate Ubuntu/Windows acceptance matrix. Required build/map-build, root browser installation and tool-package browser-version installation accompany that owner. The original browser suite retains measured scale, contributor workflows, full browser, reliability and content-touch commands. Both jobs retain45-minute limits; no original command/assertion or timeout is removed or raised. The split changes scheduling and ownership, not test scope.

Visual transition evidence retains the explicit synthetic directory/file allowlist, hidden-file opt-in, always-run upload,14-day retention and tool-menu JSON. Test-results uploads remain with the baseline browser owner and are added for the new visual owner under distinct artifact names. This preserves collected evidence paths without broadening to arbitrary local/private artifacts. A cancelled job may still leave incomplete uploads; fail-closed acceptance must not treat missing execution evidence as success.

The existing runtime-check aggregate keeps its required names and always-run behavior while adding visual-navigation-acceptance to needs. Its script requires exactly all four expected dependency keys and success for each; failures/cancellations/skips/pending/null, missing or extra keys cannot pass. The matrix jobs remain two-OS with fail-fast disabled. Thus a separate visual job is still required for acceptance rather than becoming an optional detached workflow.

Independently ran `node --test tests/runtime/ci-quality-contract.test.mjs`:2 passed,0 failed,0 skipped. These meaningful negative/result and workflow ownership checks verify the inspected contracts, not remote job completion or capacity. The integration owner reported a Windows timeout during final content-touch after earlier browser/reliability passes; this reviewer did not independently retrieve GitHub job143186252161. Other reported runner stalls/internal errors remain failed/incomplete evidence, not waived product checks. New exact-head CI, both OS matrices, all four suite results and final merge remain pending; this review authorizes no commit or merge.

## C40 native Armory navigation readiness

2026-12-02; HEAD `939f80c5b0965936e16406c3bed43b08f10ffa35` plus the uncommitted three destination waits in `tests/browser/armory.mjs`. Independently inspected the exact diff and original48-case resize/theme/text loop, plus the implementation-owner bounded red, load-probe, isolation and current green receipts.

No weakened oracle or new requirements blocker found. Each added wait requires the exact native destination pathname after a real weapon/source-record/no-JavaScript link click, using the existing default load completion and timeout. Existing URL/content assertions remain; the native link journey is not replaced by goto. The resize loop still makes every original48 setViewportSize call and checks every original route/width/theme/text profile, including the initial real1280→320 transition. There is no no-op resize shim, skipped dimension, timeout enlargement, fixture weakening or changed product code.

`pr51-viewport-red-probe.log` records the first real resize from the item page stalling for30seconds before the bounded diagnostic closes its page. `pr51-viewport-load-probe.log` records that same first transition completing and the unchanged48-layout Firefox journey passing when navigation is first settled. `pr51-c40-isolation.log` records fully loaded baseline/no-JavaScript/no-navigation/no-sidebar-CSS/no-item-JavaScript variants resizing successfully. These observations support a navigation-readiness precondition for the test; they do not independently establish a universal browser-engine defect or certify unrelated resize behavior.

The inspected `pr51-c40-armory-green.log` currently records Chromium and Firefox original48-layout/native/no-JavaScript/strict-health passes. WebKit completion was still pending in that receipt. This reviewer did not rerun those journeys; all-three-engine completion, exact revised-head remote CI and overall acceptance remain execution gates. No production/test code or active feature selection was changed by this reviewer, and no commit/merge is authorized.
