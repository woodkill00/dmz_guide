# Independent review: left-menu entry stability

Reviewer: fresh `dmz-review` agent, 2026-12-01. Active selection verified from `.specify/feature.json`: `specs/122-visual-interaction-regressions`. Branch: `feature/122-visual-interaction-regressions`. Base and HEAD: `dd47bb3d698fda96233f8f8249b2b34ccbb02c41`. This verdict covers the uncommitted C8-C11 repair snapshot, not all preceding feature122 changes or the historical940-screen receipt. Review was read-only until writing this reviewer-owned report.

## Scope and fixed point

Reviewed `src/client/shell-preferences.js`, `src/client/sidebar-navigation.mjs`, `src/ui/sidebar-navigation-view.mjs`, `tests/runtime/shell-preferences.test.mjs`, `tests/browser/sidebar-entry-stability-run.mjs`, `package.json`'s `test:sidebar:entry`, its CI command/artifact paths in `.github/workflows/quality.yml`, `src/ui/navigation-shell.css`, and `src/ui/sidebar-navigation.css`. Consulted the domain branch validator, map bootstrap integration, navigation event owners, and owning spec/plan/contracts/tasks for the relevant interfaces. The final scope includes C11's map-admission repair. The earlier unrelated feature diff is outside this verdict. Final owner-reported build identity: `6eb269af45d5f636386243f190a0bebf73e344bc9bf00916c9bd3ce67e6e29d4`.

SHA256 identities in the nine scoped path order above:

```text
8E519E627E9A96706F9D75F87F4F1340F9DA7BA25E41C8D8AB2791945148CAC1
BEDC19C8B11B15F41195DCC31E48FDA0B09A30C2CEFD7F43CBE07B9A325B1596
97AD94229F1D47C0AA136FAA7B14BDC28527BEFD763C6E073C8D30CF01174452
C87798AAD5671B83734BA75BCDFA3585C68B7BCEFD2C3AF6745A8066795EA677
E1AA0E456A27492FC2826F0BF47F2C3007B6F49B9FC803D8AEADE75C73448B81
FB143E7F70EB10E098FE34E5446117BC01F35D7162B7E4E12FDA6FBD1C261E25
38590D1E8F2248450EB700EC9FA6800D285172651D85EC69FBC3CBF02E2F4B0B
90C389585F80892C062846F2F507826F29E3814976B67CF46E338FDEE9AA8963
69B2441F3DDD20C772ACE1ACA3E9937414F7095036603E076A179670BE4AD51F
```

## Standards findings

No unresolved documented standards violations found in the focused final snapshot. The bounded bootstrap remains self-hosted and read-only. Tree validation agrees with the domain owner's8192-byte, version1, exact-key, unique-known-ID and32-entry limits. Allowed IDs originate from the shared SSR domain set. Scroll is a bounded optional per-tab view value; controller writes fail harmlessly when storage is blocked. No player schema or public content changes occur here.

The initial review found stale two-key contract language and missing CI paths for the new evidence. The implementer repaired the owning contract and added the sidebar JSON/screenshot artifact paths; re-review confirmed both changes. No further architecture suggestions are treated as mandatory standards findings.

## Spec findings

No unresolved supported production blocker found for C8-C10/R3,R4,R7 after repairs. Stored branches augment SSR active sections before activation, the disabled filter reserves the mounted row, and stylesheet-load reapplication handles scroll assigned before final styled geometry. Pointer/wheel/touch/key interaction stops prepaint scroll restoration. The mounted filter becomes enabled.

The initial mobile restoration assigned scroll while the navigation had no visible scrolling box. The repaired owner restores after `showModal()` and label/layout application, and saves before dismissal. A second review identified native pre-open transfer overwriting a deliberate user scroll with an older saved value. The final owner snapshots the native scroll before moving the node and passes that explicit value into transfer. Ordinary opens continue to restore per-tab scroll. The regression now uses a real wheel event during gated native startup.

