# Acceptance and implementation handoff

No new application page exists yet. This file describes the planned acceptance, not instructions to use a live feature.

## Setup

Select feature with `py -3 scripts/select-feature.py 126-guided-content-verification`. Read spec, plan, contracts and analysis. Implement one gated slice at a time. Use disposable fixture catalogs/browser contexts, temporary author roots and map workspaces; never the owner's current profile. Keep the running owner reader and its storage untouched. Use existing test harness origin/port allocation; no production writer for tests.

## Traceability and required evidence

| Requirement    | Task coverage                                     | Acceptance                                                                                                                                                                                                     |
| -------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FR-001, FR-002 | T001,T004,T009,T010,T012,T017,T020,T030           | Find every admitted subject; alias search; zero-gap records reviewable; exact paginated count; protected records absent from payloads.                                                                         |
| FR-003         | T002,T010,T013,T017,T022,T025,T031                | Five domain cases show field-specific instructions and sufficient-evidence example.                                                                                                                            |
| FR-004         | T005,T006,T008,T010,T012                          | Save/resume exact step/draft; stale tab and storage failure preserve old state.                                                                                                                                |
| FR-005         | T003,T005,T006,T007,T008,T011,T012                | All decision paths have reason rules; unchanged confirmation/dispute/not-applicable/defer save to repo without a correction receipt; legacy checked and bulk deferral cannot certify facts.                    |
| FR-006         | T002,T005,T008,T015,T019,T020,T023,T024,T027,T028 | Dependency matrix below; changed preview rejected; history retained.                                                                                                                                           |
| FR-007         | T002,T005,T011,T025,T027,T028                     | Copied reports not independent; mode/build unknown and conflicts remain visible.                                                                                                                               |
| FR-008         | T003,T006,T011,T014,T016                          | Exact art/glyph/context distinctions; cancellation/quota/private redaction and explicit promotion.                                                                                                             |
| FR-009         | T007,T008,T015,T018,T021,T026,T027,T030           | Typed editor handoff, field locks, readable impact, receipts, retry and saved/refresh-failed.                                                                                                                  |
| FR-010         | T002,T013,T014,T016                               | Identity/category/rarity/stack/acquisition and station/input/output/unlock/consumption tested.                                                                                                                 |
| FR-011         | T002,T017,T018,T019                               | All 24/5 navigation slots; objective steps/tier requirements; fixed page unknown remains unknown.                                                                                                              |
| FR-012         | T002,T020–T024                                    | Correct map/floor/registration; entrances/keys; duplicate separation and segment-only observation.                                                                                                             |
| FR-013         | T002,T025–T028                                    | DMZ untested warning, actual source mode, trials/target assumptions and precise patch effects.                                                                                                                 |
| FR-014         | T005,T007,T008,T015,T016,T018,T019,T024,T028      | Before/after profile hashes unchanged; impact matches calculator only after applied correction/explicit rebind.                                                                                                |
| FR-015         | T006,T008,T011,T012                               | Version/size/refs/import conflicts, identical no-op, no secret/player data export, failed partition preserved; selected-image download/import relinks by hash, missing/mismatched image stays visibly missing. |
| FR-016         | T009,T010,T012,T022,T029,T031                     | Keyboard/numeric alternatives, widths/zoom, no hidden controls or click-target movement.                                                                                                                       |
| FR-017         | T001,T004,T010,T012,T019,T030,T031                | Separate review/evidence/completeness counts; no whole-game 100%; exclusions/staleness/limits explicit.                                                                                                        |
| FR-018         | T007,T008,T014,T016,T021,T022,T026                | Add missing item/access/weapon proposal, duplicate suggestion, absent-subject/index guard race, validation and canonical receipt; retry cannot duplicate creations.                                            |
| FR-019         | T008,T011,T012,T027,T028                          | Source error preserves last valid content; no false fresh badge or bypass.                                                                                                                                     |

## Dependency matrix

Edit recipe cost -> stale that cost decision and dependent forecast preview, not unchanged artwork. Change source claim bytes -> reopen that report even if snapshot ID reused. Change unrelated source paragraph -> no gameplay invalidation. Change map registration/floor/image -> stale dependent placements and segments. Change edge geometry/direction/door with same edge ID -> stale relevant traversal. Change weapon attachments/variant/mode -> separate measurement subject. Relevant patch with uncertain variant match -> explicit unresolved recheck, not automatic numeric update. Retire subject -> preserve history/unresolved reference. Update protocol minimum evidence -> re-evaluate old conclusion without deleting evidence.

## Owner walkthrough after implementation

1. Item: find a missing exact-art case; compare two reports; defer/reopen; attach a private contextual image and verify it does not clear exact-art; select appropriate evidence and review a correction.
2. Recipe: correct one ingredient count in disposable content, inspect dependent Needed/upgrade differences, save/retry lost response, refresh reader and explicitly rebind fixture profile. Original quantities/completions unchanged.
3. Order/upgrade: open one multi-line objective and one tier, inspect prerequisites/consumption and source page uncertainty; make field-level decision without completing gameplay task.
4. X01: select second-floor entrance, inspect key and locker dependencies, reject unregistered placement, apply a registered proposal; change edge geometry and confirm targeted stale state.
5. Weapon: compare provisional provider report and DMZ warning, enter trial with unknown target health, confirm exact damage stays unknown; inspect relevant patch recheck.

Record task success, unclear prompts and screenshot/focus evidence. SC-002 owner usability evidence is pending until actually performed. Synthetic walkthroughs prove software behavior, never actual DMZ mechanics. Physical Android and real-owner recovery remain separately deferred.

## Checks to execute during implementation

Targeted Node tests in tasks first; current `npm run audit:content` and `npm run verify:content`; relevant map/author suites; new verification three-engine harness and existing affected browser journeys; existing format/check/build/link and CI gates. Exact commands/receipts recorded when run, not marked passed from this plan. Live source health checks stay optional and separately dated.
