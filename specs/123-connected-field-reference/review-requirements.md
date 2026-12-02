# Independent provisional requirements/tasks analysis

2026-12-02. Read-only review of proposed feature123 planning drafts; only this reviewer-owned report was written. Base HEAD: `eac38c3134302009b9f704fea56f2233f8a27caf`. Active pointer still selects feature122. No branch/pointer changes, implementation, source collection, browser journeys or new-feature tests were performed. This is a provisional plan review, not an implementation pass or merge authorization.

Reviewed all seven `.local/planning123` drafts and relevant existing run-plan and workspace-backup interfaces. The approved product scope is clear; there is no need to reopen the overall feature choice. Resolve the contract gaps below before dependent implementation.

## Blocking contract findings

### R1 — Persisted crafting goals and loot-list payload are not modeled

`contracts.md:21` requires named goal priority, quantity, printer scope and selected alternative recipe. `tasks.md:33` promises file roundtrip through named-plan persistence. However `data-model.md:19` defines only an optional trait-build reference extension and calls CraftTrial transient. Current `src/domain/run-plans.mjs` validates objectives as `{type,id}`, stops and reservation quantities; it has no craft-goal quantity/recipe/printer/priority representation. Its limits are eight plans and32 objectives per plan, while the proposed trial admits100 goals. Existing reservation numbers also cap at2,000,000 rather than the cash bound used elsewhere.

Consequence: two outputs of the same item using different recipes/printers or requested amounts cannot be proven to survive save/export/import, and an implementation must invent whether plans preserve requested outputs or merely ingredient reservations. A100-goal preview may be unsavable without an explained cap.

Repair the owning model/contracts and T017/T018 with an explicit bounded persisted representation or a documented projection into existing fields. Specify repeat-goal merging, priority order, quantity semantics (additional vs total/owned target), recipe and printer scope, limits and overflow behavior. State format/version compatibility with existing plans, and test old exports, competing/duplicate goals, selected alternatives, capped lists, monetary limits and import/reload roundtrip. Keep transient allocation results out of durable inventory; no second tracker is needed.

### R2 — Cross-module build-reference lifecycle and restore behavior are undefined

`data-model.md:13–19` puts builds in an independent module and links them from existing run plans; `tasks.md:22–23` integrates backup and linking. Neither contract defines what a plan reference contains beyond being versioned, or what happens when a referenced build is deleted, replaced by import, restored independently, renamed, changed, or belongs to a different catalog/ruleset. A whole-workspace bundle can legitimately contain plans without that module, and selective owner restores can occur in either order.

Consequence: a saved plan can silently resolve to a different build with the same ID after restore or be presented ready with no resolvable build. The current unknown-ID import rule addresses imported trait selections, not dangling build references between stores.

Specify stable reference keys including scope and the intended version/revision binding, plus a non-destructive missing/stale/incompatible resolution policy. Define user actions for unlink/relink and whether build edits update linked plans live or require explicit reconfirmation. Add T010/T011 tests for missing-module exports, both restore orders, deleted build, same-ID replacement, foreign catalog, and stale rules. No cross-store atomic write is required if links are deliberately validated/read-only and unresolved links are visibly retained.

### R3 — Backup integration contract does not match the current owner interface

`contracts.md:27` requires backup writer registration; `data-model.md:15` describes selective restore; T010 names workspace-backup/backup-scope plus an unspecified registry. Current `src/client/workspace-backup.mjs` creates a bundle from selected export files, validates/displays modules, then offers module download and an owner restore-page link. It does not discover every store or restore selected modules directly. `src/domain/workspace-manifest.mjs` owns module detection/metadata and current module limits; the client currently caps chosen files at seven.

Resolve this to an explicit reuse contract: add a reference-module discriminator, metadata, owner export/import route and bounded bundle capacity; retain per-owner preview/restore, and test omission/old bundles/eighth-module handling. Alternatively, any intended automatic store export or direct multi-store restore needs its own approved design and failure contract before implementation. Do not let an ambiguous registration instruction accidentally introduce a new workspace-wide writer.

