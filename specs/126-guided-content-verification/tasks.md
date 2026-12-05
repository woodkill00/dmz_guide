# Tasks: Guided content verification

Implementation tasks below are backed by the scoped tests and review receipts in verification.md. A checked software task never certifies a game fact. The owner/gameplay walkthrough remains pending; Android and real-owner recovery remain deferred. Proposed test-file splits were consolidated as documented in plan.md.

## Phase 1 — Setup and contracts

- [x] T001 Reproduce scoped catalog/map/source inventory and document exact owner IDs/capabilities in `scripts/verification-documents.mjs` design notes; preserve protected filters and dated baseline in `research.md`. FR-001, FR-002, FR-017.
- [x] T002 Implement schema/protocol registry and dependency contracts in `schemas/verification.schema.json`, `src/domain/verification-protocols.mjs`; include all allowlisted fields, context rules, unknowns and strict bounds. FR-003, FR-006, FR-007, FR-010–FR-013.
- [x] T003 Add deterministic item/recipe/Order/upgrade/map/access/weapon and adversarial evidence fixtures under `tests/fixtures/verification/`; add failing contracts in `tests/runtime/verification.test.mjs`. FR-005–FR-019.

## Phase 2 — Foundation (blocks all user stories)

- [x] T004 Implement full subject and lazy case adapters in `src/domain/verification-cases.mjs` using `site-quality.mjs` / mission/map/weapon owners; deterministic IDs, pagination/counts, protected filtering and full-record review beyond gaps. FR-001, FR-002, FR-017.
- [x] T005 Implement separate decision axes/history, evidence policies, canonical dependency hashes and scoped freshness in `src/domain/verification-decisions.mjs`, `verification-impact.mjs`. FR-004–FR-007, FR-014.
- [x] T006 Implement bounded private draft/decision/image CAS in `src/storage/verification-store.mjs`; safe migration preview from existing review stores, no overwrite/eviction, private notes export/import merge preview and separate selected-image download/multi-file hash-validated relink. FR-004, FR-005, FR-008, FR-015.
- [x] T007 Add reviewed repository editorial document adapter in `scripts/verification-documents.mjs` and `scripts/author.mjs`; no-change review saves with case/editorial CAS, typed owner create/update capabilities and absent-subject/index guards, protected author boundary, receipt reconciliation and no arbitrary paths. FR-005, FR-009, FR-014, FR-018.
- [x] T008 Prove no-change confirmation/dispute/not-applicable/defer repo saves, stale/concurrent create/update races, lost-response/partial-success/quota/unsupported-version/malicious-input/legacy-no-trust behavior in `tests/runtime/verification-store.test.mjs` and `verification-author.test.mjs`. Hash inventory/completion stores before/after. FR-004–FR-009, FR-014, FR-015, FR-018, FR-019.

## Phase 3 — US1 + US6: desk and resumable review (P1)

**Independent gate**: Search complete and incomplete records, open a case, defer/resume, keep private draft and fail a stale save safely without canonical edits.

- [x] T009 Register `/quality/verify/` in `src/ui/feature-registry.mjs`, `sidebar-config.mjs` and build/page routing; use dynamic subject and validated return URLs. FR-001, FR-002, FR-016.
- [x] T010 Build slim filters, paginated queue, scoped summary and five-step case view in `src/ui/verification-page.mjs`, `src/ui/verification.css`, `src/client/verification.mjs`; responsive tabs, independent disclosures, stable focus/save status and dirty guards. FR-001–FR-005, FR-016, FR-017.
- [x] T011 Implement evidence comparison, source-origin display, not-applicable/defer reasons, stale indicators, migration preview and export/import UI in `src/client/verification.mjs`; unavailable source fallback and private/public distinction. FR-005–FR-008, FR-015, FR-019.
- [x] T012 Exercise queue/search/continuation/migration/protected-filter/keyboard/narrow cases and private screenshot export/relink/missing/hash-mismatch paths in `tests/browser/verification.mjs`; test 10,000-case counts, limits and timing with receipt, not live sources. FR-001–FR-008, FR-015–FR-017, FR-019.

## Phase 4 — US2: items, images and recipes (P1)

**Independent gate**: One item, exact-art decision and recipe correction traverse the whole workflow with preview/receipt and unchanged profile.

