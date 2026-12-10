# Feature 127 delivery

Local validation complete on December 10. Hosted CI and merge are the remaining release gates; their authoritative state is the feature pull request and associated commit checks. Base: main `0a3242afaf2109ef48379ed8154116885a4d6ca8`.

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