## Additional actionable acceptance refinements

- **Finite crafting outcomes:** US4 asks for maximum per-recipe count. Define zero-consumption/retained-only recipes, zero output and no finite limiting resource. Use a bounded explained result (including an explicit unbounded/unsupported status where appropriate), never Infinity/NaN or guessed zero. Add T016/T017 negatives and keep material coverage distinct from unlock eligibility.
- **Accepted-build source changes:** FR010 protects accepted builds and the model retains ruleset versions, which is a good base. State explicitly whether an ordinary same-schema ruleset update, removed trait or corrected cost marks a build stale and requires user revalidation; test the displayed readiness of an attached run plan, not only that store bytes stay unchanged. This can be addressed together with R2.
- **Actual first-slice readiness:** T007's early end-to-end Locations/Story slice can use existing canonical records, as stated. Define which new first-slice detail pages already have functioning contextual Edit versus those that await T013; FR011 says all new public detail pages support it. An honest explicit slice gate avoids calling an incomplete editor journey shipped.
- **Change-feed privacy boundary:** Keep source before/after claims public and compute affected private goals locally from the current module/profile. Add a negative that private plan/build names and ownership never enter generated pages, collected snapshots, source URLs or sanitized sharing files without explicit inclusion. Existing general separation requirements support this; naming the observation point makes T020 testable.

## Traceability and sequencing assessment

All FR001–FR014 have named tasks and each user scenario has an independent test journey. The design preserves the existing inventory/recipe/weapon/boss owners, unknown-source semantics, seven main sections, no-account scope and explicit physical/owner deferred work. No orphan requirement or evidence of a guessed game mechanic was found in these drafts.

The main sequencing improvement is to make persisted goal contracts and cross-module reference resolution part of T002/T004/T009/T010, before T011/T018 depend on them. Identify `workspace-manifest.mjs` and existing per-owner restore interfaces explicitly in T010. T003/T004/T013/T015 appropriately distinguish source discovery, validation, editing and real-data admission; do not present synthetic UI completion as source population. Source-independent US1 work may proceed only after the blocking artifact repairs, with the existing reader/editor owners used explicitly.

## Evidence unknowns versus product decisions

Source DOM/inert-JSON contracts, pagination, field availability, supported game/build mechanics, record matching and image redistribution rights remain evidence unknowns. The drafts correctly make these bounded research/admission tasks and preserve partial/blocked reporting. This review did not independently verify provider pages or any claimed catalog total. Do not resolve those unknowns through fabricated costs, aliases, coordinates, bonuses or coverage counts.

The approved product scope does not require further user approval merely because those facts are unknown. R1–R3 are unresolved implementation/behavior contracts to repair using the approved reuse constraints; they are not a reason to reopen traits/operators/vehicles/crafting inclusion. Explicitly deferred screenshot/image-owner review, physical Android, owner recovery, auth/sync, native distribution and publication remain deferred and are not passing evidence.

Verdict: repair R1–R3 and re-analyze the owning artifacts before selecting/implementing dependent feature123 work. No implementation acceptance can be certified from these drafts.

## Reassessment after artifact repairs

2026-12-02. Re-read the repaired data model, contracts, task dependencies, plan, specification and quickstart. The active feature pointer remains122. This reassessment supersedes the initial blocking verdict for R1–R3; it does not certify implementation or source population.

**R1 resolved at planning level.** The new module now explicitly owns bounded plan attachments and craft intents, additional-output quantities, selected recipe/printer scope and priority. Legacy run-plan v1 remains unchanged. The100-row transient/32-row persisted distinction rejects over-cap saves without dropping rows. Demand uses namespaced intent identities exactly once, orphan attachments remain retained/inactive, and T009/T018 cover validation/roundtrip rather than silently copying derived allocation to inventory.

