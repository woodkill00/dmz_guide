# Feature 126: Verification desk

**Implemented and software-tested; owner/gameplay walkthrough pending.** Branch `126-guided-content-verification`, December 5, 2026. No gameplay accuracy or public release is claimed.

Start with [the owner experience](ux-guide.md). Full requirements: [spec.md](spec.md). Implementation: [plan.md](plan.md), [tasks.md](tasks.md). Evidence and sources: [research.md](research.md). Review: [analysis.md](analysis.md), [review.md](review.md).

## Open the desk

Run `npm run local` and open http://127.0.0.1:4173/quality/verify/. Repository saves additionally use `npm run author`. See [owner instructions](../../docs/guided-verification.md) and the [five-case walkthrough](../../user-tasks/guided-verification-walkthrough.md).

The scoped reconciliation currently admits2,040 static subjects and4,070 with configured local captures, including all987 admitted catalog records and29 Order page rosters. Two fictional demonstration packs are excluded. Counts do not establish complete-game coverage.

## What this does

One **Verify data** page brings together admitted items, recipes, map markers/rooms, Orders, upgrades, weapons and attachments. Search or choose a category, continue the last session, or start a listed review priority. Each case explains what to check, shows existing facts and dated sources, and guides the owner through evidence and a correction if needed.

**Identify → Compare → Check → Record → Review and save.**

The owner can confirm unchanged information, correct it, add a missing fact/record, dispute it or leave a clear task for later. Private notes/screenshots remain private unless selected for repository save. Source-only checks, gameplay observations, stale data and saved corrections have different labels. A review does not change inventory, unlocks or player completion.

## Delivery order

1. Working desk and item/picture/recipe journey, including safe no-change repository confirmations and correction receipts.
2. Orders and upgrade requirements, showing impact on Needed counts without changing player progress.
3. Map placements, X01 floors, rooms/keys and route-segment observations with registration and duplicate safeguards.
4. DMZ weapon measurement worksheets and targeted source/patch rechecks.
5. Integrated browser/visual/accessibility acceptance and the owner five-case walkthrough.

Software tests exercise isolated end-to-end workflows. Actual gameplay evidence and the five-case owner usability walkthrough remain owner tasks; tests cannot manufacture them. See [acceptance details](quickstart.md). Existing author service and editors are reused. Map corrections are explicitly private owner records with checked revision/hash receipts; original provider snapshots remain unchanged.
