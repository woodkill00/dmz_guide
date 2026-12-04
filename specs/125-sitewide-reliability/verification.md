# Feature 125 delivery evidence

## Post-merge focus repair — T095–T096

Baseline `a116d2f`; branch `fix/125-boss-detail-focus`; active feature125. Main's WebKit map job145260458665failed at the boss-detail dirty-Back URL assertion. The original local case also failed (`125-main-checklist-repeats.log`). An event-only trace captured textarea focus followed by heading focus before input (`125-main-checklist-focus-trace.log`); a controlled delayed-frame/keyboard test reproduces empty notes against old source (`125-main-boss-focus-red.log`).

The deferred focus callback now preserves a connected editor only in the selected boss detail. Default autofocus, callback cancellation, history, dirty-navigation and persistence guards remain. Controlled tests pass all3engines (`125-main-boss-focus-green.log`), the original WebKit failure fixture passes5unchanged repeats (`125-main-checklist-green.log`), and full map-engine/accessibility acceptance passes Chromium/Firefox/WebKit (`125-boss-repair-map-engines.log`). TypeScript and315unit tests pass (`125-main-boss-focus-types.log`, `125-main-boss-focus-unit.log`); unified build passes (`125-main-boss-focus-build.log`). Formatting, UI audit, repository validation and independent read-only review pass. The existing owner service reports guide/maps ready; no real owner profile was accessed.

The repair's PR and subsequent main workflows must pass before delivery is complete; their hosted outcomes belong to the PR checks/evidence. Local completion of T095–T096 records implementation, verification and preparation, not an unexecuted hosted result. No test assertion, error check, deadline or job cap was weakened. The separate raw rapid-WebKit cancellation diagnostic remains qualified above/below.

## Subsequent hosted convergence — T094

Personal-goal setup now uses the same-origin static feature directory for synthetic storage seeding, avoiding unrelated Home dashboard reads. No Home assertion was removed; dedicated Home coverage and all actual goal/search/activity/health/layout/privacy/error checks remain. All3engine journeys pass (`125-ci-goals-seed-green.log`), and8WebKit repetitions pass (`125-ci-goals-webkit-repeats.log`). Formatting/repository checks and independent source review pass. No product code, assertion, deadline or error filter changed. All94tasks are implemented; fresh exact-head hosted acceptance remains required. Raw rapid-WebKit diagnostics remain separately qualified evidence.

## Subsequent hosted convergence — T093

The7fe52b9 map workflow47376822022passes all3jobs, including full Chromium/Firefox/WebKit map-engine/accessibility acceptance; modal diagnostics47376822081also pass. The Windows browser failure was a late generated-zoom-stylesheet ErrorEvent. The local clean-output404reproduction produces the same Event (`125-ci-reader-zoom-red.log`) without proving that was the hosted cause.

The reader test now sets200%root font sizing via CSSOM, retaining its exact computed-body doubling, overflow, metadata, geometry and configured screenshot checks. Full reader journeys pass all3engines with strict health and no generated stylesheet (`125-ci-reader-zoom-green.log`); the focused runner omits screenshot capture while normal CI still captures it. Fourteen affected runtime cases pass (`125-ci-reader-runtime.log`), as do formatting and repository validation. Independent source review accepts the equivalent outcome coverage; no CSP change, error filter or deadline widening was added. All93tasks are implemented; fresh exact-head hosted checks remain the merge gate.

## Subsequent hosted convergence — T091–T092

Controlled schema-decode departure fails against the old owner (`125-ci-catalog-departure-red.log`) and passes in all3engines after owner guards (`125-ci-catalog-departure-green.log`). The rebuilt guide passes40affected runtime cases (`125-ci-catalog-runtime.log`), full three-engine connected/reliability journeys (`125-ci-catalog-connected-settled.log`, `125-ci-catalog-reliability.log`) and strict Home failure/back health (`125-ci-home-lifecycle-green.log`). Map Chromium passes; Firefox/WebKit map checks are still running in `125-ci-map-ready-engines.log` at this pre-commit checkpoint. Formatting, UI audit and repository checks pass. Independent read-only review finds no supported issue in the guards or positive-readiness changes. Exact-head hosted checks remain the merge gate for all92implemented tasks.

