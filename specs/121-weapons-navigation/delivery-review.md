# Independent delivery review — 2026-12-01

Reviewer: review_delivery_121, read-only integration/publication review; this file is reviewer-owned. Base/HEAD at review: fcdd399c5bf7b3bc58a9b78a3b22269123a53c62, with intended uncommitted118planning/119implementation/120implementation/121implementation and user-task documentation. Existing individual feature reviews remain the authorities for their exact implementation scopes; this review does not replace them.

## Standards findings

The incremental quality.yml changes add only missing preparation: browser-acceptance already installs map dependencies and now builds the map bundle; browser-engines now installs map dependencies and builds the bundle before the shared sidebar tests. Those tests actually exercise unified map routes, and separate map jobs do not share build artifacts. No test assertion, job, timeout, budget or required-check gate was removed or enlarged. Source-update scripts/manager and player storage remain unaffected by these delivery changes.

Reviewed intended new public specs, source and user-task files for accidental account identifiers, email/session credentials or private backup data. No matching private account/token pattern found in the bounded scan. Feature118 is consistently labelled planning/deferred, with unchecked implementation/admission tasks and no claimed decoder/image delivery. No artwork binaries or content-provider captures are among the intended new files. .local and .playwright-mcp are local diagnostics/private artifacts and must be excluded from staging/publication; a final staged-path inspection is still required.

Existing quick-tracker fixture changes retain unique inventory identity limits, explicitly verify mirrored inputs, exercise current sidebar navigation, and replace retired acquisition coverage with the stronger current unified weapon workflow. Prior feature120 review records their actual receipts; no new weakening found in this bounded inspection.

## Spec and verification findings

The first complete local browser run failed at tests/browser/gunsmith.mjs:33: its weapon-selection expectation inherited the old directory #reference state, while the approved directory now opens the dedicated weapon at #acquisition. The log shows real navigation to /armory/han-86/#acquisition. The fixture should open the dedicated Stats & info tab explicitly and retain its original reference/attachment/filter assertions. This is not yet a passing full browser run. Full runtime and Python runs remain active at this checkpoint.

## Publication checklist

- [x] Incremental CI prerequisites reviewed without weakening gates.
- [x] Prior implementation review scopes and deferred118 status distinguished.
- [x] Intended public new files inspected for bounded private-data/asset risks.
- [ ] Full local test receipts and any fixture repairs reviewed.
- [x] Staged paths exclude .local, .playwright-mcp, backups and private screenshots.
- [ ] Actual PR/head check results reviewed before merge; exact merged-main result reported separately.

Current verdict: no standards blocker found in the CI preparation or intended public-file scope. Publication acceptance remains pending actual test completion and staged/remote checks. This reviewer does not approve a missing or unexecuted check, change repository settings, or perform Git/publication operations.

## Staged snapshot inspection

Inspected all125 staged paths and their actual index contents through git show :path. No private runtime/build/test-output directory, .local, .playwright-mcp, image/archive binary or private account/email/session/token pattern was found in the bounded scan. Original local diagnostics remain outside the index. This inspection covers that staged snapshot only; additional staged changes require their own review.

## Full-suite fixture convergence review

Reviewed the delivery repairs after initial commit377e583. The gunsmith keyboard journey now opens the real weapon acquisition destination, then explicitly opens Stats & info while retaining its reference/attachment/filter assertions. Its directory layout matrix now waits for the mounted directory and asserts zero visible selected-weapon panels, while dedicated routes still require visible enhanced attachment filters; all128 layout assertions remain. The delayed/bad-artwork cases now exercise Han86 and M4, two actual weapon models, rather than expecting artwork on an intentionally image-free directory; the original early-error/fallback assertions remain.

The workbench journey performs the generic comparison on the hub, then enters Han86 before creating any private drafts, preserving subsequent build/acquisition/attachment semantics without discarding a test draft. The native armory check scrolls the actual #weapon-intel section before retaining the original Official launch sheet assertion; it does not enable JavaScript or drop source-content coverage. No new standards blocker found in these repairs. They still require successful full-suite execution; the latest ongoing run is not a passing receipt.

