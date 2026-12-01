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
