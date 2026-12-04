# Feature Specification: Sitewide reliability and daily workflows

**Feature Branch**: `feature/125-sitewide-reliability`
**Created**: 2026-12-03
**Status**: Implemented · post-merge focus repair locally verified; hosted gates tracked in the repair PR (see verification.md)

## Post-merge repair: early boss-detail editing

On merged baseline `a116d2f`, a deferred heading-focus callback can take focus from the current boss detail's editor before text insertion. The notes remain empty, so the unchanged dirty-navigation guard correctly sees no draft. FR007/FR020 acceptance now explicitly requires early editor focus and typed notes to survive that callback, with Back still blocked for the resulting draft. Default heading autofocus must remain when the user has not focused an editor. Preserve all counters, history, persistence and unrelated focus behavior; no owner data may be used in verification.
**Input**: Build a Spec Kit feature from the full-site review and implement it. Existing inventory, sources, maps, editing, progression and recovery remain authoritative.

## User Scenarios & Testing

### US1 — Trust saved changes and source reviews (P1)
A player/editor can distinguish drafts from saved changes and trust review completion. A fresh checkout protects private local files. A source-only change cannot appear applied against an unchanged catalog.
Independent test: edit manual extraction counts, reject a stale save, preview provenance-only/retargeted/removed claims and oversized impact graphs. Only actually matching complete proposals gain verified status; partial reviews say incomplete.
Acceptance: failed writes retain edits; an explicit count edit requires Save with visible draft state; capped queues/traversals never certify full coverage; old exports remain readable without falsely verifying legacy proposals.

### US2 — Recover editorial notes and understand backup coverage (P1)
An editor can export a complete bounded representation of supported damaged quality-review records and explicitly preview a replacement without losing the original. Unsupported or oversized stored values remain untouched and read-only with a specific explanation. An owner can identify export origin and which workspace modules are included/missing/unavailable.
Independent test: synthetic malformed envelopes, stale previews, storage denial and successful recovery in fresh browsers; alternate-port/localhost exports preserve truthful provenance and current-origin restore links.
Acceptance: no automatic replacement on read, failures preserve the exact retained stored value (and original bytes for legacy strings), destructive recovery requires successful complete export, recoveries compare the actual expected damaged record, no personal profile restoration is involved. Storage health is informational and persistence requires an explicit user action.

### US3 — Collect with consistent navigation and scope (P1)
Needed, Quick collect and dashboard can present upgrade, mission and manual crafting goals with one shared-stock allocation. A user can follow contributor/item links and return to the same filters and position.
Independent test: overlapping synthetic mission/upgrade/manual goals and reserves; search empty/matching printing inputs; item round trips; old per-view scope still works.
Acceptance: no duplicated consumption or new inventory writer; printing remains an alternative to collecting outputs; known contributors link to their exact owner; incomplete/unknown demands remain qualified.

### US4 — Use compact dashboards and readable maps (P2)
A phone user reaches an editable item sooner, opens the target dashboard section from its shortcut, and sees readable map information at overview zoom.
Independent test: fresh anonymous layouts at320/390/768/1440/1920,200% text, keyboard/touch, repeated resize, marker selection/route/drag/filter/popup regressions, fixed-source DOM budget.
Acceptance: Home has one primary task row, optional details collapse; dashboard weapon overview is bounded/searchable while full tracking remains available; map grouping changes display only and does not merge records, alter coordinates, change source/category counts or hide selected/route/custom points. Full source lists remain accessible.

### US5 — Find and prepare personal goals (P2)
Search can filter local progress; saved plans can reference weapon/manual/camo/trait goals and suggest relevant known collection stops. A compact source-health overview and bounded recorded-progress summary expose existing owners.
Independent test: public index contains no private annotations; unknown/stale/cross-catalog state remains unknown; references survive unavailable records and old plan imports; collection stop suggestions disclose missing placement and never promise loot or global optimality.
Acceptance: canonical completion controls remain owners; this feature does not introduce cross-store atomic write claims, fabricate gameplay events or fetch new providers automatically.

### US6 — Maintain the application predictably (P2)
Maintainers have repeatable diagnostic/maintenance instructions, faster measurable CI and clearly owned UI lifecycles.
Independent test: fresh-checkout ignore contract, cancellation/suite dependency contracts, source/build readiness and clean packaging, scoped controller disposal tests, documented release-host requirements.
Acceptance: required engine/platform/negative test coverage and performance limits remain; no automatic dependency upgrade, paid service, deployment, account integration or repository settings change.

### Edge Cases
- Browser/origin/catalog differs; blocked/denied/quota storage; corrupt future/oversized/non-JSON records; stale two-tab recovery; unavailable source IDs; changed verification after a subsequent rebuild.
- Exactly/above512 impact IDs or500 proposed claims, cycles and repeated IDs, protected/spoiler fields, zero eligible changes, incomplete graph.
- Direct vs printed output demand, manual builds already owned but requested additional, protected reserves, unresolved recipes/amounts, mixed catalogs, completed upgrade requirements.
- Native Back/BFCache, keyboard activation, quick clicks during startup, collapsed direct fragment navigation, disposal and late completion.
- Overlapping markers, floors/source masks, selected point in grouped region, route waypoint visibility, private drags, no-JS lists, reduced motion, enlarged text.

## Requirements

