# Independent review

Reviewer: separate read-only planning reviewer, 2026-11-30. Direct-path use of `.agents/skills/dmz-review/SKILL.md`; active pointer selects `specs/119-x01-printer-runs`. Baseline/head: `fcdd399c5bf7b3bc58a9b78a3b22269123a53c62`, with feature artifacts untracked. Reviewed `spec.md`, `plan.md`, `tasks.md`, `analysis.md`, source recipe JSON, existing dashboard preferences/mount boundaries and governing repository documents. Only this reviewer-owned file was written.

## Planning verdict

Ready for implementation after the implementer records the evidence-label clarification below. No blocking solver arithmetic, boundedness, migration or integration finding. This is a planning verdict, not implementation acceptance or test evidence.

### Standards findings

None blocking. Scope preserves public recipe facts, private stock/profile boundaries, local preference isolation and actual-evidence requirements. No new external asset collection or publishing is authorized.

### Spec clarification

FR05 and settings provenance: owner-confirmed values are the vest ingredient stack limits of 10 and vest output stack/yield of 1. A changed override must not continue to display owner-confirmed provenance merely because its identity appeared in the confirmed case. User confirmation of an edited estimate is a separate state from source verification or owner confirmation. Shared ingredient identities must use the same stack setting across recipes. Require a regression for overriding a confirmed value and resetting it.

The stated consume/produce model treats each craft as consumption followed by output insertion, permitting stack consolidation and transfer between secure/ordinary space. Intermediate post-craft states are sufficient under that explicitly labelled model. Do not imply independently verified printer transfer/stack behavior.

## Reviewer planning checklist

- [x] Nine source recipes and original quantities remain the denominator; no unlock, yield or ownership fact is invented.
- [x] Entry and exit constraints use free secure slots; ordinary slots are workspace only; equipped/found items and mixed-recipe optimizations are excluded.
- [x] Confirmed vest arithmetic checked independently: n=4 occupancy after k=0..4 is 4,5,5,6,4; inputs 4/8/20; entry/exit 4. Three secure/one working permits n=2; two secure permits none; four secure/no working permits n=2.
- [x] Enumeration is finite under 2..4 secure slots and stack/yield 1..10; output bound permits at most 40 crafts before input/working limits.
- [x] Exact legacy six-section migration preserves order/collapse, appends X01, and replaces the existing fixed-six movement boundary.
- [x] Independent mount and exclusion from profile-driven section replacement address absent/stale/unavailable profile states.
- [x] Planned storage validation, no read-time writes, session fallback, stable drafts, cross-tab repaint and inventory-write exclusions are adequate contracts.
- [x] Planned browser/visual tests cover narrow/keyboard layouts and storage failure boundaries; acceptance correctly remains pending.

## Implementation review gate

Pending. Re-review implementation, tests and actual receipts after delivery. Particularly inspect value-sensitive provenance, last-valid-input behavior, legacy migrations, mount survival during profile refresh, bounded malformed settings, and all-engine/visual evidence. Unexecuted checks remain unverified.

## Independent implementation review — first pass

Reviewed 2026-11-30 at the same Git HEAD with uncommitted feature119 implementation. Scope: new domain/controller/shared view/page/CSS, dashboard domain/client/page/CSS integration, feature registry/build/source-printer crosslink, runtime test, focused browser runner and standard/engine hooks. No production or owning-spec edits were made by this reviewer.

No blocking solver, scope, boundedness, source integrity, dashboard migration or inventory-write defect found. The known-identity solver enumerates every bounded integer candidate and all post-craft states; value-sensitive vest provenance matches the planning correction. Seven focused runtime tests were independently executed successfully (`node --test tests/runtime/x01-run-planner.test.mjs`, 7 passed, 0 failed). Chromium360 full-page and Chromium390 dashboard screenshots were independently inspected; text, controls and slot layouts are readable without visible clipping. Source-reported game mechanics remain explicitly uncertain.

Remaining review items sent to implementer before closure:

1. Cross-tab changes arriving while a draft is dirty must be merged into the next valid field edit, preserving unrelated settings. Implementer already has this repair in progress. When storage is blocked or malformed, a fresh-read merge must preserve current valid session state rather than reset it to defaults. Add consecutive blocked-storage edits to the browser regression.
2. Preserve an open craft-step disclosure while repainting settings/tab changes: `paint()` currently replaces its parent HTML and closes it. This is a minor user-experience deviation from the plan's disclosure-preservation promise.
3. Keep invalid-draft error messaging visible while an unrelated valid edit is saved. Implementer already has this repair in progress.

