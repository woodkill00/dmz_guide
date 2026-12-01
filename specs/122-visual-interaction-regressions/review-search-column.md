# Independent review: search matches neighboring icons

Reviewer: independent focused source/evidence reviewer, 2026-12-01. Applied `.agents/skills/dmz-review/SKILL.md`; implementation remained read-only. This receipt is reviewer-owned.

## Fixed scope

Feature selection: `.specify/feature.json` selects `122-visual-interaction-regressions`. Base and HEAD are both `dd47bb3d698fda96233f8f8249b2b34ccbb02c41`; repair is uncommitted. Review covers only C18/C19 and the owner's corrected requirement that collapsed Search match neighboring menu icons in column and size. Earlier feature changes are outside scope. The prior C16/C17 rail-center receipt is historical and does not satisfy this corrected requirement.

Exact repair paths reviewed: `src/ui/sidebar-navigation-view.mjs`, `src/ui/sidebar-navigation.css`, `tests/browser/sidebar-search-alignment-run.mjs`. Requirements/evidence reviewed: the corrected paragraph in `contracts.md`, C18/C19 in `tasks.md`, and the corresponding correction in `analysis.md`.

Independently read SHA256 hashes:

| Path | SHA256 |
| --- | --- |
| `src/ui/sidebar-navigation-view.mjs` | `333befac00ca11129141310772e2c1d70e36741aeb2131bc0ffe21ac5c58c2ff` |
| `src/ui/sidebar-navigation.css` | `52b3cb2ed929e38d3fdb93f314aeb665aa9f8a6103de636327eca761e420e112` |
| `tests/browser/sidebar-search-alignment-run.mjs` | `b403ffd3512bd69117613021f820b2d1be1da398dfa302827973a82497e9b84f` |

## Standards findings

No supported blocking standards finding in this focused repair. Search reuses the existing `.sidebar-icon` slot and inherited link padding/flow. The scoped collapsed desktop wrapper uses grid centering without a separate horizontal alignment override. Size uses the existing `--ui-type-label` token. SVG remains decorative and unfocusable; retained text supplies the accessible link name. No new dependency, external asset, player-state access or destination change is introduced.

## Specification findings

No supported blocking specification finding. The revised oracle measures the Search SVG center against all actual root-icon slot centers, and SVG dimensions against the peer computed font size. It therefore detects the actual reported mismatch instead of accepting link/rail centering. Expanded text remains visible and the decorative SVG remains hidden after expansion.

## Executed evidence inspected

- `.local/visual122/search-column-red.log`: actual failure on old built code, Search center31.5 versus seven peer centers26 at100%.
- `search-column-build.log`: 2280 routes plus404 built; `search-column-map-build.log`: map build succeeded.
- `search-column-runtime.log`: 15 tests passed, zero failed/skipped.
- `search-column-browser.log` and `search-alignment/1796152602826/report.json`: all12 cases passed across Chromium/Firefox/WebKit, guide `/inventory/` and `/map/`,100/200% text. Search and every peer center equal26 at100% and52 at200%; SVG dimensions equal peer font size14/28px. Vertical centers match, accessible name remains `Search everything`, and expanded label/icon visibility checks pass.
- Visually inspected current `chromium-guide-1.png` and `firefox-map-2.png` from that report. Search now occupies the same column and a comparable size to neighboring visible icons.

## Limitations and disposition

Clear for the scoped C18/C19 repair at the pinned source state. Geometry verifies slot alignment and font-size parity; glyph ink can differ by shape/font. Visual inspection covers two images, not every screenshot or physical device. WebKit retains geometry/functional evidence without capture. This review does not certify the whole historical feature, broad regression suites, publication or merge. Final integration checks remain the integration owner's responsibility.
