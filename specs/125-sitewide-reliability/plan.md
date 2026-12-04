# Implementation Plan: Sitewide reliability and daily workflows

## Post-merge focused repair — 2026-12-04

Baseline `a116d2f`; branch `fix/125-boss-detail-focus`; active feature pointer remains explicitly125. The owner's later commit/push/merge authorization applies to completing this delivery; the original planning-only safety statement below is historical.

Assessment: main's WebKit boss-navigation test fails after early typing. A private event trace records textarea focus followed by heading focus before any input event; the controlled browser regression reproduces empty notes after real text insertion. Repair only `checklist-ui.ts` deferred focus ownership: skip heading focus when a connected editor in the currently selected detail already owns focus. Retain existing callback cancellation and default autofocus.

Implement a synthetic `boss-focus.browser.cjs` frame-order regression in the existing checklist engine suite, preserving every old assertion/deadline. Verify no-interaction autofocus, early input, exact notes and dirty Back protection in all3engines, then rerun original WebKit failure cases, map unit/type/build and affected full browser acceptance. Independent read-only review precedes publication. Use a focused repair PR and require exact-head and subsequent main checks green; preserve failed receipts and real owner profiles.

Branch feature/125-sitewide-reliability;2026-12-03; spec.md. Baseline main57a623b. Active feature pointer explicitly125.

## Summary
Deliver FR001–022 as serial vertical slices. First close reproduced save/source/recovery defects, then collection/navigation and compact daily UI, map display scalability, personal-goal integrations and support. Reuse existing public content and canonical private stores. No source collection, game facts, owner restores or public deployment.

## Technical Context
JavaScript ES modules / Node22 and24; TypeScript/Leaflet map workspace; static HTML/CSS and opt-in local services. Existing IndexedDB/localStorage stores and bounded CAS validators remain owners. Playwright Chromium/Firefox/WebKit, Node runtime tests, map Vitest/TypeScript, repository Python/UI/format/build checks. Current2426routes/101features; no framework/dependency replacement. New CSS gets an explicit feature budget and shared tokens, calc/clamp/grid/container sizing where appropriate; do not edit historical exception budgets. Existing timeouts and DOM baselines are retained.

## Constitution Check
Before and after design: player decisions and source uncertainty explicit; shared-state transaction boundaries retained; old exports readable; no read-side recovery writes; untrusted imports bounded; no owner/browser data read; no new credentials/network collection/deployment; incremental slices independently validated. No justified exception requested. Existing known map DOM failure is a required investigation, not a permission to raise limits.

## Project Structure and Ownership
- Trust: .gitignore; src/{ui/unified-weapons-page,client/armory-workbench,domain/source-change-review,domain/source-review-log,domain/source-impact,client/data-review}.mjs; tests/runtime/{source-*,private-paths}.test.mjs.
- Editorial recovery: src/{storage/quality-review-store,client/site-quality,ui/site-experience-page}.mjs (existing quality page owner), domain/site-quality; bounded raw envelope hash/CAS and existing DB/key retained. Synthetic browser recovery only.
- Manifest/storage: src/{domain/workspace-manifest,client/workspace-backup,ui/workspace-backup-page}.mjs plus optional client/storage-health.mjs; existing selected-file format remains readable.
- Daily navigation: src/{client/needed,client/return-context,client/dashboard,ui/dashboard-page,client/dashboard-weapons}.mjs; shared per-list context helper if needed, existing render owners and item links.
- Collection/goals: existing src/domain/{collection-needs,collection-budget,site-workflows,run-plans}.mjs plus workflow-goals/search-progress; clients/{needed,quick-collect,unified-search,run-plan} plus personal-context/run-plan-personal/search-personal; existing collection/profile/armory/reference writers. Quick collect contributor pages and exact-node deferred Settings preview reduce initial DOM without removing references or recovery controls.
- Map: tools/hajin-map/src/map/{source-markers,display-duplicates} and workspace/app.ts. Separate source data from zoom/bounds display groups. New display projection module/controller owns grouping/culling, selected/route/private exclusions and disposal. Source masks and accessible list continue to describe records. Extract support responsibilities incrementally without a wholesale rewrite.
- Health/activity: reuse domain/content-health and client/data-review; a bounded opt-in activity reader/receipt journal uses existing publishSaveReceipt after canonical commits. No historical reconstruction, no recording during reads.
- Support: .github/workflows/{quality,local-map,focus-diagnostics}.yml; tests/browser/{run,engines,studio,measured-scale-runner,contributor-workflows}; docs/{roadmap,reliability,release,maintenance}; .github/ISSUE_TEMPLATE/bug_report.yml. Shared finite local-tool assets in src/ui/site-tools-assets.json include the two exact activity-journal dependencies; existing server path/origin/token guards remain unchanged.

## Phase 0 Research Decisions
See research.md. No new library is necessary for core repair. Read-only research/review actors assess contracts when useful; production writes remain serialized. No parallel mutable build output.

## Phase 1 Design
See data-model.md and contracts/workflows.md. Trust preserves source log version1 by storing a tagged cryptographic digest of the canonical full proposal inside its bounded proposed string, retaining legacy partial proposals as unverified/readable. Recover corrupt editorial records by exact retained structured envelope, explicit preview fingerprint and one transactional compare/replace; raw bytes are only promised where bytes actually exist (legacy localStorage). No JSON-only coercion of unsupported stored values.

## Implementation and Verification Order
1. US1: red regressions → source/ignore/save repair → targeted green.
2. US2: synthetic corrupt/stale/denied storage tests → recover/export/provenance/coverage/storage UI → browser acceptance.
3. US3: Needed round-trip/search/contributor/unified scope tests → canonical projection integration → cross-page stock parity.
4. US4: fragments/Home/dashboard density/shared compact sizing → map zoom grouping/culling/controller extraction → fixed-fixture historical DOM and popup/route/no-JS regressions.
5. US5: typed plan/search/known-stop/health/activity projections → owner-linked UI → private-state and old-export negative tests.
6. US6: CI timing baseline/split serial engine work where safe/cancellation/npm cache assessment/readiness → docs/reporting/dependency/release contract; preserve aggregate checks.
7. Full scoped runtime/build/maps/UI/format/browser review; read-only independent review → repair owning artifacts/code → append convergence tasks until resolved. Record actual failures/deferred physical audits separately.

## Safety and Rollback
No owner service reset, private backup import, source auto-apply or public asset publishing. Recovery is opt-in and confined to editorial notes in tests. Keep previous/raw recovery evidence where supported and bound file/string sizes. Code rollback via reviewed normal revert, never resetting player state. No commit/push/merge requested by this task.
