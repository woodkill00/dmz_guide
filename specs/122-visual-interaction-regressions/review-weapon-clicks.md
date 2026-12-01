# Independent review: repeated Weapons clicks

Reviewer: fresh read-only `dmz-review` agent, 2026-12-01. Active selection verified from `.specify/feature.json`: `specs/122-visual-interaction-regressions`. Base and HEAD: `dd47bb3d698fda96233f8f8249b2b34ccbb02c41`; reviewed head is the uncommitted follow-up snapshot, not a new commit. Earlier feature122 changes and the historical940-cell result are outside this follow-up verdict.

## Scope and fixed point

Reviewed production paths:

- `src/client/navigation-menu.mjs`: exact-current normal Weapons menu/quick-tab/name guard.
- `src/client/sidebar-navigation.mjs`: current-navigation event uses existing mobile dismissal.
- `src/client/shell-preferences.js`: URL-fragment detail prepaint and hash synchronization.
- `src/client/armory-workbench.mjs`: selected-name URL and mounted panel synchronization.
- `src/domain/weapon-routes.mjs`: heading URL helper.
- `src/ui/weapon-picker-view.mjs`: name heading destinations.
- `src/ui/feature-registry.mjs`: remove obsolete quick Weapons acquisition anchor.
- `src/ui/responsive-repairs.css`: scoped detail prepaint rules.

Also reviewed `tests/runtime/shell-preferences.test.mjs`, `tests/runtime/weapons-navigation-stability.test.mjs`, `tests/browser/weapons-navigation-stability-run.mjs`, and owning spec/plan/contracts/tasks. Source was frozen by integration owner before review. SHA256 identities, in the production-path order above:

```text
7985D4794B9CC4E7B108B433A66A2B2C3F89DF1425088AE960ACB4EFC548EC82
921D658D704589978173838D025ED7BFEEBFCF98B02C750EA38E61B40348E45C
35743035BA4C523AEF3A55F534B03E8B26C3E4147DC930F09A2AB8AE56BD37E6
9627D5CF1023014AC3F9865B5B3C1B8595CBACCC5765893E708080B6ED0249EC
FA7AB767BA224C46AB34BC429DB9276C2AE8B19DCB78065782A444C45E98E7DF
D73B014F65BB8414C11A63CC58B6F3519507F624C1511586C888A52F414301BB
45561D8C1FE0F79AE440E4850DD0ED5A03899104AE8E4C4CBF96EE0AF45AE668
8AFCEDEDB1DF3A7614C1967E8E71F27F68CEEADBD2A425C1F0775DADA2DB0FE8
```

## Standards findings

No supported standards violation identified in this bounded change.

The guard at navigation-menu.mjs:5–40 compares full URL identity, checks prior cancellation, primary button, modifiers, download and target, and is scoped to the three specified weapon navigation surfaces. It does not turn other sections or different query identities into self-navigation. The mobile event listener at sidebar-navigation.mjs:264–270 calls the existing dismissal owner, restoring overflow and focus through that owner. No new private-state writes or permission boundary is introduced.

The classic prepaint script continues to read only the same two preference keys; fragment selection reads the URL. The CSS is scoped to dedicated selected-weapon workspaces and requires their component-local bootstrap attribute. The stylesheet is1823bytes, below the unchanged3500byte cap. Existing external bootstrap/CSP integration is retained.

## Spec findings

No supported source-level spec violation identified against the dedicated follow-up in spec.md and contracts.md.

The selected-name href is set to current location in armory-workbench.mjs:1449–1452, preserving document/query/section identity for repeat activation; other names omit the default acquisition anchor, retaining explicit nondefault section context. The rendered no-JS name destination uses weaponPageURL at weapon-picker-view.mjs:32. Explicit section builders remain unchanged. The quick Weapons tab now targets the directory without an acquisition fragment.

The prepaint mapping in shell-preferences.js weaponSection() matches resolveWeaponEntry for every named section, camo anchor and reference anchor type covered by the focused runtime test. Mounted tabs update the same attribute in armory-workbench.mjs tabs(). With JavaScript disabled the attribute is absent, so the added CSS cannot hide the eight public reference panels; with the workbench module unavailable, the classic script retains native fragment-driven panel selection.

## Evidence and limitations

Reviewer independently executed `node --test tests/runtime/weapons-navigation-stability.test.mjs tests/runtime/shell-preferences.test.mjs`:5 passed,0 failed,237.5375ms. This includes modifier/button/download/target/different-query/different-fragment checks, route helper validation, fragment-owner agreement, read-only storage and head-order tests.

Inspected `.local/visual122/weapon-clicks-before-fresh.log`: current Weapons caused1 document navigation; selected name moved scroll402→6177; deferred detail changed eight visible panels to one. Inspected initial `.local/visual122/weapon-clicks-after-first.log`:0 document navigations, name scroll402→402, acquisition panel top397.4375→397.4375. This initial green is narrower than the final browser driver.

