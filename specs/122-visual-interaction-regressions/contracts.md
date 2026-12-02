# Coverage and interaction contracts

## Selected profiles

All heights900 unless noted. Quick: desktop-dark and phone-light. Full: all rows below. These are selected combinations, not pairwise/exhaustive coverage.

| ID | Width | Theme | Text | Navigation | Motion |
|---|---:|---|---:|---|---|
| phone-small |320|dark|100%|expanded preference|normal|
| phone-light |390|light|100%|expanded preference|normal|
| tablet |768|dark|100%|expanded preference|normal|
| compact-rail |900|dark|100%|collapsed preference|normal|
| desktop-dark |1440|dark|100%|expanded|normal|
| wide |1920|dark|100%|expanded|normal|
| phone-text |320|dark|200%|expanded preference|normal|
| desktop-text |1440|light|200%|expanded|normal|
| reduced-tablet |768|light|100%|expanded preference|reduced|
| desktop-rail |1440|light|100%|collapsed|normal|

Mobile uses a drawer regardless of saved desktop collapse preference. Native fallback tests additionally run with JavaScript disabled and with the shared layout module blocked.

## Report states and classification

Report discovered features, canonical targets, built routes and family counts separately. Targets record all associated feature IDs/families. Explicit known-family registry is reviewed; an injected unknown family must fail. Companion/owner service destinations are excluded from the static screen sweep with their actual startup requirement, not silently passed. Aliases record their canonical target. Every eligible target/profile cell is attempted or not-run; attempted=passed+failed. Excluded targets and not-run cells never enter passed counts. Screenshots captured and visually reviewed are distinct counters; no human approval is inferred from successful capture. Existing topology validation checks all repeated record links; the screen sweep picks one explicit representative per detail family in addition to registered destinations.

## Native mobile transfer

Before modules: a labelled keyboard-operable native checkbox opens/closes the same SSR navigation at mobile widths; on desktop it expands the saved collapsed rail and its reserved gutter. Links work with no JS or permanently failed layout module. Neither state hides main content behind a loading curtain.

Mount reads pre-open intent once, closes/resets the native checkbox, and hides the fallback only when the JS launcher exists. On mobile, pre-open transfers to the existing modal and focuses its Close menu control; otherwise it stays closed. Desktop preserves an explicit pre-open expansion; absent that action it retains the saved expanded/collapsed preference. Exactly one navigation/launcher is visible; main's top/inline origin stays the same across mount and desktop navigation fits its reserved gutter. Escape closes the JS modal and returns focus to its launcher. Native fallback is nonmodal and never claims a focus trap; regular links remain reachable. Disposal restores usable native fallback.

## Bootstrap and assets

Self-hosted classic script in head before styles/module execution, never inline/eval/CSP relaxation. It reads view preferences dmz-theme and dmz-layout-109: theme matches existing exact light fallback; layout is bounded1024characters, version1, exact keys and boolean matching current controller. Invalid/oversized/missing/blocked values keep safe dark/expanded defaults; no profile or arbitrary key reads and no writes. Controllers remain sole preference-write owners. Tests assert script ordering, corrupt/blocked cases and post-mount agreement. Shared shell CSS owns dimensions rather than duplicated constants in JS. Build/render integration must inventory every actual guide/map/companion head owner and update exact finite asset allowlists with positive MIME/negative private-path checks; an unintegrated surface is a reported gap, not a passed first-paint claim.

## Temporal evidence

### Dedicated weapon follow-up

The classic shell may additionally derive a weapon-detail panel from the current URL fragment; storage access follows the bounded read-only preference contract, including the left-menu follow-up below. No imported data or player state is read. Its fragment mapping is checked against the existing route owner for all section and reference/camo anchor types. Scoped CSS applies only to dedicated weapon workspaces with the head attribute; without JavaScript all eight reference panels remain readable. The mounted tab owner keeps that attribute synchronized. Ordinary name links omit the default section fragment, while explicit deep links remain supported.