The normal positive journeys wait for read completion; separate explicitly interrupted cases and original error assertions remain. This does not resolve every natural rapid-departure diagnostic: the raw WebKit20-repeat probe navigated correctly but reported2pageerrors (`125-ci-webkit-departure-probe.log`); the guarded repeat also reported one (`125-ci-webkit-departure-green.log`, despite that preliminary filename). No engine cause is established and no error filter was added. The private rejection/same-origin-mode experiments do not establish a fix. Keep this limitation separate from passing controlled/settled acceptance. A broader local Firefox confirmation stopped at a missing test stylesheet after a concurrent clean rebuild; it is not full passing evidence (`125-ci-engine-firefox-confirmation.log`). No real owner profile was read or modified.

## Subsequent hosted convergence — T089–T090

Three-engine focused Home failure and real weapon-manager apply/rollback journeys pass (`125-ci-home-manager-focused.log`). The service fixture waits for Home initialization before its actual disclosure click, retaining all original service/transport checks. Windows cleanup retains context/server shutdown and propagated errors, with the existing3-retry/100ms policy used by the neighboring CODMunity fixture. No functional assertion, timeout or job cap was removed or widened. Formatting and repository validation pass; independent read-only source review reports no supported blocker.

The separate hosted Firefox held-summary switch timeout remains cause-unconfirmed. Twelve unchanged isolated repeats pass (`125-ci-home-stale-probe.log`); best-effort failure diagnostics now report catalog/progress/status and rethrow the original error. This does not constitute a product fix or erase the failed hosted receipt. Fresh hosted acceptance is required for all90locally completed tasks, including Windows cleanup and the unchanged map job canceled at its10-minute cap.

## Subsequent hosted convergence — T087–T088

Hosted connected failures showed an empty prior snapshot before the intentional disable fixture. It now establishes owner readiness and a saved query before that transition, without changing its5-second return deadline. Separately, repeated Firefox navigation reproduced an open saved group despite a closed live group; the new stored-state assertion failed against the old owner (`125-ci-context-events-red.log`). Trusted change and edited disclosure-toggle events now save their current allowlisted context. Keyboard selection tests the real trusted-event path; synthetic events remain excluded.

All3engines pass the full reliability, lifecycle, collection and connected suites (`125-ci-context-events-green.log`, `125-ci-context-events-dom.log`, `125-ci-context-events-collection.log`, `125-ci-context-events-connected.log`). Firefox12repeats pass (`125-ci-needed-scope-repeats-green.log`), compared with2passes then failure in the earlier probe (`125-ci-needed-scope-repeats.log`, `125-ci-needed-scope-diagnostic.log`). Fourteen reader-flow runtime cases, rebuilt guide, formatting, UI audit and repository validation pass. Independent source review reports no supported remaining issue. All88tasks are locally complete; fresh exact-head hosted checks remain the merge gate. No real owner profile or deferred recovery/device work was accessed.

## Subsequent hosted convergence — T086

The unchanged local touch/Axe suite reproduced the Home Upgrades label-content-name-mismatch reported by both hosted browser jobs. The visible plural label is now included in that shortcut's accessible name. All3engines pass (`125-ci-touch-green.log`); the failure is retained in `125-ci-touch-red.log`. Guide2425-route and unified-map builds,14reader-flow runtime cases, formatting, UI audit and repository validation pass. Independent read-only source review found no supported issue or test weakening. No Axe exclusions, test deadlines, owner profiles or navigation targets changed. Fresh hosted checks remain the merge gate; this receipt does not assert their outcome.

## Final local acceptance — 2026-12-04

The entire approved FR001–022 software roadmap is implemented and accepted locally on `feature/125-sitewide-reliability`, against baseline `57a623b5cb724d0f4ebff8fe1668ebab1aa2dd21`. This summary supersedes the historical phased checkpoints below. This is the pre-publication local acceptance record; subsequent commit, hosted CI and merge status belong to the feature pull request and its checks. No public launch is claimed.

Delivered: trustworthy source/save/recovery feedback; shared collection demand and retained navigation context; compact Home/tracking views; map overview grouping and bounded route lists; typed personal plan goals, optional private progress search, recorded collection-area suggestions, source health and opt-in activity; and measured CI/maintenance improvements. Existing canonical progress writers and source records retain ownership. No real owner profile was inspected, reset, imported or restored.

