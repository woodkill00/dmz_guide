# Implementation Plan: Guided content verification

**Branch**: `126-guided-content-verification` | **Date**: 2026-12-05 | **Spec**: [spec.md](spec.md)

## Summary

One Verification desk connects existing audits, editors and map/source tools. Deliver a complete item workflow first, then progression, maps/access/routes and weapons. Canonical records remain with existing owners; review decisions never write player inventory or completion.

## Technical Context

Existing Node 22/24 JavaScript ESM static guide, TypeScript map workspace, IndexedDB and opt-in local author service. No new framework, account backend or scraping service. Node runtime tests and the existing Playwright three-engine harness use disposable fixtures; CI does not depend on live providers.

Queue: 50 cases/page, at most 100 mounted rows. Benchmark 10,000-case fixture: <=2s queue paint and <=300ms p95 warm case transition over 20 transitions on documented CI hardware, excluding network/images; record cold timing separately and preserve existing budgets.

Bounds: 10,000 cases/2MiB per index shard; complete subject index separately paginated. Private decision partitions: 2,000 entries/2MiB; staged drafts: 50 cases/256KiB text. JSON depth <=16, evidence refs <=100/case, sources <=16/case, notes <=4,000 characters and labels <=200. Images: 9/case, 2MiB normalized each, dimensions <=2048 each and <=4,194,304 pixels/image, 100MiB aggregate private binary storage. Existing repository media operation limits remain stricter: <=8MiB and <=16,777,216 aggregate pixels per transaction. Export JSON <=4MiB, no binary embedded. Check actual bytes, depth, references and aggregate capacity before admission. Reject over-limit writes with export/archive instructions; never silently evict evidence.

## Constitution Check

Pre/post-design assessment: compatible with principles 1–10; no exceptions. Guided decisions, keyboard/touch, field-level provenance, unknowns, private-state separation, explainable impacts, inert bounded imports, vertical slices, traced tests, owner/public separation and existing services are retained. These are design assessments, not implemented test passes. This feature does not ratify or amend the constitution's recorded proposed baseline.

## Project Structure

Proposed new files, not implemented yet:

- `src/domain/verification-{cases,protocols,decisions,impact}.mjs`: pure adapters, checklists, evidence rules and freshness.
- `src/storage/verification-store.mjs`: CAS private drafts/evidence following existing transactional helpers.
- `src/ui/verification-page.mjs`, `src/ui/verification.css`, `src/client/verification.mjs`: desk and guided states.
- `scripts/verification-documents.mjs`, `schemas/verification.schema.json`, `content/verification/`: reviewed editorial decisions via author transactions, not a replacement game catalog.
- `tests/runtime/verification*.test.mjs`, `tests/browser/verification.mjs`: deterministic domain/adverse/visual journeys.

| Concern             | Existing integration owner                                                                                              | Decision                                                                                                |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Quality findings    | `src/domain/site-quality.mjs`, `src/domain/data-review.mjs`                                                             | Reuse IDs/bindings/reasons; add full-subject index. A limited issue list is not a coverage denominator. |
| Private review CAS  | `src/storage/quality-review-store.mjs`                                                                                  | Reuse transaction pattern; legacy checked is not evidence.                                              |
| Order audit         | `src/domain/mission-audit.mjs`                                                                                          | Retain target IDs; new SHA-256 dependency bindings alongside legacy hashes.                             |
| Item/picture review | `src/client/item-audit.mjs`, `src/client/item-picture-review.mjs`                                                       | Contextual Verify links and existing asset roles.                                                       |
| Content corrections | `scripts/page-editor-store.mjs`, `src/domain/page-source-edits.mjs`, `scripts/author.mjs`                               | Existing transaction, field locks, revision/version guards, receipts and explicit refresh.              |
| Forecast impacts    | `src/domain/collection-needs.mjs`, `src/domain/upgrade-needs.mjs`, `src/domain/inventory-stock.mjs`                     | Read-only before/after copies; no progress writer.                                                      |
| Keys/access         | `src/content/key-access.mjs` and owning key tools                                                                       | Preserve key-use IDs; typed AND/OR/unknown dependencies.                                                |
| Maps                | `tools/hajin-map/src/workspace/source-updates.ts`, `registration.ts`, `tools/hajin-map/src/map/dmzhub-registration.mjs` | Cross-ID references and registered transforms; no name-based identity guessing.                         |
| Routes              | `tools/hajin-map/src/workspace/roads.ts`, existing gameplay reports                                                     | Keep Hajin road schema; X01 connector observations are distinct.                                        |
| Weapons             | `src/content/weapon-intel.mjs`, owning source tools                                                                     | Preserve mode, variant/Apex/attachments and report warning.                                             |
| Navigation          | `src/ui/feature-registry.mjs`, `sidebar-config.mjs`                                                                     | `/quality/verify/` under existing Content quality; no new top-level clutter.                            |

## Architecture and contracts