Only exact-current normal Weapons menu/quick-tab/name activations are suppressed. Preserve modifier keys, other buttons, downloads, different windows, hashes and query identities. A current mobile-menu activation still dismisses its drawer through the existing navigation owner. Sample repeated pointer and keyboard activations with frames/mutations, and separately test a fresh delayed detail document, actual name navigation, tab changes and disabled JavaScript. No public data or storage schema change is involved.

Sample bounded frames during a real action and at least30frames afterward. Record only geometry, visibility, open state, theme and route identity. Assert controlled panel survives until explicit dismissal, no repeated visibility reversal, unchanged unrelated anchor origin within1CSSpx for rounding, and no document request for disclosure/hash-only actions. Expected layout changes (opening menu, chosen navigation, legitimate content loading) are classified per action, not ignored wholesale. Deliberate fault injection must violate each oracle. This measures sampled DOM/layout behavior, not all compositor or physical display flicker.


## Left-menu entry follow-up

The classic head also reads dmz-navigation-tree-v1 (localStorage, same8192-byte/version1/exact keys/unique known branch IDs/max32 validation as domain owner). Allowed IDs are serialized from sidebarBranches in SSR; imported markup never supplies them. It reads dmz-sidebar-scroll-v1 from sessionStorage as a bounded0–999999 integer only. No player data is read. Only the mounted menu writes this per-tab scroll on link activation and drawer dismissal. The head reserves the filter row, disabled until its controller mounts, and restores saved branches before styled paint. Stylesheet completion reapplies scroll because hidden or unstyled boxes cannot retain it. User interaction stops prepaint scroll restoration. The mobile owner restores after showing its drawer. Existing localStorage preference merge/cross-tab behavior remains unchanged. No-JS retains native links/details and hides the unavailable filter.

Verify real Inventory to Weapons entry before deferred layout startup and30frames after, comparing menu link/filter/open branches/scroll and main inline origin/width. Run Chromium/Firefox/WebKit, mobile drawer reopen, existing sidebar and Weapons suites. Chrome/Firefox alone capture screenshots; WebKit preserves existing no-capture policy. Expected content differences between destination pages are not layout failures. Historical940-screen evidence is not a rerun of this repair.


## Main-section navigation handoff

Ordinary same-tab, same-origin navigation between different documents preserves the actual visible disclosure state rather than auto-opening the destination section. Mounted owner writes dmz-sidebar-navigation-v1 in sessionStorage only; head reads it. Schema is exact version1/path/openSections/scrollTop/ordersHeight,8192bytes max,32unique known IDs max, integer scroll0–999999 and Orders height0–20000. It is bound to destination pathname+query and consumed on mount (including clearing mismatched stale handoffs). No profile/progress data or persistent branch preference writes are added. Modified/external/download/self/hash/filter actions do not create a handoff.

Initial direct/deep links without a matching handoff still auto-open their active context. Handoff governs only initial hydration; subsequent explicit disclosure/reset/cross-tab edits retain existing preference semantics and supersede pending Orders transfer state. Previously loaded Orders height is reserved while rebuilding its public list, then released. Native pre-ready input is retained. Verify fresh unseeded navigation across main sections on desktop/mobile in three engines, delayed boot and delayed Orders data; compare root link positions and document inset (new page content may legitimately differ). Keep existing sidebar gates unchanged.


Collapsed Search uses the same sidebar-icon slot/padding/flow as other main entries. Its SVG center must align with their measured icon-slot centers, and its width/height match their computed menu icon font size at normal/enlarged text. Expanded text and accessible link name remain intact. The rail/link-box center is not the alignment oracle for this requirement.


Maps submenu exposes direct Hajin, X01, Safe Run Map and retained Loot Run Map links. No repeated maps.maps disclosure is rendered. includeRoot is an optional boolean; root/leaf can share the existing feature URL, but only one specific leaf is aria-current. URLs remain generated by existing route owners and display names remain configurable. Workspace/tools and legacy maps.maps saved-view identifiers remain supported.
