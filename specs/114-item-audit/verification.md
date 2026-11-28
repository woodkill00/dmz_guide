# Verification — feature114

Local Windows / Node24.15.0,2026-11-28. Scope: item definitions and source policies; no player-state migration or game-fact invention.

- `npm test`:1,266 tests;1,265 passed,1 failed on the registry ownership snapshot after renaming its existing navigation entry. Repaired by preserving the historical registry entry; no snapshot or assertion was weakened.
- `node --test tests/runtime/ui-feature-coverage.test.mjs tests/runtime/item-audit.test.mjs`:10/10 pass after that repair. Includes policy-only save/reload, manual absent/value preservation, stale-byte rejection, review-required changes, digest/target/orphan rejection, session/nonitem rejection and complete audit-card enumeration.
- Page editor runtime regression command (`page-editor.test.mjs`, `page-editor-integration.test.mjs`, `page-documents.test.mjs`):6/6 pass.
- `node tests/browser/page-editor-visual.mjs`:Orders edit/preview/two saves/reopen/responsive/source preservation PASS in Chromium,Firefox,WebKit.
- `node tests/browser/item-audit.mjs`:missing rarity + manual rule save/reload PASS in all3 engines; category independence, keyboard expansion, search, details, exact edit target, gap filtering, layout and Axe PASS in all3.320px viewport with200% text requires at least220px for expanded detail content. Captures inspected after reducing nested padding; known local item icons load with explicit missing-image fallback.
- `node scripts/check-python.mjs`:0 repository failures.
- `npm run format:check`:PASS. `git diff --check`:PASS.
- `npm run build`:2,278 independent HTML routes plus404. Intermediate rebuilds correctly retained the previous site when source files changed during generation; final stable rebuild succeeded.

Raw local logs/screenshots are in ignored `test-results/114-*`. This is local execution evidence, not a claim of a second full-suite run or GitHub CI. New browser coverage is wired into the existing page-editor CI job.

The live reader uses `/items/audit/` and legacy `/items/manage/`. Optional local repository editing uses port4174. Saved edits are checkout changes, not commits/publication. Captured source references remain evidence, and unknown game facts remain unknown. Manual locks protect the named configured TroubleChute item importer; arbitrary scripts are not an update service. Reviewed source changes to customized pages must be saved through the existing editor rather than silently rebased.

Physical Android/TalkBack and final backup/recovery exercises remain deferred per the existing user task list; neither is claimed here.

## Delivery follow-up —2026-11-28

Fresh complete `npm test` on the completed implementation:1,267/1,267 PASS,0 skipped,0 failures (`114-delivery-runtime.log`,262749.8487ms). This supersedes the earlier full-suite navigation failure, rather than relying only on targeted retests.

Initial PR47 CI reproduced a missed local policy check: `npm run ui:audit` rejected the narrow layout's literal calc dimensions; after token conversion it exposed the CSS source budget. The scoped repair uses shared `--ui-audit-edge-unit` arithmetic, reuses generic card/detail/hidden styles and removes27 earlier root declarations already shadowed by later identical selector/property declarations with equal or stronger importance. No baseline, budget, exception ledger or assertion was relaxed. Reproduction retained in ignored delivery logs; local UI audit nowPASS with423709 CSS bytes against423763 maximum. Rendered narrow-width and shared-card regression reruns and exact-head GitHub checks remain pending for this delivery commit.

Post-repair delivery checks: `npm run build` PASS (2278 routes plus404); `node tests/browser/item-audit.mjs` all6 save/reload and public UI/Axe receipts PASS across Chromium/Firefox/WebKit; `npm run test:cards` all6 weapon/shared-card engine receipts PASS. Repository, format and diff checks PASS. Independent review verified all27 removed declarations have retained later witnesses and confirmed the arithmetic preserves the same narrow geometry. No local implementation or test failure remains. GitHub delivery is tracked in PR47 at the pushed head; remote checks were pending when this receipt was committed.

T007 delivery integration repair: remote all-page edit-link verification and the local original reproduction timed out on obsolete `tbody tr/th a` selectors after the table-to-cards change. The test now traverses both audit routes using semantic card/name links; it preserves the public/private/edit journeys and checks the card ID, admitted catalog, pack ID and all four compose target parameters. Independent review found no weakened assertion or timeout. `node tests/browser/all-page-edit-links.mjs` nowPASS in Chromium,Firefox,WebKit; formatting/diff checks PASS. This repair changes test selectors/coverage and artifacts only, with no application or player-state changes. Exact-head GitHub validation remains tracked in PR47.
