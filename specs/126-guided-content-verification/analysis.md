# Spec Kit consistency analysis

Date: 2026-12-05. Planning cycles1–2 reviewed feature126 artifacts on base `0a3242afaf2109ef48379ed8154116885a4d6ca8`. Implementation analysis follows below. Analysis is read-only; repairs are separate implementation/artifact edits followed by re-review.

## Cycle 1

Inputs: spec/plan/tasks/research/data-model/ux-guide/contracts/quickstart and constitution. Pinned Spec Kit templates resolved with repository Bash scripts; no extensions.yml exists, so no hooks apply. Clarification review resolved local owner saves, field locks and rollout defaults from existing user instructions. Missing game facts remain intentional inputs, not invented planning answers.

| ID      | Severity   | Finding                                                                                                                                              | Repair                                                                                                                                                                 |
| ------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A126-01 | Medium     | No-change confirmation/dispute/not-applicable review had private storage but no explicit repository save path; correction receipt appeared required. | Separate no-change editorial save with current case binding, editorial CAS and operation ID; optional/required receipt discriminator; T007/T008 and FR-005 acceptance. |
| A126-02 | Suggestion | Create-operation guards less explicit than update guards.                                                                                            | Explicit create/update, owner-issued ID, absent-subject/index revision, endpoint validation and idempotent receipt; FR-018 race acceptance.                            |
| A126-03 | Suggestion | Private-image export referred to an unspecified existing mechanism.                                                                                  | Concrete notes-only JSON, selected image downloads/fallback, multi-file hash-validated relink and visible missing-media status; T006/T012 acceptance.                  |
| A126-04 | Suggestion | Parser depth/reference and existing media-dimension bounds needed concrete values.                                                                   | plan technical limits specify depth/text/ref counts and preserve stricter page transaction limits.                                                                     |

Standards review reported no supported blocker/high/medium issue; spec review reported A126-01. Reviewers independently assessed requirements quality, not running behavior.

## Cycle 2

Fresh re-review confirms A126-01 resolved; suggestions addressed and no new blocker/high/medium findings in reviewed scope. VQ-01–08 satisfied in written design, attributed in review.md. All FR-001–FR-019 have explicit tasks and acceptance rows. Six user stories map to phased tasks; all32 production tasks remain unchecked. No unsatisfied constitution exception, unresolved template or planning clarification identified.

## Executed planning evidence

- Repository Spec Kit `resolve-template.sh spec-template --json`, `setup-plan.sh --json`, `setup-tasks.sh --json`: successful using installed Git Bash; active feature explicitly selected with `py -3 scripts/select-feature.py`.
- `check-prerequisites.sh --json --require-spec --require-tasks --include-tasks`: successful, correct feature/doc paths.
- `node scripts/content-audit.mjs`: successful scoped report, 860 eligible/indexed field flags; see research.md for counts and limitations.
- Final mechanical planning check: 13 Markdown files; task IDs unique/sequential T001–T032; 19 spec requirements represented in acceptance matrix; relative Markdown targets, trailing whitespace and unresolved-template scan clean. Prerequisite check repeated successfully after repairs. `git diff --check` also clean; custom scan explicitly covered intended untracked planning files.
- No application tests/build/CI or real gameplay/device/owner recovery executed for this documents-only change. Existing main test status is not acceptance evidence for unimplemented feature126.

## Implementation handoff

Planning is ready for bounded implementation starting T001; this verdict does not mark production tasks done. Apply the same analyze → repair → re-analyze cycle when contracts change. Implementation convergence, actual tests, owner usability evidence and fresh fixed-diff independent review remain required before claiming delivery.

## Implementation analysis and convergence

Reviewed all19 functional requirements, six user stories, original32 tasks, governing constitution and the scoped owner/storage/navigation/test contracts. Convergence appended T033–T041 for observed gaps; no requirements were deleted to hide them.

| Finding                                                                                                                  | Repair / reproduction                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Repository-only review could lose attached private images; saved evidence was difficult to inspect.                      | Persist private review/media first; expose saved private/repository evidence and visible missing files; fresh-context browser restoration tests. |
| Single-field completion could hide other unchecked fields; uncomputed freshness inflated current counts.                 | Per-field aggregation, explicit pending freshness, `stale === false` for current evidence coverage.                                              |
| Image replacement and copied URLs lacked sufficient dependency/provenance distinctions.                                  | Hash referenced artwork/floor bytes, preserve claim scope, reject same-page corroboration.                                                       |
| Gameplay stat confirmation accepted empty conditions.                                                                    | Require field-specific conditions and a specific measured stat/trials; unknown health never yields exact damage.                                 |
| Unrelated page edits could count as an applied factual correction.                                                       | Server-produced changed-field receipts and canonical fingerprint checks; unrelated-field and typed-access regressions.                           |
| Numeric consequences appeared only after saving.                                                                         | Existing owner preview now includes read-only before/after reference requirement totals.                                                         |
| Source coordinate labels could be mistaken for calibration.                                                              | Closed known canonical/aligned frames; unknown registration blocks precise approval.                                                             |
| Private map correction receipt could reference another X01 point; changed road binding rejected its own successful save. | Explicit persisted source origin; current record/hash/revision checks; distinct pre/post graph bindings.                                         |
| Alternate entrances did not participate in stale checks or applied access attribution.                                   | Typed OR-of-AND relationships, transitive reference dependencies and owner-field mapping.                                                        |
| Archive/capacity and retired-reference recovery needed concrete paths.                                                   | Validated backup coverage and CAS, shared-image preservation, quota/forensic export, retained notes export without factual controls.             |
| Queue lacked field filtering; Next reset to identity.                                                                    | Persisted field filter and next eligible unchecked field; two-item picture-session browser test.                                                 |
| Repeated long links exceeded the topology budget.                                                                        | Short collision-checked navigation aliases; full stored identities and unchanged12MiB limit.                                                     |

Independent bounded re-reviews report the cited high/medium findings repaired. Software test results and remaining owner acceptance are recorded in `verification.md`. No software pass is promoted to game-data verification.

Final protected-content regression found reverse links/shared metadata could reintroduce a hidden record. T041 filters all such projected metadata through the existing spoiler guard. The synthetic public item remains admitted while protected IDs/titles are absent. Independent safety re-review reproduced the repair;43 affected tests passed. Final assessment:19 requirements, six user stories,41 software tasks and governing constitution checked; no remaining supported buildable gap. Actual owner/gameplay acceptance remains pending.