1. Full subject index plus lazy field/relationship cases, prioritizing gaps without excluding complete records. Apply protected/spoiler filtering before serialization, search or counts.
2. Separate workflow, evidence conclusion, staleness and application state. No bulk factual certification. Manual locks are update preferences, not trust indicators.
3. Ordinary facts use existing page editors; geometry/access/weapons use specialized owners. Typed handoff and receipts, never arbitrary paths or generic JSON mutation. Until a specialized writer adapter is implemented/tested, explicitly hand off to the existing tool or retain a read-only proposal.
4. Reviews with no canonical change (confirmed unchanged, disputed, rejected, not-applicable or deferred) can be saved directly as reviewed editorial documents through the opt-in author service after checking the current case binding and editorial revision. They have `canonicalChange: none` and no correction receipt. Corrections use a separate path: save private evidence, apply canonical owner correction, then save reviewed editorial decision referencing the owner receipt. On partial failure show correction-saved/review-pending or draft-retained. Retry by operation ID; reconcile receipts before claiming applied. Published decisions cannot require access to private evidence blobs; expose that evidence is private/unavailable.
5. Canonical cost changes follow existing content-version rules. Impact previews use read-only copies of the available profile or labeled fictional fixture; explicit profile rebind remains required. No inventory/blueprint/completion writes.
6. Field dependency hashes include relevant canonical values, related edges, source claim captures and mode/build. Geometry includes registration/floor/access/graph dependencies; weapon variants include attachments. Broad source replacement triggers comparison, not blanket invalidation of unchanged claims. Unknown build is not current-build confirmation.
7. Media is private first; existing normalization/rights/redaction workflow promotes only explicitly selected copies. Inert validated links, no arbitrary server fetching, iframes, automatic screen capture or accepted AI/OCR inference.
8. Legacy migration is preview-only until explicitly accepted: checked -> reviewed/no-evidence; later/fill-later -> deferred; unmatched IDs -> unresolved references. Preserve old stores/exports; no silent trust upgrade or deletion.
9. Partition sessions by stable pack/domain, not disposable version string. Retired/changed subjects need explicit reconciliation. JSON export carries sanitized metadata, exact IDs and image refs/hash. A separate Download evidence images action lets the owner select private normalized images and save each hash-named file; per-image Download remains available if the browser blocks multiple downloads. Import notes plus a multi-file Choose evidence images action verifies MIME/dimensions/bytes/hash and relinks exact image refs; missing files stay labeled missing. No ZIP parser or directory API required. Existing page bundles remain for promoted page assets only, not private evidence. Unsupported import rejected intact.

## Phased delivery and exit gates

1. Foundation + items: queue, private drafts/evidence, ordinary correction, picture role, recipe and migration preview. Exit after concurrency/failure tests and one complete owner item walkthrough.
2. Orders + upgrades: all24/5 navigation groups, objective fields/tiers and forecast impact. Player completion unchanged.
3. Maps + X01 + access/routes: specialized proposal/receipt adapters, registered placement, floor/entrance/connectors, targeted stale and duplicate tests. Unimplemented adapter cannot show a fake Save success.
4. Weapons + refresh: source/variant/stat adapter, measurement protocols, patch-impact queue; retain \*WZ historical provenance and classify newly captured actual source mode.
5. Integrated acceptance: runtime/browser/map checks, responsive focus/visual stability, import limits, private-state invariance, docs and independent standards/spec reviews. Actual gameplay accuracy remains a separate owner evidence activity.

## Alternatives, risks and Complexity Tracking

A giant editable table loses evidence context/mobile usability; use queue + one guided case with optional compact low-risk defer shortcuts. A universal freeform editor bypasses typed requirements; use domain forms and existing layout editor. Two sites may copy the same origin; track derivation before corroboration. Structured-location gaps differ from reported loot hints. Photos need bounded storage/lazy thumbnails. Source failures retain last valid snapshots and a manual path.

Additive evidence documents and owner adapters are justified because current review marks lack context and owner schemas differ. No new backend, login, route solver, broad pack rewrite or automatic publishing is needed. See research.md, data-model.md, ux-guide.md, contracts/verification.md and quickstart.md for decisions and acceptance details.

## Implemented owner and test mapping

The desk ships in `src/ui/verification-page.mjs`, `src/client/verification.mjs` and `src/ui/verification.css`, with pure verification protocols/cases/decisions/impact and separate IndexedDB storage. `scripts/verification-documents.mjs` owns projection, hashed shards and repository editorial receipts. Contextual catalog links use the shared `author-actions.mjs` renderer; keys/weapons use `page-editor-build.mjs`; map selected details use `workspace/verification.ts`. The generic item audit remains its existing owner, rather than gaining a second writer.

Tests originally split across proposed storage/progression/weapon filenames are consolidated in `verification.test.mjs`, `verification-author.test.mjs`, `verification-owners.test.mjs` and the three-engine `tests/browser/verification.mjs`. Existing editor adverse and map tests remain applicable. Convergence adds T033–T037 for observed integration gaps. Navigation uses short collision-checked aliases; stored subjects retain their full typed identities. The12MiB topology cap is unchanged.

Repository correction receipts record actual changed canonical field names and current fingerprints; an unrelated or presentation-only receipt conveys no applied field correction. Requirement-total comparisons are available before save in the ordinary owner preview, using empty reference stock without reading profiles. Typed `weapon-attachments` and `key-access` adapters reuse the transaction/recovery owner. Key access has optional OR entrance routes whose members are AND requirements; unknown identity candidates remain distinct and all transitive references participate in freshness.

Map corrections reuse the private Hajin/X01 writers. X01 points retain an explicit validated source origin. The desk checks the durable private record/hash/revision on return; road receipts retain before/after bindings. These are private owner receipts, not repository/provider coordinate updates. Author-to-map navigation explicitly returns to the reader's origin. Source registration and exact floor frames gate precise approval. Private map graphs can be reviewed even without configured provider captures.

Notes archive is an explicit bounded capacity operation: validate a saved export covers every current note/draft, then CAS-clear only the selected verification partition. Image cleanup is opt-in and preserves other partitions' references; unsupported/unreadable notes permit forensic export and no reset. Actual owner/gameplay usability remains pending in `user-tasks/guided-verification-walkthrough.md`.
