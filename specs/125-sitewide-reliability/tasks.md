# Tasks: Sitewide reliability and daily workflows

Input: approved full-site review, spec.md, plan.md, research.md, data-model.md, contracts/workflows.md. Base57a623b; active125. Implementation is serial; read-only independent review may be parallel. No [P] mutable tasks share files/build output.


## Phase 1 — Setup and quality gate

- [x] T001 [US1] Confirm clean baseline, branch/active feature and scoped source/private boundaries (FR001–022).
- [x] T002 [US1] Create spec/clarifications/plan/research/data contracts and author-owned requirements checklist (FR001–022).
- [x] T003 [US1] Analyze coverage/constitution and independently review planning; fix artifacts until no supported blocker (FR001–022).

## Phase 2 — Trustworthy saved changes and source review

- [x] T004 [US1] Add fresh-checkout ignore regression and shared /.local rule in .gitignore; never read real private files (FR001).
- [x] T005 [US1] Add red full-claim/provenance/retarget/removal/legacy/mismatch tests in tests/runtime/source-review-log.test.mjs (FR003).
- [x] T006 [US1] Implement bounded full-proposal digest, async source log verification and lifecycle-safe client/data-review integration; preserve old rows (FR003).
- [x] T007 [US1] Add red exact/above boundary graph/claim fixtures in tests/runtime/source-impact.test.mjs and source-change-review.test.mjs (FR004).
- [x] T008 [US1] Expose preview completeness/count/limit in domain/source-impact and source-change-review plus client/data-review; no unaffected verdict for partial traversal (FR004).
- [x] T009 [US1] Correct ui/unified-weapons-page save guidance and client/armory-workbench typed draft/save feedback; source/UI regression (FR002).
- [x] T010 [US1] Verify source/acquisition success/stale/denied flows in isolated browser fixture with no catalog/profile mutation (FR002–004).

## Phase 3 — Editorial recovery and workspace clarity

- [x] T011 [US2] Add synthetic invalid-envelope/value/legacy/quota/stale recovery tests against storage/quality-review-store (FR005).
- [x] T012 [US2] Implement bounded exact inspection/export/recovery CAS in storage/quality-review-store and raw recovery domain helpers (FR005).
- [x] T013 [US2] Add quality recovery preview/export/confirm UI and read-only failure states in client/site-quality and owning quality page (FR005).
- [x] T014 [US2] Test and implement actual/unknown/legacy manifest provenance in domain/workspace-manifest and client/workspace-backup (FR006).
- [x] T015 [US2] Improve backup module coverage/readable saved-catalog choices in ui/workspace-backup-page and client/workspace-backup (FR019).
- [x] T016 [US2] Add explicit-action storage-health component to backup/settings; persisted/denied/unavailable tests with no read-side request (FR019).

## Phase 4 — Consistent collection workflows

- [x] T017 [US3] Add red Needed detail/back/full reload/query/scope/covered/page/group restoration browser regressions (FR007).
- [x] T018 [US3] Extend client/return-context and Needed owner readiness/state with display-only catalog-scoped retention (FR007).
- [x] T019 [US3] Make Needed direct/print search/counts consistent and preserve/link typed contributors via canonical owner URLs (FR008).
- [x] T020 [US3] Add overlapping manual/mission/upgrade/reserve/unknown/print-alternative domain fixtures (FR013).
- [x] T021 [US3] Implement optional shared collection scope using existing collection budgets/build-target semantics, not a second stock writer (FR013).
- [x] T022 [US3] Integrate scope/why-used/collect handoffs in Needed/Quick collect/dashboard with explicit included/excluded goals (FR008,FR013).
- [x] T023 [US3] Verify cross-page inventory/completion/collect parity and original scopes/old exports in browsers (FR007,FR008,FR013).

## Phase 5 — Compact interface and map display

