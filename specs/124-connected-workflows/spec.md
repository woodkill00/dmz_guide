# Feature Specification: Connected workflows and trait planning

Feature branch: feature/124-connected-workflows. Created2026-12-03. Status: implemented and locally verified; inherited/deferred gates recorded in verification.md. Owner: local single-user guide. Input: implement all ten proposed improvements through Spec Kit analysis/fix cycle.

## User Scenarios & Testing

### US1 — Personal trait observations and builds (P1)
Record a revealed random/Prestige slot and independently mark a trait unlocked, choose traits for a named build, save/reload and compare presets. A revealed assignment remains a player observation, not a source fact. Independent acceptance: a Random Skills trait assigned to a random slot survives reload/export; unlocked is independent of selection; invalid fixed-slot/category/duplicate assignment is rejected; opening an old workspace retains everything. Selected source/observed nodes and their edges are visibly marked without inventing prerequisite rules.

### US2 — Act on outstanding goals (P1)
An outstanding dashboard item offers Collect and Inspect; a known map association offers a qualified Map link. Existing upgrades/Orders/weapons/blueprint completion controls stay authoritative. Independent acceptance: Collect opens Quick collect focused on the same item and saved pack; collecting uses existing transactional inventory actions, not navigation side effects. Unknown map placement is not invented.

### US3 — Fluid details and return navigation (P1)
Informational detail dialogs share bounded sizing, explicit Close/Escape/outside dismissal and focus return; weapon inline details and map panels retain their suited interaction with common viewport bounds. Existing destructive/transactional confirmation guards retain explicit approval. Lists retain search/category/catalog/scroll through detail and return, without storing numeric editors or drafts. Independent acceptance: repeated clicks/scroll/Back work across trait/item/weapon/upgrade/Order lists; no horizontal overflow or disappearing dialogs.

### US4 — Inspect source quality (P2)
Filter missing/conflicting/source-reported/verified reference facts, distinguish local artwork from public media rights, and open exact record/edit actions. Independent acceptance: a source-reported fact is never labelled verified; current before/after and manual-lock review remains intact; no new public facts or source mutations are made by filtering.

## Functional Requirements

- FR001 Personal observations: bounded per-catalog revealed-slot assignments and unlocked IDs persist via the existing revision-checked reference workspace and its existing backup/restore module. Retain unavailable observed trait IDs visibly; no source catalog edits. Reject malformed/oversized/duplicate records and fixed-node assignments; explicit clear is reversible through previous-snapshot recovery. New slot assignments validate Random Skills vs Prestige eligibility. Observations do not certify game unlocks/rules.
- FR002 Selection distinction: unlocked/locked-not-recorded and selected-for-build are separate controls/statuses with text/checkmarks. Known or revealed nodes can be selected through the existing build inputs; unassigned slots cannot fabricate traits. Profile/schema1 fields remain readable; optional extensions do not rewrite existing state on read.
- FR003 Paths: highlight only diagram connectors adjacent to selected named/revealed nodes; document this as visual selection, not a confirmed prerequisite/available-path solver. Provide source/observation names and unknown requirements in details.
- FR004 Comparison: side-by-side current vs saved build lists names/trees/effects, common/current-only/other-only, known points/unknown count and validation reasons. Unknown/unavailable IDs remain visible; no invented numeric totals.
- FR005 Presets: save user-authored named builds as reusable presets, use a preset as an unsaved copy, include purpose Solo/Looting/Combat/X01 without preselecting unverified game loadouts. Preserve existing accepted-build hashes/revisions and conflict handling. No automatic source-derived builds.
- FR006 Dashboard next actions: existing outstanding item tiles expose Collect/Inspect and qualified known map links, preserving pack/item IDs. Existing completion controls for upgrades/Orders/weapons/recipes remain single owners. Quick collect supports exact-item focus and indicates an item absent from current outstanding demand instead of creating a need.
- FR007 Detail consistency: reuse a shared informational-dialog lifecycle for trait/item explanations; shared viewport tokens bound dialogs, weapon details and Leaflet information surfaces. Preserve transactional confirmations and marker selection state. Do not turn item edits into outside-click commits; no wheel interception or changing popup selection on hover. Escape/Close return focus without scroll jumps.
- FR008 Contextual navigation: extend existing session-only directory context to all new reference directories, Track items, inventory and quick collection where applicable, preserving read-only filters, pack/category and scroll. Dynamic options restore after readiness; user input always wins; invalid/future/cross-pack state is ignored. Do not persist quantity fields, drafts, photos, private notes or inventory in this display store.
- FR009 Completeness: extend existing source-review audit with explicit missing/conflict/reported/verified filters and per-record descriptions/direct record/edit links; local image availability is distinct from approved-public media. Missing source evidence cannot be called verified; manual locks stay retained.
- FR010 Regression suite: exercise actual wheel, hover, repeated opening/dismissal, keyboard/focus, return context, narrow cards320–1920/light/dark/200%, stale-save/corrupt preservation and shared-state outcomes across Chromium/Firefox/WebKit. Keep original test/performance/security budgets and report inherited failures honestly.

## Edge Cases and Constraints

Old exports without observations/preset flags; future/broken records preserve raw recovery; stale tabs never overwrite; source removed observed trait; source rules change; random trait assigned twice; assignments never alter published topology; private data never enters Git. Snapshot/assets stay ignored. Generic game costs and unknown game rules stay unknown. Cache reload/deferred async response cannot reopen a dismissed popup. Same-page return with changed pack/version cannot apply another list's filters. Failed writes retain proposed edits. No account/cloud/physical-device backup verification work is added; previously deferred owner tasks remain deferred.

## Success Criteria

SC001 All ten requirements have implementation/test traceability and zero unresolved critical/high findings before implementation. SC002 Existing old state loads without mutation and new state survives save/export/restore/CAS checks. SC003 Main workflows work across three engines with exact identity/stock consistency and no page errors. SC004 No page overflow at five defined widths/200% type and bounded stable details. SC005 Full existing scoped runtime/build/audit checks pass or clearly record inherited blockers. SC006 One authoritative tracker per existing domain; no player/asset files committed and no PR merged as a side effect.