- [x] T013 Implement identity/category/rarity/stack/acquisition/recipe protocols in `src/domain/verification-protocols.mjs`; unknown vs zero, station/yield/consumption/unlock distinctions. FR-003, FR-010.
- [x] T014 Integrate contextual links in `src/client/item-audit.mjs`, `src/client/item-picture-review.mjs` and owning item/recipe reader renderers; picture roles, original/private versus promoted sanitized copy, duplicate suggestions and validated new-record handoff. FR-008, FR-010, FR-018.
- [x] T015 Connect ordinary editor proposals/receipts and manual field locks via `src/domain/page-source-edits.mjs`, `scripts/page-editor-store.mjs`; show read-only forecast impacts in `verification-impact.mjs`, explicit refresh/rebind and partial save states. FR-006, FR-009, FR-014.
- [x] T016 Test full item/recipe/media lifecycle, same-name identity conflicts, exact-art vs glyph, known/unknown stacks, station differences, stale locks, invalid images and save-success/refresh-failure in runtime and browser verification tests. FR-008–FR-010, FR-014, FR-018.

## Phase 5 — US3: Orders and upgrades (P2)

**Independent gate**: 24 Hajin/5 X01 navigation groups, objective substeps and tiered upgrades reachable with correct uncertainty and effect preview.

- [x] T017 Adapt `src/domain/mission-audit.mjs` and `src/domain/verification-protocols.mjs` for roster/page-vs-chapter/steps/counts/prerequisites/consumption/rewards and tier relationships. Preserve legacy marks as no-evidence. FR-002, FR-003, FR-011.
- [x] T018 Add direct Verify links to Order/upgrade readers/audit and correction previews using existing requirement calculators; no player completion controls in review flow. FR-009, FR-011, FR-014.
- [x] T019 Test roster count reconciliation, dynamic page assignment, multi-line objectives, prerequisite cycles/missing refs, currency counts, tier impacts and unresolved consumption in `tests/runtime/verification-progression.test.mjs` and browser journey. FR-006, FR-011, FR-014, FR-017.

## Phase 6 — US4: maps, floors, locked rooms and routes (P2)

**Independent gate**: Registered X01 placement/access proposal safely applied by its owner; graph/access edits invalidate only affected observed segments; hypothetical routes remain labeled.

- [x] T020 Build typed source marker/registration/floor/graph adapters in `src/domain/verification-cases.mjs` and `tools/hajin-map/src/workspace/verification.ts` (new); include explicit source-to-canonical cross IDs. FR-002, FR-006, FR-012.
- [x] T021 Implement map owner proposal/preview/receipt handoff for marker edits, key-access owner mutations for AND/OR/unknown entrance/container relations, using `src/content/key-access.mjs` and existing author boundaries. Add missing transactional capability explicitly, never cast map data into general item schema. FR-009, FR-012, FR-018.
- [x] T022 Add source/map comparison, landmarks, numeric/nudge coordinate controls, floor selection and duplicate-review (name+position+floor+identity) to verification UI and map selected details; no forced recenter/popup-dismiss loop. FR-003, FR-012, FR-016, FR-018.
- [x] T023 Add segment observation handoff and relevant hash dependencies beside `tools/hajin-map/src/workspace/roads.ts` and existing X01 route tools; direction/vehicle/door/context instructions. Keep X01 connectors distinct from Hajin roads. FR-006, FR-012.
- [x] T024 Test unknown registration blocks approval, changed transform/image/floor/edge geometry/access, alternate entrances, identical names across floors, duplicate provider reports and no optimality claim in map runtime/browser verification tests. FR-006, FR-012, FR-014, FR-018.

## Phase 7 — US5: DMZ weapon verification and source rechecks (P3)

**Independent gate**: Source report and contextual gameplay measurement coexist; no exact damage inference from unknown health; relevant patch reopens only affected variants.

