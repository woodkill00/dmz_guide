# Independent review: collapsed search alignment

Reviewer: independent source/evidence reviewer, 2026-12-01. Applied `.agents/skills/dmz-review/SKILL.md`. Implementation was read-only; this receipt is reviewer-owned.

## Fixed scope

Feature selection: `.specify/feature.json` selects `122-visual-interaction-regressions`. Base and HEAD are both `dd47bb3d698fda96233f8f8249b2b34ccbb02c41`. This uncommitted repair review covers only C16/C17, the reported off-center collapsed search icon, and its R3/R7 integration. Earlier feature changes are outside scope.

Reviewed repair paths: `src/ui/sidebar-navigation-view.mjs`, `src/ui/sidebar-navigation.css`, `tests/browser/sidebar-search-alignment-run.mjs`, the `test:sidebar:search` package script, its CI invocation/artifact path, the focused command in `docs/visual-testing.md`, and C16/C17 in `tasks.md`.

Independently pinned SHA256 hashes:

| Path | SHA256 |
| --- | --- |
| `src/ui/sidebar-navigation-view.mjs` | `53374279ecc2cc5e911ba891371b13ad34b15c1717ac36a47b9691b96a364f1e` |
| `src/ui/sidebar-navigation.css` | `edfa51a8d9287d85021371d1de9c50a8cbc594c99e57e0d1d1eb95590b6c2b68` |
| `tests/browser/sidebar-search-alignment-run.mjs` | `4704daeac9737fb94046afe6582e9855cedc78a5f850a23ef9efe7c84f8a8744` |

The integration owner reports no source change between these hashes, the successful guide/map builds and final browser execution.

## Standards findings

No supported standards finding in the focused repair. The SVG is decorative (`aria-hidden="true"`, `focusable="false"`); the existing accessible link text remains in a clipped span while collapsed. No new dependency, external asset, player-state access or navigation destination change is introduced. The command is wired into the existing CI browser job and bounded artifact destination.

## Specification findings

No supported specification finding in the focused repair. Collapsed desktop search uses a fixed square SVG flex item with centered justification, zero gap and zero inline padding. Only the collapsed desktop search state reveals the SVG; expanded/mobile state retains the text label. The label clipping is scoped alongside the existing root-label rule. Expanded text remains visible and the decorative icon hidden.

## Evidence and limits

The reviewer read the actual local logs/report and source. Browser execution was performed by the integration owner, not independently rerun by this reviewer.

- `.local/visual122/search-alignment-red.log`: the new detector fails against the prior built app: Chromium `/inventory/` at 100% has search center 17.1953px versus link center 31.5px, a 14.3047px left offset.
- `.local/visual122/search-alignment-build.log`: 2280 guide routes plus 404 built. `search-alignment-map-build.log`: map build succeeds.
- `.local/visual122/search-alignment-browser.log` and `search-alignment/1796151222430/report.json`: 12 passed cases, zero failures, across Chromium/Firefox/WebKit, guide `/inventory/` and `/map/`, and 100/200% text. Every icon center equals its link center: 31.5px at 100%, 63.5px at 200%; each is 0.5px from the rail center. Vertical centers also match. Each case checks the accessible link name, expanded visible text, and hidden expanded SVG.
- The reviewer visually inspected `chromium-guide-1.png` and `firefox-map-2.png` from that run; the search icon appears centered. This is limited inspection of two images, not approval of every screenshot. WebKit retains the existing geometry-only policy.
- `.local/visual122/search-alignment-runtime.log`: 15 tests passed, zero failed/skipped. Formatting and UI audit pass in `search-alignment-format.log` and `search-alignment-audit.log`; the audit classifies 93 features and 2281 routes.

These receipts support C16/C17 within the focused scope. They do not certify a fresh broad full-suite or full visual matrix, physical devices, assistive-technology sessions, compositor-level flicker absence, remote CI, publication or merge.

Verdict: clear within the fixed focused scope and stated evidence limits; no remaining supported blocker.