The initial runner captured WebKit screenshots contrary to R6. Final source excludes WebKit capture and retains its functional/geometry assertions. Without JavaScript, SSR links/details and native controls remain available; the unavailable filter remains hidden. Map heads continue to consume the shared bootstrap source. This source review does not claim newly executed map/guide cross-navigation coverage.

During unchanged original-suite admission, WebKit map collapse repeatedly missed the relative performance gate. An experimental `contain:layout` on the scrollport changed the containing block of collapsed fixed root-label flyouts, clipping them inside the overflow scrollport. The reviewer reproduced that mechanism independently with an isolated Chrome overflow/fixed-child fixture. Expanded-only containment avoided that clipping mechanism but still missed admission; all containment was removed. The final repair removes the inherited `--sidebar-content-inset` updates and selects non-inherited body padding directly in shared CSS. The mounted controller clears legacy inline padding instead of writing responsive width values. An intermediate inline-padding candidate failed WebKit's immediate resize inset check; CSS-only ownership removes that interval before media-query callbacks fire. No admission threshold or inset wait was weakened.

Final specificity review confirms desktop collapsed padding outranks the expanded default, the later matching-specificity mobile override sets zero padding for both saved states, and absent-JavaScript mobile fallback also selects zero. Native pre-open desktop expansion still follows its existing explicit intent. Disposal restores the captured original inline padding. Final rail hover and keyboard-focus checks hit-test the exposed root label, so geometrically sized but overflow-clipped labels cannot pass.

## Evidence and limits

Reviewer independently executed `node --test tests/runtime/shell-preferences.test.mjs`:4 passed,0 failed,155.37ms. It covers invalid/bounded theme/layout/tree/scroll input, route-owner agreement, script placement and read-only startup. The reviewer inspected the final browser runner and the integration owner's `.local/visual122/sidebar-css-inset-entry.log`, `sidebar-css-inset-original.log`, `sidebar-entry-results.json`, and final focused-runtime/format/audit logs; the reviewer did not independently launch those integration runs.

Final owner-run log records9 passing engine/path cases: Chromium, Firefox and WebKit each passed actual Inventory-to-Weapons desktop entry with delayed layout startup and30 subsequent geometry frames; fresh mobile restoration120/reopen180; and native pre-open scroll180 transfer. The runner additionally checks rail hover/keyboard label hit tests in each engine. JSON contains the three desktop before/during/after geometry receipts. Each engine retains identical within-engine menu link/filter/open-branch/scroll and main origin/width measurements across the sampled transition. Mobile outcomes are recorded in the log rather than separate JSON records. Chrome/Firefox screenshots are retained locally; capture does not imply human pixel review.

The final original `npm run test:sidebar` log passes Chromium/Firefox/WebKit, including immediate CSS inset/reflow at390px with100/200% text and both collapse states; accepted/rejected catalog and delayed filter behavior; profile preservation/cross-tab merge; hierarchy/rail/drawer/Orders/filter/persistence/no-progress-writes; and12route geometries. The owner confirms the same successful command includes unchanged map-performance admission. The final focused-runtime log records24passed/0failed, format passes, and UI audit passes (93features,2281routes). Guide/map builds also passed, as reported by the integration owner. These are inspected or attributed integration receipts, not independently rerun checks.

Full runtime1313passed/0failed predates the inset refinements. Existing Weapons6engine/profile combinations passed on the immediately preceding inline-inset candidate (`sidebar-direct-weapons.log`), not the final CSS-only candidate. These receipts remain explicitly scoped historical evidence; the final change affects inset ownership and is exercised by the final focused runtime, entry/rail/mobile/native matrix, and original three-engine responsive/sidebar/performance suite. No mandatory focused check remains pending. Earlier failed admission/inset experiments remain retained rather than relabelled. Physical devices, compositor-only flashes, every possible tree/storage state, and a full940screen-matrix rerun are outside this focused acceptance.

Verdict: no supported unresolved standards or spec blocker for C9-C11. Final targeted and original-suite evidence supports the repaired entry, mobile/native transfer, responsive CSS inset, rail flyouts and unchanged map admission. C10/C11's focused independent review is clear. This review does not authorize publication or merge.
