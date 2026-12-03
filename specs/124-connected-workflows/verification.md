# Verification — 2026-12-03

Implementation is on `feature/124-connected-workflows`, preserving the dirty feature123 integration base documented in integration-base.md. No commit, push, merge or deployment is claimed.

## Requirement trace

| Requirement | Owning implementation | Tasks / evidence |
| --- | --- | --- |
| FR001–002 observations/unlocks | domain/trait-progress, field-reference-state; client/reference-workspace, trait-tree, field-reference | T004,T006–008; runtime and actual browser save/reload/export-preview-restore, duplicate/category/unavailable-ID, stale-save and corrupt/future guards |
| FR003 connectors | domain/trait-tree; ui/trait-tree; client/trait-tree | T008; selected adjacent connector assertion, named/observed nodes, unknown facts retained |
| FR004 comparisons | domain/trait-comparison; client/reference-workspace | T005,T009; current/saved differences, effects, partial point costs and validation version |
| FR005 presets | field-reference-state; reference-workspace | T005–006,T009; purpose/save/reuse as unsaved copy, old state/accepted hash compatibility |
| FR006 next actions | ui/dashboard-page; client/quick-collect | T010; exact item/shared-build focus, no navigation-side stock changes, explicit found action changes existing stock |
| FR007 details | client/information-dialog, trait-tree, collection; ui/connected-workflows.css; map entry CSS imports | T011; delayed success/failure and early reopen recovery, Escape/outside/hover/keyboard/wheel; transactional controls retain existing owner |
| FR008 return context | client/return-context, field-reference; ui/track-items-page | T012,T017–019; reference/Track/inventory filters, disabled controls, explicit Back and four-second cold readiness; no quantity fields persisted |
| FR009 quality audit | domain/reference-completeness; ui/reference-changes-page; client/reference-changes | T013; missing/conflicting/reported/catalog-marked-verified filters, exact edit links, local/public media distinction |
| FR010 regression and delivery | runtime/browser tests, quality workflow, docs/field-reference.md | T014–019; evidence and limits below |

## Executed checks

Local receipts are intentionally ignored under `.local/feature124/`; source tests and this evidence are reviewable repository artifacts.

- Production guide build succeeded: 2,425 routes plus 404 (`final-build.log`). Production map build succeeded (`complete-maps.log`).
- 100 affected runtime tests passed, zero failures (`completed-runtime.log`). This includes the new progress/comparison/completeness tests and existing reference/store/backup/navigation/dashboard/collection contracts.
- 309 map unit tests passed (`map-unit.log`). No map selection or data-import algorithm changed in this feature.
- Python repository checks passed (`python-check.log`). UI audit and format/diff checks passed (`ui-final.log`, `format-final.log`, `diff-final.log`). Historical CSS allowance remains 423,746 bytes; no budget increase.
- New production connected workflow passed Chromium and Firefox (`production-accepted.log`) and passed WebKit in isolation (`webkit-production-retry.log`), against the same production build with no development source overlay. Covers observation/unlock/preset/comparison/shared backup, stale-save/recovery, retained unavailable IDs, list return, quality filters, dashboard exact Collect, inventory edits, viewport/themes/zoom, delayed completion dismissal/reopen and cold readiness.
- Informational popup regressions passed all three engines (`popups-final.log`): all 18 named traits on both pages, actual wheel/hover, persistent popup, keyboard/Escape/close/outside and mobile.
- Existing collection/dashboard suites passed all three engines (`existing-workflows.log`), including confirmation/cancel/apply/undo, quota/CAS, layout, BFCache and collection parity.
- Final serial production tree regression passed Chromium, Firefox and WebKit (`trees-serial.log`): layout, keyboard, details, zoom, branches, save/reload/new and unknown slots.

## Analysis and repair cycle

Planning and independent read-only code reviews found and repaired duplicate-policy inconsistency, unavailable-ID restore coverage, deferred save reopening closed dialogs, retained failure drafts, early-reopen status projection, comparison refresh/version, and missing actual tracker filter identifiers. Browser reproductions added fixes for hidden toolbar controls, preset chooser dirty state, inactive-page import rejection, disabled-field return values, a three-second restoration cutoff, and document-blocking personal reference startup. A tree-owned startup marker prevents shared initialization from enabling inert controls.