Review limitations: focused browser executions and full repository/build/runtime results reported by implementer have not been independently rerun. Full runtime run was still producing output when inspected; no full-suite passing claim is made here. Final repaired controller and added regression cases require rereview before this implementation review closes.

## Final-controller rereview finding

The draft merge, malformed-read retention, invalid-draft alert preservation and craft-step disclosure changes address the first-pass findings. One remaining FR07 session fallback defect blocks closure: with valid previously stored settings and `setItem` failing while `getItem` still succeeds (for example a quota failure), each later edit reads stale persisted settings and discards preceding session-only changes. Reproduction by inspection: stored defaults secure4/working2; disable only writes; edit secure3; edit working0. Expected secure3/working0 => one vest; current `read(settings)` restores stored secure4 => two vests. The existing blocked-storage fixture throws for both reads and writes, so it cannot catch this case. Preserve the local unsaved-session base during subsequent edits, and add the write-only-failure regression. No new production edits made by reviewer.

## Independent implementation review — closed

Final rereview 2026-11-30: the controller now tracks unsaved session state after failed writes, preserves that base across subsequent edits and external refreshes, and returns to persisted behavior after a successful save. The new browser fixture preloads valid defaults, fails writes only, makes secure3 then working0 edits, and requires secure3/working0 with one vest. This directly covers the reported stale-storage regression.

The reviewer independently ran `npm run test:x01:runs` against the final repaired implementation: exit0; Chromium, Firefox and WebKit all passed. The executed suite includes the write-only and fully blocked storage cases, malformed-storage retention, dirty-draft external-update merge, open-step preservation, nine-recipe page/dashboard integration, legacy migration, no profile writes, narrow overflow and 200% text checks. Earlier focused runtime results remain seven passing tests. Narrow screenshots were inspected in the first pass.

Verdict: implementation review closed with no remaining blocking finding in feature119 scope. This verdict does not certify the still-separate full repository/runtime/build verification gates, publication or merge. Full-suite completion and final acceptance evidence remain the implementer's responsibility; no unrelated118 or user-task files were changed by this reviewer.

## Independent implementation review — closure and integration addendum

Final-controller rereview: unsaved-session tracking addresses the write-only failure finding. The regression preloads valid defaults, disables only writes, edits secure3 then working0, and requires secure3/working0 with one vest. The reviewer independently ran `npm run test:x01:runs` after this fix: Chromium, Firefox and WebKit all passed, exit0. The draft merge, malformed-read warning/result retention, invalid-draft alert and open-disclosure fixes are also present. No unresolved finding remains from these reviews.

Reviewed subsequent integration corrections: `workspace-shell.mjs` explicitly assigns the registered planner to DMZ FOB; `main-hubs.mjs` includes it in crafting/preparation; `scripts/ui-audit.mjs` classifies it beside the existing X01 reference; the generated current registry fixture adds exactly the new feature, changes count92 to93 and updates its provenance hash/head. The historical071 baseline remains83 and its identity-preservation assertions remain intact. A dedicated119 path assertion and planner hub assertion were added. These changes strengthen integration evidence without weakening historical expectations. The reviewer independently ran `node --test tests/runtime/ui-feature-coverage.test.mjs tests/runtime/x01-run-planner.test.mjs`: 10 passed, 0 failed, exit0.

Verdict: independent implementation review closed, no remaining blocker found in feature119 scope. This verdict does not certify the separately ongoing final full runtime/build/audit runs; record their actual completion before claiming delivery verification. No merge, publication or unrelated118/todo change is authorized by this review.

### Registry/hub convergence review

Reviewed the follow-up additions assigning the new route to DMZ FOB in workspace-shell, adding it to the main-hub crafting group, and mapping it to the existing preparation audit family. These align with the source-printer owner and repair a real default-to-Map mismatch. The current registry fixture deliberately changes92 to93 and adds the exact new route; the historical071 count83 and historical identity assertions remain intact. No checklist or baseline evidence was weakened. Independently executed combined registry/planner runtime tests:10 passed,0failed.

### Additional stylesheet budget assessment

