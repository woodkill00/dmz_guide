# Tasks: Source health and reliability

## Setup and foundation

- [x] T001 Capture requirements and research in specs/128-source-health-reliability/spec.md and research.md (FR001–009).
- [x] T002 Run independent quality review and analysis/fix/reanalysis in specs/128-source-health-reliability/analysis.md before implementation (FR009).

## US1 — Trust map actions

Independent test: original journeys plus controlled delayed work; ten fresh trials in each affected engine, same deadlines.

- [x] T003 [US1] Add focused existing-journey runner and baseline diagnostics in tools/hajin-map/scripts/reliability128.cjs (FR001, SC001).
- [x] T004 [US1] Repair demonstrated focus/panel lifecycle or fixture readiness race in tools/hajin-map/src/workspace/checklist-ui.ts and app.ts or the owning browser fixture; retain exact-once/CAS/quota behavior (FR001–002).
- [x] T005 [US1] Run delayed regression, ten-trial affected-engine matrix and existing map tests; record first failures in specs/128-source-health-reliability/validation.md (FR009, SC001).

## US2 — Faster trustworthy feedback

Independent test: identical catalog revision; complete negative checks; three-sample median measurement.

- [x] T006 [US2] Implement bounded parallel verification in scripts/catalog.mjs with shared byte reservation, unchanged path/digest/journal checks and no persistent cache (FR003).
- [x] T007 [US2] Verify mutations/unsafe paths/byte limits in tests/runtime/catalog.test.mjs or an adjacent focused test and retain three-sample performance evidence in specs/128-source-health-reliability/validation.md (FR003, SC002).

## US3 — Source updates summary

Independent test: all four domains, private-field rejection, malformed/unavailable/static fallbacks, no collection on reads.

- [x] T008 [US3] Implement bounded metadata projection in scripts/source-status.mjs and owner-only GET handler in scripts/serve.mjs (FR004–007).
- [x] T009 [US3] Add shared-shell source summary at /sources/updates/ through src/ui/feature-registry.mjs, scripts/build.mjs, src/ui/source-updates-page.mjs and src/client/source-updates.mjs (FR004–007).
- [x] T010 [US3] Repair six-provider limit in tools/hajin-map/src/workspace/health-panel.ts and registry-based reference link in src/client/source-health.mjs (FR004).
- [x] T011 [US3] Add tests/runtime/source-status.test.mjs and tests/browser/source-updates.mjs for security, statuses, readonly behavior, keyboard/static/narrow/wide/reduced-motion states (FR009, SC003).

## US4 — Accurate backlog

Independent test: active roadmap/tracker statements cite current evidence, historical failures and deferred tasks remain.

- [x] T012 [US4] Update docs/roadmap.md, user-tasks/today.md and user-tasks/item-data-review.md; preserve deferred owner work and recovery last (FR008, SC004).

## Convergence

- [x] T013 Run runtime, affected map suites, build and format checks; record actual outcomes in specs/128-source-health-reliability/validation.md (FR009).
- [x] T014 Run independent implementation review, fix findings, reanalyze/converge and update specs/128-source-health-reliability/analysis.md and tasks.md (FR009).
- [x] T015 Repair hosted audit/visual admission for the new family in scripts/ui-audit.mjs and tests/helpers/visual-regression.mjs; use existing shared tokens in src/ui/source-updates.css, budget only this stylesheet, include the page in visual quick paths and require manual status refresh on static hosts. Verify actual UI audit, strict visual profiles, source browser checks and independent re-review; preserve original hosted failures in validation.md (FR004–009).
- [x] T016 Make tools/hajin-map/scripts/delayed-focus128.browser.cjs history fixtures independent of the real owner service: stub capability and history GETs with a synthetic token, verify exact authenticated reads, reproduce with updater disabled and verify all engines in disabled/enabled modes. Retain hosted and local red/green evidence plus independent review (FR001–002, FR009).

## Dependencies and execution

T001 → T002 gates all product work. US1 T003→T004→T005; US2 T006→T007; US3 T008→T009→T011 with T010 before final checks. US4 follows evidence from prior stories. T013→T014 finish all stories. Independent research/review may run alongside disjoint implementation, but no parallel shared-file mutations are planned. MVP is US1; delivery includes all four stories, not just MVP. Tests are required by the spec. No extensions/hooks are configured.
