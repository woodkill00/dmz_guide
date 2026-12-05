# Feature Specification: Guided content verification

**Feature Branch**: `126-guided-content-verification`
**Created**: 2026-12-05
**Status**: Planning; application implementation not started
**Input**: Help the owner systematically verify item facts/pictures/recipes/locations, map placements/X01 floors/locked rooms/routes, Orders/upgrades and DMZ weapon statistics, and add or correct missing information.

## User Scenarios & Testing _(mandatory)_

### User Story 1 — Know what to check next (Priority: P1)

The owner opens one verification desk, selects a subject or “Continue my review,” and receives a small, ordered checklist with the current facts, the reason for review and instructions for checking them. They can review an existing fact even if no automated gap was detected.

**Why this priority**: Existing audits expose gaps but do not provide a complete, guided evidence workflow.
**Independent Test**: A seeded item case can be found, opened, deferred and resumed without changing inventory or content.
**Acceptance Scenarios**:

1. Given indexed gaps and otherwise complete records, when filtering by domain/category/map/field/status or searching an alias, then matching records remain reachable and the list states its scope and any truncation.
2. Given a partially finished review, when reopening its link, then the same entity, field, step, draft and evidence remain available; changed underlying facts are clearly stale.
3. Given a case that needs gameplay, when selecting “Check later,” then a reason and next action are saved without marking its claim confirmed.

### User Story 2 — Verify an item and safely correct it (Priority: P1)

The owner checks an item’s identity, artwork, rarity, stacking, recipe and acquisition hints. The helper explains what is missing, supports evidence and corrections, and shows the consequences before saving.

**Independent Test**: Correct one recipe in a disposable catalog; inspect a change to its linked requirements without modifying player quantities.
**Acceptance Scenarios**:

1. Given two conflicting costs, when evidence is attached and one is proposed, then both source reports remain visible with the decision and applicable game context.
2. Given a category symbol, when accepting its image as a symbol, then an exact item-art gap remains open.
3. Given a reviewed correction, when saving, then the owner sees whether it is draft, saved to repository, or refreshed in the reader; nothing reports gameplay confirmation merely because saving succeeded.
4. Given an already existing item, when entering an alias or uploading another image, then the helper proposes the existing identity before allowing a distinct new record with an explicit reason.

### User Story 3 — Verify progression requirements (Priority: P2)

The owner works through every Hajin and X01 Order group, objective and upgrade tier, checking actual instructions, prerequisite conditions, counts, locations and rewards.

**Independent Test**: A seeded multi-step Order and tiered upgrade have individually reviewable fields and linked readers/editors.
**Acceptance Scenarios**:

1. Given reported chapter sequence but uncertain fixed page placement, when reviewing the roster, then navigation placement and confirmed in-game page number are shown separately.
2. Given a changed prerequisite or cost, when reviewing its impact, then linked recipes and requirement totals identify the change; marking editorial review done never completes the player’s upgrade or Order.
3. Given an unresolved cost or consumption rule, when deferring, then forecasts retain the uncertainty instead of substituting zero.

### User Story 4 — Verify map geometry and access (Priority: P2)

The owner compares a marker with source imagery and gameplay landmarks, specifies its map/floor and verifies entrances, keys and route segments. The helper directs them through what must be observed.

**Independent Test**: Correct a seeded X01 second-floor marker, record a locked entrance and invalidate a route observation after its geometry changes.
**Acceptance Scenarios**:

1. Given source coordinates with unknown registration, when opening the comparison, then no destination position is guessed and placement approval is blocked until registration is established.
2. Given two markers of the same type/name at different floors or entrances, when comparing them, then neither is merged merely because their names match.
3. Given a verified walk-through segment, when the relevant floor/geometry/access assumptions change, then that segment is stale; unrelated segments keep their evidence.
4. Given only a proximity route, when reviewing it, then it is explicitly an unverified connector hypothesis and never advertised as a verified navigable or optimal road route.

### User Story 5 — Verify DMZ-specific weapon measurements (Priority: P3)

The owner compares provider reports with repeatable DMZ observations, using a worksheet that captures the conditions and limits of the measurement.

**Independent Test**: A non-DMZ provider value, a DMZ provider warning and an uncertain field measurement stay distinct through saving and refreshing.
**Acceptance Scenarios**:

1. Given multiplayer/Warzone statistics, when viewing them beside DMZ data, then the original mode and provisional label remain; a reachable DMZ page does not certify its values.
2. Given an unknown target health value, when recording shots to kill, then the observation can be saved but exact damage is not inferred.
3. Given a relevant patch report, when reviewing affected variants/stats, then those claims enter a recheck queue without silently changing numeric values or unrelated weapons.

### User Story 6 — Keep review work usable and trustworthy (Priority: P1)

The owner works with keyboard, touch or mouse, exports private review work and revisits changed sources without losing decisions.

**Independent Test**: Complete an item review with keyboard at narrow width, then reproduce a stale-save conflict with two disposable tabs.
**Acceptance Scenarios**:

1. Given a manual field lock, when a provider changes that field, then the difference remains reviewable but the manual value is preserved; the lock itself conveys no verification.
2. Given a failed write, lost response or stale tab, when retrying, then no duplicate decision or partial correction is applied and the draft remains recoverable.
3. Given private evidence, when preparing a repository correction, then only explicitly selected, rights-reviewed and redacted media can be promoted; player state is excluded.

### Edge Cases