- [x] T025 Implement weapon protocol with mode/build/variant/attachments/range/hit-region/target/armor/trials/method/uncertainty in `src/domain/verification-protocols.mjs`; preserve provider warnings and historical \*WZ provenance. FR-003, FR-007, FR-013.
- [x] T026 Implement weapon-intel proposal/receipt adapter through existing specialized author/source tools and contextual weapon Verify links; unsupported stats remain read-only proposals until owner schema supports them. FR-009, FR-013, FR-018.
- [x] T027 Connect source/patch staged comparisons to field-specific recheck cases in existing source-review adapters plus `verification-impact.mjs`; preserve locks, failed retrieval status and last valid data. FR-006, FR-007, FR-009, FR-013, FR-019.
- [x] T028 Test current comparator mode vs legacy WZ, DMZ reachable-but-untested, attachment/Apex mismatch, unknown health, trial uncertainty, copied origins, repeat updates and patch-specific staleness in `tests/runtime/verification-weapons.test.mjs` and browser journey. FR-006, FR-007, FR-013, FR-014, FR-019.

## Phase 8 — Integrated acceptance and owner guidance

- [x] T029 Complete `tests/browser/verification.mjs`: all quickstart scenarios in Chromium/Firefox/WebKit; widths/text zoom/theme/motion/keyboard/long text/delayed images; repeated clicks and navigation do not move controls. FR-001–FR-019.
- [x] T030 Extend `scripts/content-verification.mjs` and CI registration to reconcile desk coverage and reader/editor links; run relevant runtime/map tests, existing author adverse tests, format/check/build and link checks; do not raise budgets to pass. FR-001, FR-002, FR-009, FR-014, FR-017.
- [x] T031 Write `docs/guided-verification.md` and owner five-case worksheet in `user-tasks/`; record observed usability results or explicit pending gameplay checks. Keep actual Android and real-owner recovery deferred. FR-003, FR-016, FR-017.
- [x] T032 Run convergence against spec/tasks/evidence, fresh independent standards and spec reviews at fixed diff, repair findings and rerun affected tests; record receipts in feature `review.md`. No publication without authorization.

## Dependencies, execution examples and implementation strategy

T001 -> T002 -> T003 -> T004–T007 -> T008 -> T009–T012 -> T013–T016 -> T017–T019 -> T020–T024 -> T025–T028 -> T029–T032. Shared protocol/schema/writer edits are serialized by one integration owner. Tests can be prepared independently after contracts freeze (e.g. fixture-based US3/US4 cases) but no parallel marker implies delegation authorization. US1/US6 private review is the smallest working slice; US2 adds the first canonical correction. Each domain adds only its owning adapter/protocol. The user authorized implementation of the whole feature; software acceptance and owner gameplay acceptance remain separate.

## Phase 9: Convergence

- [x] T033 Close registration and evidence-count gaps: require canonical/aligned source registration for precise placement approval, bind route observations to their exact segment/hash, and exclude uncomputed freshness from current-evidence totals. FR-006, FR-012, FR-017 (partial).
- [x] T034 Verify canonical correction receipts changed the reviewed field; preserve document-only and unrelated edits as editorial saves. Add before-save requirement-total previews through the ordinary owner editor. FR-009, FR-014 (partial).
- [x] T035 Complete private map correction/segment observation handoff and validated owner revision receipts without rewriting provider snapshots or player progression. FR-009, FR-012 (partial).
- [x] T036 Test archive/export CAS and shared private images, strict partition isolation, compact collision-safe navigation aliases and the unchanged topology byte cap. FR-001, FR-015, FR-017 (partial).
- [x] T037 Finish integrated coverage reconciliation, all supported browser journeys and owner documentation; rerun independent fixed-diff review and record exact outstanding physical/gameplay acceptance. FR-001–FR-019 (partial).

## Phase 10: Convergence

- [x] T038 Add persisted field filtering and next-unchecked-field navigation, preserving field-focused picture/recipe sessions and checking partial records. Reproduce in domain and three-engine browser tests. US1/AC1, FR-001, FR-004 (partial).

## Phase 11: Convergence

- [x] T039 Bind X01 placements to actual available local floor-image/tile bytes as well as provider metadata; test replacement on one floor leaves other-floor decisions unchanged. FR-006, FR-012 (partial).

## Phase 12: Convergence

- [x] T040 Preserve export access for private review partitions when the requested record is retired, missing or protected; hide factual approval controls and test exporting retained notes in all engines. FR-006, FR-015 (partial).

## Phase 13: Convergence

- [x] T041 Filter protected facts from indirect reverse links, shared source metadata and referenced asset metadata before serializing public subjects. Add a synthetic protected-content regression. FR-002, FR-017; Constitution III/IV (partial).