- [x] T024 [US4] Fix dashboard fragment/shortcut target expansion and keyboard focus in client/dashboard with actual collapsed-target regression (FR009).
- [x] T025 [US4] Consolidate Home task launchpad and bounded/searchable weapon summary via existing dashboard/weapon-picker owners (FR012).
- [x] T026 [US4] Create feature CSS budget/shared compact tracking styles; reduce secondary mobile header clutter without hiding scope/save uncertainty (FR010).
- [x] T027 [US4] Add pure map display grouping/culling invariants for selected/route/private/source/floor/duplicate identities (FR011).
- [x] T028 [US4] Implement zoom/bounds display projection and accessible group reveal without changing source data, camera-on-marker behavior or masks (FR011).
- [x] T029 [US4] Extract map support controller responsibilities at explicit mount/dispose boundaries; preserve owner state/events (FR021).
- [x] T030 [US4] Run historical DOM gate/fixed source identity, map popup/selection/route/drag and no-JS/layout checks without changing baselines (FR010–012,FR021).

## Phase 6 — Personal goals and useful summaries

- [x] T031 [US5] Extend run-plan typed goal contracts with old-import/unknown-ID/cross-catalog fixtures and no cross-store writes (FR015).
- [x] T032 [US5] Add personal-goal plan UI/status/deep links to canonical weapon/camo/trait owners (FR015).
- [x] T033 [US5] Add optional local progress-aware global search filters using private read projections, not public-index fields (FR014).
- [x] T034 [US5] Add deterministic bounded known collection-area suggestions with explicit missing placement/floor/key evidence (FR016).
- [x] T035 [US5] Add source-health overview of existing source/check/review metadata and exact tool links; unknown is not failed/successful (FR017).
- [x] T036 [US5] Add opt-in bounded recorded activity receipt summary; no pre-install history, gameplay inference or read-side write (FR018).
- [x] T037 [US5] Verify plan/search/stop/health/activity flows, opt-out/privacy and canonical owner parity in fresh browsers (FR014–018).

## Phase 7 — Maintenance, verification and convergence

- [x] T038 [US6] Record current CI job/step timings and dependency/browser/build provisioning ownership (FR020,FR022).
- [x] T039 [US6] Add workflow/ref cancellation parity and assessed compatible npm download caching with contracts (FR020).
- [x] T040 [US6] Split independent Firefox/WebKit work where safe with exact engine/legacy aggregate coverage and isolated mutable outputs (FR020).
- [x] T041 [US6] Replace relevant fixed screenshot sleeps with observable owner/font/image readiness, original deadlines unchanged (FR020).
- [x] T042 [US6] Refresh current roadmap/bug form, dependency owner/advisory/update/rollback cadence and future host/auth/headers/assets acceptance contract (FR022).
- [x] T043 [US6] Run affected/full runtime, map unit/TypeScript/build, repository Python/UI/format and clean packaging as applicable; record precise limits (FR001–022).
- [x] T044 [US6] Run three-engine feature and existing owner regressions, five-width/theme/keyboard/enlarged-text checks with synthetic data only (FR001–022).
- [x] T045 [US6] Perform independent code/requirements review; repair findings and append/re-run convergence tasks until scoped obligations resolved (FR001–022).
- [x] T046 [US6] Complete user/developer docs and verification traceability with current local state and untouched deferred owner work (FR001–022).

## Dependencies and execution

T001→T002→T003 before implementation. Each test task precedes its matching implementation. US1→US2→US3→US4→US5→US6; owner files edited serially. Independent tests for disjoint pure domains may execute concurrently through tools after owners are stable. No parallel mutable implementation/worktree is required. Each story has an independently usable acceptance checkpoint from spec.md; completion needs its actual results, not checkboxes. Cross-story shared CSS/storage/renderer/build changes remain serialized. Final gate records historical/deferred issues honestly; no permission inferred to reset owner profiles or publish.

## Appended checkpoint convergence work

- [x] T047 [US1] Repair stale async candidate digest publication; hold the first file hash, complete a second preview, release the first and assert the recorded decision keeps the second file identity in Chromium/Firefox/WebKit (FR003; independent reviewer finding).
- [x] T048 [US2] Reject an exhausted next editorial revision before any write; retain recovery read guards and regression fixture (FR005; independent reviewer finding).
- [x] T049 [US2] Treat an existing empty legacy string as corrupt, not absent; require complete recovery export and explicit replacement preview (FR005; independent reviewer finding).
- [x] T050 [US2] Open the replacement-log disclosure after the user requests a recovery download; verify cancel and explicit confirmation through actual visible controls (FR005; browser reproduction).

