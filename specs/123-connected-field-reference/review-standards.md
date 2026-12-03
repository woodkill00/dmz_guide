# Provisional independent standards and architecture review

Reviewed 2026-12-02. Planning analysis only; implementation is not approved or certified. Active feature remains122, confirmed in `.specify/feature.json`. Current HEAD is `eac38c3134302009b9f704fea56f2233f8a27caf`; no feature123 branch, selection or code change was made. The seven ignored draft artifacts in this directory are the complete proposed change scope for this review. Only this reviewer-owned report was written.

Procedure: repository `dmz-review` and workflow bridge; requirements, state/authoring/navigation/backup owners were inspected read-only. Source117 acquisition policy and strict existing pack/profile contracts are preservation constraints, not proof that new source adapters work. No tests, provider collection, account access or source parser contracts were executed.

## Standards findings

No supported security or repository-process violation in the proposed approach. It explicitly preserves loopback/token/origin protections, inert bounded collection, guarded authoring, redistribution review, separate player state, unchanged strict pack/profile schemas, compact navigation, existing timing budgets and deferred owner/device work. Keeping these as required acceptance gates is appropriate.

The draft must remain provisional until feature122 merges and the actual new feature is selected, artifacts are promoted through the applicable Spec Kit steps, and analysis findings are repaired/re-reviewed. Current baseline counts and researched pages are not new-feature verification evidence.

## Architecture/spec findings requiring contract repair

### A1 — High: durable craft target representation is missing

Requirements: FR007/FR008; tasks T017/T018. Draft locations: `contracts.md:21`, `data-model.md:19`, `tasks.md:33`.

The joint trial takes ordered quantities and selected alternative recipes, while the saved loot-list import/export reuses named plans. The data model only defines an optional build-reference extension; it does not define how named plans retain output quantities, recipe selection or printer scope. Actual `src/domain/run-plans.mjs:32` validates plans containing typed objective IDs, stops and reservations, with8plans/32objective references; it has no typed recipe/output-quantity contract. A100-goal transient trial is not automatically a representable saved plan. Without an explicit adapter/version contract, reload/import can lose the user's recipe choice or quantities, or implementation can silently widen state outside the reviewed model.

Minimal correction: specify the bounded saved craft-target representation and its mapping to existing Want to build/demand/named-plan owners, including ordering, quantity, selected recipe, scope and compatibility/version handling. Alternatively explicitly define which choices are transient and what a saved list preserves. Reconcile100trial goals with current saved-plan bounds without silently increasing existing limits. Add roundtrip, old-export, stale/catalog-mismatch and duplicate-demand cases to T018/T023.

### A2 — Medium: cross-module build-link lifecycle is unspecified

Requirements: FR005/FR008/FR012, SC005; tasks T009-T011/T014. Draft locations: `data-model.md:13-19`, `contracts.md:27`, `tasks.md:22-23`.

Builds live in an independent revisioned store; run plans live in the existing pack-keyed store (`src/domain/run-plans.mjs:188`). The draft allows selective restore and a versioned optional build reference but does not define the reference fields, catalog/pack binding, behavior on build deletion, or behavior when only one module is restored. Separate CAS transactions do not make a reference and its target atomic. A plan can consequently point to an absent/replaced/different-catalog build after valid selective restore, even though both individual modules validate.

Minimal correction: define the scoped reference tuple and whether linking follows a live build ID or a captured version. Define unresolved/stale handling for deletion, source/ruleset changes, independently restored modules and unavailable reference catalog. Readers must never silently substitute an active/default build or mark an unresolved link ready. Add explicit two-store conflict and selective-restore-order fixtures to T010/T011; preserve independent module restores rather than requiring an unrequested global transaction.

## Architecture clarification recommended before the affected slice

The companion catalog discriminants are trait/operator/skin/vehicle, but FR003/FR009/FR010 also add enriched relations and reviewed claims to existing location/story/boss owners. Name the exact durable claim/relation adapter and owning file for those existing identities, plus how their field locks and editor/source review see the enrichment. The current plan names canonical owners broadly but does not identify where a location-to-boss/loot relation or new boss fact is admitted when neither endpoint is a new companion record. This is a design clarification, not evidence that an existing schema cannot support it. Add it to T004/T005/T019/T020 before implementing those paths; do not solve it by relaxing the strict pack schema implicitly.

