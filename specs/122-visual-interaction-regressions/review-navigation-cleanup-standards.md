# Independent navigation cleanup standards review

Reviewer: independent read-only standards reviewer, 2026-12-01. No implementation files changed by this reviewer.

## Fixed review point and scope

- Owning feature: `specs/122-visual-interaction-regressions`, confirmed through `.specify/feature.json`.
- Branch: `feature/122-visual-interaction-regressions`.
- Base and HEAD: `dd47bb3d698fda96233f8f8249b2b34ccbb02c41`; review includes the current uncommitted navigation cleanup and intended new files. Earlier feature122 working changes remain present; this is not a review of every earlier change against that base.
- Requirements: `navigation-simplification.md` N1-N6, tasks C22-C25, including registration of the existing Run plan route as feature94.
- Reviewed implementation paths: `src/ui/sidebar-config.mjs`, `src/domain/sidebar-navigation.mjs`, `src/ui/site-navigation.mjs`, `src/ui/hub-page.mjs`, `src/ui/map-administration-page.mjs` (new), `src/ui/navigation-page.mjs`, `src/ui/site-tools.mjs`, `src/ui/workspace-shell.mjs`, `src/ui/feature-registry.mjs`, `src/ui/sidebar-navigation-view.mjs`, `src/client/navigation.mjs`, `tools/hajin-map/src/tool-links.ts`, and the selector portion of `tools/hajin-map/src/map/field-toolbar.ts`.
- Reviewed checks: `tests/runtime/navigation-simplification.test.mjs` (new), affected navigation runtime checks, and source inspection of `tests/browser/navigation-simplification-run.mjs` (new).

## Standards findings

No supported blocking standards finding in the reviewed scope.

- Sidebar presentation filtering remains separate from raw registry ownership. Unknown/duplicate ownership still fails, and hidden IDs are validated. Existing branch identities remain represented by the raw configuration; the version1 preference schema is unchanged (`src/domain/sidebar-navigation.mjs`).
- Directory cards retain all canonical hidden destinations and move alias names into canonical searchable text. Existing registry identities and URL resolution remain available; the already-shipped `/run-plan/` route becomes consistently discoverable (`src/ui/hub-page.mjs`, `src/ui/feature-registry.mjs`).
- Administration links use existing `featureURL` resolution and escaped output; they are navigation anchors. Client catalog propagation excludes map/service paths and cross-origin destinations (`src/ui/map-administration-page.mjs`, `src/client/navigation.mjs`). No new player-state mutation or storage migration was found in these owners.
- Both compatibility secondary menus apply the visibility policy. Footer save notices, density controls, backups, directory and recent-work hooks remain (`src/ui/site-navigation.mjs`, `src/ui/site-tools.mjs`).
- The map selector uses a native labelled select and explicit button. Values pass through `parseToolTarget` before the existing callback; selection changes alone do not invoke a workflow (`tools/hajin-map/src/map/field-toolbar.ts`).

## Spec observations

No supported implementation mismatch found against the revised N1-N6 in this inspection. The targeted checks verify94owned features,87canonical cards,33registered submenu leaves, all45authored directory tool destinations, historical alias search terms, the requested visible groups and compatibility-menu filtering. These observations do not replace the independent requirements review or remaining browser acceptance.

## Independently executed evidence

Command:

```text
node --test tests/runtime/navigation-simplification.test.mjs tests/runtime/navigation-tools.test.mjs tests/runtime/navigation-directory.test.mjs tests/runtime/navigation-labels.test.mjs tests/runtime/sidebar-navigation.test.mjs
```

Result:27tests passed,0failed,0skipped; exit0. Includes the replacement full-directory tool/privacy assertions, existing navigation/catalog privacy checks, dynamic labels/routes, malformed model rejection, chapter count and destination-bound handoff validation.

## Limitations

This reviewer did not run the full root runtime suite, builds, UI audit, browser suites or visual inspection. Integration-owner reports that guide/map builds and legacy toolbar browser checks passed are context, not independently executed evidence here. Actual dirty-draft workflow survival, all45tool activations, modern toolbar geometry, legacy-ID reload/filter/cross-tab/reset behavior and complete desktop/mobile/enlarged-text acceptance require the integration browser receipts. No publication, merge or release approval is granted by this review.

