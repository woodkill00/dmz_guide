# Feature Specification: Reliable interactions and source-update visibility

**Feature Branch**: `128-source-health-reliability`
**Created**: 2026-12-11
**Status**: Implemented and locally validated; hosted delivery evidence is recorded in the pull request
**Input**: Implement the approved reliability/maintenance work and source-update summary, using the Spec Kit analysis cycle.

## User Scenarios & Testing

### User Story 1 — Trust map actions (P1)

As a player, I can open a point editor and adjust a boss counter without a late map operation dismissing the editor, moving focus or swallowing my action.

**Independent test**: Exercise the previously timed-out point-editor/held-worker and boss-counter paths with deliberately delayed completion; verify visible editor, correct saved count and retained draft/focus.

**Acceptance scenarios**:
1. Given a selected owned point and delayed route work, when I open its editor, then editable fields remain available until an explicit departure or save/cancel.
2. Given a boss counter selected by keyboard, when I activate it while opening work finishes, then exactly one adjustment is saved and unrelated progress is unchanged.
3. Given a failed/stale write, when recovery is offered, then the previous saved state and unsaved candidate remain distinguishable and recoverable.

### User Story 2 — Get faster trustworthy feedback (P1)

As a maintainer, I get quicker focused checks without losing the full acceptance suite or accepting stale results.

**Independent test**: Compare a bounded setup/validation workload before and after on identical frozen inputs; run negative mutation fixtures and the affected complete journeys.

**Acceptance scenarios**:
1. Given unchanged test inputs, repeated setup avoids redundant work while preserving every tested record and source/privacy boundary.
2. Given changed input, cached or reused state is invalidated before reporting success.
3. Given a new failure, reporting retains the first failure and exact phase; retries cannot silently convert the original attempt to success.

### User Story 3 — See what source updates did (P2)

As the owner, I can open one compact page showing available update results for maps, weapons, items and upgrades, with actionable links.

**Independent test**: Display added, changed, unchanged, blocked, never-checked and unsupported results from bounded fixtures; follow links to the responsible source tools and affected records when identities are known.

**Acceptance scenarios**:
1. Given recorded check results, when I open the summary, then each domain shows its source, last check, outcome, scope and available counts without implying completeness.
2. Given a failed latest check, then the failure and previous successful data remain separate; a failed check never erases good data or appears current.
3. Given no local owner service or unavailable evidence, then the page remains readable and states unavailable/never checked rather than inventing zero changes.
4. Opening the page or a result link never starts collection, applies a proposal, edits content or writes player progress.

### User Story 4 — Know the real backlog (P2)

As the owner, I can distinguish completed engineering work, current issues and deliberately deferred manual tasks.

**Independent test**: Cross-check current roadmap/tracker entries against their cited delivery evidence; verify preserved historical failures and deferred owner tasks.

### Edge cases

Late worker replies; stale selection bindings; rapid keyboard/pointer activation; canceled navigation; quota/CAS failure; source changes during checks; interrupted result writes; missing/oversized/malformed local receipts; source-only identities with no native record; changed catalog version; absent optional services; private notes or backups accidentally present in result files; partial provider directories; repeated checks with no changes.

## Requirements

- **FR001**: Reproduce the two observed map timeout paths with bounded diagnostics, distinguish product and fixture failures, repair demonstrated causes, and retain deterministic regressions. If the original intermittent symptom does not reproduce, report trial count/rate rather than certifying a root cause.
- **FR002**: Preserve selections, drafts, exact-once counter updates, stale/quota recovery, accessibility and player state while late operations complete. Intentional departure/save/cancel retains its current behavior.
- **FR003**: Reduce measured repeated setup/processing in an identified bottleneck. Preserve coverage, assertions, source validation and functional deadlines; invalidate reuse on changed inputs. Do not substitute retries, removed fixtures or larger limits for a fix.
- **FR004**: Provide a navigable, compact source-update summary for maps, weapons, items and upgrades using existing checks/proposals. Show timestamps, scope, outcomes, available diff counts and existing review destinations. Support native affected-record links only when stable identities resolve.
- **FR005**: Keep latest attempts distinct from successful capture/review/application. Unknown counts are unknown, partial scope is labeled, and static/unconfigured providers are honestly unavailable. A source check is not gameplay or whole-game verification.
- **FR006**: Summary reads must be bounded, same-origin and privacy-safe. Expose only an allowlisted public-status projection, not raw files, tokens, credentials, private map points, profile state, filesystem paths or full imported prose. No new arbitrary fetch surface.
- **FR007**: Reuse existing collection, staged review, deduplication, transactional apply and manual locks. Summary viewing has no mutation/collection side effects and cannot bypass review. No new providers or automatic polling/collection.
- **FR008**: Update current roadmap/tracker status with exact evidence links; preserve historical evidence and explicitly parked owner tasks. Do not revive mandatory content verification or reopen game extraction, account access, Android acceptance or personal recovery. Recovery stays last.
- **FR009**: Verify domain/security boundaries, delayed browser interactions, narrow/wide layouts, keyboard/reduced-motion use and static fallback. Record exact tested revisions, before/after measurements, independent review and remaining limits.

### Key entities

Source-status row (domain/provider, outcome, last attempt/success, scope, optional counts and safe destinations); check attempt (distinct from captured/reviewed/applied data); interaction binding (selection/route/revision); benchmark receipt (input identity, workload, phase times and validation result); backlog entry (current disposition and evidence).

## Success Criteria

- **SC001**: Both reported interaction paths have recorded baseline trials and targeted delayed-completion regressions; the repaired affected path passes ten consecutive fresh-context trials in each affected engine without retries or deadline changes.
- **SC002**: On identical frozen inputs, an identified repeat-work workload improves its median setup/processing time by at least 20% across three samples, while mutation/negative tests and complete affected journeys still pass. Report absolute timings and scope, not a sitewide speed claim.
- **SC003**: The summary represents all four requested domains, including missing/blocked/partial evidence, and valid known record/tool links work at 320px and desktop widths without horizontal overflow or automatic source writes.
- **SC004**: Completed roadmap/tracker engineering entries cite actual acceptance; all previously deferred manual tasks remain visibly deferred.

## Assumptions and clarification decisions

The user approved all four proposed work areas. This rollout is owner-local, with a static readable fallback; it adds no accounts or deployment. Existing source permission/registration/apply gates remain authoritative. Use current stored check evidence and explicit existing tools rather than scraping merely to render the summary. Preserve independent domain-specific checks; do not force counts where an importer has no diff contract. Technical contracts and measurable bottlenecks are resolved during planning/research. No blocking user clarification remains.