## Workspace-control integration review

Inspected tests/browser/workspace-controls.mjs and all current wrapping call sites. The helper waits for actual sidebar/mobile readiness, opens the real native drawer when necessary, opens the target's actual ancestor disclosures through their summaries, executes the original test operation, and restores only disclosures/drawer it opened. It uses no force click, direct open-attribute assignment or player/preferences-storage mutation. All current operations are non-navigation theme operations, so restoration runs against the same page. Legacy header controls retain their original direct path. Original click/keyboard-focus and resulting theme/content assertions remain inside or after their callbacks.

The compact-UI matrix retains original content overflow, heading and legacy dropdown checks. Its new sidebar branch checks the real Camos link, viewport bounds and44px target, and mobile Escape/drawer closure/focus return; reduced-motion checks target the current root link. The Studio skip-link predecessor now uses the actual sidebar launcher and retains the original visible-focus assertion. No fixture bypass or source behavior change found in these updates. Measured-scale Chromium success is a scoped executed receipt, not a substitute for the remaining full browser/CI jobs.

Inspected the completed full runtime log:1294 tests passed,0 failed/skipped/cancelled,613344ms. Remaining map-authoring coordinate and card-reflow failures are still under diagnosis; collecting actual coordinates/geometry without relaxing tolerances is appropriate. Neither failure is certified as a fixture issue or accepted as passing by this review.

The subsequent sidebar-runner404 handling distinguishes the intentionally guide-only test server from the owned unified server and retains the latter's mandatory fresh-map-bundle assertion. Card-reflow now applies the intended font before the existing two-frame layout settlement and retains its original overflow/overlap limits. Both are bounded fixture lifecycle repairs. The map-authoring test now reads fresh image geometry, waits for sidebar startup and zooms the actual image to improve screen-to-map mouse precision while retaining the original less-than-three-map-unit assertion; its final execution remains pending, and the stated half-pixel assumption must not replace actual coordinate evidence.

## Responsive-inset repair design gate

The later Studio/card reproduction identifies an actual product issue, not only fixture settlement: viewport390 with200% text retained an inline desktop448px body inset, producing main-left472 and document scroll-width710 until the asynchronous matchMedia listener ran. Approved the bounded plan to keep the inline padding bound to a CSS inset variable, use existing collapsed state for width/rail values, and let the later mobile media rule synchronously resolve that inset to zero. Its mobile selector must have equal or higher specificity than the desktop collapsed selector, for both collapsed states. The existing collapse/storage owner, old inline-padding restoration and drawer behavior remain authoritative.

This design approval is not post-fix acceptance. Require the actual390/200% reflow regression for both collapse states, unchanged120stylesheet12k cap, and the existing matched map geometry/performance admission: moving a custom property on html may affect inherited style invalidation, so matching final geometry alone does not certify the previous operation cost. The proposed1600px minimum map-image precision also retains the original three-map-unit bound with a full-pixel screen-rounding margin; its actual center assertion still has to pass.

Reviewed the actual inset implementation: the mobile ready+collapsed selector has equal specificity and comes later, inline padding is always the CSS variable, and original padding restoration is unchanged. New inset regression performs native viewport resizes without waiting for sidebar matchMedia state or padding success. An independent disposable WebKit probe ran eight1440→390 cycles against the live rebuilt site: all samples reported innerWidth390/scrollWidth390/body-padding0/root-inset0/media-querytrue, including six where sidebarMobile was still false. This directly supports CSS response independent of the JS listener in that scoped probe. The full sidebar run still had a WebKit immediate-read failure, so it remains pending rather than being overriden by the probe. Record geometry before computed padding if WebKit's lazy viewport/style update boundary proves relevant; do not wait for the expected padding merely to make the assertion pass.

## Responsive repair closure

The final inset regression reads actual viewport/document geometry before cached computed padding; it still performs no matchMedia-handler/frame/padding-success wait. The previous fixed inline padding would remain wrong after that geometry flush, so this preserves the failing behavior boundary. Inspected actual final sidebar.log: all three engines pass immediate390px inset/reflow at100%/200% text, both collapse states and repeated transitions, followed by the complete sidebar/adverse and twelve-route geometry suite. The specific production inset defect is closed within this executed scope.

