# Local verification receipt — 2026-11-29

Feature115 depends on feature114 `568f182d0dcae4bcbe2b4759605ad217f187805a`/PR47. No new GitHub CI, commit, merge or public artwork release is claimed.

## Exact data reconciliation

Raw editor scope is495 nonspoiler items; quality scope is489. Stable identities and private progress/backups were preserved. Sources include both English directories,536 exact-identity detail pages, TroubleChute's256-item static dataset and CODCentral/Game8/GameRant references. Exact URLs/hashes are in `content/references/item-sources-20261128.json`; raw HTML stays ignored.

81 missing rarities were filled.85 historical automatic fills remain archived, with four subsequently disputed batch-only values restored to baseline unknown/original sourceIds:historical UAV, Defibrillator,3-Plate Armor Vest and Parachute.43 source disagreements remain for owner review. These are provider reports, not verified gameplay facts.

[Baseline findings](baseline-item-findings.json) preserves198 original IDs/bindings. [Reconciliation](reconciliation.json) records every disposition and correction proof:78 rarity +10 picture findings cleared;65 rarity +45 picture findings remain. Three other raw-catalog fills are outside that quality baseline and explicitly listed. Overall findings948→860; the750 findings in other categories retain their counts. No positions, requirements, recipes or stats were invented.

## Pictures

1,310 records /1,295 URLs;1,288 validated local files /1,086 unique hashes /32,646,561bytes. Baseline322 files,966 additional files collected.22 unsupported records retain source links/reasons:3 byte-limit,3 MIME mismatch,16 dimension/pixel cases. No silent deferrals. Four provider illustrations remain references, never primary icons. Official primary bindings320→330; historical118 unchanged. All pictures remain **unreviewed**; original bytes stay ignored under `.local/item-icons/`.

The last explicit `node scripts/collect-item-completeness.mjs --collect --apply --reuse-details` repeat reused1,288 valid files, reported22 exceptions,0 new downloads and0 proposed facts. Subsequent independent review reverted the four disputed fields; regression tests pin those unknowns and block incomplete rechecks from reapplying known disputes.

## Executed checks

| Check | Actual result |
| --- | --- |
| Initial `npm test` |1,259/1,267 passed;8 failures exposed build budget/fixture isolation, noncanonical bytes, changed source/rarity expectations and concurrent catalog-read detection. Not a final whole-suite pass. |
| Repaired owning runtime modules:catalog,field-upgrade-roster,rarity-items,sourced-catalog,item-workspace,item-source-completeness,local-item-icons,item-audit |50/50 passed. |
| `node --test --test-concurrency=2 tests/runtime/build-cli.test.mjs tests/runtime/build-snapshot.test.mjs` |27/27 passed, including the three previously failing actual build/promotion/snapshot cases. |
| Final source-completeness + local-icon runtime modules |9/9 passed:resume/checkpoint,CAS,disputed-field restoration,illustration exclusion and image bounds. |
| `node tests/browser/item-picture-review.mjs` |Chromium/Firefox/WebKit passed routes/search/filter/item/editor links,1440normal +320px/200% layout,Axe0 violations,no overflow/page errors. All1,288 pictures served/decoded. Invalid source fixture preserved valid siblings and recovered on retry without script execution. |
| `node tests/browser/item-audit.mjs` |All three engines passed actual policy save/reload and existing audit search/category/editor/layout/accessibility flows. |
| `node scripts/check-python.mjs` |0 failures. |
| `npm run format:check`, `npm run ui:audit` |Passed; unchanged CSS423,709 <423,763bytes. |
| Build + unified local startup |2,279 HTML routes +404; guide/maps rebuilt and served at4173. |
| Topology |12,277,828bytes /497,328 JSON nodes /0 issues, within unchanged12MiB/500,000 limits. |
| Content audit |860 eligible/indexed findings, no truncation; rarity65/picture45. |
| Live reader |HTTP200 for `/local-site/status.json`, `/items/pictures/`, `/items/audit/`. |

Logs and six gallery screenshots are in ignored `test-results/content115/`; desktop/narrow captures were visually inspected. Existing audit evidence is `test-results/114-audit-*.png`. Independent reviewer artifacts remain separate from implementer task completion.

## Owner handoff

Open http://127.0.0.1:4173/items/pictures/ and follow [review instructions](../../user-tasks/item-data-review.md). Owner approval is pending as requested. Another checkout without local files shows an unavailable message. Images/private state were not published; unrelated `.playwright-mcp/` remains untouched.

Physical Android/TalkBack, personal backup/restore and account/API work stay deferred. Tests used isolated browser contexts. Exact-final full-suite/GitHub-green status is not inferred from the combined owning reruns.


Final convergence: FR01–FR06 and T001–T009 are implemented and verified; no remaining software task was identified, so no empty convergence phase was appended. Independent software/data acceptance passed after all198 baseline dispositions were checked. The later partial-source-history guard also passed4/4 current source tests (`final-dispute-tests.log`); the final build succeeded and `node scripts/local.mjs --skip-build` confirmed the unified service already running. Owner review remains a deliberate separate pending task.

## Later delivery checks — 2026-11-29

See [delivery.md](delivery.md) for the subsequent full1,271/1,271 JavaScript run, Python84/85 initial run and unchanged failed-case repair/rerun, independent topology equivalence review, final2,648-file archive/extraction verification, privacy inventory and live unified-service checks. Those dated results supersede pending local-delivery status above without rewriting the earlier failed attempts. T010–T014 are complete within local preparation scope. Publication/exact-head GitHub checks and owner-deferred acceptance remain separate.
