# Independent planning review — Feature120

Reviewer: /root/review_120_plan. Date2026-11-30. Reviewed working-tree planning artifacts only, base/head fcdd399c5bf7b3bc58a9b78a3b22269123a53c62. Active pointer120; actual branch119 and unrelated dirty work are explicitly preserved. No production implementation, runtime acceptance or publication is approved by this review.

Sources reviewed: spec.md, plan.md, information-architecture.md, research.md, data-model.md, contracts/sidebar.md, tasks.md, analysis.md and navigation-inventory.json, plus source registry/navigation/render/layout/state/presentation/site-tools owners and documented layout reset behavior. Applied local dmz-review guidance. No files other than this reviewer-owned record changed.

## Requirements-quality checklist

- [x] User intent maps to simple collapsible left navigation with main roots and nested subsections.
- [x] Current93 registry identities are explicitly covered; independent script verified no missing/extra IDs, no duplicate identities and exact working source hash.
- [x] Alias versus canonical/contextual discovery is explicit; dynamic build extras and record-family coverage are now separate from registry-count proof (A08).
- [x] Renderer/URL/pack/map/service owners are reused without hardcoded host migration or new backend.
- [x] Global sidebar is separate from map layers/details; marker/camera/route/floor and unsaved content have preservation regressions.
- [x] Keyboard/no-JS/mobile drawer/focus/inert/long-label/reflow semantics are specified; no ARIA application-menu shortcut.
- [x] Existing pins/recent/theme/density/save verification and workspace recovery remain owned by existing code (A09).
- [x] Reference source text versus challenged live browser evidence is honestly distinguished; no provider artwork/code copying is proposed.
- [x] Planning and implementation/publication boundaries are explicit; implementation tasks remain unchecked.
- [x] Pre-code metrics and task dependencies have one acyclic ordering (R1).
- [x] Reset-layout behavior preserves the existing user-visible map-layout reset function (R2).

## Standards findings

R1 — Medium, tasks.md T014/dependency paragraph. T014 is placed in Phase6 after implementation but also calls pre-code threshold work a dependency ofT001, while the final chain ordersT001 beforeT014. Remove the cyclic wording by makingT001 capture/lock baseline and thresholds before any production edit;T014 should evaluate candidate measurements under those locked thresholds. Keep any later threshold revision independently reviewed rather than passing by rebaselining.

## Spec findings

R2 — Medium, data-model.md Reset layout/tree and FR05 versus existing docs/layout-system.md and src/client/layout-system.mjs. Current Reset layout restores navigation plus map-menu position/side-pane width via map-menu-reset/ui-layout-reset. The proposed nav-only reset wording and blanket ban on map-setting writes can silently remove an existing function. Preserve the broad explicitly selected Reset layout behavior and distinguish ordinary collapse/filter/disclosure from that command; optionally add a separately labelled Reset navigation action with nav-only scope. Test each reset's expected affected stores and unchanged player progress.

## Suggestions and accepted trade-offs

Seven proposed task roots reduce initial scanning, while a complete feature directory and per-root nested tools preserve breadth. Expanded sidebar consumes desktop width; the rail and narrow drawer plus actual map bounds are reasonable trade-offs. Multiple open branches and native disclosures avoid forced accordion churn. Three-engine automation cannot stand in for physical Android or genuine400%browser-zoom proof; planned receipts correctly distinguish these.

## Verdict

Two bounded artifact repairs R1/R2 are needed before marking the planning review closed. No gameplay-data, rights or security blocker identified. Re-review the owning artifact fixes; do not mark implementation or visual/browser testing complete from this planning review.

## Independent convergence re-review

R1 resolved: T001 now locks the measured baseline and numeric guards before any production edit; T014 compares candidate results only, expressly is not a prerequisite ofT001, and the final chain is acyclic. No passing evidence is manufactured by changing baseline after seeing candidate results.

R2 resolved: FR05, data-model.md and sidebar contract distinguish ordinary navigation, navigation-only Reset and the existing broad Reset layout action. The existing map-menu-reset/ui-layout-reset effects on menu position/side-pane width are preserved and separately tested; profile/progress/map data remain untouched. The plan's general statement that reset changes layout only is consistent with that scope.

A08/A09 addenda retain nonregistry run-plan and generated detail-family routing plus save/verification/remote-change/recovery owners. No further planning blocker found. Verdict: planning review closed; implementation remains unstarted and all production tasks unchecked. Real browser/device/reference visual verification remains future work, not claimed by this checklist.

## Implementation intake and pre-code admission — 2026-12-01

