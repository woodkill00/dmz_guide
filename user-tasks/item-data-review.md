# Review collected item data and pictures

Status: deferred by owner on 2026-11-29. Resume when the owner requests it. Collection is complete for the recorded bounded pass; manual approval remains uncompleted. See [today's tracking list](today.md).

Parked scope:43 source disagreements,22 unsupported picture records, remaining quality gaps of65 rarities and45 primary pictures, and review of additional/unmatched pictures before adding identities. These counts describe the feature115 receipt. No further item-data collection, picture selection or corrections are part of the next tracking verification pass.

1. Keep the local site running and open [Item pictures & source review](http://127.0.0.1:4173/items/pictures/). You can also reach it from [Item audit](http://127.0.0.1:4173/items/audit/).
2. Open a category or search for an item. Multiple categories can stay open. Search covers catalog items; additional unmatched pictures are in their own section below.
3. Click a thumbnail to inspect the original local picture. Follow its provider link to check context. **Item-art** means an exact identity match; **category-glyph** is a shared symbol; **reference** is contextual art, such as another item used in a recipe or a room/location picture. All remain unreviewed.
4. Expand **Reported source facts** to compare reported rarity, stack/value/type and source dates where provided. These are provider reports, not tested current-build game facts.
5. Open the item page and select **Edit item** to edit its fields inline, then Save. Advanced page composition and image uploads remain in Content Studio. Source update rules allow manual locks. Inventory quantities and player progress are separate.
6. Use **Missing picture only** to find items still lacking exact artwork. A shared symbol or room screenshot does not clear that gap.
7. Review **Unmatched / additional source pictures** for possible missing identities. Do not create another item until you have checked its existing name/aliases in the item audit.
8. Review **Source status and conflicting facts**. Failed/oversized images retain a reason and source link; existing good files are preserved. Leave unsupported facts unresolved until you can confirm them.

Original raster bytes are in the ignored `.local/item-icons/` folder. Source metadata and the collection receipt are in `content/references/item-sources-20261128.json`; raw public page captures and visual evidence are under ignored `test-results/content115/`. No player backup or browser storage is required for this review.

The dated collection script is `node scripts/collect-item-completeness.mjs`. Default mode researches a preview without applying catalog changes or downloading pictures. `--collect` downloads to the local cache; add `--apply` to apply supported missing fields/register metadata. `--reuse-details` explicitly reuses hash-verified captured detail HTML; omit it for a fresh detail-page check. Interrupted image collection reuses the hash-verified local progress ledger.

- [ ] Review exact item-art and shared/reference alternatives.
- [ ] Resolve source disagreements using game observations or better evidence.
- [ ] Review unmatched identities before adding any missing items.

Android/TalkBack and backup/recovery retain their separate deferred tasks.
