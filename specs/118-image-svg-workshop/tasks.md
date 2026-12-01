# Tasks: Image-to-SVG Workshop

Planning only; no implementation task completed. Root implements serially; independent reviewers own checklists. Meaningful red/green tests and actual measurements precede completion claims.

Owner clarification adds FR13/SC06: T013-T015 deliver native-resolution source/cutout before required vector integration; T007/T009/T011 verify later integration. T001 can inventory game asset sources read-only; extractor installation, executable patching or protected archive processing is not authorized or promised by this plan. See original-assets.md. T002/T003 are later trace-admission tasks, not blockers for the incremental raster slice; full feature acceptance still requires the preferred faithful SVG.

## Setup and Admission

- [ ] T001 [US1] FR01/07/10 audit declared assets and current author/navigation/backup/resolver owners; implement read-only `scripts/audit-icon-assets.mjs` and duplicate/missing/private-root tests; record exact integration paths/fixtures in research.md.
- [ ] T002 [US1] FR02/03/06 benchmark pinned VTracer/ImageTracerJS on30classified inputs; audit exact/transitive licenses, browser-worker/CSP, quality, determinism, cold/warm timing, package bytes and memory; record selected adapter/lock. If neither passes, revise plan before integration.
- [ ] T003 FR01-12 obtain an additional independent engine/contract admission review after T001/T002; analyze updated artifacts, repair findings and rerun analysis before tracing integration. The initial planning review/analysis is recorded separately and does not certify engine admission.

## US1 - One Image to Vector

### Mandatory raster slice (incremental, independent of trace admission)

- [ ] T013 [US1] FR02/09/13 define native raster/mask/review schemas and preparation in `src/domain/vector-icons.mjs` and `src/client/vector-workshop/`; test exact source bytes, alpha-only RGB, native mask geometry, orientation/profile handling, decode/pixel/encoded limits, edit invalidation and oversized single-cutout rejection.
- [ ] T014 [US1] FR04/05/11/13 implement original/cutout comparison and manual erase/restore in the shared workshop shell; test real-size/native zoom, light/dark halos, keyboard/narrow layout, cancellation and immutable original. No tracing package required.
- [ ] T015 [US1] FR08/10/13 implement bounded private raster-project save and native PNG/mask export through that shell; test reload/reselect-original dependencies, quota/cancel/oversize, old-map compatibility and hash-bound raster approval. This is a useful deliverable before any SVG engine.

### Required vector capabilities (require T002/T003 admission)

- [ ] T004 [US1] FR02/03/09 add typed vector/settings/preparation validation in `src/domain/vector-icons.mjs`, `src/content/vector-icons.mjs`; runtime tests for malicious SVG, finite transforms/extents, budgets, holes, canonical bytes and unsupported constructs.
- [ ] T005 [US1] FR02/03/06 implement `src/client/vector-workshop/` preparation/worker/coordinator; tests for stale results/cancel/deadline/crash, decoded limits and deterministic cache; no eager engine payload.
- [ ] T006 [US1] FR04/05/11 implement shared `src/ui/vector-workshop.*` comparisons/refinement/undo/real-size views; verify keyboard and360/390/768/1360px/200%zoom plus explicit keep-raster/redraw decisions.

## US2 - Durable Reuse

- [ ] T007 [US2] FR07-10 implement separate bounded private projects/export and explicit existing-author repository integration; test provenance, paths/symlinks, conflicts, quota, old schemas, concurrent tabs and crash-recoverable binding publication.
- [ ] T008 [US2] FR07/10/11 register shared Manage route/item/map entry links and approved-binding fallback through existing owners; tests for exact consumer preview, Hajin/X01 categories, idempotence, rollback, source drift, missing variants and100/500marker budget.
- [ ] T009 [US2] FR04/08/10 bridge feature025 PNG recipes/packs and restricted external-vector round trips; test old map limits/backup bytes, both export scopes and omitted dependencies without touching live profiles.

## US3 - Collection Review

- [ ] T010 [US3] FR01/06/12 implement<=50item serial queue/gallery/resume/cache and per-row approval/apply; tests for same bytes/different rights, aliases, missing assets, source drift, mixed failure, cancellation/reload and exact outcome counts.

## Cross-cutting Completion

- [ ] T011 FR01-12 document actual journeys/navigation/site-map; verify optional optimizer, all affected root/map units/builds/format/repository checks and three-engine visual flows; record real-size/benchmark evidence and physical Android separately.
- [ ] T012 FR01-12 converge artifacts/implementation and obtain independent implementation/security/visual review; fix findings and rerun checks. CI/commit/publication follow separately scoped delivery, not this plan.

## Dependencies and Strategy

T001 -> T013 -> T014 -> T015 delivers the mandatory native original/cutout pair without extraction or trace admission. This raster milestone does not complete the feature. Then T002 -> T003 -> T004 -> T005 -> T006 extends that shell with required faithful vectors. T007 -> T008/T009 adds durable shared reuse; T010 batches the admitted pipelines; T011/T012 close acceptance. No parallel mutations planned. Reviewers inspect fixed artifacts independently. No automatic approval or bulk conversion of every entry.

T004-T006 also verify complete-source/background fidelity and difference preview, not merely recognition. T007/T008/T010 retain the three-version bundle, prefer only approved faithful-svg role, disclose original fallback and keep Needs vector work assets incomplete. T011 acceptance must not count a raster-only subject as a completed three-version bundle. Genuine vectors only; no embedded-bitmap substitution.