## Final CI integration spot check

Additional scope: `.github/workflows/quality.yml`, root and map `package.json` commands, both unchanged lockfiles, `tools/hajin-map/tests/tool-menu-browser.mjs`, and retained local integration logs. No remote CI run is claimed.

One supported CI finding: the new `Save visual transition evidence` upload step targets files within `.local` directories but omits `include-hidden-files: true`. The exact pinned upload action defaults that input to false and defines files inside dot-prefixed directories as hidden. Therefore the configured evidence can be omitted, with only a warning because `if-no-files-found` is `warn`. Fix the narrowly enumerated synthetic-evidence upload step to include hidden files, or stage these receipts outside hidden directories. This affects the N1-N6/C25 retained-evidence contract, not observed local product behavior. Sources: [pinned action input](https://github.com/actions/upload-artifact/blob/cf430e030ddbb5b0abf93d22962f4752f3646cd9/action.yml#L40), [pinned hidden-files definition](https://github.com/actions/upload-artifact/blob/cf430e030ddbb5b0abf93d22962f4752f3646cd9/README.md#uploading-hidden-files).

The root cleanup command and map tool wrapper resolve to the intended runners. Map browser installation runs after map dependency installation in `tools/hajin-map`, allowing its pinned Playwright1.64.1 browser versions to coexist with the root Playwright versions. Both lockfiles have no diff. The existing45-minute CI job timeout remains a remote execution limitation, not a demonstrated failure.

Read local integration receipts: `nav-cleanup-tool-enlarged-action.log` records all6variant/engine combinations passing45targets, no mutation requests/domain changes, and mobile200%/Escape; `nav-cleanup-pane-final-browser.log` records3engine pane-preservation passes; `nav-cleanup-original-sidebar3.log` records3engine original hierarchy, profile/privacy, cross-tab, geometry and no-progress-write passes. These are inspected integration-owner receipts, not browser runs performed by this reviewer. Full runtime completion and remote CI remain outside this spot check.

Finding closure: re-read the final workflow after the integration owner's repair. `Save visual transition evidence` now sets `include-hidden-files: true` while retaining only the explicit generated synthetic-test directories and exact map tool JSON path. No broad `.local` inclusion was added. The CI artifact finding is resolved by source inspection; no remaining supported blocking standards finding in this review scope. Remote artifact upload is still unexecuted evidence.

## C27 Help directory follow-up review — 2026-12-02

Read-only source review at HEAD `e1f8ca5f551c339259de14a9c10a56cfa7936308` plus the narrow uncommitted C27 changes. Active feature remains122. Reviewed intended new `src/ui/map-tool-directory.mjs`, Help marker insertion in `tools/hajin-map/help.html`, SSR insertion in `tools/hajin-map/vite.config.mjs`, new runtime assertion in `tests/runtime/navigation-simplification.test.mjs`, and the changed expectation in `tools/hajin-map/scripts/help.browser.cjs`. Only this reviewer-owned report was written.

No supported standards/spec blocker found. The directory renders all authored tool destinations from the existing manifest/registry using generated surface-aware URLs and configured labels. It escapes attribute/text output, uses ordinary navigation links with safe new-tab relationships and takes no private pack/state input. Its native details element starts collapsed and sits within Help content, leaving global menu structure unchanged. Vite inserts its already-resolved standalone/unified URLs after the existing unified rewrite, avoiding a second `/map/` prefix. Unknown registry destinations fail explicitly.

The original Help browser assertion still requires exact equality with the complete authored45-target set and still activates every target. No expected target was removed. Replacing the stale global Icon studio label with the containing Hajin feature identity is justified by the approved compact global menu, while the additional exact `data-ui-tool-target=icons` assertion retains local destination specificity. Existing no-auto-update, draft/storage, invalid-target and no-JS checks remain in the original runner.

Independently executed `node --test tests/runtime/navigation-simplification.test.mjs`:5passed,0failed,0skipped, exit0. The added case verifies exact authored IDs, collapsed details, standalone/unified URLs and no pack parameter. `git diff --check` passed at this review point.

Inspected retained `pr51-map-full-browser.log`: original full-browser failure is the exact Help target-set mismatch. Inspected `pr51-help-green2.log`: focused Help runner reports complete discovery/deep links without automatic updates or state changes, and retained drafts/missing terrain/failed storage/unknown targets/no-JS360px keyboard coverage. These are integration-owner receipts; this reviewer did not launch a browser or rerun the full map suite/build/remote CI. Full exact-head integration remains with the implementation owner; this review grants no merge/publication approval.

## C32 unified prepaint asset follow-up — 2026-12-02

Reviewed HEAD `e56053429f6e0cddcc3086b2c3af2870be242b50` plus the one-line working change in `tools/hajin-map/vite.config.mjs`. Active feature remains122. `tests/browser/run-review.mjs` has no working diff; temporary diagnostic logging is absent from the reviewed change.

No supported source-level standards/spec blocker. The prepaint middleware now matches the same `/map/assets/shell-preferences.js` URL injected into unified documents while retaining `/assets/shell-preferences.js` in standalone mode. Query removal, exact-match routing, JavaScript MIME, finite local file source and build asset emission remain unchanged. The existing unified run-review proxy forwards the full `/map/` pathname to Vite, supporting the diagnosed mismatch before Vite's internal base handling. The repair adds no arbitrary-file endpoint, CSP relaxation, storage write or assertion weakening.

Independently started and closed a disposable unified Vite server, fetched `/map/assets/shell-preferences.js?probe=1`, asserted HTTP200 and `text/javascript` MIME, and parsed the response with `node:vm` Script without executing it: PASS. `git diff --check` also passed. This verifies the repaired asset route and query handling, not the entire browser journey.

At inspection time, `pr51-run-review-green.log` still contained two `Unexpected token '<'` page errors and an assertion failure. That receipt is failed evidence despite its filename. The focused browser rerun was reported in progress; no successful journey/full-map/remote-CI result is claimed here. Final integration closure requires its actual completed receipt. Only this reviewer-owned report was written.

C32 final correction/re-review: the complete repair also moves script insertion from the shared navigation `order: pre` HTML hook to the prepaint plugin's `order: post` hook. The retained response diagnostic identifies `/map/map/assets/shell-preferences.js` returning HTML: fixing middleware alone did not fix Vite's additional base rewrite of the pre-inserted absolute script URL. The final post hook runs after that rewrite and emits the same explicit base-qualified URL for dev/build. The emitted asset remains `assets/shell-preferences.js`; standalone has no base prefix. No working diff remains in the original run-review test.

Independently probed both standalone and unified dev servers: fetched index and Help documents, required exactly one matching script URL (`/assets/...` or `/map/assets/...` respectively), fetched it with HTTP200/JavaScript MIME and parsed the source: all checks passed. Owned probe processes were terminated after the checks. Inspected current unified build index/Help: each contains the single correct `/map/assets/shell-preferences.js` URL, and the emitted asset exists. Existing standalone dist index/Help contain `/assets/shell-preferences.js`; this reviewer did not rebuild standalone. Source inspection supports the same post-hook behavior with empty standalone prefix.

Inspected final `pr51-run-review-green2.log`: original After-run review browser journey PASS. Integration owner reports exit0, unified map build exit0 and10scoped runtime passes; these are owner execution evidence, not commands run by this reviewer. `git diff --check` passed independently. The earlier failed logs remain valid historical failures. No remaining supported blocker in the final narrow repair; broader full-browser/standalone fresh-build/remote-CI execution is not independently claimed by this review.

## C34 browser-package mirror CI repair — 2026-12-02

Read-only review at HEAD `8af73a7b769acb8ba2439ddc9bd9ab9ef9027ef9` plus the proposed local composite `.github/actions/browser-mirror/action.yml` and its placements in `quality.yml`, `local-map.yml` and `focus-diagnostics.yml`. No implementation/workflow change was made by this reviewer.

No supported trust/scope/workflow blocker found. The composite runs only on Linux, after checkout and before existing browser installation. It examines only the two literal Ubuntu source-file paths and substitutes the regional EC2 Ubuntu archive URI with the HTTPS primary Ubuntu archive URI. It does not add repositories, keys, insecure verification flags or package sources, change suites/components/Signed-By, invoke a downloader or execute imported input. Existing browser commands, checks and timeouts remain unchanged; Windows skips the only composite step. This is a bounded ephemeral-runner configuration change, not a local owner-system change.

Independently extracted the exact file regex and ran Python fixtures using `py`: observed EC2 URI replacement, Deb822 and legacy source forms, Signed-By/suite/component preservation, idempotence, and four unchanged security/third-party/foreign-host/wrong-path cases all passed. No `/etc` files were accessed or written by these fixtures. `git diff --check` passed. An initial reviewer concern about doubled regex escapes was a misreading of serialized tool output; the actual file contains correct single escapes and the concern is withdrawn without a source repair.

The reported two25-minute remote installation timeouts are integration-owner diagnostics; this reviewer did not retrieve or run those remote jobs. The mirror substitution plausibly addresses their regional download bottleneck but does not certify future installation speed or exact-head CI success. Repository checks and actual Ubuntu composite/browser installation remain integration-owner execution gates.

C33 related source spot check: the real viewport pointer is re-hit-tested after movement, must identify a labelled synthetic marker, and the opened popup title must exactly equal that marker title. The existing probe and subsequent continuity/focus/resize checks remain. This preserves destination specificity while avoiding locator auto-scroll moving the dense map. Reported Firefox/Chromium28-case quick runs were not independently rerun by this reviewer. No publication/merge/remote-CI approval is granted.

C34 final architecture correction: the earlier composite design conflicts with the existing immutable-action-pin contract in `tests/runtime/ci-quality-contract.test.mjs`; that requirement was missed in the initial review. The final proposal removes the local composite and invokes `bash scripts/ci-browser-mirror.sh` with a Linux condition at the same seven installation sites. The original CI contract test is unchanged. The script additionally requires both `GITHUB_ACTIONS=true` and `RUNNER_OS=Linux` before reaching sudo. These are environment guards against accidental ordinary local invocation, not a cryptographic guarantee about a caller; the workflows explicitly target ephemeral hosted runners.

Re-reviewed the final shell script and three workflow diffs: transformation scope/trust remain as previously reviewed, and the change no longer introduces an unpinned `uses:` entry. All seven installation steps retain their position and original browser command/time budget. Independently ran original CI contract tests:2passed,0failed; `bash -n` and `git diff --check` passed. Independently verified LF-only bytes in the script/three workflows, exact equality of the embedded regex with the previously reviewed transform, and the observed regional URI replacement. No `/etc` writes or browser installation were executed. Integration-owner Python repository/format passes are reported context, not independently rerun here. No outstanding supported blocker in this narrow correction; remote exact-head CI remains required evidence.

C34 observed mirrorlist-owner correction: reviewed HEAD `ac425913858dab950b4f52ee1ff4285b1abf2e61` plus the one-line addition of literal `/etc/apt/apt-mirrors.txt` to the guarded path tuple in `scripts/ci-browser-mirror.sh`. The implementation owner's completed editor-job143136501025 diagnosis reports APT loading that local mirrorlist and then selecting the regional EC2 URI, while the earlier preparation step reported no substitutions. Earlier faster installation therefore did not prove the helper had reached the actual source owner. The completed remote log was not independently fetched by this reviewer.

No supported blocker in the narrow correction. The script now examines the observed indirection file as well as the two original literal source files, without directory scanning, changed regex, extra privileges, new hosts/keys or weaker package verification. The same substitution handles mirrorlist URI lines and retains priority metadata. Guards, browser commands and budgets remain unchanged.

Independently tested the exact embedded regex on a two-regional-URI mirrorlist fixture with distinct priorities plus an unchanged security URI: expected URI-only replacement, priority/newline preservation and idempotence passed. Third-party, foreign-host suffix and wrong-path exclusions passed. Original CI contract tests passed2/2; `bash -n` and `git diff --check` passed. A first fixture command had a local quoting syntax error and was corrected before the successful run; no system-source files were written. This resolves the identified missing-owner path in source/fixture review, but actual Ubuntu preparation output, package installation and exact-head remote CI remain unexecuted by this reviewer.

## C37 profile-toolbar overflow source review — 2026-12-02

Reviewed HEAD `8ece636c09202e7c408af0ac864ba5e75beda1ff` plus the three-line `src/styles.css` rule and C37 task entry. The production diff only adds `.profile-toolbar > label { min-inline-size: 0; }`. The original independent-upgrade journey has no working diff. Only this report was written by the reviewer.

No supported source-level standards/spec blocker. The selector addresses direct grid-item labels in the existing profile toolbar rather than broad page/body overflow. It permits the item to shrink within the existing `minmax(0,1fr)` grid, consistent with descendant selects already having width/max-width100%. It does not hide overflow, alter native options, replace controls, change focus/state/events or introduce data/trust effects. The shared scope also covers catalog pickers on other pages, so their built-CSS responsive checks remain material verification.

Inspected owner diagnostics: `pr51-webkit-overflow-owners.log` isolates the planner main/profile-toolbar label, with the sidebar excluded as cause; `pr51-webkit-overflow-candidates2.log` records the label-only minimum-size candidate reducing the enlarged390px page from654px to390px while select-only/clipping candidates fail. These are diagnostic owner receipts, not browser runs independently performed here. Source inspection confirms the original responsive test still requires real320/390px widths,100/200% root text, both themes, document overflow and visible-control bounds. `git diff --check` passed independently. Build/UI-audit, unchanged original WebKit owner journeys and exact-head CI remain execution gates; no passing result for them is inferred from the live candidate experiment.

C37 revised diagnosis/cascade review: the earlier label-minimum candidate did not pass the original WebKit owner journey and is withdrawn as an insufficient repair. `pr51-c37-cascade.log` shows its computed minimum already0px while overflow remains654px; a transient candidate experiment was not reliable acceptance evidence. The historical `src/styles.css` is now byte-identical to HEAD and its original byte-budget gate is preserved.

Re-reviewed the actual final production diff: only `src/ui/responsive-repairs.css` adds `.catalog-context:not([open]) > :not(summary) { display: none; }`. That existing feature122 stylesheet is imported by `navigation-shell.css`. `mountCatalogContext` creates a native closed details wrapper containing its summary, existing toolbar, optional coverage disclosure and settings link; Quick collect also creates a details wrapper with this class. The rule makes only closed non-summary children absent from layout, matching the existing native disclosure state, without hiding open controls/options or clipping the body/page. Existing `[open]` sizing/scroll rules and all control/state owners remain unchanged. No supported semantic/cascade blocker found in source inspection.

The original independent-upgrade journey and historical stylesheet have no working diff; `git diff --check` passed. Root's rebuilt stylesheet/UI-audit and unchanged WebKit owner journey are still required execution evidence for this revised fix. This reviewer did not run them and does not carry forward a green claim from the rejected minimum-size candidate.

C37 superseding final review: the closed-disclosure theory above is also withdrawn. Actual CSSOM receipt `pr51-c37-label-rules.log` reports no catalog-details ancestor and an existing Quick tracker navigation owner; the effective label rule is the flex container in `src/ui/quick-tracker.css`. Neither prior candidate is final product evidence.

Inspected the final production diff: only the existing mobile `(max-width:700px)` `.quick-tracker .profile-toolbar label` rule changes `flex-wrap:wrap` to `display:block`. Label flex-basis100% and the select's width/flex-basis100% remain. The existing desktop flex rule is untouched. This makes the mobile select participate in normal block flow under its label, avoiding the WebKit nested-flex sizing issue while preserving native select contents, label association, focus and toolbar actions. No clipping, state/write logic or markup change is introduced. `src/styles.css`, `src/ui/responsive-repairs.css` and the original independent owner test have no working diff. No supported source/cascade blocker found; `git diff --check` passed independently.

Inspected final owner receipts: `pr51-c37-webkit-owner3.log` and `pr51-c37-chromium-owner3.log` report the unchanged original independent upgrade journeys passing, including320/390px dark/light actual200% text, focus, recovery and draft assertions. `pr51-c37-controls-final.log` contains18passing three-engine planner/inventory/progression cases at320px and100/200%, exercising native selection, synthetic export and existing disclosure open/close where applicable. `pr51-c37-build4.log` records a successful2280-route build. The integration owner reports UI-audit passing with historical CSS bytes decreasing1 and no budget increase. These are inspected/reported owner executions, not browser/build/audit commands run by this reviewer. Earlier failures/candidates remain retained. Remote exact-head CI is still required; no WebKit pixel capture or merge approval is claimed.
