# Research and scoped baseline

Reviewed 2026-12-05, Europe/Budapest. Research informs the helper; this is not a bulk import or gameplay attestation.

## Repository findings

Base main `0a3242afaf2109ef48379ed8154116885a4d6ca8`. Ran `node scripts/content-audit.mjs` successfully; ignored receipt `test-results/reliability/content-audit.json`, timestamp `2026-12-04T23:45:07.401Z` (December 5 locally).

| Measure                                    |       Observed |
| ------------------------------------------ | -------------: |
| Admitted items / recipes / objectives      | 489 / 95 / 360 |
| Catalog locations / guides                 |        13 / 29 |
| Eligible / indexed flagged fields          |      860 / 860 |
| Structured item-location fields            |            489 |
| Requirement/scope fields                   |            249 |
| Rarity / primary picture / position fields |   65 / 45 / 12 |
| Hajin / X01 navigation pages with roster   |         24 / 5 |
| Source-fixed Hajin / X01 page placements   |          7 / 5 |
| Locally valid / declared camo images       |      875 / 875 |

Two fictional packs excluded. Counts describe admitted reference records and field checks, not complete-game coverage or unique missing items. Map marker stores are additional owners; 13 catalog locations is not the marker count. Missing structured location edges do not mean missing acquisition prose. Sequence-based navigation does not certify fixed in-game page numbering.

Inspected existing quality review (`id/binding/state`), mission audit section states, editorial CAS, source review, key access, weapons and map registration/road contracts. Read `docs/item-audit.md`, `docs/page-editor.md`, `docs/gameplay-verification.md` and `docs/x01-workbench-verification.md`. Existing gameplay worksheets are not executed game evidence. New feature connects these tools instead of replacing them.

## Provider research

| Source checked                                                                                    | Observed scope / access                                                                                       | Decision                                                                                                                                    |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [TroubleChute FOB](https://tools.tcno.co/dmz/fob)                                                 | Readable costs/materials and compact needed items; page reports 34 upgrades.                                  | Compare requirements; adopt compact contextual summaries. Its automatic upgrade completion is not our player-completion policy.             |
| [TroubleChute unlocks](https://tools.tcno.co/dmz/unlocks)                                         | Search excerpt describes categories and printer/level/blueprint conditions; page not fully opened here.       | Useful candidate; exact record capture needed before accepting new facts.                                                                   |
| [DMZHub X01](https://dmzhub.gg/maps/x01-black-site)                                               | Readable floors/key-room references; interactive geometry is a loading shell in text retrieval.               | Compare using existing authorized capture/registration pipeline; cannot infer fresh coordinates or complete marker coverage from this read. |
| [COD Central Orders](https://codcentral.net/blog/mw4-dmz-orders/)                                 | Reports 24 pages; update dated December 4, 2026.                                                              | Check actual objectives and sequence; retain uncertain fixed page placement.                                                                |
| [DMZ Radar Orders](https://dmzradar.com/orders.html)                                              | Readable task/reward chapters cite Game8, COD Central and walkthroughs.                                       | Track origin; copied reports are not independent corroboration.                                                                             |
| [Game8 Orders](https://game8.co/games/Call-of-Duty-Modern-Warfare-4/archives/632467)              | Tool could not access page.                                                                                   | Display dated existing snapshot if present; no fresh-check badge.                                                                           |
| [GameRant X01 printer](https://gamerant.com/mw4-dmz-legendary-materials-x01-3d-printer-location/) | Tool could not access page.                                                                                   | Existing report is a lead; no new recipe claims admitted here.                                                                              |
| [CODMunity MW4 comparator](https://codmunity.gg/weapon-stats/mw4)                                 | Currently describes multiplayer; December 2, 2026 update; selected builds include attachments.                | URL alone does not establish mode or base-weapon values. Preserve historical \*WZ provenance; newly captured data needs actual source mode. |
| [CODMunity DMZ comparator](https://codmunity.gg/weapon-stats/dmz)                                 | Reachable; October 21, 2026 date and explicit untested-in-game warning. No selected weapon in extracted view. | Reachability is not numeric coverage or DMZ confirmation. Keep disclaimer through review.                                                   |
| Official Call of Duty notes                                                                       | Targeted official-domain search for current MW4 December patch notes returned no results.                     | Keep configured URLs/old snapshots; do not invent a current patch URL or balance change.                                                    |

No live API payload, complete coordinate export or exhaustive coverage was established. Existing collection permission remains applicable; it does not make claims accurate or screenshots public.

## Technical primary guidance

- [W3C provenance overview](https://www.w3.org/TR/prov-overview/): model data, its production activities and agents with a small typed derivation chain; full RDF adoption unnecessary.
- [W3C focus-not-obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html): test sticky controls and intentional focus movement; saved-status announcements must not steal focus.
- [W3C target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html): compact controls need adequate targets/spacing; use 32px primary controls and 44px primary touch actions as stricter project targets.

## Remaining facts are the feature's inputs

Unknown stack limits, loot guarantees, access paths, Order placement, consumption and damage remain user-checkable unknowns. These do not block planning because the helper is designed to collect their evidence. No decoder, account API, screen capture or external subscription is required.
