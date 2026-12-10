# Tracking list — 2026-11-30

## December 9 engineering follow-up

- [x] Reconcile companion-tool runtime observation with unified navigation and optional service startup (December 10). The old observer waited for removed sidebar links. It now checks visible exact tool ownership; legacy grid/update links open their enclosing sections before focus. Optional author/manager services started locally for observation. All 52 destinations passed, with zero static route/fragment findings. Synthetic readiness tests and independent review passed. Evidence: `.local/site-topology-audit/audit.json`; feature 127 delivery evidence. This supersedes the December 9 incomplete 6/52 observation.

This is a work-order snapshot, not a completion or release claim. Deferred tasks resume only when the owner requests them.

## Completed software checks

- [x] Verify the tracking connections between saved inventory, crafting ingredients, Needed/Quick Collect, upgrade completion, Orders and dashboard summaries. Use isolated browser contexts and synthetic progress; preserve the owner's actual saved data.
- [x] Record results and investigate any reproduced defects before preparing delivery.

## Deferred owner tasks

- [ ] [Item data and picture review](item-data-review.md) — deferred2026-11-29:43 source disagreements,22 unsupported images,65 remaining rarity gaps,45 missing primary pictures and additional/unmatched picture review. No owner approval is implied by collection or automated tests.
- [ ] Remaining reference-data audit — deferred2026-11-29 at the owner's request. The current860-field snapshot contains489 item-to-location gaps,249 requirement/scope gaps,65 rarity gaps,45 primary-picture gaps and12 location-position gaps. These are fields, not860 distinct items; the item/picture portions overlap the linked review above. Use `/quality/` when resumed.
- [ ] Map evidence audit — deferred2026-11-29: review unplaced provider markers, X01 floor alignment, locked-room/key relationships, safe access and road-route accuracy against source/gameplay evidence. A provider capture is not gameplay verification.
- [ ] Orders and upgrade audit — deferred2026-11-29: resolve remaining requirement/scope uncertainties, source disagreements and exact source-page placement. Navigation already represents24 Hajin and5 X01 groups; uncertain source placement does not mean those pages are absent. Use `/missions/audit/` when resumed.
- [ ] Weapon reference audit — deferred2026-11-29: verify DMZ-specific combat stats, remaining attachment/source coverage and patch applicability; retain untested/source-reported labels until supported.
- [ ] [Android Chrome and TalkBack testing](android-testing.md) — deferred2026-11-28; physical-device acceptance remains untested.
- [ ] [Game-image extraction / offline decoder](game-asset-extraction.md) — deferred2026-11-30. Preserve the read-only search findings; no decoder installation, development or extraction until explicitly resumed. The icon workshop can use existing images independently.
- [ ] Personal backup/recovery verification — keep this **last**, after the other work, as previously requested. Do not restore or overwrite the owner's actual profile during unrelated checks.

## Delivery status and separate engineering follow-ups

Delivery is complete: [PR48](https://github.com/woodkill00/dmz_guide/pull/48) merged at `9076eddf645a134e9b7b7b3b824a7c6bd4ea04f5`; all18 automated checks passed on both the final PR head and main. Local main was synchronized. See the PR's final validation receipt for initial failures, repairs and unchanged retries; earlier preparation documents remain dated evidence.

- [ ] Investigate intermittent CI readiness/cleanup failures and shorten feedback time without weakening assertions or deadlines. Final green checks do not establish those intermittent failures' root causes.
- [ ] Refresh remaining roadmap/status documents to reflect delivered features and the explicit deferred backlog.

The audit deferral does not automatically start either engineering follow-up. Item/data/map/mission/weapon audits, physical-device acceptance and personal recovery remain parked until explicitly resumed. Personal recovery stays last.


## Added engineering follow-up — 2026-12-02

- [ ] [Inherited map DOM performance budget](map-dom-performance.md) — the unchanged historical109 DOM gate remains failing for map pages. Feature123 matched-source comparisons show only10additional nodes (under1%); guide Settings/Help counts were repaired to their prefeature values. Keep the failed historical receipt and budgets; investigate map chrome/data rendering separately. No owner profile action is required.
