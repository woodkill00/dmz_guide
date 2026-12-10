# Feature 127 delivery

Feature merged on December 10 after local and hosted validation. Base: main `0a3242afaf2109ef48379ed8154116885a4d6ca8`.

## Hosted acceptance and merge

[PR56](https://github.com/woodkill00/dmz_guide/pull/56) merged feature head `4c5b2089ceb81ea7d7779448834407ca9d7c7abf` into main as `55afdde854b9b307c596e9a868adec1239666abc`. All 25 PR checks were successful, and GitHub reported CLEAN before the SHA-bound merge. The older draft PR55/feature126 was not merged.

- [Repository quality](https://github.com/woodkill00/dmz_guide/actions/runs/48653651726): success, including Linux/Windows runtime, full Python contracts/reproducibility, static packaging, Studio, browser engines, navigation and editor acceptance.
- [Local map workspace](https://github.com/woodkill00/dmz_guide/actions/runs/48653651740): success on Node22/24, browser engines/accessibility and capacity checks.
- [Modal focus diagnostics](https://github.com/woodkill00/dmz_guide/actions/runs/48653651722): success on Windows/Ubuntu.

The initial hosted run on 71c8bc2 failed stale roster/static-link fixture expectations; those were corrected without weakening checks in 4c5b208. Current-hosted evidence supersedes that failed attempt. This post-merge receipt changes documentation only. Subsequent main push checks remain authoritative for its own commit; no public deployment or full game-data verification is implied.

## Completed local checks

- Repository contracts: zero failures. Formatting and whitespace checks pass.
- 316 map tests pass. Fresh X01 source frames/floors and duplicate protections independently reviewed.
- Inline item browser passes save, cancel, invalid draft retention, status-only persistence and narrow/wide display in a disposable checkout.
- New weapon browser passes 37 cards, new pages, manual/camo controls, reload persistence and preservation of synthetic prior M4 progress. Real local artwork and explicit synthetic-art portable runner are separate passing checks.
- Companion audit passes all 52 targets with zero static route/fragment findings after starting optional services. Readiness/browser negatives and legacy focus changes independently reviewed.
- Unified map builds; guide builds 2,441 routes plus 404. Previous UI audit passes all 45 stylesheets; final packaging/release evidence remains pending.

## Final local results

### Hosted fixture convergence

Initial PR56 checks on 71c8bc2 exposed two remaining browser expectations of 35 weapons and the static item's superseded guidance URL. The application correctly rendered 37 and the direct exact-record author handoff. Tests now assert the current roster and full pack/record/intent destination. Item Images retains keyboard guidance coverage; non-item Edit and no-automatic-local-request checks remain. Independent review accepted these changes. The repaired Home overview passes Chromium/Firefox/WebKit; broader engine/Studio checks and hosted results remain actual PR gates.

- `npm test`: all 1,405 tests passed; no skipped/cancelled tests.
- Full Python discovery: 87/88 passed initially; the independent release comparison failed while source files were being edited between its two copies. With build inputs frozen, `py -3 -m unittest discover -s tests -p test_release_reproducibility.py -v` passed: independent payload/manifest hashes and full ZIP bytes match, and changing a source changes the archive. No assertion or production safeguard weakened. Hosted discovery will validate immutable checkout inputs together.
- `node tests/browser/unified-weapons-run.mjs`: Chromium, Firefox and WebKit passed shared manuals/camos/blueprints/attachments, recovery/quota/stale writes, legacy routes and 128 layouts per engine.
- Inline item and portable weapon browser journeys passed; CI now runs them as separate failure-gated steps. Synthetic artwork is explicit and does not certify downloaded images; real local artwork was separately checked.
- The topology observer's old sidebar wait was reproduced and repaired. All 52 registered targets pass with optional local services running. Visible-owner negative tests and legacy focus changes independently reviewed.
- Final map runtime: 316 passed. Formatting and whitespace checks passed. Downloaded source files, assets, profile exports and local backups are excluded from the public commit.

Ignored exact-command logs use `test-results/verification/final-…-20261210.log`. Independent review is in checklists/review.md. Actual feature/merge SHAs and hosted job links belong in the pull request delivery receipt, avoiding a self-referential commit hash in this file. Partial provider directories and missing game facts remain source limits, not certifications of complete-game coverage or gameplay.
