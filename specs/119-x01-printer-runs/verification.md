# Verification — 2026-11-30

Implemented locally on feature/119-x01-printer-runs, based on fcdd399. No commit, push, merge or deployment requested for this feature. Existing local service serves the rebuilt guide and map assets on http://127.0.0.1:4173/.

## Executed checks

- Full root runtime suite: 1,278/1,278 passed, zero failures/skips/cancellations (119-runtime-final.log). The first pass exposed the new registry feature against the current fixture; refreshed only the current snapshot, retained historical 071 baseline and added explicit route/hub assertions.
- Final targeted tests after CSS admission: 12/12 passed, including independent historical/new stylesheet limits, layout exceptions, solver and registry/hub integration (119-final-focused.log).
- Map unit suite: 306/306 passed (119-map-tests.log).
- Dedicated X01 page/dashboard workflow: Chromium, Firefox and WebKit passed after final stylesheet repair (119-browser-final.log). Includes nine recipes, confirmed vest packing, legacy dashboard migration, cross-tab updates/drafts, malformed/blocked/write-only-failed storage, no profile mutations, 360/390px, desktop and 200% text.
- Existing dashboard workflows: Chromium, Firefox and WebKit passed, including persistence, quantity actions, quota/recovery, BFCache and weapons regression cases (119-dashboard-regression.log).
- Guide build: 2,280 routes plus 404. Unified map build passed; local status reports guide=true, maps=true, reason=ready (119-build-final.log,119-map-final.log).
- Formatting check passed; Python repository checks: zero failures; git diff --check passed (119-format-check.log,119-repository.log).
- UI audit passed: 93 features, 2,281 routes, 37 stylesheets. Existing sheets 423,747 bytes <= unchanged historical 423,763; exact new stylesheet 5,544 <= reviewed 7,000; combined 429,291 <= derived 430,763 (119-ui-audit.log). Prior raw declaration and combined-budget failures were repaired; historical fixture and exceptions remain unchanged.
- Actual 360px page and 390px dashboard screenshots inspected after final sizing change: readable controls, wrapping item names, visible counts, no clipped horizontal controls. Automated no-overflow and text-zoom checks passed all three engines. Screenshots in ignored .local/x01-run119/; logs in ignored .local/svg118/.

## Limits and preservation

The nine existing source-reported recipes are reused, not newly collected. Vest baseline stacks/output yield follow the owner's report. Other stack limits and output yields are explicitly editable estimates. Simulation checks each intermediate step, entry secure capacity and return secure capacity; ordinary slots are workspace only. Each recipe describes a separate run. Capacity is not a guarantee of current-game mechanics/access or output securability. No live game validation or physical Android testing claimed.

Fresh disposable browser contexts were used. Owner browser data, saved inventory/progression and unrelated feature118/deferred extraction work were preserved. Planner preferences use their own key and are not claimed to be included in profile backups. Missing artwork uses existing placeholders. Independent review is in review.md and is reviewer-owned.

## T007 return-cap repair — 2026-11-30

Supersedes original output-stacking acceptance: owner clarified each returned unit uses one secure slot, so maximum four and fewer when secure slots are reserved. Incoming ingredients still stack. Output stack overrides remain stored for compatibility but cannot change counts or provenance; the ineffective output-stack control was removed.

Reproduced red with material output5 and legacy yield/stack40. Corrected solver runtime9/9 passed, including all nine recipes across secure2/3/4, every reserved-slot count and yields1/2/3/4/5/10. Each exit slot contains exactly one item; both returned quantity and endpoint quantity stay within free secure capacity. Explicit control/provenance regression passed. Logs:119-return-cap-red.log and119-return-cap-green.log.

Post-correction dedicated page/dashboard browser workflows passed Chromium, Firefox and WebKit, including all nine card counts at four and three secure slots, cross-tab updates, narrow/zoom, saved-state compatibility and no inventory writes (119-return-cap-browser.log). Guide/maps rebuilt successfully; live status reports ready. Format, Python repository and UI audit passed; git diff --check clean. Logs119-return-cap-build/maps/format/repository/audit. No new full-runtime or map-unit run is claimed for this scoped domain/view repair; historical evidence above remains historical. Independent reviewer closed source findings in review.md. No commit/push/merge.

## T008 card ingredient loadouts — 2026-11-30

Both dashboard and dedicated-page cards display each incoming ingredient with shared icon/name, item-detail link and batch quantity. No click or disclosure is needed. Settings recalculate these totals; zero-capacity runs explicitly show no loadout fits instead of a misleading zero-quantity list. Output cap remains one item per secure slot, maximum four.

Reproduction119-card-materials-red.log failed missing ingredient markup. Corrected runtime10/10 passed (119-card-materials-green.log), independently rerun by reviewer. Both variants verify vest4/8/20, three-slot2/4/10 and zero-capacity behavior. Existing persistence and solver owners reused.

Review found a keyboard-focus regression from new links;119-card-focus-red.log reproduced output-link focus replacing a focused ingredient link after another-tab update. The controller now restores the exact matching href in the same card, with output heading fallback if a zero-capacity update removes that ingredient. Final119-card-materials-browser.log passed Chromium, Firefox and WebKit: direct visible ingredients/icons/links/totals, page/dashboard recalculation, exact focus retention, narrow/text-zoom and previous persistence/no-inventory-mutation cases. Actual390px dashboard screenshot inspected: item names/counts visible without clipping, shared missing-image placeholders remain where catalog art is absent.

Guide and unified maps rebuilt; format/Python repository checks and UI audit passed, git diff --check clean. CSS new6160bytes <=7000, historical423747 <=423763; combined429907. Logs119-card-materials-build/maps/format/repository/audit. No new full-suite claim or publication. Reviewer-owned findings/evidence are in review.md.