Expanded final browser evidence is now complete for all six selected engine/width combinations. Inspected final `.local/visual122/click-component-browser-all.log` (superseding the earlier click-suite-all.log) and each closed passed report listed below. All six report zero document requests for repeated current Weapons/name activation, unchanged name scroll, only acquisition visible before/after deferred hydration, identical panel top, and completed heading-URL, camos/reference-tab and eight-panel no-JS checks. The driver performs three activations per surface (two pointer, one keyboard), with45-frame geometry/mutation probes; mobile additionally asserts drawer dismissal. Strict browser health monitoring is installed before contexts and checked before success.

| Engine | Width | Closed report under `.local/visual122/weapon-clicks/` |
|---|---:|---|
| Chromium |1440|`chromium-1440-1796145153885/report.json`|
| Chromium |390|`chromium-390-1796145171378/report.json`|
| Firefox |1440|`firefox-1440-1796145189687/report.json`|
| Firefox |390|`firefox-390-1796145208568/report.json`|
| WebKit |1440|`webkit-1440-1796145229389/report.json`|
| WebKit |390|`webkit-390-1796145256308/report.json`|

The original expanded Chromium failures remain retained. The harness now awaits the actual reference panel becoming visible with the existing bounded Playwright wait, then retains its visibility assertion; this addresses the asynchronous hashchange boundary without weakening the required result. The final source hashes above supersede the initial snapshot for the three incremental files described below; the other five hashes remain identical.

Incremental standards review also includes `tests/browser/weapons-navigation-stability-engines.mjs`, the package command, and the focused CI step/artifact addition. The wrapper serially runs all six engine/width combinations, propagates launch/nonzero/signal failures, and hides child windows on Windows. Existing Windows/Ubuntu browser acceptance runs the command; the artifact adds only the finite generated weapon-clicks directory to the existing bounded-retention upload. No supported violation identified. Local execution does not establish remote CI success.

Final component-isolation review: shell-preferences.js copies the URL-derived panel flag onto the actual selected-weapon workspace both immediately and from its existing child-list/subtree observer. Parser insertions therefore acquire the component attribute during the observer checkpoint; DOMContentLoaded performs a final sync before disconnecting. Fragment changes synchronize it again, and mounted tabs update both route/component state. The CSS no longer depends on an html ancestor for detail-panel visibility. No JavaScript still means neither attribute is added and all eight public panels remain readable. The six final deferred/no-JS receipts exercise these paths.

The incremental directory normalization removes only exact obsolete `#acquisition` after resolving valid weapon/camo entries. `history.replaceState` retains history state, pathname and query and creates no new document request. Directory builder/evidence/compare/backups and real detail/camo fragments remain under their existing owners. Final driver also exercises the current Quick Tracker Weapons link and fresh legacy root normalization in every engine/width case. No supported standards/spec violation found in these three incremental production files.

Final frozen guide build: `f1fc2264b2c9712d6292254657356bb1452537beb179c173537afe08cbb6e8b6`; map fingerprint: `1f1e88e1fbd395bbcd5080bc00e87e6378664ec21e8d241e20d3aca34cc2ca63` (integration-owner build identity). Inspected final runtime receipt `.local/visual122/click-final-runtime-all.log`:1312 passed,0 failed,524733.4821ms. The earlier1310/1312 failed receipt remains historical: the approved quick-tab destination required its exact-href fixture to change; the registry-capture reconciliation changes only HEAD and the registry hash, preserving all93 feature identities and the map/historical071 hashes. These are intentional ownership/route expectation updates, not visual baseline approval. Inspected `.local/visual122/click-component-existing.log`: existing Weapons directory suite passes Chromium/Firefox/WebKit; Chromium shared progress/public armory retain128/48 layouts.

## Sidebar readiness assessment

Reviewed the test-only readiness addition in `tests/browser/sidebar-navigation.mjs`. Awaiting the page owner's terminal state before measuring a loaded native toggle is a legitimate benchmark precondition: it uses existing main busy, armory ready/busy and Home terminal profile markers, rather than arbitrary extra delay or excluding slow toggle samples. The466ms guide ceiling, original sample count, two-frame settling and existing map matched-reference ratio remain unchanged. The120 analysis distinguishes interaction budgets from first-paint performance; initial/delayed-shell behavior remains separately exercised. This change does not certify faster first paint and does not prove that every earlier1323ms observation was caused by hydration.

The inspected owner-timing diagnostic records the concrete mismatch: sidebar-ready Inventory was still busy with465nodes, while owner-ready Inventory was no longer busy with8566nodes; loaded toggles measured130–164ms with4–5ms synchronous work. Earlier guide/map timing failures remain failed diagnostics. Inspected the closed `.local/visual122/click-final-sidebar.log`: Chromium, Firefox and WebKit all pass the existing sidebar suite, including its guide466ms and map1.2/2000ms gates. Integration owner confirmed process23300 exited0. The earlier timing failures remain retained; no numeric performance assertion was relaxed. Full runtime, six focused browser combinations and existing Weapons compatibility receipts also exited0 as confirmed by the integration owner. The bounded follow-up C7 independent review gate is clear: no supported standards/spec blocker remains. This clears only the reviewed local repair, not every device, all compositor flashes, remote CI, publication or the deferred owner-profile work.

No browser was launched by this reviewer; no owner profile was opened. Only this review artifact was written. This review grants no publication, merge or remote-CI approval. Sampled DOM geometry does not certify every compositor flash or physical device.




