# Trait-tree design and analysis — 2026-12-02

Owner requests a tree designed like DMZHub. Primary source https://dmzhub.gg/traits, observed in anonymous normal Edge; private source screenshot/DOM receipt .local/feature123-trait-tree/. Three branches each have nine levels with node counts1/3/2/3/3/2/3/3/2, rendered bottom-to-top. Known names at levels3/6/9; source shows generic random nodes elsewhere. Prestige has three independent unknown reveal slots, without visible edges. Branch colors/shapes: red hexagonal, gold circular, teal rectangular, orange Prestige. Source reports18points/9per-tree but unknown node costs remain unknown in our catalog.

First analysis: (1) treating random slots as arbitrary catalog traits would invent placements; repaired plan uses unidentified view nodes. (2) source connector lines alone do not establish executable prerequisite rules; repaired plan keeps display topology separate from validation. (3) directory selection could create a second tracker; repaired plan restricts actual selection to the existing build inputs. (4) zoom could introduce page overflow; repaired plan confines enlarged panels to a labelled scroll region, with branch controls and a reserved inspector. (5) open/new/restore could leave stale selected outlines; repaired plan explicitly syncs from canonical checkbox state. All five repairs are present in spec/plan/tasks. Second read-only consistency pass: requirements traced toT035–T038, no remaining design blocker; unknown game mechanics remain disclosed. Existing reviewer checklists were read, not modified. Pinned prerequisites resolve the active123feature successfully. No new asset download/redistribution or source-claim migration.


## Implementation findings and repairs

The first actual built-page browser run found all node hit targets overlapping: build sanitization intentionally removes inline style attributes. Repaired by finite data-tree-x/tier attributes and stylesheet rules, without changing the sanitizer/CSP. Browser regression now checks all node rectangles are non-overlapping before interactions. The first description assertion expected plural "Lethals" but the existing catalog says "lethal and tactical"; corrected the test expectation without changing source content.

Independent read-only reviewer /root/trait_tree_review found two actionable issues: focus-driven inspection overwrote the chosen trait before keyboard users could reach actions, and the no-JS builder had no navigable record fallback. Repairs commit inspection on click, transfer keyboard Enter/Space directly to the detail action, preserve inspection through Tab, and provide a direct /traits/ noscript link. Reviewer re-inspected the fixed source and ran two runtime tests: both findings resolved, no remaining supported Standards/Spec finding in the bounded change. Reviewer did not edit files or certify unrun browser results.

## Final executed verification

- Red: the new runtime test initially failed for absent tree modules. Green: final targeted command covering trait-tree, trait-builds, field-reference-store, field-reference-navigation and field-reference:13 tests passed, zero failed.
- `node tests/browser/trait-tree-run.mjs`: Chromium, Firefox and WebKit passed. Both directory/planner,69 correctly placed non-overlapping nodes,320/390/768/1440/1920px,light/dark200%text, branch isolation, zoom/reset, keyboard action transfer/Tab retention, stationary inspector height, canonical Add, save/reload/open/New, unidentified non-selectable slots; zero page JavaScript errors. Only fresh isolated contexts and synthetic test builds.
- `node tests/browser/reference-images-run.mjs`: all three engines passed directory image decoding, detail, missing/corrupt/disabled-map fallbacks. Directory image counts are now scoped to #reference-rows because the additional tree legitimately reuses those same images.
- `npm run build`: passed2425routes plus404. `npm run build:maps`: passed, current source fingerprint.
- `npm run ui:audit`: passed101features/2426routes/42stylesheets; new stylesheet remains under its6000-byte feature budget.
- `npm run format:check` and `git diff --check`: passed.
- Anonymous current4173browser verification captured the actual tree with decoded local artwork. Source and project screenshots were visually inspected; logs/screenshots under ignored .local/feature123-trait-tree/. Existing owner browser/storage/service was not stopped, reset or read.

Convergence: T035–T038 implement the scoped refinement, unknown game mechanics remain explicit and no gameplay validation/state schema/source identity was changed. Full CI/release gates and inherited historical map DOM performance were not rerun or claimed green. No commit/push/merge was requested for this follow-up.
