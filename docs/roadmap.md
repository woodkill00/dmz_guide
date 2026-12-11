# Product roadmap

Status: implementation map updated 2026-12-11. The original scope remains [feature001](../specs/001-guide-foundation/spec.md). Feature125 and feature127 are merged; feature127 main `2ac2db3558e4fd4f0b0ef1f9a47b64a1f1caab77` passed all 25 checks after an unchanged map-engine rerun. That rerun did not establish a root cause. Source-backed content is not complete-game verification. [Feature128](../specs/128-source-health-reliability/plan.md) owns source-summary visibility, focused map reliability, measured test feedback and this status cleanup; actual acceptance lives in its validation receipt.

| Area | Implemented locally | Remaining verification / work |
| --- | --- | --- |
| Guide and navigation | Search, linked reference directories, clickable site map, help and dashboard | Current route/journey coverage and content freshness; [sitewide workflows](sitewide-workflows.md) |
| Collection and progression | Inventory, demand calculations, Quick collect, build targets, upgrades and Orders | Validate source applicability and missing facts; [content quality](sitewide-workflows.md), [Orders](mission-directory.md) |
| Weapons | Unified acquisition/manuals, 37 weapon identities / 925 source-listed camo records, attachments, builds and individual pages | Combat/source limits remain explicit; [weapons acceptance](../specs/108-unified-weapons/acceptance.md) |
| Maps | Unified Hajin/X01, floors, source layers, private POIs and Safe/Loot routes | Asset/source coverage and calibrated locations; [unified routes](unified-local-site.md) |
| Editing | Inline item field editing with repository saves, plus Content Studio and contextual page editor | Public authorization/moderation is separate; [editing guide](content-studio.md) |
| Design and reliability | Shared compact cards/navigation, workflow helpers, merged feature111 journey/audit and CI work | [Feature112](../specs/112-content-verification/verification.md): source verification, corrected browser waits and touch/accessibility; physical Android/TalkBack pending |
| Personal data | Browser-local stores and existing export/import tools | **Last follow-up:** dedicated fresh-browser backup/recovery verification, explicitly deferred by owner |
| Public release/community | Contribution/security documentation and static packaging | Hosting, ownership, moderation, asset rights and launch approval remain open |

## Current delivery order

1. Preserve current player information privately in ignored local storage before edits; never commit it.
2. Features111,112,125 and127 are delivered with their recorded evidence; feature128 acceptance is tracked separately. Feature112 filled source-backed gaps, repairs current source adapters, isolates X01 interiors from Hajin, and adds touch/accessibility verification. See its [current receipt](../specs/112-content-verification/verification.md).
3. Finish physical Android/TalkBack acceptance and resolve the explicitly listed game-data uncertainties; desktop tests and source parity cannot replace these observations.
4. **Then, last:** dedicated backup/recovery acceptance in a separate follow-up, using copies/synthetic profiles before any owner-approved restore. Existing recovery tools are not being removed.

Maps, editing, progression/story and community remain part of the requested product. Optional offline downloads, accounts, cloud sync, bots and public services require separate assessment and approval.

## Decisions before launch

The reliability roadmap adds source proposal integrity/recovery, shared collection demand, compact Home summaries, overview map grouping and bounded route lists. Run plans now support personal manual/extraction/camo/trait goals; optional search reads saved local progress, and recorded-save history is explicitly opt-in. Source-health summaries distinguish snapshot review dates from unknown live checks. These reuse canonical trackers; no account sync, source auto-approval or real recovery is implied. [Maintenance and future-host gates](maintenance125.md) document CI provisioning, dependency ownership and the work required before a public rollout.

Owner: target game/build and first-release scope; hosting/domain/budget; named content and moderation owners; verified community destination. Content reviewers: record coverage and asset rights. Engineering/review: actual acceptance, security, accessibility, mobile and performance evidence.

Do not assign dates or claim “complete” until scope, capacity and evidence justify it. Track dependencies and unresolved decisions in each owning specification.
