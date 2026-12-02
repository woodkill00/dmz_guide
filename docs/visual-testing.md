# Visual and interaction checks

CI runs the quick visual and navigation commands in a separate two-OS `visual-navigation-acceptance` matrix, parallel to the original browser suite. Each retains its 45-minute job limit. The existing runtime aggregate requires successful core, browser, Studio and visual/navigation results; failed, cancelled, skipped or missing suites fail the gate. Visual reports and screenshots remain in their explicit synthetic artifact paths.

Use Node22.x or24.x and the existing Playwright installation. Build once, then keep source/build output unchanged while tests run:

```powershell
npm run build
npm run build:maps
npm run test:visual
npm run test:visual:all
npm run test:weapons:stability
```

For a focused reproduction, append `-- --profiles=phone-text,desktop-text` (or other unique IDs from the contracts). This overrides only the selected profiles; quick/full still controls the target set. A selected subset passing leaves the remaining full cells explicitly not-run. The default full command still runs all ten profiles. At enlarged text, the real marker journey scrolls the map into view before its normal hit-tested click; it never forces a covered or offscreen marker.

`-- --full --targets=/` focuses all ten profiles on Home; target overrides accept only exact discovered destinations. Reports retain the full denominator and identify unrun targets. Home screenshots wait for the catalog/profile owner to finish loading, preserving strict WebKit request health when the next navigation begins.

Quick checks critical registered screens at390/light and1440/dark. Full checks every discovered public destination plus one representative per built route family against the ten named selected profiles in [feature122 contracts](../specs/122-visual-interaction-regressions/contracts.md). These are selected combinations, not every possible device/state. Add `-- --engine=firefox` or `-- --engine=webkit` to either command for another engine. Chromium uses the installed Chrome channel. WebKit keeps functional/geometry/CSP checks without screenshot-tool inline-style injection.

The runner owns a disposable loopback server/browser profile and never attaches to your saved browser. It supplies explicitly synthetic map/media inputs; this verifies UI behavior, not provider coverage or game facts. It reads the current feature registry and built topology, rejects unclassified page families, measures document overflow, checks rendered navigation destinations, and samples45frames around panels. Real click/back/reload journeys preserve the selected catalog; map popups must stay open. Deliberate fault injection proves a disappearing panel is detected. A gated shared-module test inspects saved-theme and shell geometry before/after startup, plus native no-JS navigation.

Results stay in `.local/visual122/<engine>-quick/<timestamp>/` or `-full/<timestamp>/`: `report.json`, `index.md` and viewport PNGs. CI uploads only its generated quick-result directory, never local owner captures or browser profiles. Each report identifies the build, selected profiles, eligible/attempted/passed/failed/not-run cells, exclusions and frame evidence. A quick pass does not certify the unrun full matrix. Interrupted runs remain running/failed and cannot become complete. Runner failures and unavailable engines are not visual passes.

Open the PNGs in a browser/image viewer and review card spacing, text wrapping, contrast, hierarchy and popup placement. Screenshots are evidence, not automatic human approval; `humanReviewed` remains0 unless a separate signed review records exactly which images were inspected. The automated sampler measures DOM/layout continuity; it cannot certify every compositor flash or physical display. Physical Android/assistive-technology review remains in the existing deferred user-task list. Do not regenerate a visual baseline to silence a failure.

For a failure, retain the report and exact action/profile, reproduce it, repair the owning source and rerun that scenario plus the relevant suite. Existing full browser/card/map/security/performance checks remain required. Feature122 [tasks](../specs/122-visual-interaction-regressions/tasks.md) and reviewer-owned review record the current acceptance state.


Run `npm run test:sidebar:sections` for fresh, unseeded transitions between main sections in Chromium/Firefox/WebKit at1440and390 widths. It checks destination-bound disclosure handoff, document inset, deferred startup and30subsequent frames, plus delayed public Orders data with its prior height reserved. This specifically covers different main links; `test:sidebar:entry` retains seeded branch/native/rail tests. Reports and Chrome/Firefox screenshots stay in ignored `.local/visual122/main-sections/`; WebKit remains no-capture. No owner browser profile or progress is used.


`npm run test:sidebar:search` checks collapsed search centering on guide/map pages in Chromium/Firefox/WebKit at100/200%text, plus expanded label accessibility. Evidence stays under ignored `.local/visual122/search-alignment/`; Chrome/Firefox capture pixels, WebKit checks geometry only.


`npm run test:sidebar:maps` checks direct named map destinations, generated routes and a single active leaf on guide/map entry pages in3engines atdesktop/phone widths. Reports and Chrome/Firefox crops stay under ignored `.local/visual122/maps-submenu/`; WebKit retains no-capture checks.

`npm run test:sidebar:cleanup` checks every static submenu on guide, map and map-help pages, feature-directory alias discovery, private-catalog link exclusion and Map administration links at desktop/phone widths across three engines. It also checks enlarged-text administration layout. Evidence stays in `.local/visual122/navigation-cleanup/`.

`npm run test:map:tools` opens all 45 authored map tools through Advanced → More map tools in both map layouts across three engines. It checks actual destinations, unchanged synthetic workspace records, no mutation requests, enlarged-text phone bounds and Escape/focus return. Evidence stays in `tools/hajin-map/.local/122-tool-menu.json`. The existing `tools/hajin-map/tests/ui-pane-modes-browser.mjs` additionally verifies the selector respects real dirty-draft departure guards.
