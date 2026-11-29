# Item source completeness and picture review

Status: implemented and locally verified; independent software/data acceptance passed; owner picture review pending. Feature115; based on feature114 commit568f182 (PR47 dependency). Local collection/use of the existing providers is already authorized; artwork remains local.

## User scenarios & testing

1. The owner opens the item audit after collection and sees supported missing facts filled with dated provenance; conflicting/absent facts remain explicitly unresolved.
2. The owner can inspect every collected item picture with the matched item, provider/page, picture role and review state, then open that item's existing editor. Collection never marks owner review complete.
3. A provider failure preserves existing facts and cached pictures and reports what could not be collected. Repeating collection is idempotent.

## Requirements

- FR01 Inventory every admitted nonspoiler catalog item and existing registered image; retain pack/item identities and private progress.
- FR02 Research the approved item providers (TroubleChute,DMZCodex,DMZTracker,CODCentral,Game8,GameRant; use existing approved sources as needed). Only exact name/alias/provider identity matches can fill absent fields; record source,date,evidence and observed applicability. Preserve manual locks/existing populated facts; list conflicts and unmatched source identities for review. Do not infer random loot positions, rarity from a filename colour, or unsupported recipes.
- FR03 Download all retrievable in-scope item pictures and relevant item-page reference pictures to an ignored local cache. Validate fixed approved origins, redirects, byte/type/dimension/hash/path limits; isolate per-picture failures; reuse hash-verified existing files. Reject executable/unsafe data. Do not commit image bytes or original private screenshots.
- FR04 Provide a usable local picture review view linked from the existing item audit, grouped by item/category, with thumbnails, source links, explicit picture role and unreviewed state. Generic glyphs/room photographs cannot silently count as exact item artwork. Reuse the existing owner editor for corrections; do not auto-approve.
- FR05 Reconcile before/after rarity/picture findings by exact item identity and evidence. Every item/picture attempt has a downloaded,verified-existing,unsupported,unmatched,conflicting or unavailable outcome; completion reports actual counts and reasons.
- FR06 Verify parsing and hostile inputs, matching ambiguity, field-lock/stale/transaction safety, download validation/cache/repeat/failure behavior, public routes and responsive keyboard-accessible review. Preserve the existing UI sizing/byte policies.

## Success criteria

- Every eligible current item and registered picture has a recorded collection/review outcome; no silent omissions or fabricated coverage claim.
- Supported factual corrections carry evidence; every cleared audit finding has a corresponding correction or validated exact picture binding.
- Available pictures are stored and viewable locally; failures and uncertain identity remain visible for the owner's later review.
- No player inventory/progress or owner review flags change. No duplicate catalog identities or public artwork distribution is introduced.

## Boundaries and assumptions

This batch targets item reference completeness, especially the143 unrecorded rarity and55 picture findings in the prior audit. New provider-only identities are staged as candidates, not silently added to saved catalogs. Live collection is explicit and bounded; no background accounts, public release, map calibration or mission/upgrade requirements changes. A source report is not gameplay verification. "All pictures" means all retrievable item-associated pictures discovered in the bounded approved-source pass, with unresolved outcomes retained when sources lack them or refuse normal access.

FR03/05 clarification: retain a resumable discovered/attempted/retrieved/deferred-limit ledger. Per-run bounds do not imply complete collection. Supported raster files use the existing1MiB icon-reader limit,2048px/side and4,194,304pixels; all new files require format/hash validation and isolated browser decode before register admission. Original bytes remain local; never replace a previously valid cached file with a changed/failing provider response.