Historical checkpoint notes (superseded by final acceptance): T017–T023 had the completed collection evidence, including page/group/position restoration and typed contributor links. Later phases were open at that checkpoint; the checked tasks and final verification summary now record their completed acceptance.

- [x] T051 [US3] Restore a category after its saved scope rebuilds dependent options; reproduce with Collection-only Equipment in the fictional training catalog, then verify all three browser engines (FR007; independent checkpoint review).

- [x] T052 [US3] Keep Add found handoff visible beside Needed filters and carry the current catalog/shared scope into Quick collect; verify actual link activation (FR008,FR013).
- [x] T053 [US3] Retain typed found amounts across same-catalog scope/crafting changes; reproduce the old value reset and verify repair in fresh browsers (FR007,FR013).
- [x] T054 [US3] Qualify unavailable saved build targets without exposing protected identities or inventing costs; keep valid shared totals useful and verify scope notices (FR013).

- [x] T055 [US4] Match exact displayed weapon-class labels as well as raw category IDs; red/green runtime and three-engine browser coverage (FR012; independent review).
- [x] T056 [US4] Return Show less keyboard focus to search when Show more is hidden after completion/refresh reduces the pending roster (FR010,FR012; independent review).
- [x] T057 [US4] Contain WebKit native select text and wrap open found-amount forms at320px/200% without clipping the page or waiving overflow assertions (FR010; full weapon regression).
- [x] T058 [US4] Use actual content-width container queries for Needed and Quick collect at enlarged text sizes; preserve readable quantities/actions (FR010; five-page responsive sweep).
- [x] T059 [US4] Place the two mobile Inventory selectors side by side, retain full-width search/More filters and improve the first-row position from838px to760px in the390×844 software fixture (FR010).
- [x] T060 [US4] Integrate the6000-byte feature-only stylesheet budget into the existing audit without changing historical byte/DOM limits or exception ledgers (FR010).

## Phase 8: Map checkpoint convergence

- [x] T061 [US4] Fix group keyboard activation and minimum detail reveal zoom; reproduce on the real main map, retain selected popup through mode/zoom and verify all three engines (FR011).
- [x] T062 [US4] Release a selection pin when its source disappears, test masked route pins and later capture reintroduction without source-data writes (FR011,FR021; independent review suggestion).
- [x] T063 [US4] Expose a native no-JavaScript link to the public location catalog from interactive map shells, explicitly distinguish it from private/live source records and verify the modern variant without replacing the owner build (FR011,FR021).
- [x] T064 [US4] Repair the real modern map header overflowing at1024px/200% in Firefox by wrapping its owned flex rows; retain all header links, selected detail and the shared feature CSS budget (FR010,FR011; browser reproduction).
- [x] T065 [US4] Generate the standalone no-JavaScript catalog fallback with servicePath; reproduce its404 and assert the real service handler returns302 to the exact catalog query without following to another service (FR011; independent review).

## Phase 9: Personal workflow convergence

