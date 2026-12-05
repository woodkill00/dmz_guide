# Owner task: verify five records

Status: **Guided walkthrough started; owner evidence pending.** Software tests use isolated synthetic records; they cannot establish game facts. Do not reset or restore inventory to perform this task. Existing Android and real-owner recovery tasks remain deferred.

Start `npm run local`, open http://127.0.0.1:4173/quality/verify/ and use the [instructions](../docs/guided-verification.md). Repository edits also require `npm run author`. Export notes and download evidence images before moving between browser addresses.

| Case          | What to check                                                                                                                                                   | Record the result                                                                                                             |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Item/picture  | Find one item. Compare its identity, rarity and exact artwork with an in-game view. Distinguish a category icon from an exact image.                            | Source/date, DMZ build or unknown, caption/role, what matched or conflicted.                                                  |
| Recipe        | Compare one printer recipe's inputs/counts, output/yield, station, unlock and consumption. Preview any correction and dependent reference totals before saving. | Actual menu evidence; unknown rules stay unknown. Return and inspect the receipt.                                             |
| Order/upgrade | Open the page roster, then one individual objective/tier. Compare every instruction, count, prerequisite and reward.                                            | Correct page/track/tier; any unverified consumption or steps.                                                                 |
| X01/access    | Choose a floor and marker. Compare door/room landmarks; record required key chains or alternative entrances. Try a private corrected point and return.          | Floor, source frame/alignment, entrance conditions, private revision receipt. Do not approve uncalibrated coordinates.        |
| Weapon        | Select one exact weapon/variant/attachment. Compare the mode/build of its sources. Record a controlled observation only if possible.                            | Specific stat, range, hit region, health/armor, trials, timing and uncertainty. Unknown health cannot establish exact damage. |

For each case, first save a deferred draft and reopen it. Then save a reasoned decision, or leave it blocked/deferred if evidence is unavailable. Confirm screenshots and notes can be inspected afterward and that inventory/progress did not change.

Record the browser/address, date/build, exact record URL, field, outcome, confusing instruction and missing control below. An unclear workflow is a defect to report, not a reason to guess the fact.

| Case          | URL/field | Observation/outcome | Usability issue | Follow-up |
| ------------- | --------- | ------------------- | --------------- | --------- |
| Item          |           |                     |                 |           |
| Recipe        |           |                     |                 |           |
| Order/upgrade |           |                     |                 |           |
| X01/access    |           |                     |                 |           |
| Weapon        |           |                     |                 |           |

## Current guided step

Start with [Detonators rarity](http://127.0.0.1:4173/quality/verify/?ref=026c049666745376&field=rarity) in the official starter catalog. Confirm the page opens and choose whether your evidence is an in-game view or a reference website. No rarity or gameplay confirmation has been recorded yet. Repository author service restart is complete.