## Positive design assessment and limitations

The serial first Locations/Story slice, reuse of existing progress IDs and allocation algorithms, tri-state trait validation, explicit unknowns, separate FOB/X01 resource pools, early backup registration and source-blocked coverage reporting are sound preservation choices. A companion reference catalog avoids forcing new categories through existing strict pack records, provided exact identity/admission contracts are completed.

No implementation behavior, full DMZHub menu completeness, source rights clearance, current parser compatibility, performance, backup restore or browser flow was verified by this review. Physical Android, original screenshots, owner recovery/auth and native-app work remain deferred. No publication, merge or remote-CI approval is granted. A1/A2 should be repaired and reviewed before dependent implementation; this report does not block source-independent planning research.

## Reassessment of draft repairs — 2026-12-02

Re-read only the repaired provisional `data-model.md`, `contracts.md`, `tasks.md` and `plan.md`, with spec/quickstart preservation spot checks and read-only comparison to actual named-plan and file-bundle owners. Active feature is still122. No source collection, contracts or implementation tests were run.

- A1 is resolved at the design level: the new module owns the authoritative bounded planAttachments overlay, preserving additional output quantities, selected recipes, scope, priority and intent IDs.100transient rows versus32saved targets is explicit, with rejection retaining transient rows. Legacy run-plan v1 remains unchanged, and demand deduplicates by intent. T009/T017/T018 cover the corresponding implementation/negative cases.
- A2 is resolved at the design level: exact scoped build tuples and selection revision/hash distinguish exact/changed/missing/incompatible states; rename, selection edits, deletion, same-ID replacement, foreign scope and both restore orders have explicit behavior. No cascade/default substitution or cross-store writer is proposed. T010/T011 name lifecycle tests.
- The enrichment-owner clarification is resolved provisionally through strict supported claim structures or a bounded canonical-keyed enrichment table, T004 validation and T013's guarded adapter before enrichment admission. Existing first-slice Edit stays functional; new controls are gated.
- The backup design now matches `src/domain/workspace-manifest.mjs`: explicit selected files, module classification, checked downloads and per-owner restore links. The deliberate8-file addition and9-file rejection preserve32MiB/20MiB limits; it does not imply automatic cross-store restore. Finite crafting outcomes and local-only private impact summaries have explicit negative-test tasks.

One minor compatibility contract correction remains (FR008/FR012, SC005; T009/T011/T018): `data-model.md` calls the existing parent key a plan UUID. Current `src/domain/run-plans.mjs` accepts any nonempty bounded ID matching its `validId` pattern, including non-UUID IDs in valid v1 imports. Require the exact existing validated plan ID rather than narrowing parents to UUIDs; reserve UUID requirements for newly defined workspace/build/intent IDs. Add one accepted non-UUID legacy-parent fixture. This is a narrow draft wording/test correction; no implementation defect was observed.

No other supported blocking finding was found in the repaired design scope. Earlier A1/A2 paragraphs remain historical review evidence and are superseded by these design-level closures. Actual readiness still requires selecting feature123 after feature122 merges, the normal artifact promotion/analysis cycle and unexecuted implementation/source/browser acceptance gates.

Final compatibility closure: verified `data-model.md:19` now keys attachments by the exact existing validated plan ID, explicitly including non-UUID legacy IDs, and T009 requires the corresponding valid legacy-parent fixture. The remaining compatibility wording finding is resolved. No outstanding supported standards/architecture finding in this provisional reviewed scope. The separate generated integration checklist remains with the requirements reviewer; no implementation readiness, source-contract execution or feature selection is claimed.

Factual-baseline refinement review: read the new `research.md` baseline note, phase2 in `plan.md`, and T005/T007. They now distinguish the13existing Hajin/unplaced canonical records and six story identities from interactive-source map markers, explicitly treat the first list/read/edit delivery as partial, and gate positive area/X01 placement acceptance on proven/reviewed bindings through T003/T004. New enrichment/edit admission still waits for T013. This removes an implicit availability assumption without weakening full US1 acceptance or permitting invented coordinates/synthetic population claims. No new design blocker found. The13-record inspection is the integration owner's reported source observation, not a dataset audit independently executed by this reviewer. Feature123 remains provisional/unselected; no source, code, test or merge-readiness claim is added.
