# Publication verification — 2026-11-29

The owner authorized commit/push/merge after local delivery. Parent PR47 merged at36983fe; feature115 PR48 initially used head `0ba247906fa9473001b85bde7f1bc5635fb0fcb3`, whose tree matches the reviewed feature commit. Private caches/backups and unrelated browser logs remain excluded.

## Provenance-fixture repair — T015

GitHub Windows browser acceptance failed `freshDefinitions` in `tests/browser/independent-upgrade-journeys.mjs`: a blanket assertion expected every source capture date to be null. The new item-directory source truthfully records its2026-11-28 capture date. Original owner consumption remains a private observation with null date and unknown build. Independent assessment found a stale test assumption, with no supported production provenance defect.

The original journey reproduced locally in Chrome with the identical assertion failure (`test-results/delivery-115/upgrade-provenance-red.log`). Repair only the assertion boundary: explicitly retain null date/unknown build for the owner confirmation, retain unknown build for every source and compare the entire sorted source-ID/provenance inventory against catalog source records. This rejects missing, extra or rewritten provenance while allowing the declared dated capture. Original31 cost rows/eight definitions, unknown prerequisites and private-state checks remain intact. No source metadata, product behavior, deadline or exception ledger is changed.

## Other initial CI observations

The initial Node24 map browser job timed out at the popup mouse-wheel scroll assertion. The unchanged Node22 full map job passed. The original full local map browser command also passed with no runtime errors/external requests; an unchanged GitHub retry is running. The map engine job separately reported a Firefox wait for the point editor, while Chromium/WebKit passed. Both map code and fixtures are unchanged from main. These observations are not yet final passing evidence or proof of an infrastructure cause; retain original failure logs and investigate repeated failures before merging.

Final repaired journey, independent review, exact-head PR checks and post-merge main results are pending. Record executed results in this receipt/PR without retroactively describing failed attempts as passes.

## Scoped local verification

After the test-only repair, the original complete independent-upgrade journeys passed in Chrome, Firefox and WebKit (`upgrade-provenance-green.log`, exit0; each `delivery115-*-journeys.json` reports PASS). These include exact definitions/costs, inventory/progression save/reload, CAS/quota failure preservation, migration/restore on synthetic profiles,320/390px layout,200% text and focus. Original full map browser command passed unchanged with no runtime errors/external requests. Focused Firefox held-worker/marker-cache reproduction also passed unchanged (`map-firefox-marker-reproduction.log`). These local results do not erase the original GitHub failures or certify the forthcoming exact-head rerun.
