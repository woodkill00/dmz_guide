# Tracking list — 2026-11-29

This is a work-order snapshot, not a completion or release claim. Deferred tasks resume only when the owner requests them.

## Completed software checks

- [x] Verify the tracking connections between saved inventory, crafting ingredients, Needed/Quick Collect, upgrade completion, Orders and dashboard summaries. Use isolated browser contexts and synthetic progress; preserve the owner's actual saved data.
- [x] Record results and investigate any reproduced defects before preparing delivery.

## Deferred owner tasks

- [ ] [Item data and picture review](item-data-review.md) — deferred2026-11-29:43 source disagreements,22 unsupported images,65 remaining rarity gaps,45 missing primary pictures and additional/unmatched picture review. No owner approval is implied by collection or automated tests.
- [ ] [Android Chrome and TalkBack testing](android-testing.md) — deferred2026-11-28; physical-device acceptance remains untested.
- [ ] Personal backup/recovery verification — keep this **last**, after the other work, as previously requested. Do not restore or overwrite the owner's actual profile during unrelated checks.

## Next software step

Local delivery preparation is complete: draft PR, candidate/privacy inventory, runtime checks, reproduced packaging/build repairs and final archive/extraction verification are recorded in [delivery preparation](../specs/115-item-source-completeness/delivery.md). Next repository delivery work is committing/pushing the reviewed candidate, reconciling the feature114/PR47 dependency and checking the resulting exact-head GitHub workflows before any merge. These external steps have not been performed by preparing a local draft. Item review, physical-device tests and personal recovery remain parked independently of software verification.
