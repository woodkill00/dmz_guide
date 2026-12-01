# X01 printer run planner

Open `/recipes/x01/run/`, choose **X01 printer run planner** from Track, or use **X01 printer runs** on the home dashboard. The X01 recipe reference also links to the planner. The page and dashboard share bag/stack preferences on the same browser origin; there is no account sync.

## Pack, print, return

Choose 2–4 secure slots, any reserved secure slots, and free ordinary slots available while printing. All required ingredients must fit securely on entry. Each finished output uses one secure slot on return, so the returned item count cannot exceed available secure slots, at most four. Saved stack overrides cannot raise this cap. Each item card describes a separate run, not a combined loadout for all nine recipes.

For the player-reported 3.5-Plate Vest example, four secure slots and two ordinary working slots support four vests. Bring 4 Specter Fabric Samples, 8 Power Regulators and 20 Structural Alloy. Entry stacks are 4/8/10/10; return is one vest per secure slot. Intermediate occupied bag slots are 4, 5, 5, 6, 4 as printing consumes materials and produces vests. Ordinary slots are temporary workspace and never increase secure entry/return capacity.

Every recipe card on the page and dashboard shows its incoming ingredient icons, names, item-detail links and total quantities for the displayed batch. These update when bag settings change; runs that cannot fit show a no-loadout message. No plan click is needed to read the packing list.

The selected item shows quantities, entry/return layouts, peak occupancy and expandable printing steps. Lower available working space can reduce the batch even when entry and exit alone would fit. Reserved slots reduce available secure capacity. No equipped-vest bonus, additional loot or ingredient replenishment is assumed.

## Check stack and output assumptions

The vest's three ingredient stacks of 10, one-per-slot output and one-per-print yield come from the owner's reported example. Other defaults are estimates: ingredients 10 per slot, all finished outputs 1 per secure slot, one output per print. These are planning settings, not newly verified game facts.

Open **Stack limits and output assumptions** to edit incoming ingredient stacks (1–10 per slot) and output yield and explicitly confirm known values. Editing a value clears its confirmation. Custom confirmations remain distinct from the original reported vest limits and independent gameplay verification. Shared ingredient changes affect every recipe using that ingredient. Reset restores the planner defaults only.

The recipes remain the nine source-reported X01 recipes already in the catalog. Access/unlocks, current game build, ability to secure an output and printer consumption from secure slots are not verified by this calculation. Move materials through ordinary slots as needed; check the model against your gameplay before relying on an unconfirmed plan.

## Saved data

This page estimates packing capacity, not what is available in saved FOB stock. It never records a craft or changes inventory, upgrade/Order completion, or other progress. Settings use the separate `dmz-x01-run-planner-v1` local preference key; existing profile backups do not include these preferences. Invalid edits retain the last valid result. Blocked or failed writes leave a usable session-only planner, preserving consecutive edits even when old saved settings remain readable. Other-tab updates do not replace unsaved session work. When storage is working, completing a valid input draft merges the latest stored settings.

Existing six-section dashboard order/collapse preferences are retained and the new section is appended. Dashboard reset still changes layout only; planner reset changes its bag/stack preferences only. Missing local item art uses the site's existing icon placeholder.
