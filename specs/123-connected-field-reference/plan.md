# Implementation Plan: Connected field reference

Branch `feature/123-connected-field-reference`. Spec: [spec.md](spec.md). Planning only until independent artifact analysis converges.

## Technical Context and approach

Use existing static MJS guide/build, Node22/24, TypeScript/Vite/Leaflet map workspace and Playwright test owners. No new UI framework, account service or package is required. Follow source117's collection/review and feature122's route/menu/visual contracts.

Do not widen strict content-pack v1/v2 or player-profile schemas merely to accept three extra categories. Add a validated, versioned companion reference catalog keyed to existing pack/scope and canonical record IDs. New reference facts are explicit records; existing locations/story/bosses/recipes remain with their existing owners. Dedicated reference reader and contextual authoring adapters reuse existing transactional author protections. Private builds/skin flags use an independent revisioned module and explicit whole-workspace file-bundle registration. A separately versioned state module avoids rewriting inventory and weapon progress.

## Constitution check

Before and after design: player usefulness, accessible list/keyboard paths, sourced unknowns, separate personal state, explainable allocation, bounded inert imports, small serial slices, meaningful tests and no hidden publishing all required. Native app/accounts are future ledger entries. No rule/asset certainty inferred from provider counts. No exception or budget increase proposed.

## Sequenced delivery

1. Research/gap ledger and contracts. Capture bounded source samples locally; finalize typed source facts and validation without importing unobserved fields.
2. First usable list/read/edit slice: existing13Hajin places and six story identities, plus the safe map-area bridge where actually proven. All13canonical places currently lack precise coordinates. This slice must disclose partial/unplaced coverage; complete US1 X01/positive map acceptance waits for reviewed source/floor binding admission. Do not call a synthetic map fixture populated game data. Existing readers/Edit work immediately; enrichment/new-record controls wait for their validated adapter.
3. Reference schema/read/edit adapter and trait directory/builder plus safe new state/backup. Operators/skins/vehicles follow the same validated reader/card path.
4. Joint craftable-now trial/loot-list links using current algorithms, boss enrichment and reviewed change/affected-goal summaries.
5. Navigation/search/audit/dashboard integration, adversarial/visual regression, convergence and independent review.

No coding delegation/shared mutable branches. Independent reviewers are read-only. Do not start dependent implementation before reviewed requirements/contracts/tasks have no blocking findings.

## Actual existing owners

- `src/content/{validate,catalog-loader,author-target,mission-intel}.mjs`, `scripts/{catalog,build,author,page-editor-preview}.mjs` own validation/build/edit boundaries.
- `src/ui/{feature-registry,sidebar-config,site-navigation,progression-page,mission-chapter-page,item-card}.mjs` and `src/client/navigation.mjs` own menus/readers/Orders.
- `src/domain/{locations,collection-needs,upgrade-needs,inventory-stock,run-plans,x01-run-planner}.mjs` and their storage clients own existing map/goals/calculation state.
- `tools/hajin-map/server/{dmzhub-reference,dmzhub-capture,dmzhub-plugin}.mjs`, source registry, comparison module and source-update tools own acquisition/registration.
- `src/client/workspace-backup.mjs`, `src/domain/{backup-scope,workspace-manifest}.mjs`, author service protections and the existing backup modules own backup/restore and contextual edits.

New intended owners: `src/content/field-reference.mjs`, `content/references/field-reference.json`, `src/domain/{trait-builds,field-reference-state,craftable-now}.mjs`, `src/storage/field-reference-store.mjs`, `src/ui/{field-reference-page,trait-builder-page,craftable-now-page}.mjs`, corresponding clients and tests. New editor target adapter is explicitly allowlisted/validated; it is not a generic arbitrary-path writer.

## Verification and risks

Reuse original1321 root/308 map baseline and current owner suites; rerun changed owners, not pretend baseline certifies new work. Add source/parser/pagination/provenance/identity/loopback safety fixtures; reference/author/backup/state/allocation tests; keyboard/three-engine reader-builder-craft-map journeys at all defined widths and200%. Extend current feature inventory/topology/visual-family classification when registering a page. Keep WebKit no-capture policy, CSP, time budgets, map calibration and no-mutation preview checks.

Major risks: unavailable source contracts, misleading rarity/recipe flags, global reference aliases crossing scope, preview consuming shared stock twice, new edit fields not validated, forgotten backup registration and new links reopening navigation flicker. Each is covered by a named task/contract. Source blockage blocks admission for that section, not supported source-independent UI; public pages disclose coverage. Data cannot be called populated on synthetic fixtures alone.