Independently recomputed each recorded map-performance gate from the latest three engine geometry JSON receipts, including all three before/after projection and rectangle pairs per direction. All pairs are identical. Main-map candidate maxima collapse/expand: Chromium195.2/187.3ms, Firefox394/423ms, WebKit1247/1233ms. WebKit matched reference maxima1073/1036ms give ratios1.162/1.190, within the retained1.2 comparison and2000ms hard cap. Other maps remain under the unchanged466ms fast-operation admission; their faster reference ratios are not misrepresented as all under1.2. Largest synchronous menu work is9ms. This is measured local headless behavior, not an instant-paint or device-performance claim.

UI audit receipt now totals440723CSS bytes, including120sheet10816<=12000 and unchanged historical423747. The260byte product repair does not alter existing caps. Reviewed navigation-directory native drawer keyboard open/close in place of retired More, reader-flow current Maps link in place of retired More label, and sitewide Workspace native drawer access; original geometry, focus/theme and content assertions remain. Source/targeted responsive-performance gates are closed; full browser/map-authoring and remote CI gates remain separate pending evidence.

## T11 source and coverage review

Reviewed the subsequent two bounded production repairs. The Boss checklist link restores the exact previous renderer's legacy map/help window-target condition, including presentation resolution and noopener/noreferrer. It preserves the established separate-window/private-map-draft behavior rather than changing the popup expectation to accept same-window navigation. The recorded new runtime assertion failed before this repair. Independently reran current weapons-directory and sidebar-navigation runtime files after the source repair:12 passed,0 failed/skipped/cancelled.

Orders now calls the existing loader once at mount if its server-rendered root is already open. The loader sets its loaded guard before awaiting, and retains catalog-observer epoch invalidation, disposal and bounded same-origin public fetch validation. Thus the initialization covers a native toggle event fired before listener registration without adding a second loader or bypassing catalog acceptance. Queued toggle and initial-open calls cannot duplicate chapter append under the existing guard. Actual chapter-page reproduction, rather than a catalog-href mutation, motivated the repair.

Reviewed replacement Orders coverage: actual24Hajin/5X01 links and chapter-reader destinations, accepted catalog changes, zero invented demo chapters, filtering and real mobile drawer navigation. The companion check inspects one finite generated link rather than recursively cloning a fake More menu. The old-navigation branch remains available. The shared revealNavigationTarget helper and map CJS equivalent locate hidden targets but then open real native disclosures/drawers before ordinary keyboard/click actions; includeHidden affects lookup only. Dirty-draft dialogs, popup target, no-JS, axe and camera/draft assertions remain. No source or coverage blocker found at this point; completed guide/map builds and actual post-repair Orders/map/full-browser receipts remain required.

## T11 final source gate

Reviewed the browser-safe override guard in renderMainNavigation after the focused companion renderer exposed process being undefined. Node still reads the same process.env flags; a real browser without process uses the default sidebar, with no new global stub or behavior override. Inspected post-build focused Orders/ConnectedLayouts receipts: actual24/5 chapter routing, accepted catalog/demo-zero/filter/mobile/finite companion link and54 route/viewport plus keyboard/reduced-motion checks pass. Affected navigation runtime receipt is15/15 passed. No source blocker remains for these three bounded convergence fixes.

The reveal helper now opens the actual responsive drawer before waiting for a role-based target to attach, so hidden-mobile role lookup is not mistaken for a missing link. It still clicks actual native summaries and ordinary targets; no forced hidden interaction is introduced. The optional map --navigation-only runner flag prints explicit navigation-only scope and retains the unchanged no-argument full-suite path and outer cleanup. Its actual focused map navigation receipt passes popup/camera/draft/no-JS/axe/200% checks. It does not certify the separately incomplete full map/browser suites. Final current-head CI and full acceptance receipts remain required before merge; older failing-head results cannot satisfy that gate.
