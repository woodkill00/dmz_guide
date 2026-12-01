# Independent Planning Review

Reviewed 2026-11-30 using the repository `dmz-review` instructions by direct path. Scope: requirements, architecture, security/privacy, legacy compatibility and proposed quality/engine admission. This is a planning review, not implementation acceptance.

Base/head: `fcdd399c5bf7b3bc58a9b78a3b22269123a53c62` (merge base with main and HEAD). Active feature: `.specify/feature.json` selects `specs/118-image-svg-workshop`. Reviewed the intended new `spec.md`, `plan.md`, `research.md`, `data-model.md`, `tasks.md`, `quickstart.md`, and `contracts/workshop.md`; production files were not changed. Artifacts are uncommitted and may change after this review snapshot.

## Standards findings

No blocking repository-standard violation found in the proposed scope. The plan preserves original assets, private/public separation, explicit rights classification, legacy PNG storage and separate vector backups. It labels all engine/performance evidence as pending and does not mistake planning review for implementation acceptance.

Exact author, navigation, build and resolver ownership remains unverified by this reviewer and is explicitly deferred to T001/T007. Those audit results must be recorded before dependent integration; the proposed filenames are not certified integration contracts.

## Requirements findings

- **P2 — Quality admission needs a complete rubric.** `spec.md` SC02 requires defining holes/lines for all ten simple fixtures, while the ten limited-color fixtures have no explicit recognition/palette/alpha acceptance rule. `plan.md` Phase 0 requests recognition review but does not define how it decides engine admission. Before T002 runs, identify fixture IDs, intended sizes and salient features; define a limited-color pass rule and record per-fixture pass/cleanup/keep-raster decisions. Define repeat count, warmup and the eligible population for p95 so results are reproducible. This does not require every textured render to become a successful vector.
- **P2 — Numeric geometry safety limits remain incomplete.** `contracts/workshop.md` bounds SVG bytes, paths, commands and depth, but describes coordinates/transforms/extents only as bounded. Define numeric coordinate/transform/extents limits and whether polygon/polyline points and any primitive expansion count toward geometry complexity before T004. Add rejection fixtures for the final limits. A finite value alone does not establish a practical render bound.
- **P2 — ReviewDecision is referenced but not modeled.** `spec.md` lists ReviewDecision; `data-model.md` has no corresponding definition. Define approval scope against the immutable variant/document hash, source freshness and intended use, and specify that edited copies need their own review before apply. Distinguish stale-source warning on a retained binding from approval of a new derivative.

These are corrections to settle in the owning artifacts before their dependent implementation/admission tasks. They do not prevent delivering the research and proposed feature plan to the owner.

## Reviewer checklist disposition

See `checklists/requirements.md`. Checked criteria assess planning clarity only. Unchecked criteria are explicit remaining planning work; no engine installation, benchmark, test run, physical device verification or production acceptance is implied.

The core architecture is reasonable: reuse existing vectors, trace bounded flat artwork locally in a killable worker, regenerate restricted geometry, review at real sizes, preserve PNG display fallback, and save editable vector projects separately. VTracer remains a candidate pending measured admission; the review does not select or approve a dependency.

## Independent Re-review — 2026-11-30

Re-read the repaired `spec.md`, `contracts/workshop.md`, and `data-model.md` against the three findings above. All three findings are resolved at the planning level:

- Quality admission now freezes 30 annotated sources before evaluation, requires four binary criteria for 10/10 simple and at least 8/10 limited-color cases, records all remaining dispositions, and defines warmup, 100 timing samples, nearest-rank p95 and failure inclusion.
- The contract now gives numeric coordinate, matrix, composed extent, stroke and opacity limits plus XML element, expanded geometry, scalar and per-path budgets. These are proposed validation constraints requiring future rejection tests, not measured renderer safety evidence.
- ReviewDecision now binds reviewer, use role/sizes, quality outcomes and exact source/preparation/settings/document/export hashes. Changed content or role creates an unapproved variant; identical-byte recapture preserves content review while distribution eligibility stays independent.

Verdict: no unresolved blocking planning finding. Requirements checklist updated by this reviewer. Exact router/resolver/author/build/private-root/backup ownership remains an acknowledged T001/T007 preimplementation gate and is intentionally unchecked. Engine installation/admission, implementation, tests, private-storage recovery and device evidence remain future work; this verdict approves neither a dependency nor production delivery.

## Scoped Amendment Review — Raster Fidelity Pair