**R2 resolved at planning level.** Exact scoped build tuples, selection revision/hash, rename versus selection-edit behavior, deletion/replacement, incompatible source/ruleset changes, explicit reconfirmation and either restore order are defined. Read-only unresolved-reference resolution avoids a cross-store writer. T010/T011 now name the lifecycle tests, including displayed stale/draft readiness. The model also preserves unattached/orphan data instead of cascading deletion.

**R3 resolved at planning level.** Contracts now identify the actual workspace-manifest discriminator/metadata and per-owner restore-page interface, keep bundle inspection/download distinct from restore, and explicitly reject automatic multi-store export/restore. The eighth-module/ninth-file cases and unchanged byte budgets are test obligations in T010. Old/omitted modules do not clear data.

The additional refinements are also addressed: finite/unbounded craft outcomes and zero-output invalidity have named tests; ordinary ruleset/cost changes stale readiness without rewriting selections; first-slice Edit uses existing supported adapters while enrichment waits for T013; public claims and locally calculated affected private goals have explicit negative privacy tests. Existing-record enrichment now has a strict canonical scoped owner/adapter path rather than widening pack schemas.

No remaining blocking requirements/task inconsistency identified. All FRs remain traced to tasks, the source-independent first slice remains feasible using existing records, and source discovery/rights/game-mechanic unknowns remain evidence gates rather than assumed facts.

One non-blocking compatibility wording clarification should be carried into implementation: the attachment paragraph calls the existing plan key a UUID, while `src/domain/run-plans.mjs` accepts any bounded safe plan ID through its current validator. Resolve parent identity using the exact existing `plan.id` contract; do not newly reject a valid historical/imported non-UUID ID when attaching a build or craft intent. A regression fixture with such an old valid plan is useful. This requires no schema change or product decision.

Final provisional verdict: the repaired drafts clear this review's artifact blockers. After feature122's merge and the root's remaining independent analysis gates, feature123 selection can proceed under the existing workflow. Test implementation, real-source admission, bounded import/backup behavior and browser acceptance remain future work; no tests were run or marked passing for feature123 by this reviewer.

## Final requirements-quality checklist reassessment

2026-12-02. Evaluated `.local/planning123/integration-checklist.md` as the independent requirements reviewer and marked CHK001–CHK012 satisfied at requirements-quality level only. The corrected model now explicitly accepts existing validated non-UUID plan IDs, and T009 names a historical-parent regression fixture, closing the prior non-blocking wording note.

Checklist evidence mapping:

- CHK001: dated research ledger, FR001/SC001 and T001/T024 require dispositions and preserved existing/deferred capabilities. This check does not independently authenticate provider coverage or certify T001 source evidence collected; the ledger's completeness must still be verified against observations during that task.
- CHK002–CHK005: source/review contracts, canonical scoped relation/enrichment model, first-slice Edit gates, trait unknown/stale validation, separate ownership and strict author/media admission are specified and traced to T003–T015/T019/T020.
- CHK006–CHK008: bounded target overlay, dedup/quantity/printer/recipe semantics, finite outcome handling, exact reference lifecycle, historical plan-ID compatibility and file-bundle/per-owner restore limits are explicit with named negative/roundtrip tasks T009–T011/T016–T018.
- CHK009–CHK011: public/private change boundaries, sanitized export defaults, navigation/accessibility/viewport gates, source-population versus synthetic evidence and deferred device/auth/screenshot/publication work are explicit in contracts/spec and T015/T020–T024.
- CHK012: all fourteen FRs have tasks; admission/state-backup/UI ordering, independent analysis, artifact repair and final convergence gates are recorded. Implementation remains serial and conditional on the feature122 merge/selection workflow.

No outstanding requirements-quality finding identified. These twelve checks certify sufficiently specified requirements and test obligations, not finished research, implementation, source capture, safety tests, browser results or feature acceptance. The current active pointer was rechecked as122; no pointer, code or owning planning artifact was changed during this checklist evaluation.