- Missing or retired entities; alias collisions; changed IDs; conflicting sources derived from the same original; unknown game build; unsupported schema version; missing sources.
- A valid fact with no automated gap; factual rejection versus not applicable; a single unsuccessful loot search; multiple recipes/stations/yields; reusable keys; alternative entrances; unknown stack limits.
- Empty and over-limit queues; protected/spoiler records; offline sources; inaccessible images; storage quota errors; cancelled evidence uploads; concurrent tabs; save-success/refresh-failure.
- Source image replacement; coordinate-space change; ambiguous floor names; one-way connectors; inaccessible locked doors; graph edits with surviving edge IDs.
- Stale legacy “checked” records; incomplete records that cannot become confirmed; contradictory gameplay observations; a recipe change requiring explicit content-version rebind.

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: Provide one entry point with domain/category/map/status filters, name/alias search, continue-review and next-case actions, direct contextual links and explicit loaded/eligible/excluded counts.
- **FR-002**: Permit review of every admitted record and relationship, including records with no detected gap; identify cases by stable subject and field rather than display names.
- **FR-003**: Display current value, missing/conflicting reason, source/date/mode/build and short domain-specific checking instructions at each step.
- **FR-004**: Persist draft step, evidence and defer reason; separate workflow state, evidence conclusion, staleness and correction/application state.
- **FR-005**: Allow confirm-with-evidence, correct, add missing, dispute, not-applicable with reason, and defer; never turn legacy checked states or bulk actions into gameplay confirmation.
- **FR-006**: Bind each decision to its exact field/relationship dependencies and applicable game context; preserve history and reopen affected claims when dependencies change.
- **FR-007**: Distinguish provider reports, independently corroborated reports and contextual gameplay observations; show unknown build and conflicting evidence explicitly and never count copied reports as independent.
- **FR-008**: Support links, notes and uploaded images with captions, role, date/context, rights and privacy review; distinguish exact artwork, category symbols and contextual screenshots.
- **FR-009**: Preview corrections and their dependent effects before explicit repository save using the existing owning editors; preserve manual field locks and stale-write protection; expose saved-versus-refreshed results.
- **FR-010**: Verify identity, aliases, category, rarity, stack/slot rules, acquisition conditions and recipe input/output/count/station/unlock/consumption rules without inventing unknown values.
- **FR-011**: Verify Order roster, page/chapter placement, per-objective steps, requirements/prerequisites/consumption/rewards and upgrade tiers independently; provide direct links to each subject.
- **FR-012**: Verify map/floor/coordinate space, calibrated placements, access relationships and route segment assumptions separately, preserving provider copies and duplicate-review decisions.
- **FR-013**: Verify weapon values with mode/build/variant/attachments/range/hit-region/target conditions and method/trials/uncertainty; retain provisional non-DMZ labels and provider disclaimers.
- **FR-014**: Keep editorial review, canonical content and player inventory/progression separate; reviewing, correcting or importing evidence must not grant stock, blueprint ownership or completion.
- **FR-015**: Offer bounded, versioned private review export/import with readable preview, merge/conflict choices and previous-valid-state preservation; exclude unrelated profile and account data.
- **FR-016**: Provide compact, responsive, keyboard-accessible controls, non-color status text, stable focus, visible labels and non-drag alternatives; avoid nested document scrolling and obscured controls.
- **FR-017**: Show scoped completeness and evidence coverage separately; unknown complete-game coverage, limited indexes, stale cases and not-applicable exclusions cannot become a misleading 100% verified badge.
- **FR-018**: Give user-reported new records and relationships a duplicate check, validation, source/context capture and explicit preview before addition to their canonical owner.
- **FR-019**: Retain the last valid reference if a source is unavailable; show retrieval failure separately from unchanged data and provide a manual evidence path without bypassing provider restrictions.

### Key Entities

- **Verification case**: Subject, field or relationship, relevant current dependencies, instructions and linked reader/editor.
- **Review session**: Resumable selection, filters and unsaved work.
- **Evidence**: Dated contextual observation or source capture, origin, asset role, rights and privacy decision.
- **Decision**: Field-scoped conclusion, reasons and evidence references; history and freshness.
- **Correction proposal**: Reviewed canonical change and impact, owner/revision, application receipt.
- **Protocol**: Versioned domain checklist and minimum evidence rules.

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: Every record in the declared admitted scope is reachable for review; gap counts reconcile with an independent export and any excluded/limited scope is stated.
- **SC-002**: In a five-case owner walkthrough (item, recipe, Order/upgrade, X01/access, weapon), each case can be deferred or decided without developer assistance; misleading instructions block acceptance.
- **SC-003**: Saving a review, navigating away and returning preserves its step, evidence and values in every supported browser test; stale writes preserve both drafts and the previous valid content.
- **SC-004**: All changes in the dependency test matrix reopen exactly the affected claims; no source-only, inherited legacy or mode-mismatched case becomes gameplay-confirmed.
- **SC-005**: All acceptance tests leave inventory and player completion unchanged; corrections produce the expected linked requirement differences only after explicit application and required content-version rebind.
- **SC-006**: At 360, 768 and 1440 CSS-pixel viewport widths and 200% text zoom, the complete guided journey remains usable without page-wide horizontal scrolling or hidden primary controls.
- **SC-007**: Synthetic acceptance covers every requirement and safety failure path; software passing status is displayed independently from real gameplay verification.

## Assumptions

- Single local owner; repository saves use the opt-in author service. Static reading and private notes remain useful without it. Public roles/login and remote collaboration are future work.
- This delivery prepares the specification, contracts, tasks and analysis; production implementation follows the reviewed plan.
- Existing permitted providers remain research inputs. A source report is not proof of a current-build game fact. New evidence does not automatically publish screenshots.
- Existing scoped catalogs are the denominator; no claim to enumerate the whole game. Owner-supplied evidence and explicit unknowns are valid outcomes.
- Real-owner backup/recovery, Android-device checks, game-file decoding and account APIs remain separately deferred.