- [x] T066 [US5] Keep extraction completion separate from manual ownership in private search filters; test3extractions with manual=false and preserve canonical owner statuses (FR014; independent review).
- [x] T067 [US5] Qualify stale run-plan contentVersion references as unknown and prevent mixing current goal choices into the old document; retain original IDs/export (FR015; independent review).
- [x] T068 [US5] Rank possible collection areas by recorded selected-item coverage before deterministic name/ID ties and bounds; test reverse-alphabetical coverage and recorded key evidence (FR016; independent review).
- [x] T069 [US5] Distinguish mission unlocked from completed, exclude personal-type ID collisions from map objective handoffs and refresh enabled private search on canonical save receipts without duplicate subscriptions (FR014,FR015; convergence).
- [x] T070 [US6] Wait for expected Home owner appearance before capture even while its dynamic module is pending; retain common private-page readiness and original functional deadlines (FR020; independent review).
- [x] T071 [US4] Preserve the existing Open map accessible action name on the compact Home launchpad; retain the visible short label and old reader-flow regression (FR012; full runtime failure).
- [x] T072 [US6] Retain exact bound Settings restore controls outside the unopened hidden preview after hydration, remount before preview and preserve no-JS fallback/lifecycle without changing recovery writers (FR010,FR019; full historical DOM gate).
- [x] T073 [US6] Materialize Quick collect contributor links only when their native disclosure opens; preserve every typed reference, row controls, keyboard access and disposal, then pass the entire unchanged historical gate (FR008,FR010; full historical DOM gate).
- [x] T074 [US6] Replace the overly narrow512-reference lazy-disclosure cap with the catalog's existing20,000-record bound and100-reference pages, retaining all links and explicit controller cleanup; exercise513 references (FR008,FR021; independent review).
- [x] T075 [US6] Include source/store adverse fixtures and513-reference lifecycle cases in every feature125 CI engine shard; preserve the package aggregate, honor exact engine selection and assert CI wiring (FR003,FR005,FR020; final convergence review).
- [x] T076 [US6] Restore the complete existing Home map accessible label, including its new-window indicator, after the unchanged broad Chromium journey reproduced the missing exact name; independent read-only source review confirms the label repair (FR012,FR020). Final rebuilt browser acceptance remains part of T043–T044.
- [x] T077 [US6] Adapt the old sidebar payload fixture to explicitly select individual-marker mode, retain its931-marker assertion and compare all exact IDs, then restore grouped mode before unchanged geometry/performance checks (FR011,FR020). The broad Chromium sidebar checkpoint and independent review pass; whole-suite acceptance remains T043–T044.
- [x] T078 [US6] Preserve the existing0.875rem metadata readability floor in compact tracker disclosures; reproduce the13px regression with the unchanged metadata suite, repair at the component owner and rerun enlarged-text/layout regressions (FR010,FR020).
- [x] T079 [US6] Repair the independently observed one-character requirement-preview columns with a scoped labeled keyboard-scroll region and readable column sizing; retain all9columns and add three-engine width/keyboard assertions plus fresh pixel review (FR010,FR020).
- [x] T080 [US6] Add the two exact recorded-activity dependency modules to the shared finite local-tool asset allowlist; reproduce manager404s, verify actual served bytes and retained unrelated-file denial, then rerun local-tool browser health (FR018,FR020). Eleven runtime checks and all3 real-tool browser health journeys pass; independent source review closes the defect. Broad final acceptance remains T043–T044.
- [x] T081 [US6] Reproduce hosted standalone-map/visual pointer failures, explicitly select individual-marker mode in their payload/popup fixtures, retain original counts/pointer/geometry assertions and verify the complete suites plus independent review (FR011,FR020). Grouped-mode acceptance and historical budgets remain unchanged.
- [x] T082 [US6] Repair enlarged active tracker-tab labels overflowing their flex cells under hosted font metrics; retain body-overflow checks and add actual text-rectangle containment with accessible letter/word spacing in all3engines (FR010,FR020).
- [x] T083 [US6] Reproduce disabled display-field clearing across actual detail/return navigation; preserve the last matching catalog/version snapshot while disabled rather than overwriting it with a transient blank, retaining private-field exclusions and scoped guards (FR007,FR020). All3engine DOM, collection and connected journeys pass locally; hosted connected acceptance remains required before merge.
- [x] T084 [US6] Isolate all Windows runtime tests from competing test workers after hosted readiness fixtures missed unchanged semantic/cleanup deadlines; retain every test, Node/OS matrix, original deadlines,45-minute job cap and fail-closed aggregates (FR020,FR022). Scheduling contracts and all38isolated readiness cases pass locally; the hosted full run remains required before merge.
- [x] T085 [US6] Reproduce WebKit post-dialog preset typing failure; require actual dialog dismissal and a real outside pointer/focus handoff before text entry, assert the entered name and retain all original preset/restore/context checks without sleeps or widened deadlines (FR020).
- [x] T086 [US6] Preserve the visible plural Upgrades text in its compact Home shortcut's accessible name; reproduce the hosted Axe label-content-name-mismatch and rerun the unchanged three-engine touch/Axe suite without exclusions (FR010,FR012,FR020). Chromium, Firefox and WebKit pass;14 affected runtime cases, formatting, UI audit and repository validation pass locally. Exact-head hosted acceptance remains required before merge.
- [x] T087 [US6] Establish actual ready/saved-filter preconditions before the connected journey deliberately disables its filter; retain the original5-second return assertion and all recovery/navigation checks (FR007,FR020). Full connected journeys pass all3engines.
- [x] T088 [US6] Reproduce live disclosure/select snapshot gaps, save trusted change and edited disclosure toggles at their owner events, and assert stored scope/category/group state before the unchanged reload checks using real keyboard selection (FR007,FR020). Preserve scope/version guards, untrusted-event exclusion and private-field allowlist. All3engine reliability/lifecycle/collection/connected journeys pass; Firefox12repeats pass;14affected runtime cases and format/UI/repository checks pass. Exact-head hosted acceptance remains required.
- [x] T089 [US6] Wait for Home initialization before the actual Local services disclosure click, retain transport assertions, and add best-effort rethrowing diagnostics for the unrelated intermittent held-summary failure without claiming an unproven cause (FR012,FR020). All3focused Home failure journeys pass; exact held-summary Firefox12repeats pass. Hosted acceptance remains required.
- [x] T090 [US6] Retain context/server shutdown and fail-closed cleanup, adding the existing bounded3×100ms retry policy to the generated weapon-manager temporary directory after hosted Windows EBUSY (FR020). Real manager apply/rollback and Home failure journeys pass all3engines; formatting/repository validation pass. Hosted Windows confirmation remains required.
- [x] T091 [US6] Stop departed or replaced catalog owners between schema decoding and the next manifest/pack fetch, including delayed initializer entry; add controlled real-response pagehide regressions in every connected engine (FR007,FR020). Preserve cancellation/resume ownership and strict error assertions. All3controlled cases, full connected/reliability journeys and40affected runtime cases pass locally.
- [x] T092 [US6] Distinguish settled positive navigation from explicit interrupted-load fixtures: wait for real owner/read completion before detail return, the second Home back cycle and standalone map navigation, retaining first-cycle interruption, error assertions, deadlines and all state checks (FR007,FR011,FR020). Record raw rapid-WebKit departure diagnostics as unresolved evidence rather than claiming an engine cause or suppression-based fix. All3strict Home failure/back journeys and map Chromium pass; remaining local map engines and exact-head hosted acceptance remain required at this checkpoint.
- [x] T093 [US6] Apply the reader's200% text fixture through canonical CSSOM sizing instead of a generated stylesheet request; retain exact computed-body doubling, overflow, metadata, geometry and configured screenshots without changing CSP or deadlines (FR010,FR020). All3full reader journeys pass locally with strict health and screenshot capture disabled only in the focused runner; CI retains normal capture. Fourteen affected runtime cases, formatting and repository validation pass. Hosted Windows confirmation remains required.
- [x] T094 [US6] Seed personal-goal synthetic progress on the static feature directory rather than starting an unrelated Home dashboard, retaining every actual goal/search/activity/health/layout/privacy/error assertion and separate Home coverage (FR015,FR020). All3goal journeys and8unchanged WebKit repeats pass; formatting/repository validation and independent source review pass. Exact-head hosted acceptance remains required.
- [x] T095 [US6] Reproduce deferred boss-heading focus diverting early text input; preserve the connected current-detail editor's focus while retaining default heading autofocus, callback cancellation, exact typed notes and dirty Back protection; integrate the controlled frame-order regression into all3map engines (FR007,FR020). Controlled red/green and all3full map suites pass.
- [x] T096 [US6] Complete affected local unit/type/build/original-browser regressions and independent read-only review; prepare the focused repair PR and bind exact-head PR/main hosted acceptance gates in its delivery evidence. Preserve the original failing main receipt and owner service/profile; hosted outcomes remain pending until executed (FR020,FR022). TypeScript,315unit tests, unified build,5original WebKit repeats, all3full map suites, formatting/UI/repository checks and read-only review pass locally.
