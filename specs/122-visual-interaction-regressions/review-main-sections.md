# Independent review: different main-section navigation

Reviewer: independent read-only source/evidence reviewer, 2026-12-01. Applied `.agents/skills/dmz-review/SKILL.md`. Implementation was not edited by this reviewer; this review receipt is reviewer-owned.

## Fixed scope

Feature selection: `.specify/feature.json` selects `122-visual-interaction-regressions`. Base and HEAD are both `dd47bb3d698fda96233f8f8249b2b34ccbb02c41`; this is an uncommitted repair reviewed against that base, limited to C12–C15 and R3/R4/R7. Historical unrelated working-tree changes are outside this review.

Reviewed implementation paths: `src/domain/sidebar-navigation.mjs`, `src/client/sidebar-navigation.mjs`, `src/client/shell-preferences.js`, `src/ui/navigation-shell.css`, `src/ui/sidebar-navigation.css`. Reviewed verification/integration paths: `tests/browser/main-section-navigation-run.mjs`, `tests/runtime/sidebar-navigation.test.mjs`, `tests/runtime/shell-preferences.test.mjs`, `package.json`, `.github/workflows/quality.yml`. Reviewed owning requirements: `spec.md`, `analysis.md`, `contracts.md` and `tasks.md` in this feature directory.

The integration owner identifies the final guide/map build as `820034ab88626b92ca19ad828e6c6b7e9ce684ef6fc5775fdfb57869e1087f4d`, with 2280 guide pages plus 404. Source remained unchanged between that build and final evidence, as reported by the integration owner. The following SHA256 hashes independently pin the reviewed source and focused tests:

| Path | SHA256 |
| --- | --- |
| `src/domain/sidebar-navigation.mjs` | `f7f48b9cbb89910af7b0b0656ab6da5cfddb611e8bd27cc31997d813dc9bb2d8` |
| `src/client/sidebar-navigation.mjs` | `75afe07f5d1e872a106f33544274e3958b81534bd2ab1e57f1bca29b94cade42` |
| `src/client/shell-preferences.js` | `020bf5d4b29817c9d3b336a6fabfad1c4d53afcda62256768d00593945c28d21` |
| `src/ui/navigation-shell.css` | `826104b3d2c5cd7fc8308a630d9d5f1501c708304fe50b4c360632ac6bca348a` |
| `src/ui/sidebar-navigation.css` | `289431ee7c0241c8712ef87e88f4bc36dcc194e83ab344aaeb3312af8a65a211` |
| `tests/browser/main-section-navigation-run.mjs` | `0415d50fa850b2ae4b7c14a4fa43c95e8bb86c8c48b5ee3d4e9358728f46a475` |
| `tests/runtime/sidebar-navigation.test.mjs` | `6109868f87d60a62eff9fff1ab3fab88f2ecbece4ddebf58399e56957dfd95bb` |
| `tests/runtime/shell-preferences.test.mjs` | `d07f02d37712336507a31d35216b8c4546c9c072e434311a5c75b7428e193768` |
| `contracts.md` | `d4abac105ac7f3f7518f9245bb3659c04ed26a1e85375a302c4f468629f378f3` |

## Standards findings

Resolved S1: the first repair added a bootstrap session-storage read without defining its permitted schema and lifecycle in `contracts.md`. The new Main-section navigation handoff contract now specifies exact keys/version, byte/count/integer bounds, known branch IDs, destination matching, mounted consumption, exclusions and preference supersession. No remaining supported standards finding in this scope.

## Specification findings

Resolved F1: pending Orders restoration initially retained the old transferred branch set after a newer cross-tab edit or reset while catalog loading was delayed. `discardHandoff()` now clears pending handoff/Orders transfer and reserved height; reconciliation and both reset handlers call it. The final matrix explicitly tests actual other-tab and reset overrides during the pending request.

Resolved F2: the first current-build matrix exposed a 5.25px vertical shift entering Maps: Home moved from 192.84375px to 187.59375px. The integration owner traced differing host styles on the sidebar filter. Explicit shared sidebar typography and filter metrics, plus the scoped anchor border reset, remove that dependency. Source inspection retains drawer/rail visibility rules, responsive width ownership, hit targets, focus outlines and current-page indicators. The normalized matrix passes the previously failing transition.

No remaining supported specification finding in this scope. Capture excludes modified/download/external/current-document/filter actions, preserves normal browser navigation, and records only bounded view state. Both readers validate known branch IDs and integer bounds; mount consumes the destination-bound handoff. Initial auto-open is suppressed only during the transfer, direct entry retains its active context, loaded Orders reserve space until the public list completes, and newer explicit preferences supersede pending transfer. No profile/progress read or write was introduced by this repair.

## Evidence and limits

The reviewer inspected the actual local logs/report and source; browser execution was performed by the integration owner, not independently rerun by this reviewer.

- `.local/visual122/main-sections-red-test.log`: the new unseeded detector failed against the old build on Track entry (Orders root 324px to 544px), establishing sensitivity to the reported branch swap.
- `.local/visual122/main-sections-normalized-browser.log` and `.local/visual122/main-sections/1796150143924/report.json`: final status passed, 47 cases: 42 main-section transitions across Chromium/Firefox/WebKit at 1440/390px, three desktop loaded-Orders handoffs, and two Chromium pending Orders preference/reset overrides. Real navigation is checked during delayed startup and for 30 frames afterward. WebKit follows the existing no-screenshot policy.
- `.local/visual122/main-sections-entry-regression.log`: all three engines pass seeded entry, mobile drawer and native transfer checks.
- `.local/visual122/main-sections-original-regression.log`: all three engines report original sidebar hierarchy/rail/drawer/Orders/filter/persistence/cross-tab/no-progress-write and 12-route checks passing, plus immediate 100/200% text reflow. Integration owner confirms exit 0 and unchanged map admission.
- `.local/visual122/main-sections-runtime.log`: 26 tests passed, zero failed/skipped. `.local/visual122/main-sections-format.log` and `main-sections-audit.log`: formatting and UI audit passed; the audit classifies 93 features and 2281 routes.

These receipts support the focused C12–C15 repair. They do not claim a fresh 940-cell full visual sweep, a current 1315-test full-suite run, compositor-level flicker absence, physical-device coverage, or publication/merge authorization. Raw local captures remain outside durable review content.

Verdict: clear within the fixed focused scope and stated evidence limits; no remaining supported blocker.