Interrupted or failed runs were not passes. Two earlier WebKit navigation runs stalled and were stopped only after identifying their owned test process trees. During simultaneous final browser suites, WebKit timed out waiting for a saved-build row in both suites; the isolated connected run passed with original 30-second timeouts. The subsequent serial tree run passed all three engines with unchanged assertions/timeouts. These observations are recorded rather than asserting all attempts were green. No fixture was removed, failure suppressed or performance budget raised.

## Explicit limits

- `sitemap:audit` remains non-green: 7 passed / 45 unavailable legacy or optional-service topology targets (`sitemap-audit.log`, `.local/site-topology-audit/audit.json`). Its topology implementation is unchanged. Actual unified local service main routes and map readiness were checked separately.
- The inherited map DOM performance gate remains tracked in `user-tasks/map-dom-performance.md`; no new passing claim.
- GitHub CI has not run for these uncommitted changes. Workflow coverage is wired, not a claim of remote green status.
- Physical Android and owner backup/recovery exercises remain deferred. All recovery tests used synthetic data in fresh headless contexts; owner browser inventory was not inspected or reset.
- Source game costs, prerequisite rules and unknown records remain qualified; personal observations do not certify game facts. Original local source artwork remains outside public history.

## Pull request status

Live repository lookup found one open PR: [#26](https://github.com/woodkill00/dmz_guide/pull/26), an old feature021 map PR. It was not merged or assumed necessary without comparison. There is no published feature124 PR yet.

Local HTTP verification after the final build: Home, Traits, Trait builds, Source review, Quick collect, Inventory and Track items all returned200 on127.0.0.1:4173. The existing service was not stopped; all test browsers used new anonymous contexts.


## Delivery validation follow-up

Authorized commit/push/merge delivery uses [PR52](https://github.com/woodkill00/dmz_guide/pull/52). This PR carries feature123 and124. Independent fresh read-only release review found no supported blockers in the scoped privacy/state/build/CI review; its additional targeted runtime set passed15tests.

A fresh complete local runtime command executed1,358tests:1,357passed, one stale dashboard preview adjacency assertion failed (`delivery-runtime.log`). T021 retains the outside-control requirement while admitting intentional sibling navigation. The repaired crafting/health set passed19tests (`fixture-repairs.log`); this does not rewrite the earlier full-run result.

Exact-head CI first exposed T020, a health-helper mismatch between generated optional reference-art URLs and its camo-only input validator. A red regression reproduced it; repair admits only exact registry pathnames and preserves all diagnostic/status/method/count guards.15health tests passed; c1dfa1b field-reference CI passed Chromium, Firefox and WebKit. Independent review found no supported issue with this repair.

CI also reproduced the scale fixture's stale expectation of an unfiltered inventory after every reload. FR008 now retains that query intentionally. T021 clears only the measurement context's inventory display key before each sample; all population/sample/timing assertions remain. No player quantities/drafts are cleared. Both fixture repairs received independent read-only review. Final exact-head CI and merge status are maintained in PR52; the historical prepublication statements above are not a current remote-status claim.

PR26's head09431f4 is an ancestor of origin/main (git merge-base --is-ancestor returned0). The obsolete PR was closed without replaying old changes into a stale feature branch.


Final local delivery repairs:20runtime checks passed (`delivery-repairs-final.log`). Complete measured-scale/pagination suites passed Chromium (`measured-final.log`), Firefox and WebKit (`measured-engines-final.log`), retaining original50-row assertions and budgets. The synthetic context reset is limited to actual inventory documents, avoiding storage access in about:blank.

T022 repaired CI test ownership: the skin-cover extraction DOM fixture requires a browser, so it moved unchanged from runtime/reference-images.test.mjs to browser/reference-artwork-source.mjs and is invoked inside each field-reference engine's protected lifecycle. The actual helper passed all three installed engines (`source-dom-final.log`); runtime CI continues without a browser dependency. No assertions or negative cases were removed. Final remote checks are intentionally awaited through PR52 before merge.


Final local convergence receipts: `delivery-runtime-final.log` reports1,358passed/0failed in639.979seconds. `home-return-fixed.log` passes full Home journeys, adverse cases and repeated Back workflows after T024 control-readiness repair. `navigation-three-engine.log` passes the complete connected production workflow in Chromium/Firefox/WebKit, including held background-read cancellation and persisted return. Tree readiness is checked at enabled controls, not merely an earlier validation label. T023 explicitly owns optional Track items reads/timer across departure/return; T024 waits for enabled saved display controls before finalizing context restoration. Error assertions and original timeout/performance limits are unchanged. See PR52 for the final committed-head CI result; no earlier failed attempt is reclassified as passing.