| Final check | Executed result | Receipt under ignored `.local/site-review-20261203/` |
| --- | --- | --- |
| Full runtime suite after the final source repair | 1,392 passed; zero failed, cancelled or skipped | `125-final-runtime-final.log` |
| Repository validation | Zero failures; repeated after final documentation edits | `125-final-repository.log`, `125-final-doc-check.log` |
| Python release reproducibility | Stable-source focused rerun passed in593.409seconds with original comparison/deadlines; the preceding85-test run had84passes and one input-race failure | `125-final-reproducibility.log`, `125-python-initial-red.log` |
| Map TypeScript/unit/build | TypeScript passed;315tests passed; unified bundle rebuilt after the last shared source change | `125-final-map-typecheck.log`, `125-final-map-unit.log`, `125-final-assets-map-build.log` |
| Trust, recovery, collection, compact overview and personal workflows | Chromium, Firefox and WebKit passed in disposable synthetic contexts | `125-final-store-adverse.log`, `125-final-source-adverse.log`, `125-final-reliability125-run.log`, `125-final-collection125-run.log`, `125-final-overview125-run.log`, `125-final-goals125-run.log` |
| Disclosure lifecycle, selected map details and weapon dashboard | Three-engine feature/owner acceptance passed | `125-final-dom125-run.log`, `125-final-map125-selection.log`, `125-final-map-display.log`, `125-final-dashboard-weapons.log` |
| Readability and requirement table |84cases per engine,252total; all9columns retained, readable widths and actual keyboard horizontal scrolling; fresh independent320/390px enlarged-text pixel review passed | `125-final-table-metadata.log` |
| Full broad browser command | Passed, including aggregate console/HTTP health, original owner journeys and follow-on plan/review/mission/acquisition/camo/boss workflows | `125-final-browser-chromium.log` |
| Firefox/WebKit measured layouts and contributor/editor workflows | Both selected-engine commands passed for each engine | `125-final-measured-firefox.log`, `125-final-measured-webkit.log`, `125-final-contributor-firefox.log`, `125-final-contributor-webkit.log` |
| Historical performance gate | All38route/viewport DOM comparisons and10navigation samples passed unchanged budgets/baselines with the fixed931-map fixture | `125-final-performance125-run.log` |
| Final clean production build |2,425independent routes plus404; browser test artifacts replaced by clean output | `125-final-clean-production-build.log` |
| Packaging and clean extraction |2,865payload files inventoried; all2,865hashes, native links, exact content and owned runtime verified | `125-final-package.log`, `125-final-verify-release.log` |
| Format, helper integrity, UI and CI syntax/contracts | Passed;12helper inventories valid; changed workflow YAML parses; existing CI/engine coverage contracts retained | `125-final-format.log`, `125-final-skills.log`, `125-final-ui-audit.log`, `125-final-yaml-parse.log`, `125-ci-final-contract.log` |

The earlier reproducibility failure compared independently copied inputs while source edits were in progress; its failure is retained. The stable-source rerun passed without weakening archive equality, build deadlines or package deadlines. This is85tests passing across the original run and the focused repair verification, not a claim that a second complete85-test invocation ran. Later view/asset-allowlist repairs received affected three-engine, broad-browser and final full-runtime verification; the final clean archive also verifies its actual source/output hashes.

Convergence T076–T080 closed the full-run findings: complete Home map accessible name, explicit detailed-marker fixture mode with every931identity checked, the existing0.875rem metadata floor, readable focused-requirement columns, and two missing exact dependencies in the finite local-tool asset allowlist. The latter has red/green real HTTP byte checks, preserved unrelated-file denial,11passing focused runtime cases and real-tool health checks in all3engines (`125-tools-assets-runtime-red.log`, `125-tools-assets-runtime-green.log`, `125-tools-assets-browser.log`). No failed-request assertion, historical budget or source identity assertion was removed.

Independent read-only requirements/source reviews report no supported remaining blocker after repairs. They reviewed source and selected fresh pixels, rather than independently executing every suite. The final feature-only stylesheet is5,493/6,000bytes; historical CSS remains423,746bytes. CI baseline observations are documented in `docs/maintenance125.md`; post-change hosted timings and speed gains remain unmeasured.