Approved proposed feature119-specific admission in principle: retain the109 historical423763-byte budget unchanged for every stylesheet other than the exact new `src/ui/x01-run-planner.css`; enforce a separate7000-byte UTF-8 cap for that file and derived combined cap430763. Current new sheet measured5544bytes, leaving1456bytes headroom. The existing dashboard import declaration remains charged to the original-sheet total. No other new sheet should receive this exclusion implicitly. Implementer must record actual old/new/combined bytes and enforce each cap; a passing budget result remains pending implementation/actual audit. This is an explicit reviewed additive feature budget, not a rewrite of historical109 acceptance.

### Final budget and evidence closure

Inspected final `assertStylesheetBudgets`, audit wiring and feature119 CSS budget JSON. The helper charges only the exact configured new sheet to its own7000-byte cap; every other sheet remains under the unchanged423763 historical total. The combined430763 maximum follows from those independent limits. Independently ran `node --test tests/runtime/x01-css-budget.test.mjs`:1passed,0failed, including rejection of historical overflow, new-sheet overflow and unrelated-sheet exclusion. Audit receipt directly inspected: historical423747, new5544, combined429291;93features/2281routes/37sheets.

Read the final verification record and directly inspected full-runtime terminal receipt:1278passed,0failed/skipped/cancelled. Other map/build/format/Python/dashboard-browser checks remain implementer-executed evidence as attributed in verification.md; no independent rerun of those suites is claimed. The reviewer previously independently ran the final repaired dedicated browser workflow successfully in Chromium, Firefox and WebKit, followed by focused registry/planner and budget checks as recorded above.

Independent implementation review gate: CLOSED, no remaining supported blocker within feature119 scope. Budget admission and integration deltas are accepted. No merge, publication, live-game validation or physical-device acceptance is implied.

## Owner correction T007 — secure return unit cap

The owner's corrected requirement supersedes the earlier stackable-output model: total returned units must never exceed free secure slots, at most four. Historical review acceptance of5/40 material outputs applies only to the superseded model and is not acceptance of current behavior.

Inspected fixed `outStack=1`: output bounds, intermediate occupancy and exit layout now consistently count one slot per unit, independent of legacy saved stack values. Non-unit yield remains indivisible per print; yield10 cannot fit. Persisted settings are retained without migration/reset. Independently ran focused planner runtime tests:8passed,0failed, including all nine recipes across2/3/4 secure slots, every reservation count, and yields1/2/3/4/5/10 with legacy output-stack overrides. No solver arithmetic blocker found.

Pending UI/provenance cleanup: selected-output stack input/confirmation still appears in advanced controls despite having no effect, and `estimated` still includes its confirmation. Remove the ineffective output-stack control and omit that output identity from stack-confirmation provenance, while retaining legacy stored map entries. Only incoming ingredient limits and output yield require editable assumptions. Final browser/build receipts for this correction remain pending; prior passing receipts predate it.

T007 cleanup rereview: selected-output stack/confirmation controls are removed; only ingredient stack identities contribute to estimate provenance. Independently executed a transient Node assertion across all nine recipes: ingredient controls remain, output stack/confirmation controls are absent, and changing/removing legacy output-stack values/confirmation changes neither quantity nor estimated/ownerReported labels. PASS. No production/test file changes were made by this reviewer. No remaining source-level finding on T007; final post-correction browser/build verification remains the implementer's gate.

## T008 ingredient visibility review

The owner requests ingredient names/icons/amounts on every result card without opening a plan. Shared renderer now exposes semantic ingredient lists in both compact dashboard and full-page cards, using solver batch totals and existing inline icon identities. Ingredient item links are siblings of amounts outside the output anchor; no nested-anchor structure introduced. Zero-capacity cards explicitly state no loadout fits. CSS keeps a flexible name column and intrinsic numeric column with wrapping names. Independently ran focused planner runtime tests:10passed,0failed, including card4/8/20, changed-capacity2/4/10 and zero state in both variants.

Minor accessibility follow-up: new ingredient links introduce multiple anchors per card, but controller repaint focus restoration still targets the first anchor for every focused card anchor. External updates can therefore move focus from an ingredient link to the output link. Preserve the focused ingredient identity or within-card anchor index. No solver/source-data/storage blocker found. Browser/visual receipts for this additional UI remain pending.

T008 focus repair closure: inspected controller matching the original focused card anchor's href after repaint, with output-link fallback only when that ingredient no longer exists and existing button behavior retained. The added browser assertion focuses Power Regulator in the dashboard, changes capacity from the other page, and requires the identical ingredient href to remain active. The original red receipt directly demonstrates the prior jump to the output link. Source repair addresses the finding; no remaining T007/T008 source-level blocker. Final browser/visual run remains separately recorded actual evidence.
