# Feature Specification: Connected field reference and DMZHub coverage

**Feature Branch**: `feature/123-connected-field-reference`
**Status**: Implemented locally on feature branch with verification and independent repair cycle complete; inherited historical map DOM performance debt is disclosed in verification.md. Source coverage remains partial as recorded in source-admission.md.
**Integration base**: `a879c56a951a03bb25ad64cb39889e1c6a3e20de` (merged PR #51; all 20 checks passed on its exact feature head).
**Input**: Merge feature122, then start a new Spec Kit feature integrating useful DMZHub capabilities absent from this guide. Preserve existing trackers, compact navigation and deferred owner testing.

## User Scenarios & Testing

### US1 — Find a place or story operation (P1)
Starting in Reference, search locations by map, area and floor; open the place and see its sourced keys, loot, bosses and missions. Open a map highlight without guessing coordinates. Starting in Orders, open Story Missions directly, inspect steps and resume existing progress.

Independent test: choose a sourced Hajin place and an X01 floor-specific place, navigate their related records and map highlights, then complete a story objective and observe the same state in its original reader/dashboard. An unplaced or unrecorded relation is explicitly unknown.

### US2 — Plan an operator's traits (P1)
Browse traits and inspect reported effects, prerequisites and applicability. Create named builds, validate known point/slot constraints, compare builds and attach one to a run plan. Unknown rules prevent an unqualified valid-build claim. Reopen/export/import a build without altering inventory or game state.

Independent test: synthetic valid/over-budget/missing-prerequisite/unknown-rule builds, save and reload, stale-write conflict, invalid import and named-plan link. Source refresh cannot remove a saved selection silently.

### US3 — Understand operators and transport (P2)
Search operator/skin and vehicle directories. Open compact detail pages with sourced images/fallbacks, reported bonuses/unlocks or control status and related traits/locations. Track owned skins separately from inventory. Owner Edit uses existing guarded repository authoring.

Independent test: operator → skin → trait and vehicle → location → map; mark ownership, reload and back up; edit a source field with stale-write protection. Missing vehicle statistics remain unknown.

### US4 — Decide what to craft and collect (P2)
See recipes craftable from saved stash, their unlock/ownership state and maximum per-recipe count. Add multiple outputs to a plan: shared ingredients, cash and retained tools cannot be spent twice. Existing Want to build/Quick collect receives unmet requirements through its current demand pipeline. Named loot-list export/import remains private and reviewable.

Independent test: two recipes competing for one ingredient, locked recipe, unknown quantity, owned output with an additional target and cancelled preview. FOB and carried X01 plans retain their separate pools/secure-slot rules.

### US5 — Review connected intelligence and changes (P2)
Review boss profiles/roster coverage and affected-goal summaries when source records change. Open old/new claims and the existing review/editor before accepting changes. New images and relations appear in the same owner audit workflow.

Independent test: source update changes a goal ingredient and a manually locked boss fact; review shows affected goals, preserves the lock, retains old data on collection failure and updates no player progress automatically.

## Functional Requirements

- FR001 Coverage: maintain a dated, exhaustive ledger of DMZHub public menu destinations, our actual equivalents, missing workflows and explicit deferred/non-applicable entries. Menu presence and provider totals are not proof of completeness or tested gameplay.
- FR002 Sources: extend the existing bounded DMZHub acquisition/review mechanism for documented traits/operators/skins/vehicles/locations/bosses and article metadata. Preserve stable source IDs, URLs, capture/build/review states and conflicts; never infer relationships from similar labels. Keep failed/partial captures visibly distinct and the last valid snapshot intact.
- FR003 Locations: searchable map/area/floor directory and contextual reader with actual available related keys/doors, loot, bosses, missions, photos and source links. Unknown coordinates offer a list/source link rather than an invented map placement. Existing map calibration and duplicate rules remain mandatory.
- FR004 Story: a direct Story Missions subsection under Orders, reusing the six existing story identities, objective progress, spoiler controls, detail/edit links and dashboard state. Audit missing requirements/rewards/walkthroughs instead of calling identity-only records complete. Hajin24/X01 five Orders page journeys remain intact.
- FR005 Traits: sourced trait directory, detail pages, tree/prerequisite/point/slot constraints, named builds, comparisons and run-plan references. Only documented compatible rules validate a build; never make every unknown cost zero or apply unexplained numerical bonuses to crafting/routes.
- FR006 Reference: operator/skin and vehicle directories/details with typed relations, images/fallbacks and explicit unknown mechanics. Skin ownership is local personal state, independent of inventory and weapon ownership. Provide Edit through the owner authoring adapter for new facts/sections/images.
- FR007 Crafting: craftable-now summaries and a joint multi-output planning trial reuse the existing stock/demand/blueprint algorithms. Account for cash, quantities, unlocks, reserves and retained tools once. Unknowns and cyclic/unsupported recipes remain visible. Rare/non-ownable ingredient rules established by the owner must not be overwritten by provider collection labels.
- FR008 Goals: extend existing named plans, custom loot lists, ingredient grouping and previewed import/export rather than creating another inventory/recipe/manual/camo tracker. Sharing is an explicit sanitized file export; no unrequested account or cloud service.
- FR009 Bosses: reconcile the existing Hajin/X01 roster, commander/LT classification and kill/tag rules with source records; add sourced access/drop/tactics/mission/location context. Preserve custom ordering and completion, and show unresolved matches to the owner.
- FR010 Changes: a compact reviewed change feed with source/build/date, before/after fields and links to affected goals/records. A source refresh only stages a review; it cannot change locks, quantities, completion, ownership or a user's accepted build.
- FR011 Editing/media: all new public detail pages support contextual owner Edit, field locks and source-review updates through bounded existing service protections. Cache permitted source images locally with attribution and digest; unresolved/failed images get accessible fallbacks. No original screenshots/private state or unreviewed redistribution enters Git.
- FR012 State: preserve all existing content IDs/profile versions and local inventory/progress. New trait/skin state is bounded, catalog-scoped and revision-checked, with separate schema/version, backup module, restore preview and conflict recovery. Ordinary old exports explicitly disclose that they exclude the new module.
- FR013 Navigation/design: retain seven main sections and dynamic registry URLs; add purposeful leaves under Reference, Orders and Track → Crafting. No duplicate Weapons/manual/recipe trackers, no restored global map-tool dump. Reuse cards, tokens, collapse/rail/filter/preferences, keyboard/focus and no-JS reference access; no horizontal overflow at320/390/768/1440/1920 or200% text.
- FR014 Verification: meaningful test-first contracts/negative cases for sources, references, authoring, state, allocation and maps; three-engine key journeys and visual interactions; current root/map/security/performance checks and independent review. Exact scope counts and deferred/unrun checks are reported separately.

## Key Entities

SourceClaim; CanonicalReference (trait/operator/skin/vehicle); Relation; TraitRuleset; PrivateBuild; SkinOwnership; ExistingLocation/Story/Boss; CraftTrial; ReviewedChange. Source facts never share a state record with personal ownership/progress.

## Success Criteria

- SC001 Every observed menu destination has one evidenced disposition; existing functionality is not counted as missing.
- SC002 Every admitted new record has a stable identity, provenance and a working detail/source route; every relation resolves or is visibly unresolved. No automatic ambiguous merge.
- SC003 A user can reach Locations, Story Missions, Traits and Craftable now within two menu disclosures from their owning main section.
- SC004 Valid/invalid/unknown builds and joint crafting trials yield deterministic explained outcomes; repeated preview or cancelled import performs no write.
- SC005 Saved inventory, story/Orders progress, manuals/camos, boss counts, map POIs/masks and named plans survive the new feature unchanged unless deliberately edited.
- SC006 New reference/edit/state/map journeys pass keyboard and three-engine checks at desktop/phone, with enlarged-text layout, fallback/no-JS and failure recovery evidence. Existing timing/layout budgets stay unchanged.

## Edge Cases and Clarifications

Unavailable/challenged/paginated provider data; duplicate source aliases; map/floor mismatch; unknown prerequisite/quantity; deleted/changed trait rules; image failure; no stash; parallel-tab writes; corrupt/older/future backups; cancellation; stale author revision; spoilers and protected data; shared ingredient competition; retained tools; source recipe labels contradicting local ownership rules.

Core features remain local/no account. Native app/store distribution, public community submissions, translations and hosted cross-device sync are ledgered future capabilities, not silently implemented here. Existing screenshot recognition stays available but its deferred owner/physical-device/image-review tasks stay deferred; no screen capture is added. Provider metadata and game verification remain distinct. Publication/deployment/account integration are not authorized by this feature.


## Trait-tree refinement (owner request2026-12-02)

FR005/FR011/FR013/FR014: Traits and Trait builds show the source-observed nine-tier branching layout, three colored/icon-shaped branches plus three Prestige reveal slots, with zoom/reset and branch filtering. Match DMZHub's visual structure using project-owned rendering and existing local artwork. Named nodes open stable inline details/full-record links. The builder can toggle the same canonical trait checkboxes and saved selections; reload/open/new/restore reflect those selections without another tracker. Random nodes and Prestige reveal slots stay explicitly unidentified and do not create game identities or pretend known costs/prerequisites. Directory/build fallbacks remain navigable without scripts. Keep clicks/keyboard focus stable, fit320–1920px and200% text; zoom scroll is confined to the tree. No owner progress, existing source facts or validation rules change.


## Trait-tree interaction repair (2026-12-02)

FR005/FR013/FR014: mouse-wheel over the tree must continue vertical page scrolling; enlarged horizontal diagram scrolling remains available. Named nodes display explicit hover/focus names and click opens a compact modal with name, description, tree/cost/source information and full-record link; builder reuses Add/Remove selections. Keep popup open when mouse leaves marker, close with explicit Close/Escape/outside click, return focus to the invoking node without changing saved state. Fit320px/200%text and preserve keyboard/build save/reload. This supersedes the previous inline-inspector presentation only.


## Trait directory grouping (2026-12-02)

FR005/FR013/FR014: group all existing trait cards under their catalog tree/category with alphabetical names, matching tree colors for assigned types and a separate neutral section for unassigned/random skills (white on dark theme, readable neutral on light theme). Keep source categories intact; no invented fixed placements. Preserve icons, record links and current search/catalog/category filters. Hide sections with zero matching records and display per-section matching counts. Tree/build/state behavior is unchanged. Working interpretation stated to the owner: neutral/white means the existing unassigned Random Skills; original categories remain unchanged.