User implementation authorization is reported by parent. Current branch is feature/120-collapsible-site-navigation. Reviewer inspected ignored .local/navigation120/checkpoint: basefcdd399, tracked.patch SHA256 matches identity2e77bc93060931a04a3fb0398ae23ce42575f5d17c865bcafde5b1fc443b6e0d. Public untracked119 source/tests/docs and planning artifacts are retained. Both checkpoint and baseline.json are git-ignored. This is a recovery checkpoint, not a committed clean source tree or player-profile backup. Exact recursive path/hash manifest and targeted restore guidance are recommended; never blindly reapply the entire patch over feature120.

Checkpoint adaptation is acceptable for a serial single writer without stash/implicit commit: preserve all unrelated dirty/private files, record original identity and recovery paths, and amend clean-only wording before dependent production work. No parallel worktree editing is authorized by this assessment.

Reviewed pre-code baseline: at1440px global navigation129elements on guide and134on maps; Safe Run360total elements, so adding semantic list/disclosure wrappers for93identities can exceed20% whole-page DOM growth even with unchanged non-navigation content. Approve replacing only feature120's proposed whole-page DOM comparison with BOTH: navigation subtree<=350elements and non-navigation elements<=1.2times the matched baseline non-navigation count. The historical109 fixture/receipts remain untouched. Measure same readiness/data/viewport/state, include all global navigation chrome in its owner, and retain a separately bounded fully-expanded Orders/pins/recent fixture. If350cannot accommodate required semantics/functionality, request a bounded prospective revision with markup accounting; do not flatten/drop content to meet a number. Current350assessment is a pre-code cap, not a candidate result.

Approve exact new feature120 sidebar stylesheet cap12000UTF-8bytes, with existing109/119file caps unchanged and no other file implicitly excluded. Existing-file import additions still count toward the historical budget; removing genuinely superseded rules with ownership/parity evidence is preferable. Any import-only additive admission must count explicit measured import bytes, never exempt an entire historical stylesheet. New cap enforcement needs boundary regressions and actual measured receipts before claiming pass.

These are reviewed implementation contract adaptations. Amend owning spec/plan/analysis/tasks before dependent work; no implementation or browser/visual success is certified here.

## Initial implementation review — 2026-12-01

Bounded source review of sidebar-config/model/orders/view/controller, layout-system integration and sidebar CSS. Independently ran tests/runtime/sidebar-navigation.test.mjs:3passed,0failed. These initial tests establish basic registry coverage/preferences/rendering, not the remaining behavioral contracts below. Existing page-local topology inventory is retained while shared sidebar controls are inventoried once; unchanged topology size limits must remain enforced and browser/report interpretation still needs proof.

R3 — High, src/client/sidebar-navigation.mjs loadOrders. Per-load fetches have no epoch/pack-identity guard or abort owner. A pack change during an old request can append stale page links alongside the new pack. Async completion also unconditionally calls apply(true), which can overwrite an active filter/reveal state and introduce unfiltered results. Add versioned requests/current-pack checks plus current filter/state reconciliation; reproduce delayedA->B completion and typing during load without losing focus or replacing drafts.

R4 — Medium, src/domain/sidebar-navigation.mjs sidebarModel. Feature coverage is validated, but group parents/section identities/overview existence and alias targets/cycles are not. A group assigned to a typo section still marks its features covered while hiding them from the rendered sections. Add explicit tree/config boundary validation and mutation tests before claiming complete navigation coverage.

R5 — Medium, current ancestry/hash state. The renderer excludes contextual local/editor links; apply(true) checks only descendant aria-current anchors and can close the server-marked active Reference/Manage branch on direct contextual detail entry. Weapon Acquisition/Camos hash changes also have no current-leaf reconciliation yet. Use stable active ancestry metadata plus URL/hash-aware current selection, with direct detail and hash navigation tests; preserve exactly one announced current leaf/owner.

R6 — Medium, collapsed sidebar focus labels. CSS always clips sidebar-root-label and relies on title only. Native title is not a reliable sighted keyboard-focus tooltip, so the specified visible focus label is missing. Add a bounded visible label on keyboard focus/hover without losing its accessible name or creating a large flyout; verify rail keyboard interaction and viewport bounds.

Implementation review remains open for these source contracts and final browser/geometry/state receipts. No overall implementation approval is inferred from the passing initial3tests. Reviewer does not modify production files.

## Source repair re-review — 2026-12-01

Independently reran current sidebar runtime file:5passed,0failed, including invalid parent/section/alias mutation rejection and existing official/custom chapter resolver behavior.

