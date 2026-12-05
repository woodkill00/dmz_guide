# Guided data verification

Open **Manage → Data audit & updates → Verify data**, or `/quality/verify/` on the local guide. Start the guide and maps with `npm run local`. Repository changes additionally need `npm run author`; the desk provides an explicit link to that service. Reader and author browser storage belong to different addresses. Export/import notes to transfer work.

## One fact at a time

1. Search a name or alias; filter by type, category, map, field or review status. The queue includes admitted records without detected gaps. Its counts describe the indexed catalogs and available local captures, not the whole game. “Save & next” continues to an unchecked eligible field and preserves a field-focused session.
2. Choose a record and field. **Identify** shows the current value; **Compare** shows linked sources and possible name matches; **Check** explains the observation required. Similar names never merge records automatically.
3. **Record** the date, mode, build, method, source or gameplay observations. Use `unknown` for an unknown build or condition. Source reports and copied articles do not establish a tested DMZ fact. Weapon observations require a specific measurement, target conditions, attachment/variant, trials and uncertainty.
4. Choose reviewed, deferred, blocked or not applicable; enter a reason. A gameplay conclusion requires direct contextual DMZ evidence. **Save draft** retains unfinished work. **Save review** retains the decision; it grants no inventory, unlock or mission completion.
5. Inspect saved evidence/history, or continue to the next record. Changed relevant facts, source claims, pictures, floor images or route geometry make the corresponding decision stale. Evidence whose freshness is still being checked is counted separately.

## Correcting information

**Edit canonical information** opens the existing typed owner editor. Preview its proposed facts, affected references and reference requirement-total differences before saving. Those totals use empty reference stock and unfinished upgrades; they are not personal inventory forecasts. Facts and presentation have separate roles: changing page prose does not certify a rarity or recipe correction.

After a committed edit, return to verification, compare the current facts and save a new decision. The repository writer checks subject, current record fingerprint, operation receipt and changed canonical fields. A document-only or unrelated-field edit is recorded without claiming the reviewed field was corrected. Repository save and reader refresh are separate: rebuild/reload the guide, and use the existing explicit content-version rebind when personal forecasts require it. Manual source locks remain owned by the ordinary editor and do not themselves verify a fact.

Order page rosters cover Hajin pages1–24 and X01 pages1–5. Composite chapter editors change chapter notes/rewards; use the linked individual objectives to edit instructions, placement and costs. Unknown material consumption stays unknown.

Key access supports always-required keys (AND), explicit alternative entrance routes (OR, with all keys within a route required), and unconfirmed identity candidates. These are different relationships. Add an observation statement/date for player-reported changes. Cycles and missing references are rejected before saving.

Map edits run in the reader's private map workspace. A copied/edited point or road retains the original provider snapshot. Returning validates the saved private record's hash and owner revision; a later edit/removal makes that receipt need review. A private map receipt never means provider/repository coordinates changed. Uncalibrated sources may receive notes or blocked reviews, but precise-placement approval is unavailable. X01 floors and Hajin road graphs remain separate. The author desk links back to the reader for this workflow because browser data is address-specific.

## Pictures and safe transfer

Attach PNG/JPEG/WebP evidence with a caption and role: exact item artwork, category symbol or contextual screenshot. Normalized copies strip metadata; original files remain untouched. Evidence images stay in the private verification database. Publishing an image uses the ordinary media editor and requires an explicit rights/privacy review.

**Transfer, legacy checks & session tools** exports notes/drafts as JSON; image bytes are separate downloads. Import previews notes, rejects conflicting history, and preserves existing data on failure. Restore exported images by their exact hashes. Missing files remain visibly missing. A legacy checked mark conveys no gameplay evidence.

Before archiving, save drafts, export notes and download images. Choose the saved notes file for coverage validation, then explicitly confirm. The transaction checks the current revision again. Optional image-cache cleanup preserves references in other verification partitions. Unreadable notes have a bounded forensic export; they are not silently reset. Browser storage alone is not a backup.

If a saved record link becomes retired, missing or protected, the desk retains that partition's private notes for export and disables factual approval. Reconcile the record identity from the exported notes; an absent record is never treated as confirmed or silently merged into another item.

Limits:10,000 indexed subjects,2MiB per index/shard,2,000 decisions and50 drafts per private partition;9 images per evidence record,2MiB and2048px/4M pixels per image,100MiB private image cache;4MiB notes transfer. Limit failures preserve the prior valid state.

## Maintainer checks

Run `node scripts/content-verification.mjs --desk` to reconcile admitted catalog coverage and exact navigation aliases. Run `npm run test:verification` for isolated Chromium/Firefox/WebKit journeys. Runtime tests run with `npm test`; map checks use `npm run map:test` and `npm run map:build`. Evidence is stored under `test-results/verification/` and is not game verification.

The [owner walkthrough](../user-tasks/guided-verification-walkthrough.md) supplies five real-data tasks. Android testing and actual-owner recovery remain separate deferred tasks.
