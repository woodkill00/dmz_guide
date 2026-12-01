# Independent navigation cleanup standards review

Reviewer: independent read-only standards reviewer, 2026-12-01. No implementation files changed by this reviewer.

## Fixed review point and scope

- Owning feature: `specs/122-visual-interaction-regressions`, confirmed through `.specify/feature.json`.
- Branch: `feature/122-visual-interaction-regressions`.
- Base and HEAD: `dd47bb3d698fda96233f8f8249b2b34ccbb02c41`; review includes the current uncommitted navigation cleanup and intended new files. Earlier feature122 working changes remain present; this is not a review of every earlier change against that base.
- Requirements: `navigation-simplification.md` N1-N6, tasks C22-C25, including registration of the existing Run plan route as feature94.
- Reviewed implementation paths: `src/ui/sidebar-config.mjs`, `src/domain/sidebar-navigation.mjs`, `src/ui/site-navigation.mjs`, `src/ui/hub-page.mjs`, `src/ui/map-administration-page.mjs` (new), `src/ui/navigation-page.mjs`, `src/ui/site-tools.mjs`, `src/ui/workspace-shell.mjs`, `src/ui/feature-registry.mjs`, `src/ui/sidebar-navigation-view.mjs`, `src/client/navigation.mjs`, `tools/hajin-map/src/tool-links.ts`, and the selector portion of `tools/hajin-map/src/map/field-toolbar.ts`.
- Reviewed checks: `tests/runtime/navigation-simplification.test.mjs` (new), affected navigation runtime checks, and source inspection of `tests/browser/navigation-simplification-run.mjs` (new).

## Standards findings

No supported blocking standards finding in the reviewed scope.

- Sidebar presentation filtering remains separate from raw registry ownership. Unknown/duplicate ownership still fails, and hidden IDs are validated. Existing branch identities remain represented by the raw configuration; the version1 preference schema is unchanged (`src/domain/sidebar-navigation.mjs`).
- Directory cards retain all canonical hidden destinations and move alias names into canonical searchable text. Existing registry identities and URL resolution remain available; the already-shipped `/run-plan/` route becomes consistently discoverable (`src/ui/hub-page.mjs`, `src/ui/feature-registry.mjs`).
- Administration links use existing `featureURL` resolution and escaped output; they are navigation anchors. Client catalog propagation excludes map/service paths and cross-origin destinations (`src/ui/map-administration-page.mjs`, `src/client/navigation.mjs`). No new player-state mutation or storage migration was found in these owners.
- Both compatibility secondary menus apply the visibility policy. Footer save notices, density controls, backups, directory and recent-work hooks remain (`src/ui/site-navigation.mjs`, `src/ui/site-tools.mjs`).
- The map selector uses a native labelled select and explicit button. Values pass through `parseToolTarget` before the existing callback; selection changes alone do not invoke a workflow (`tools/hajin-map/src/map/field-toolbar.ts`).

## Spec observations

No supported implementation mismatch found against the revised N1-N6 in this inspection. The targeted checks verify94owned features,87canonical cards,33registered submenu leaves, all45authored directory tool destinations, historical alias search terms, the requested visible groups and compatibility-menu filtering. These observations do not replace the independent requirements review or remaining browser acceptance.

## Independently executed evidence

Command:

```text
node --test tests/runtime/navigation-simplification.test.mjs tests/runtime/navigation-tools.test.mjs tests/runtime/navigation-directory.test.mjs tests/runtime/navigation-labels.test.mjs tests/runtime/sidebar-navigation.test.mjs
```

Result:27tests passed,0failed,0skipped; exit0. Includes the replacement full-directory tool/privacy assertions, existing navigation/catalog privacy checks, dynamic labels/routes, malformed model rejection, chapter count and destination-bound handoff validation.

## Limitations

This reviewer did not run the full root runtime suite, builds, UI audit, browser suites or visual inspection. Integration-owner reports that guide/map builds and legacy toolbar browser checks passed are context, not independently executed evidence here. Actual dirty-draft workflow survival, all45tool activations, modern toolbar geometry, legacy-ID reload/filter/cross-tab/reset behavior and complete desktop/mobile/enlarged-text acceptance require the integration browser receipts. No publication, merge or release approval is granted by this review.

## Final CI integration spot check

Additional scope: `.github/workflows/quality.yml`, root and map `package.json` commands, both unchanged lockfiles, `tools/hajin-map/tests/tool-menu-browser.mjs`, and retained local integration logs. No remote CI run is claimed.

One supported CI finding: the new `Save visual transition evidence` upload step targets files within `.local` directories but omits `include-hidden-files: true`. The exact pinned upload action defaults that input to false and defines files inside dot-prefixed directories as hidden. Therefore the configured evidence can be omitted, with only a warning because `if-no-files-found` is `warn`. Fix the narrowly enumerated synthetic-evidence upload step to include hidden files, or stage these receipts outside hidden directories. This affects the N1-N6/C25 retained-evidence contract, not observed local product behavior. Sources: [pinned action input](https://github.com/actions/upload-artifact/blob/cf430e030ddbb5b0abf93d22962f4752f3646cd9/action.yml#L40), [pinned hidden-files definition](https://github.com/actions/upload-artifact/blob/cf430e030ddbb5b0abf93d22962f4752f3646cd9/README.md#uploading-hidden-files).

The root cleanup command and map tool wrapper resolve to the intended runners. Map browser installation runs after map dependency installation in `tools/hajin-map`, allowing its pinned Playwright1.64.1 browser versions to coexist with the root Playwright versions. Both lockfiles have no diff. The existing45-minute CI job timeout remains a remote execution limitation, not a demonstrated failure.

Read local integration receipts: `nav-cleanup-tool-enlarged-action.log` records all6variant/engine combinations passing45targets, no mutation requests/domain changes, and mobile200%/Escape; `nav-cleanup-pane-final-browser.log` records3engine pane-preservation passes; `nav-cleanup-original-sidebar3.log` records3engine original hierarchy, profile/privacy, cross-tab, geometry and no-progress-write passes. These are inspected integration-owner receipts, not browser runs performed by this reviewer. Full runtime completion and remote CI remain outside this spot check.

Finding closure: re-read the final workflow after the integration owner's repair. `Save visual transition evidence` now sets `include-hidden-files: true` while retaining only the explicit generated synthetic-test directories and exact map tool JSON path. No broad `.local` inclusion was added. The CI artifact finding is resolved by source inspection; no remaining supported blocking standards finding in this review scope. Remote artifact upload is still unexecuted evidence.