R3 source repair is sound: load epochs capture selected pack before awaits, ignore stale success/failure/disposal, initialize only new Orders branches, and reapply an active filter instead of globally resetting branches. Actual delayedA/B and filter-during-load regression evidence remains needed.

R4 source repair adds section identity/overview, group owner/uniqueness, contextual ID and alias target/cycle validation, closing the counted-but-hidden typo-parent failure.

R5 source repair uses explicit active section metadata for contextual pages and hash/popstate reconciliation for weapon subviews. Two small remaining owner gaps were reported: query-bearing map tool links share path/hash but different tool query values, so current matching must account for the tool identity while tolerating pack context; weapon-manager page/surface has no registry page match and currently renders zero active/current owner markers (independently reproduced render). Preserve its Weapons/source-update ancestry explicitly.

R6 source repair creates a visible bounded root label under hover or focus-visible, escaping the scroll clip via fixed positioning. Actual rail focus/viewport screenshot/geometry proof remains required; native title is no longer the sole visual label.

These are source assessments, not final UI acceptance. Parent build/browser runs and remaining active-owner/async regressions are separately pending.

## Final source and measured admission review — 2026-12-01

Final source re-review found query-tool matching and weapon-manager ownership repaired. Bounded public Orders loading now caps index64KiB and pack6MiB, restricts same-origin /assets/content/packs/*.json without query/hash, checks pack identity/objective array bound, and retains epoch/disposal protection. Mobile launcher is measured/observed only in mobile mode for real occupied top bounds; desktop rail does not create a false top offset.

Approve separate expanded-Orders navigation DOM cap400elements while retaining default350: measured default311 plus29chapter anchors/list items and two group wrappers reasonably produces375–377. This is the previously required bounded expanded-content fixture, not a change to historical109 or default navigation caps. Required links/semantics are retained; non-navigation ratio remains separately bounded.

Reviewer inspected actual Chromium desktop and mobile drawer screenshots: readable nested labels, active printer-run item, compact utility/footer, no clipped main controls visible in those captures. These are bounded visual checks, not proof of physical-device, screen-reader or all screenshot-state acceptance.

Reviewer inspected exact terminal receipts: root1289/1289pass, map306/306pass, and three-engine marker fixtures pass real pointer selection/five-second lifetime/camera-data preservation for one main-map case each. No Safe Run optimization marker case was executed in that marker receipt (zero is explicitly printed), so it cannot certify that separate optimization journey. Prior all-three-engine X01 regressions remain separate owning evidence.

All reported source findingsR3–R6 are addressed; remaining final browser evidence is still pending. Current browser-final.log stops at200%text fixture waiting32px: injected html selector is lower specificity than existing :root font-size100%, so use a same-origin :root font-size200% stylesheet as existing X01 fixture does, retaining CSP and actual32px assertion. This is a fixture precedence repair, not a reason to remove zoom coverage or relax production layout. Run the final focused suite to an actual terminal and record its outcome before overall implementation completion.

## Accepted-catalog and resize-cost delta review — 2026-12-01

Reviewed the final small production deltas before rebuild. CSS now keeps the inherited html-level sidebar width token stable and varies only actual desktop body padding, nav inline size and utility-panel bounds. This preserves expanded/rail geometry without forcing a variable change through thousands of map descendants; the466ms budget is unchanged. Actual measured performance must still pass and cannot be inferred from this optimization.

common.mjs extends accepted catalog-switch link propagation only to same-origin .site-nav anchors outside /map/ and /local-services/. The opaque-reader-context guard, existing body-link whitelist and query/hash-preserving URL update remain intact. This is a bounded routing-context extension, not a new catalog/progression owner.

Orders now observes the actual accepted missions link href instead of the raw pack selector. That prevents a failed/unaccepted selector change from prematurely replacing chapter links. The observer invalidates in-flight epochs, reloads only when the branch was previously loaded/open, and disconnects on disposal. Existing stale-response/filter preservation remains. The adverse fixture explicitly mutates accepted hrefs to exercise this owner boundary.

No new source blocker found in these deltas. Add an actual common-backed catalog switch assertion for a sidebar-only destination and retained href on rejected switch when running affected integration evidence; the synthetic observer fixture by itself does not test common's acceptance transaction. Prior full1289pass remains before these deltas; affected source/browser checks after rebuild, rather than an unnecessary repeated full run, are the required completion proof. Current earlier browser-final.log's778ms main-map result remains a failure until a new actual receipt passes unchanged ceiling.