Physical Android/TalkBack, owner backup/recovery, item/image/game-fact audits and future public-host/auth/asset approval remain explicitly deferred. Automated software acceptance does not complete those tasks. The local service remains at `http://127.0.0.1:4173/` with unified `/map/` routes.

## Hosted acceptance convergence — 2026-12-04

[PR53](https://github.com/woodkill00/dmz_guide/pull/53) first ran against90ed564. Hosted map and visual suites exposed older fixtures assuming every source record was an individual DOM icon. Their explicit individual-display setup now preserves all original raw counts, exact identities, pointer/popup tests and grid geometry. Grid toggles compare exact visible IDs at the same camera, then restore the original camera before the original complete-count assertion; intentional viewport culling is retained. Separate grouped-mode acceptance is unchanged.

Hosted enlarged-text checks also found the active Quick collect tab overflowing its flex cell under different font metrics. Its scoped wrapping repair retains text size and touch targets. A new accessibility text-spacing fixture reproduced the issue locally, then passed all3engines with actual text-rectangle containment and a nonempty link collection. Feature CSS is now5,604/6,000bytes; budgets are unchanged.

Executed local repair checks: complete standalone `map:test:browser` passes (`125-ci-workspace-green.log`); Chromium and Firefox visual quick suites each pass28/28checks (`125-ci-visual-green.log`, `125-ci-visual-firefox-green.log`); all3engines pass the overview/layout/text-spacing suite (`125-ci-navspacing-green.log`); Chromium measured-scale passes unchanged (`125-ci-measured-chromium.log`). The first hosted Windows measured run timed out waiting for its selected response; that timeout was not reproduced locally and no deadline was widened. Its hosted rerun remains required. Formatting, UI audit and repository validation pass (`125-ci-format.log`, `125-ci-ui-audit.log`, `125-ci-repository.log`). Independent source review accepts T081–T082 without supported test weakening. Hosted CI/merge status remains authoritative in the PR; this section does not mark its earlier failed run green.

## Historical implementation checkpoint — 2026-12-04

Subsequent hosted-convergence T083–T085: WebKit's returned display filter was blank. A controlled three-engine detail/return fixture reproduced a disabled field overwriting its admitted scoped snapshot; the saver now retains that snapshot while disabled, without admitting private fields or weakening catalog/version guards. All3engine DOM and collection journeys pass. A separate intermittent preset-entry failure was traced with a private input-write/click probe: no application write erased the name; text entry immediately after native dialog dismissal missed the intended field. The pointer journey now explicitly waits for closure, clicks the input and asserts its value before saving. Full unchanged connected-workflow assertions pass in all3engines (`125-ci-context-green.log`, `125-ci-context-collection.log`, `125-ci-connected-all-green.log`); this is not a claim about every keyboard-only transition.

The four-worker hosted Windows runtime run missed several original readiness/cleanup bounds. Windows core scheduling now runs the identical full test glob with one worker; Linux/local scheduling, Node/OS coverage, semantic assertions, individual deadlines and45-minute job budget remain. Local isolated readiness38/38 and CI-contract4/4pass (`125-ci-readiness-isolated.log`, `125-ci-quality-contracts.log`). Resource contention remains a scheduling hypothesis until hosted validation; no deadline was widened and no server safety logic changed. Independent source reviews close the supported local repairs. All85implementation/convergence tasks are locally complete; fresh hosted checks remain the merge gate. The earlier Windows selected-response timeout did not recur in the next PR head's measured step.

US5 and maintenance implementations are present. `125-goals-accepted.log` passes Chromium/Firefox/WebKit typed manual/extraction/camo/trait references, reload/canonical-owner parity, optional local search, opt-in history/clear, source health and five-width plan layout. Private search leaves public index data untouched; unavailable/stale/cross-catalog references are unknown. History records at most100 validated metadata receipts after explicit opt-in, outside canonical backups. Sources expose recorded capture/review dates and explicitly unknown live-check state; checks remain in their owner tools.

Independent review found and closed three semantic issues: extraction completion versus ownership, stale plan qualification, and area coverage ranking. Additional convergence keeps mission unlocked distinct from completed and excludes personal goal ID collisions from map objective handoffs. Seven focused runtime cases pass. Four CI/engine contracts pass, preserving all old defaults/aggregates and rejecting invalid selectors. Readiness now waits for the expected Home owner to mount; a controlled readiness regression and existing reader tests pass15cases. CI timing observations, cache/isolation decisions, dependency ownership and prospective hosting gates are in docs/maintenance125.md. No hosted post-change run or speed improvement is claimed.

The first full runtime run passed1389/1390; the Open map accessible-label regression was repaired and its owning suite rerun green. The first Python run passed84/85; its independent-build hash comparison ran while source inputs were being edited. A stable-source rerun is required, without weakening comparison/deadlines. Final full runtime/package/browser acceptance remains open until its receipts are recorded below.

The full historical sweep then exposed Settings285nodes against232baseline and Quick collect4528against3588. Exact bound hidden Settings preview nodes are deferred after hydration and remounted before preview; native fallback and recovery writers remain. Quick collect materializes every typed contributor through100-reference pages on disclosure. A reviewer found a too-small512-reference cap; it now uses the existing20,000-record catalog bound, with reset/disposal and a513-reference regression. `125-dom-accepted.log` passes all three engines, including exact-node handler retention, actual synthetic preview/cancel and keyboard disclosure paging. `125-historical-full-performance.log` passes all38route/viewport comparisons and10navigation samples using unchanged budgets/baselines and the fixed931-map fixture. This closes the earlier affected-map-only limitation; all counts remain source-qualified.

All raw receipts remain ignored under `.local/site-review-20261203/`. The physical Android, owner recovery and data/image/gameplay audits remain deferred. No real owner profile was inspected/reset/imported and no commit/push/merge was performed. T043–T046 remain the final acceptance gate.

Date: 2026-12-03 (Europe/Budapest). Baseline: `57a623b5cb724d0f4ebff8fe1668ebab1aa2dd21`. Branch: `feature/125-sitewide-reliability`. Local uncommitted implementation; no publication or merge performed.

## First checkpoint

Implemented US1 and US2: shared private-folder protection; accurate typed-count save feedback; full-claim proposal verification; explicit source-preview limits; guarded editorial recovery; truthful bundle/module provenance; catalog names, coverage links and explicit browser-storage health controls. Existing owner writers and restore tools remain authoritative.

Also implemented the dashboard fragment repair and part of Needed navigation/search. The latter is not the full US3 collection feature: unified manual-goal allocation and contributor links remain open. Later layout/map, personal-goal, activity and maintenance work remains tracked in tasks.md.

## Executed checks

| Check | Result | Local receipt |
| --- | --- | --- |
| Full runtime suite (`npm test`) | 1,369 passed, zero failed/skipped | `.local/site-review-20261203/125-runtime.log` |
| Focused trust/recovery/provenance/storage runtime tests | 18 passed | `125-targeted-runtime.log` in the same receipt folder |
| Production build | 2,425 routes plus 404 built | `125-final-checkpoint-build.log` |
| Browser recovery storage fixtures | Chromium, Firefox, WebKit passed | `125-quality-store-browser.log` |
| Source delayed-hash/stale/denied regressions | Chromium, Firefox, WebKit passed | `125-source-browser.log` |
| Visible UI journeys before final dependent-category repair | Chromium, Firefox, WebKit passed | `125-ui-browser.log` |
| Final combined browser command after dependent-category repair | Passed: Chromium, Firefox, WebKit | `125-checkpoint-browser.log` |
| Shared formatting | Passed after final fixture addition | `125-format-check.log` |
| Agent helper structure | Valid: 12 helpers; not a behavioral pilot certification | `125-skills-check.log` |

The full runtime suite preceded the final Needed owner-only category fix. That fix has a red browser reproduction (`125-needed-dependent-red.log`) using the explicitly fictional training catalog, followed by a rebuilt site and a final affected three-engine browser run. No runtime fixture or assertion was removed to obtain a pass.

Browser coverage includes visible draft/save feedback, quota and stale-count retention, source candidate identity under delayed hashing, stale/denied review decisions, corrupt/empty legacy editorial records, mandatory complete recovery export, cancelled and confirmed replacement, quota rollback, stale recovery rejection, unsupported structured values staying read-only, Needed detail-return/reload/filter/group state, dashboard section expansion/focus, unknown imported-file provenance, current-origin restore links, and explicit-only persistence requests. Phone screenshots are generated under ignored `test-results/reliability125`.

All browser work used disposable synthetic contexts and owned test servers. No owner browser was inspected, reset, imported or restored. This is software verification; deferred physical Android, owner recovery exercises, item/picture audits and game-data validation remain deferred.

## Independent review and convergence

Read-only planning review found no unresolved supported critical/high planning blocker after artifact repairs. Implementation reviewers identified stale candidate-digest publication, exhausted revision acceptance, empty-string legacy corruption and scope-dependent category restoration. Repairs have explicit fixtures and append-only convergence tasks. Bounded re-reviews report no remaining supported findings in the inspected checkpoint. They do not approve unimplemented roadmap phases or waive the historical map DOM gate.

## Historical phase queue (superseded by final acceptance above)

- Complete Needed restoration matrix and typed contributor links; shared collection allocation and cross-page parity.
- Compact Home/tracking layouts and weapon summaries; map display grouping, controller separation and existing DOM gate.
- Plan goal references, progress-aware search, known collection areas, source health and opt-in activity receipts.
- CI timing/cancellation/cache/engine work, screenshot readiness, maintenance documentation and final whole-feature review.

Feature-wide T043–T046 remain open. Checkpoint completion is not full-feature completion and does not imply commit, push or merge.


## Collection checkpoint (US3)

Implemented optional Upgrades + missions + Want to build scope in Needed, Quick collect and Home. It uses the existing additional-target semantics and a common recipe-demand graph, with explicit excluded goal sources and carried-only X01 recipes. Default scopes and canonical profile/export schemas are unchanged. Contributor links use IDs, both Needed lists share search matching and print-input counts are explicit. The Add found handoff is visible and retains the selected catalog/scope. Same-catalog scope changes retain in-memory found-amount drafts; return-context storage still contains display controls only.

Executed checks: 50 focused/compatibility runtime tests passed (`125-collection-runtime.log`); full suite1,378passed/0failed/0skipped (`125-collection-full-runtime.log`); build2,425routes+404 (`125-collection-release-build.log`); final collection journey passed Chromium/Firefox/WebKit (`125-collection-accepted-browser.log`). Browser acceptance includes page2/group/position restoration, recipe detail/back, known/unavailable target coverage notices, quantity parity after adding1, actual Inventory stock3 and Needed/dashboard missing7, scope-switch draft retention and absence of quantities in sessionStorage. Screenshots include readable390px viewport captures. Prior trust/recovery browser journeys also passed all3engines (`125-prior-checkpoint-compat.log`). Full runtime preceded final view-only draft/count-label repairs; their affected browser journeys and build were rerun afterward.

Read-only domain review found no supported blocking arithmetic/writer issue and confirmed intermediate-target semantics are conservative, not globally optimal. Independent UI review found no additional supported interaction issue after draft repair. Reviewers inspected source/evidence, not the owner browser, and did not independently rerun every suite. Later full-feature review remains open.


## Home and shared-layout checkpoint (US4 partial)

Home now has one six-action daily row, closed secondary references, and an eight-pending-weapon preview with Show more/less, class/name search and the canonical full-workspace link. Completed search matches are revealed in their native dropdowns; clearing search restores previous disclosure states. Existing controls/writers and progress semantics remain intact.

Executed:25focused runtime checks passed (`125-layout-runtime.log`); final compact/layout journeys passed Chromium/Firefox/WebKit (`125-layout-accepted-browser.log`) across five pages, five widths, two themes and200%text:150layout combinations plus functional search/focus checks. The existing full-roster weapon suite passed all3engines after explicitly expanding the preview, preserving9types/35cards and its mutation/quota/CAS/retry/resume checks (`125-overview-weapons-final.log`). New regression fixtures reproduce and then verify displayed-class searching and hidden-button focus fallback. No old assertions or layouts were removed.

Shared stylesheet is4178bytes under its6000-byte feature budget. `ui:audit` retains historicalBytes423746, adds feature-specific bytes separately, reports44stylesheets/2426routes and passes unchanged historical rules (`125-layout-audit.log`). Format check passed. Build generated2425routes+404 (`125-layout-accepted-build.log`). Inventory's first row is760px in the390×844 anonymous software fixture, versus838px in the original review; its first quantity field begins810px (`125-inventory-compact-position.log`). This is a software geometry comparison, not physical Android acceptance.

Independent read-only review found two overview defects; both were repaired and closed by bounded source re-review. Reviewers did not independently execute all browser checks. WebKit native select/form overflow and narrow-container Needed/Quick collect overflow were found by the retained regressions and fixed at their component boundaries; no global body clipping or relaxed threshold was introduced. Mobile Inventory's final grid needed matching the existing sidebar-ready selector specificity; a first-row regression now covers the actual outcome.

This checkpoint completes T025/T026, not map rendering/controller/performance work. T027–T030 and all later goal/search/maintenance/final-acceptance tasks remain open. The full1378-test run recorded above preceded these new Home/layout changes; affected new and existing runtime/browser suites were executed afterward. A final full-feature run is still required by T043–T046.

## US4 map checkpoint — T027–T030 and T061–T065

New map display-projection/marker-display/display-mode/display-group modules integrate into the existing source and workspace owners. Selected/open/route points stay individual; private/reviewed edits and Density/favorite overlays retain their owners. Safe/Loot candidate-list and candidate-window controllers page40 rows without changing data or routes. No-JavaScript shells link to the public catalog, explicitly excluding private points/current source captures. Shared header styles repair Firefox enlarged-text overflow.

Receipts under ignored `.local/site-review-20261203/`:

- `125-map-unit.log`:315 map tests passed, no failures/skips, including four projection and two candidate-window cases. `125-map-typecheck.log` passed; `125-map-unified-build.log` passed with the inherited large-chunk advisory, without raised limits.
- `125-map-accepted.log`:final `npm run test:map125` exited0. Chromium/Firefox/WebKit verify141-candidate paging/search/focused-node retention/disposal; grouping/floors/route pins/masked pins/selection/capture-reset/masks/disposal; real main-map keyboard reveal and popup retention through mode/zoom. Standalone JavaScript-disabled fallback returns302 through the actual service handler to the exact catalog query, without following to the guide.
- The same aggregate uses the real optional modern variant for five widths320/390/768/1024/1440 × both themes ×100/200% text in all three engines: selected detail stays visible without page overflow/errors. JavaScript-disabled unified shells expose catalog navigation. Screenshots in `test-results/reliability125/`; Chromium legacy/modern selected views were visually inspected. This is software evidence, not Android acceptance.
- Six affected-route DOM comparisons retain original historical ratio1.2:fixed931-source fixture gives Hajin883/1075nodes at390/1440 against4862, Safe Run775against958 and Loot Run1067against1270. All931 IDs are compared exactly and all141/160 candidates remain available. The entire older38-route sweep/navigation timing gate was not rerun at this checkpoint.
- `125-menu-regression.log`:three engines pass combined/source masks, stationary/edge popup, panning and narrow/enlarged layouts. `125-safe-run-regression.log`:three engines pass route reorder/keyboard/drag/limits, access links, worker failures/races and responsive/axe checks. Its65th-candidate check now opens the pager before the unchanged64-stop assertion. `125-loot-run-regression.log`:existing Loot Run suite passed. `125-field-workflows.log`:three engines pass key scrolling/resizing/state and authoritative waypoint actions.
- `125-map-modern-overflow.log` reproduces Firefox1024px/200%1081px width; `125-map-modern-overflow-green.log` and final aggregate pass. `125-nojs-route-red.log` reproduces404; final aggregate passes302. Early duplicate-Leaflet/hidden legacy button/transformed-modern fixture failures were corrected harness issues; old assertions remain.
- `125-map-ui-audit.log`:historical CSS423746bytes unchanged, feature CSS4566/6000bytes. `125-map-css-budget.log` passes. `125-map-format-check.log` and `git diff --check` pass; line-ending notices only.

Independent read-only review found one medium standalone fallback URL defect, repaired and closed by re-review; a stale-pin suggestion was also fixed/tested. Reviewers did not independently execute every browser check. No real owner profile or deferred recovery/device task was accessed. T031–T046 remain open: personal goals/search/areas/health/activity, maintenance and final whole-feature acceptance. No commit/push/merge performed.
