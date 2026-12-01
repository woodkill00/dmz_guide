# Independent review: Maps submenu names

Fresh `dmz-review` reviewer, 2026-12-01. Active feature verified from `.specify/feature.json`: `specs/122-visual-interaction-regressions`. Base and HEAD are `dd47bb3d698fda96233f8f8249b2b34ccbb02c41`; this review covers the uncommitted C20-C21 Maps repair only. Earlier feature122 changes are outside this verdict. Review was read-only until writing this reviewer-owned report.

## Fixed scope

Reviewed the Maps-specific changes in `src/ui/sidebar-config.mjs`, `src/domain/sidebar-navigation.mjs`, `src/ui/feature-registry.mjs`, `src/ui/sidebar-navigation-view.mjs`, `src/client/sidebar-navigation.mjs`, `tests/runtime/sidebar-navigation.test.mjs`, `tests/browser/maps-submenu-run.mjs`, and `tests/fixtures/ui-feature-coverage.json`. Also checked the new `test:sidebar:maps` package/CI command and artifact inclusion, existing dynamic-label/routing tests, the documented `scripts/ui-feature-inventory.mjs` capture procedure, and C20-C21 tasks. The inventory script itself has no new diff. The fixture changes only its source hash and recorded HEAD; the 93 metadata rows remain unchanged.

Final production source SHA256 values, in the five production-path order above:

```text
FC2995E1C01F240F7310A482E0A5210ACC8AC6B8AAC7C2F9D9F00DE6A2A90D26
C2D4DC471C1D3E5BDE65C9B7FCA5F6B733DB1A6BDBA0C49A5DEA2800AF86CEFB
9DEB8802571E8DA27A42B8D8F8EFA88D0BFAF05FBDA70161DFFECAD72D5056F5
CC55E3BA79A3F7731650AABBE7D6FD1EACA781B4C4C438142FD63130FD717538
D9B61E920FF18D10FA5E7A80EC8F6DDF508912F34B2069F779F8305AC77D6A05
```

The browser runner SHA256 is `24DC9F33BC5149117B670DEBE4D07D15BBE59867D0FDC6F0120F2E0A9D25F5F9`. These identities were rechecked after the browser receipt completed. The observed guide build identity in `dist/assets/build-identity.json` is `2a090f9582c614f9b9d7df83fb92ac2c54963b6888eedd38c9fd64791a4300d8`, revision above with dirty working tree.

## Standards findings

No supported unresolved documented standards violation found in this scope. Optional `includeRoot` accepts only booleans. Routes, stable feature IDs, historical feature metadata, contextual exclusions and alias filtering remain owned by their existing interfaces. Flattening the visual group retains `maps.maps` in the shared permitted branch set, preserving older saved preferences. Independent probes confirmed that saved `["maps.maps"]` remains accepted and a string `includeRoot` is rejected.

Names continue through `navigation.featureLabels`; the runtime label-override test verifies invariant hrefs and identities across guide, map, help, studio and manager surfaces. Links remain semantic anchors, and the Maps disclosure retains its accessible subsection label. This review does not claim formal accessibility certification.

## Spec findings

No supported unresolved blocker for C20-C21/R5,R7. Maps contains direct Hajin, X01, Safe Run Map and Loot Run Map destinations, without a second Maps disclosure. Workspace, Map tools and Routing & field tools remain. The parent section remains named Maps. SSR suppresses the parent current marker when the root destination is included as a leaf, and mounted URL matching prefers the leaf; actual navigation verifies exactly one current destination for each of the four links.

## Evidence and limits

The reviewer independently ran `node --test tests/runtime/sidebar-navigation.test.mjs tests/runtime/navigation-labels.test.mjs tests/runtime/navigation-directory.test.mjs`: 21 passed, 0 failed, 12.193s. This includes the new direct-map/current-target assertion and existing dynamic label, route/context and directory behavior. The reviewer inspected the original failing assertion in `.local/visual122/map-submenu-red.log` and owner-run `.local/visual122/map-submenu-runtime.log` recording 24 passed, 0 failed.

Inspected `map-submenu-format.log` passes repository Prettier checks; `map-submenu-audit.log` passes UI audit with 93 features and 2281 routes.

The reviewer inspected the owner-run `map-submenu-build.log` (2280 routes plus 404), `map-submenu-map-build.log` (successful map build), `map-submenu-browser.log` and `.local/visual122/maps-submenu/1796155589528/report.json`. The report records 12 passed cases: Chromium, Firefox and WebKit, each at 1440px and 390px, entered through Inventory and map surfaces. Each case follows all four actual links, checks route-owner agreement, direct labels and a single current leaf. No error is recorded. These browser/build runs were inspected, not independently rerun by the reviewer.

The reviewer visually inspected Chromium guide and Firefox map desktop screenshots from that receipt. Both display the four direct links, one Maps parent, retained groups and one current Loot Run highlight without visible menu clipping. Imagery uses the existing explicitly synthetic navigation fixture. The runner does not capture WebKit screenshots. No full site matrix, physical-device pass, new performance admission or formal accessibility audit is claimed for this focused repair.

Verdict: focused independent standards and requirements review is clear for C20-C21. No supported unresolved blocker found. This review does not authorize publication or merge.
