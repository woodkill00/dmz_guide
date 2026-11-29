# Local verification — 2026-11-29

Base main:`9076eddf645a134e9b7b7b3b824a7c6bd4ea04f5`. Working branch:`feature/116-dmzhub-refresh`. Implementation is local/uncommitted; no feature116 GitHub result or merge is claimed. Prior tracker edits remain separate and intact.

## Executed checks

| Check | Result |
| --- | --- |
| Direct/headless versus headed Edge reproduction | Direct/headless403/challenge; normal headed Edge200 for page/public metadata, no credentials or bypass. |
| Existing full live collector with explicit assets |125 features,76/49 by floor,21 categories;32 tiles +37 icons,1,937,486 bytes, stored only in ignored provider cache. |
| Root launcher default live, repeat and offline modes | Passed. Fresh drafts compare unchanged:0 added/changed/removed, categories/floors unchanged. Source timestamp alone never adds records; no source/workspace update applied. |
| Root launcher explicit `-Assets` with preflight | Passed against normal headed site; subsequent offline review passed. Optional legacy asset writes are not called crash-atomic. |
| Focused review/launcher tests |25/25 passed as part of the final map suite, including native PowerShell orchestration, duplicate/foreign/unsafe/malformed inputs, exact2,000,000-byte acceptance/+1 rejection, stale same-size draft, bounded receipt, hard links/junctions and capture preflight. |
| `npm run map:test` |278/278 passed;0 failed/skipped/cancelled. Original map regressions retained. |
| `npm run map:build` |TypeScript check and Vite build passed; existing large-chunk advisory retained. Later repairs affect CLI/tests only; frontend source remains unchanged. |
| Live local browser checks |Chromium, Firefox, WebKit passed both floors,76/49 counts,16 decoded512×512 image overlays per floor, selection retained after750ms, Show/Hide all,390px no horizontal overflow, no page errors/provider-asset failures. Fresh isolated contexts only. |
| Repository/format/diff checks |Passed; repository0 failures. Final lightweight recheck accompanies closure. |

The initially failing behavior tests used an unimplemented review boundary. Independent review subsequently reproduced I1: a newly added record's unknown nonfinite field bypassed subset-only canonical checks. A dedicated regression failed with "Missing expected rejection" before repair. Whole-snapshot validation now precedes every diff, including added/removed records and unknown fields; added/removed nonfinite, excessive depth and whole-input node-budget cases pass with prior receipt preserved.

An initial disposable visual probe targeted `.leaflet-tile`; the actual map uses `L.imageOverlay` and had76 visible markers with clear image status. Corrected the probe to require all16 actual image overlays per floor; no frontend code changed. Desktop and mobile captures were visually inspected.

Evidence: ignored `test-results/delivery-115/dmzhub-*.log` contains command/red/green/live/repeat records; `test-results/dmzhub116/browser-results.json` and its nine screenshots contain current browser evidence. `.local/x01-dmzhub/last-check.json` binds the exact current/candidate hashes and check time; it reports `unchanged` and `applied:false`. `git diff -- tools/hajin-map/src` is empty: checked-in source data and frontend code remain unchanged. Captures, receipt and provider images are ignored, not public assets.

## Boundaries

Fresh provider parity does not certify gameplay positions, item/weapon facts or physical Android use. Other deferred audits and personal recovery remain deferred. Existing map data stays usable offline; future access challenges may stop collection rather than being bypassed. Changed drafts require the existing workbench review/apply controls. Receipt publication is atomic; the optional legacy asset downloader has no whole-download crash-atomic guarantee. No owner inventory, progress, backup or personal browser profile was read/restored.

Final independent implementation/evidence review PASS after I1 repair; focused25/25 tests were independently executed with0 skips. The offline CLI message explicitly describes draft/installed-snapshot equality, not a fresh network check. No unfinished task remains in this bounded local setup; future commit/push/CI are not claimed by these local results.

## Publication repair � multiple Node installations

GitHub Ubuntu Node22/24 exposed a launcher defect: Get-Command returned several installed Node executables and invocation concatenated their paths. A regression now supplies two real Node executables through PATH on every available PowerShell platform, reproducing the capture-failure assertion before repair. Select the first application using normal PATH precedence; preserve preflight/failure/offline checks and all existing deadlines. Local regression passes after repair; hosted verification is recorded on PR49.
