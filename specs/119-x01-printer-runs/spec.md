# Feature119: X01 Printer Run Planner

2026-11-30; branch `feature/119-x01-printer-runs`. User requests a dedicated page and dashboard section covering every existing X01 printer reference recipe, maximizing items brought in/out through available secure slots.

## Clarified model

Owner confirms four3.5-Plate Vests from4Fabric Samples,8Power Regulators,20Structural Alloy: incoming stacks4/8/10/10 occupy four secure slots; final vests occupy four slots. These ingredients stack to10 and each vest takes one slot. Ordinary bag space can temporarily hold remaining ingredients/results during printing. Equipped items and items found during the run are excluded. This is packing capacity, not a guarantee of printer access, survival/extraction or sufficient owned inventory.

## Requirements and journeys

- **FR01** Reuse all nine source-reported X01 recipes without changing source quantities, stock, crafting/upgrade forecasts or player progress. Link source/item reference pages.
- **FR02** Select2/3/4secure slots, reserved secure slots and available ordinary working slots. Every needed ingredient enters in secure slots; finished output returns in secure slots. Ordinary slots are temporary workspace, not extra inbound capacity.
- **FR03** Maximize output by evaluating integer craft counts and every intermediate consume/produce state. Material stacks are per-item ceiling divisions; each returned output unit occupies one secure slot, irrespective of saved stack settings; output count cannot exceed free secure slots (at most four). Yield per print remains editable. Preserve leftovers while working, with no dropping/replenishment/equipped-vest bonus.
- **FR04** Show exact carry quantities, incoming stack layout, final secure-slot layout, maximum printable/output counts, occupied-slot peak and temporary ordinary-space need. Explain zero capacity and working-space bottlenecks.
- **FR05** Source facts and planning assumptions remain separate. Default unconfirmed ingredient stacks10, all returned outputs one per secure slot, one output per print; all are visibly estimates except the owner-confirmed vest case. Editable per-item stack1..10 and yield1..10 plus explicit user confirmation apply consistently across recipes/page/dashboard. No missing game fact becomes verified from a default.
- **FR06** Dedicated registered `/recipes/x01/run/` page, source-printer crosslink and a compact dashboard section with all nine maxima and links to selected plans. Reuse shared item identity/icon presentation. Keyboard/narrow layout and selected-item URLs work without horizontal page overflow.
- **FR07** Persist only bounded planner settings in a separate local preference key; sync tabs and tolerate blocked/malformed storage. Existing six-section dashboard layouts migrate by preserving order/collapse and appending the new section. No inventory/profile writes or new progress database.

## Acceptance

The confirmed vest case with4secure/2working slots yields4vests,4/8/20materials,4entry/4exit/6peak slots. Three secure/one working yields2vests; two secure yields0. Four secure/no working yields2vests. Reserved slots, single-item stack overrides, one-per-slot outputs and non-unit yield have independent expected-value tests. All nine recipes appear on page/dashboard with assumptions, links and editable settings. Old dashboard order/collapse is retained. Browser tests cover reload/tab sync/storage failures/invalid inputs/no inventory writes, keyboard/mobile and actual desktop/narrow screenshots. Source recipes are reported, not newly gameplay-verified.

Card ingredient visibility: FR04/FR06 show each feasible run’s incoming ingredient identities, icons and calculated total quantities directly on both dedicated-page and dashboard cards, without opening the plan. Update on bag/stack changes; unavailable runs show an explicit no-loadout message. Keep names/counts readable on narrow screens and use shared item/icon links.