Read the owner clarification and amended specification, plan, model, contract, tasks, quickstart, analysis and `original-assets.md`. The original/cutout pair is correctly made primary; untouched source bytes, native-coordinate reversible masks, alpha-only foreground RGB, separately labelled decontamination and unverified game composition are appropriately distinguished. Game-file feasibility remains read-only research, with extraction explicitly outside this feature's dependency path. This review does not independently certify the external tool compatibility or local game installation.

The earlier verdict applies to the vector plan before this amendment. Resolve these amendment consistency gaps before implementing the affected behavior:

- **P2 — SC01 excludes the new raster deliverables.** It still requires every accepted derivative to pass the restricted vector format. Scope that requirement to SVG/vector derivatives and define validation for accepted PNG/mask outputs separately.
- **P2 — Dependency order still gates mandatory raster work on optional tracing.** The final tasks chain remains T001 -> T002 -> T003 -> T004 -> T005 -> T006, so failed engine admission blocks the mandatory original/cutout slice despite the stated raster-first scope. Separate raster schema/preparation/editor/save work from trace-specific steps and state that its delivery does not depend on an admitted tracer.
- **P2 — Raster approval scope is missing.** ReviewDecision requires document/export vector hashes but does not define source/native reference/mask/cutout/processing-mode hashes or mask-edit invalidation for a raster-only subject. Add a discriminated raster decision or equivalent explicit approval scope before approving/applying cutouts.

**Clarification:** Under the existing 8MiB output cap, an accepted compact JPEG/WebP may expand into a single oversized native PNG cutout. Draft-only handling is honest; state explicitly that smaller selection cannot resolve a single oversized cutout and that it cannot be approved/exported under current limits. This does not justify silent downsampling or raising caps.

## Scoped Amendment Re-review — 2026-11-30

Independently re-read the repaired SC01, raster ReviewDecision, native-output contract and task dependencies, with their plan/analysis references. All amendment findings and the single-file size clarification are resolved at the planning level:

- SC01 now gives raster/mask outputs their own validation while retaining the restricted format for accepted SVGs.
- T001 -> T013 -> T014 -> T015 delivers the native original/cutout pair, manual mask refinement and private save/export independently of optional engine admission.
- Raster review is discriminated from vector review and binds source/native reference/mask/cutout hashes, native geometry and processing mode. Mask/edge/crop/mode edits create a new unapproved variant.
- A single oversized native PNG is explicitly ineligible for the capped native export/oversized saved payload. Draft preservation and labelled additional reductions do not claim successful native export; missing original dependencies require explicit re-selection.

Verdict: no unresolved blocking planning findings in the scoped amendment. The reviewer-owned amendment checklist is complete. The original unchecked integration-owner audit remains a deliberate T001/T007 preimplementation gate. This verdict does not certify game extraction, engine compatibility, actual image fidelity, runtime security, tests or feature delivery; none of those were implemented or executed by this review.

## Latest Scoped Review — Three Required Versions and Preferred Faithful SVG

Independently read the latest specification, plan, model, contract, tasks, quickstart, analysis and original-assets research. This owner clarification supersedes the earlier optional-SVG scope and the historical raster-pair-only completion criteria above.

Verdict: no new blocking consistency finding in this planning amendment. The final bundle consistently requires (1) untouched original, (2) genuine faithful SVG as the preferred approved display role, and (3) transparent raster cutout. AssetBundle retains all three references and marks the bundle incomplete when faithful SVG remains Needs vector work. The raster-first task chain is explicitly an incremental deliverable, not full feature acceptance.

The plan distinguishes faithful whole-original review from recognizability-based engine admission. Full source/background and intended-size comparison, difference overlay, residual-difference recording and post-optimization re-review are explicit. Neither a monochrome/map variant nor embedded raster can satisfy faithful-svg approval. Fixed geometry budgets remain intact; failure keeps an explicit original fallback rather than promising mathematically perfect conversion of arbitrary raster art. These are requirements for future visual review, not evidence that any candidate meets them.

The expanded installed-game observation is correctly limited to filenames/metadata in a stated scanned scope: no recognized loose image extensions is not proof of absence inside packed assets. UI-named bundles are candidates only; a compatible offline decoder and actual images remain unverified. Raw private inventory stays ignored. This reviewer assessed those claims for planning consistency and did not rerun the game-directory inventory, decode archives or validate extraction feasibility.

Previously recorded integration-owner, engine-admission, implementation/security, actual fidelity and delivery gates remain pending. The latest reviewer checklist below records this amended scope; earlier optional-SVG statements are historical only.
