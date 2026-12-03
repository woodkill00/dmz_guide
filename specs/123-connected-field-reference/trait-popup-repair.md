# Trait-tree interaction repair — 2026-12-02

Assessment: actual built-page Chromium reproduction `node tests/browser/trait-tree-popup-run.mjs --reproduce` failed all three user symptoms: document did not scroll over tree; named trait had no explicit visible hover label; named click did not open a popup. Failure receipt: ignored .local/feature123-trait-tree/popup-red.log. Existing title/inline details were working as implemented but do not satisfy the requested interaction. Source/state facts are unaffected.

Analysis pass1: naive wheel handler could steal horizontal trackpad/touch; repaired design removes CSS scroll containment and installs no wheel interception. A modal could recreate disappearing-details behavior if closed on mouseleave/focusout; design closes only through explicit Close/Escape/outside clicks. Native dialog and shared focus helper retain keyboard trap/return without another selected-state tracker. Static hover labels escape catalog names. Existing6000byte stylesheet budget retained by deleting superseded rules, not raising limits. Pass2: T039/T040 cover all acceptance behaviors, source/state and no-JS fallback unchanged. No blocking design gap remains before implementation; execution evidence follows.


## Execution and convergence

Implemented: removed tree scroll containment (no wheel interception), escaped named hover/focus labels, native bounded modal with Close/Escape/outside-pointer dismissal and existing shared focus restoration. Canonical builder Add/Remove remains the same input/save path. Native modal focus does not change inspected trait on Tab. No mouseleave/focusout auto-close handlers. Static directory fallback preserved; no source identities, game claims or saved schemas changed.

Independent read-only reviewer /root/trait_tree_review inspected scope and returned no supported Standards/Spec findings; two targeted runtime tests passed in that review. Browser execution was explicitly not certified by that source review.

The subsequent actual screenshot/measurement caught block-size:auto stretching the native modal to855px despite a short description. Changed only to fit-content under the existing viewport maximum. Added short-content height<420px regression and synthetic long-text/200%type scrolling tests; screenshot visually reviewed again and shows a compact centered popup. Final stylesheet5995bytes is within the unchanged6000byte budget; no layout gate was raised.

Final actual commands/results:

- `node tests/browser/trait-tree-popup-run.mjs`: Chromium, Firefox, WebKit all passed. Real wheel over tree advances document; hover name visible; all18 named nodes on directory and builder open correct descriptions and links; popup remains after mouse moves off node (600ms first-node/80ms other-node checks); keyboard, Escape, Close, outside press/click and focus return;320px bounds;200%text with synthetic long content scrolls inside viewport; compact short popups; zero page errors. Independent fresh browsers/owned servers only.
- `node tests/browser/trait-tree-run.mjs`: all three engines passed prior layout/keyboard/details/zoom/branch/save/reload/New/unidentified-slot regressions, adapted only for explicit modal dismissal between existing actions.
- Targeted runtime: trait-tree, trait-builds, field-reference-store, field-reference-navigation, field-reference:13 passed, zero failed.
- `npm run build`: passed2425routes plus404. `npm run build:maps`: passed/current fingerprint.
- `npm run ui:audit`: passed101features/2426routes/42stylesheets. `npm run format:check` and `git diff --check`: passed.

Logs: ignored .local/feature123-trait-tree/popup-*.log. Screenshots: ignored .local/feature123-trait-popup/. Original failed reproduction is retained. Owner's existing4173process/browser/storage was not restarted/reset or accessed; only fresh anonymous contexts were used. No commit/merge or full CI claim. Inherited historical map DOM debt remains outside this repair. T039/T040 acceptance now converges with no remaining reproduced issue in the scoped tests.