### Functional Requirements
- **FR-001** Shared checkout rules MUST exclude root private local assets/backups/diagnostics with a fresh-checkout negative test.
- **FR-002** Acquisition controls MUST explain actual explicit/automatic save behavior and visibly distinguish typed drafts, saving, saved and failed states without new writers.
- **FR-003** Review verification MUST bind the complete proposed claim including identity/source/target/field and deletion. Legacy partial proposals stay readable but require new review. Later mismatches invalidate verification.
- **FR-004** Bounded source-change and impact previews MUST expose completeness/eligible counts and continuation or narrowing guidance; incomplete inspection cannot claim all plans unaffected.
- **FR-005** Quality-note recovery MUST offer bounded lossless export of supported damaged stored values, explicit replacement preview and stale-safe commit gated by a successful complete export. Unsupported/oversized stored values remain untouched/read-only. Ordinary save/import and failed reads preserve the original stored value; legacy raw strings retain their bytes.
- **FR-006** Workspace exports MUST distinguish actual exporting origin from unknown/legacy provenance and fixed owner suggestions, preserve old manifests and current-origin restore ownership.
- **FR-007** Needed MUST restore read-only query/category/scope/covered/page/group/position across details and full navigation, scoped to catalog/version, excluding numeric drafts.
- **FR-008** Needed search MUST consistently cover direct/print lists with clear counts; known contributor identities MUST link to owning records, protected/unresolved ones remain qualified.
- **FR-009** Activating a dashboard section shortcut/fragment MUST reveal its target and preserve other collapse choices with appropriate keyboard focus.
- **FR-010** Shared responsive tracking/navigation states MUST reduce secondary top-of-page clutter, retain essential uncertainty/save feedback, and remain usable across five widths/themes/200% text/keyboard without body overflow.
- **FR-011** Map overview grouping/culling MUST reduce visual/DOM overload while preserving source identities, category masks, lists, selected/route/private marker visibility, popup stability and camera semantics. Existing historical performance budgets MUST remain unchanged.
- **FR-012** Home MUST consolidate primary daily actions and support a bounded searchable weapon summary with full workspace links, retaining counts/save/recovery semantics and user layout preferences.
- **FR-013** An optional unified collection scope MUST include unfinished upgrades/missions and additional manual crafting goals using one shared stock/reserve allocation. Existing scopes, craft alternatives and canonical writes remain available.
- **FR-014** Global search MUST optionally overlay local needed/completed/ownership/manual progress without putting private data into the public index or remote requests; unavailable state is explicit.
- **FR-015** Run plans MUST support typed manual-ownership/manual-extraction/camo/trait-unlock goal references with old-format readability, unavailable-ID retention and owner links; completion occurs through existing owners.
- **FR-016** Collection plans MUST offer bounded suggestions only for recorded possible map areas, with map/floor/key evidence where available and explicit unknown placement; no invented loot guarantee or optimality.
- **FR-017** Source health MUST summarize existing review/update queues and recorded check freshness with exact owner links; absent provider status remains unconfigured/unknown and no background collection starts.
- **FR-018** A bounded local progress summary MUST distinguish observed recorded changes from gameplay claims, cover available canonical owner receipts and never fabricate pre-install history or write on reads.
- **FR-019** Backup tools MUST show included/missing/unavailable module coverage and readable saved catalog choices; storage health MUST show actual origin/capability/persistence and only request persistence on explicit action. Real owner recovery remains deferred.
- **FR-020** CI/support work MUST measure current feedback, cancel obsolete workflow/ref jobs, replace relevant fixed capture sleeps with readiness and assess compatible caching/artifact reuse without reducing coverage/clean-release verification.
- **FR-021** Concentrated map UI responsibilities MUST be extracted incrementally at lifecycle boundaries with unchanged behavior/disposal and no duplicate subscriptions; shared component sizing/state contracts remain centralized.
- **FR-022** Current roadmap/bug reporting/dependency ownership/update-rollback and future-host acceptance documentation MUST reflect shipped capabilities and deferred work; no new public deployment/authentication/account capability is implied.

### Key Entities
Proposed claim identity; source-impact completeness; editorial recovery snapshot; workspace module provenance/coverage; display-only list context; combined collection demand; typed personal goal; display marker group; recorded progress receipt; source-health observation. Existing source records, quantities and completion stores remain owners.

## Success Criteria
- **SC-001** Synthetic provenance-only and retargeted/deleted proposals cannot verify against unchanged catalogs; partial boundary fixtures identify incomplete review with no fabricated unaffected verdict.
- **SC-002** Supported corrupt editorial fixtures retain equivalent structured values (legacy strings byte-for-byte) on cancelled/failed/stale recovery; successful explicit recovery is validated and requires a complete recovery export. Unsupported/oversize fixtures remain read-only.
- **SC-003** Needed detail/back/full navigation retains catalog-scoped display state; direct/print search and contributor links agree with their displayed scope.
- **SC-004** Shared-stock examples allocate each unit once across included goals; legacy scopes/imports and existing transaction owners remain compatible.
- **SC-005** Five-width/theme/enlarged-text/keyboard checks pass without body overflow; selected map details persist and the original fixed-source map DOM gate passes without weakened limits/baselines. An unresolved failure remains an incomplete implementation task and is reported honestly.
- **SC-006** All included new goal/search/summary/health flows expose unknown/stale/unavailable state and avoid public disclosure or read-side mutation.
- **SC-007** Relevant runtime/map/build/UI/format/browser checks and independent read-only review complete with exact receipts and honest deferred limits.

## Assumptions
- Owner confirmed 2026-12-03: entire review roadmap in phased delivery. All six stories remain in feature125; checkpoints do not imply full-feature completion.
- Current main57a623b is the clean baseline. Existing owner service4173 and browser profile are preserved. Tests use fresh synthetic contexts only.
- Existing deferred item/picture/map/weapon/gameplay/Android audits remain deferred; dedicated real personal recovery remains last. Source-backed text/data stays qualified.
- No new provider scraping, paid service, live account access, public publishing, dependency major upgrade or deployment is authorized. Future-host work is an acceptance contract only.
