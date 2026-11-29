# Independent preimplementation requirements and standards review

Reviewer: independent requirements/contracts reviewer, 2026-11-29. Direct-path use of `.agents/skills/dmz-review/SKILL.md`; repository lifecycle and workflow bridge read. Active selection: `.specify/feature.json` → `specs/117-dmzhub-integration`. Base/HEAD: `9076eddf645a134e9b7b7b3b824a7c6bd4ea04f5`; the feature artifacts are uncommitted. This review covers `spec.md`, `plan.md`, `tasks.md` and `analysis.md`, with read-only inspection of feature116 and existing source-contract owners. Only this review file is reviewer-owned output. No production changes or tests were executed for feature117.

Reviewed base and HEAD: `9076eddf645a134e9b7b7b3b824a7c6bd4ea04f5`, plus the initial uncommitted feature117 `spec.md`, `plan.md`, `tasks.md` and `analysis.md`. This is an artifact review, not an approval of the separate uncommitted feature116 implementation.

Latest implementation/evidence review verdict: **PASS for the delivered bounded software capability.** All four implementation findings and the conditional software-evidence review are closed below. Hajin registration/full pagination remain explicit external acceptance gates; this is not a full-expansion completion verdict. Earlier findings below are historical.

Initial verdict was BLOCKED pending owning-artifact repair. The approved collection permission remains sufficient; no new permission request is recommended. Direct/headless403 is not an offline verdict, and challenge bypass remains excluded.

## Standards findings

### R117-S1 — High: tasks do not identify owned paths, dependencies or acceptance evidence

`tasks.md:5–10` combines collector, contracts, comparison, server/UI and regression work into broad tasks. Requirement IDs are present, but concrete touched paths, dependency order, test entry points and expected red/green evidence are absent. The lifecycle explicitly requires dependency-ordered work, touched paths and traced tests. T003 also precedes the job bridge while the relationship between collector CLI and bridge is unspecified. T008's general instruction to run owning checks does not identify the required commands or acceptance artifacts.

Repair: split into bounded contract/test/implementation slices with actual owners, explicit dependencies, red/green behavior and final verification commands. Include both Vite and unified-server integration tests, source-bound changes, navigation/topology checks and feature116 regression compatibility. State which work may proceed while calibration is unresolved and which work cannot. Preserve feature116 and unrelated tracker files.

## Specification and contract findings

### R117-R1 — High: acquisition and comparison contracts remain unspecified

`plan.md:5–6,10` says approved routes are finite and pagination must complete, but does not enumerate map/reference endpoints, permitted navigation/API patterns, redirects or subresource handling. It supplies resource caps without defining a complete-pagination predicate or repeated-page/duplicate-ID behavior. The new adapter and workspace have no normalized record/draft schema or version contract. `spec.md` FR06 names comparison dimensions, but there is no per-section definition of supplied fields, missing versus null versus unsupported, source-record identity, per-claim attribution/version/review date, or match/conflict outcomes. Consequently a test cannot yet determine whether a captured285-item/106-recipe listing is complete or whether a comparison silently loses claims.

Repair: document the exact finite route policy and inert extraction boundaries, pagination termination/duplicate/stall rules, normalized envelope and section-specific record contracts. Preserve raw provider identity and claims, explicit unknowns and provenance. Define canonical versus alias matching, ambiguous aliases, scoped recipe keys and comparison equality rules. Record29 Orders as the24/5 scopes, and35 weapons/34 manuals as dated source observations rather than inferred canonical gaps. Pin exact routes only from observed evidence; unavailable details remain explicit research blockers.

### R117-R2 — High: local job/status/draft lifecycle lacks an executable contract

`plan.md:8–9` supplies useful bounds and security principles, but not endpoint paths, request/response schema, finite job scopes, transition rules, conflict responses or job identity. It is unclear whether Check starts only X01 capture or can run Hajin/reference capture. Cancellation is not tied to a specific job, so a delayed cancel could affect a replacement job. Status has no defined current/candidate hashes or stale-receipt policy; an old successful receipt may remain visible after inputs change or a failed run. GET draft access also needs an explicit trust and exposure policy rather than an unspecified sanitized projection.

Repair: define endpoint/DTO/state-machine contracts, scope and token/Origin/Host/method/content-type checks; bind check/poll/cancel to job IDs; define concurrent start, repeated cancel, timeout, restart and stale polling behavior. Define atomic candidate/receipt publication and hash freshness, last successful live capture versus last failed attempt versus offline comparison, bounded retention, and the exact safe GET projection. Carry forward feature116's symlink/hard-link/ancestor guards, bounded whole-input validation and stale-input recheck. Add negative tests for those boundaries and ensure GET never launches work.

### R117-R3 — High: registration readiness and count acceptance lack durable research evidence

`plan.md:5` and `analysis.md` record useful source observations, but no sanitized research/calibration artifact identifies the advertised active category IDs/counts, acquisition date, complete-feed checks, raw-evidence digest, unique control pairs, independent holdouts or resulting residuals. T004 promises a registered layer although registration is correctly conditional on existing8/16px gates. Pinning `hajin_v1`/4096 alone cannot establish coordinate alignment or tile identity. The correct distinction684 active versus41 unadvertised is currently prose rather than a verifiable category contract.

Repair: retain raw private captures locally, add a sanitized research receipt with exact scoped category totals, frame/tile identifiers and evidence hashes, and document controls/holdouts plus the existing registration method and thresholds. If calibration is not established before coding, explicitly separate unregistered capture/comparison tasks from gated registered-layer activation; do not mark the latter ready or fabricate control matches. Define behavior for missing representative coordinates and unknown/unsupported geometry without dropping raw records or inventing markers.

## Reviewer-owned requirements-quality criteria

These assess artifact quality, not implementation completion. Only the independent reviewer changes their status after reanalysis.

- [x] Scope preserves collection permission, no challenge bypass/account linking, no public image redistribution, no player-state copying and no automatic fact overwrite.
- [x] Requirements distinguish source coverage from game completeness;684 active/41 unadvertised counts and35 weapons/34 manuals are not canonical missing-record assertions.
- [x] Source geometry retention, representative marker disclosure, unknown relations and distinct printer/blueprint scopes are required.
- [x] C1 Finite acquisition routes, extraction boundaries, pagination completeness and section DTO/provenance/identity contracts are explicit and testable. (R117-R1; resolved in final reanalysis)
- [x] C2 Check/status/draft/cancel security, state transitions, job identity, freshness and failure retention have explicit contracts and negative verification. (R117-R2; resolved in final reanalysis)
- [x] C3 Hajin registration/coverage research is evidenced or its unresolved activation dependency is explicitly gated; unsupported records retain honest outcomes. (R117-R3; registration gate resolved in reanalysis below)
- [x] C4 Tasks name actual paths, dependencies, test boundaries, required check commands and acceptance evidence while preserving116/tracker work. (R117-S1; resolved in final reanalysis)

## Limits and next review

No claim is made that the observed upstream facts were independently recollected by this reviewer. No implementation acceptance or passing CI is implied. This pass reviews the initial artifacts only; repaired artifacts require another independent consistency pass before implementation. An implementation review remains required afterward. Architecture preferences beyond the concrete missing contracts above are not blockers.

## Reanalysis 2 — 2026-11-29

Reviewed the repaired spec/plan/tasks/analysis, added `contracts.md`, `research-catalog.md` and `research-registration.md`. Verdict remains **BLOCKED**, narrowed to the residual contracts below. This supersedes the initial readiness assessment; no implementation or tests were run by this reviewer.

R117-R3 registration readiness is resolved as an artifact gate: the registration research records exact input hashes, selected correspondences, fit/holdout results, failed edge coverage and missing raster identity. `contracts.md` explicitly forbids activation until the unchanged raster/coverage gates pass. This permits unregistered collection and comparison work; it does not satisfy FR02's final registered-layer acceptance. Final acceptance must retain that unresolved external evidence rather than mark the full feature complete.

R117-R1 is improved by observed Flight props, field meanings, source scopes and explicit inaccessible-section outcomes. Residual blocker: the acquisition section still refers to fixed map API queries without enumerating allowed API paths/query keys or linking a document containing them. It also lacks a redirect/subresource request policy for the headed collector. Fixed top-level document routes alone do not enforce FR07's finite acquisition boundary. Define observed finite map request patterns and reject foreign redirects/unsafe resource downloads; ordinary browser script execution required to load the provider must be distinguished from evaluating imported Flight/source text in the adapter. The normalized envelope also needs explicit source version/review/capture provenance required by constitution3; an inert `facts` bag plus `capturedAt` does not define those fields or absent/unknown handling.

R117-R2 remains blocking: `/cancel` accepts `{}` while new jobs have UUIDs. A delayed cancellation from a former view/job can cancel a replacement job. Require expected job identity and define mismatched/terminal cancellation semantics. Draft SHA/job binding is useful, but status still lacks stale-input/hash policy and retention has no bound. Define when an existing successful receipt ceases to be current, how current/candidate hashes are checked before review/publication, bounded disk retention, and safe disabled GET/token/draft exposure. Retain feature116's whole-input depth/node bounds and stale-byte recheck explicitly rather than assuming a source schema proves them.

R117-S1 is improved by dependency order and path ownership. Residual: `registry JSON`, `X01 model`, `unified/Vite mounts`, `reference tests`, and `existing map entry mounts` are still owner descriptions rather than actual paths. Verification still says map/root tests and budgets rather than executable check commands. Add the actual integration/test paths and commands from package.json/repository checks, red/green acceptance entry points and the durable acceptance/convergence evidence location. This can remain concise; no additional orchestration or permission gate is needed.

The new catalog research honestly establishes complete embedded recipes/upgrades, partial items and blocked Orders/weapon/manual scopes. It does not authorize invented parsers or a full provider-coverage completion claim. No new collection permission, rights declaration or challenge workaround is required by these findings.

## Final independent reanalysis — 2026-11-29

Read the repaired `contracts.md`, `plan.md`, `tasks.md`, `analysis.md`, `research-catalog.md` and `research-registration.md`. Verified the named existing integration owners against repository paths and commands against package scripts. No production implementation or test result was reviewed or approved in this pass.

- R117-R1 resolved: finite public document/map API routes and query values, no collected redirects, final-document URL validation, bounded inert Flight extraction, explicit unsupported pagination/contracts, per-record source/capture/parser/review provenance, matching ambiguity and scope rules now define the boundary. Browser subresources are distinguished from captured inputs.
- R117-R2 resolved: exact jobId cancellation and409 mismatch behavior, finite scopes, token/Origin/loopback boundary, per-section hash/time/freshness, bounded latest-only retention, whole-input depth80/nodes200000 and immediate input/candidate SHA recheck now make failure and review readiness testable. The conflicting empty-cancel clause was removed and independently rechecked.
- R117-R3 resolved for implementation readiness: raw input/raster hashes, named fit/holdout evidence and failed edge coverage are durable. Actual atlas inspection does not waive the existing registration gate. Unregistered capture/comparison may proceed; registering canonical markers requires new valid evidence and unchanged gates.
- R117-S1 resolved: task dependency order, concrete existing owners, new integration/browser test entry points, executable map/root commands and separate live evidence establish reviewable implementation boundaries. Required root repository/format/budget checks remain imposed by FR08 and the repository workflow.

No remaining blocking requirements/standards inconsistency was found in this bounded pass. Begin only the specified implementation and verification work. Preserve feature116 and tracker changes. Keep unavailable Orders/weapons/manual contracts and incomplete items visible; do not mark full provider coverage or registered Hajin delivery complete on the strength of these artifact approvals. Independent implementation review, actual checks, convergence and evidence are still required.

## Independent implementation review — 2026-11-29

Reviewed working-tree feature117 changes against base `9076eddf645a134e9b7b7b3b824a7c6bd4ea04f5`, including the new collector/reference/plugin/status files and existing owner integrations. Source files were still changing during this pass; findings describe the inspected versions and require fixed-version re-review after repairs. Only this review file was edited. No passing browser/live/whole-suite result is certified by this review.

### I117-1 — High, security/state: exclusive job ownership has a start race and premature teardown release

`tools/hajin-map/server/dmzhub-plugin.mjs`, `DMZHubJobs.start/run`: `start` tests `busy` and then awaits `read` before setting it. Two simultaneous starts both pass that guard. An isolated synthetic reproduction using `Promise.allSettled([jobs.start('maps'),jobs.start('maps')])` returned two fulfilled starts. The existing duplicate test starts its second call only after the first has returned and misses the race. `run` additionally races collection against abort and clears `busy` in its own finally without awaiting collector/browser cleanup; cancellation/timeout can release ownership while the old browser is still closing. This violates the exclusive bounded-job contract and can strand a former job outside the current controller/completion handles.

Repair: reserve ownership synchronously before any await, release on preflight failure, and retain ownership until owned collection/browser shutdown completes. Add concurrent-start and delayed-abort-cleanup tests proving at most one collector/browser and that stale cancellation cannot affect a replacement.

### I117-2 — High, requirements: reference view does not perform the promised factual comparison

`tools/hajin-map/src/x01/dmzhub-status.ts`, comparison handler: the current view loads unified-search entries, matches only item titles and prints provider facts. The search index does not supply canonical fact fields or declared aliases, and `compareIdentity`'s alias support is not used by the UI. There is no quantity/ingredient/cost or other field equality/conflict calculation against canonical records. A known alias is classified source-only; a unique title with conflicting facts appears only as “Identity match · source claims need review.” This provides source browsing but omits FR06's candidate-to-existing comparison and conflicting outcomes. Earlier in-flight observation that the index was unused was superseded by the current file and is not a final finding.

Repair: load bounded canonical identity/alias and relevant fact projections, compare supported dimensions with explicit unknowns and scope gates, display conflicts with the existing reader/editor path, and verify alias/ambiguous/conflicting/scoped-unknown cases through the actual browser UI. Keep source-only and provider claims unapproved.

### I117-3 — High, requirements/state: freshness and blocked outcomes are incomplete

`tools/hajin-map/server/dmzhub-plugin.mjs`, `run/status`, and `src/x01/dmzhub-status.ts`: successful X01 capture is always “complete”; no comparison with the installed snapshot establishes changed/unchanged. Feature116's last offline comparison receipt is not read, and the status UI displays only a truncated capture date, not separate original capture, local comparison and successful live-check timestamps required by FR05. When every section is blocked, `run` returns before publishing `lastAttempt`; affected section diagnostics disappear, and a previously complete section continues to appear complete with only a generic job failure. The contract requires visible per-section blocked outcomes without refreshing prior successful data.

Repair: preserve latest attempt diagnostics independently from latest valid candidate, expose both in status, integrate the116 offline receipt/hash binding and an explicit semantic X01 diff, and render the three distinct times plus changed/unchanged/access-blocked states. Verify initial blocked, mixed success, blocked-after-success, timestamp-only and material-change cases.

### I117-4 — Medium, security: candidate file reads are not actually bounded during growth

`tools/hajin-map/server/dmzhub-plugin.mjs`, `read`: file size is checked with `lstat`, then `readFile` reads the whole file. Another local writer can grow or replace the file after the check; allocation is unbounded before JSON/tree validation. This repeats the feature116 boundary that deliberately uses a capped read, and affects GET status/draft and each collection preflight. The temporary verification read also has no bounded read or same-handle file identity validation.

Repair: use bounded reads through guarded handles and verify regular-file/link identity, size and bytes before publication; retain old valid data. Add a growth/race regression using controlled I/O or a real bounded reader test rather than merely checking an initially oversized file.

### Evidence limits

The new twelve-test source was inspected. Its sequential busy case does not cover I117-1, and source-logic tests do not substitute for actual comparison/status UI verification. The planned `tools/hajin-map/tests/dmzhub-integration-browser.mjs` did not yet exist when checked in this pass; root reports final browser/evidence work is still ongoing. This is missing evidence, not a claim of a failed browser run. No demand is made to weaken registration or bypass blocked provider pages.

## Implementation re-review — 2026-11-29

Re-read current production/test files in canonical `C:\Users\theju\Documents\coding\MW4`. Files changed during this review; earlier missing canonical-pack initialization was present in the subsequent read at status component lines220–228 and is no longer a finding.

Executed independently: `node --experimental-strip-types --test tools/hajin-map/tests/dmzhub-integration.test.mjs` — **17 passed,0 failed/skipped/cancelled**. This establishes the focused test result only; root's browser/build/live evidence remains separately owned.

- I117-1 resolved by inspected synchronous busy acquisition before preflight and release only after the owned collecting promise settles. New simultaneous-start and delayed-cleanup coverage passed.
- I117-2 resolved by current canonical pack loading and shared server/browser comparison: normalized names/declared aliases, explicit category/rarity/description differences, unknown recipe scope and canonical reader links. No fact/progress writes occur.
- I117-4 resolved for the reported unbounded-allocation defect: service reads now use capped file-handle reads, reject limit+1 growth and verify post-read size/mtime. Link/file checks remain. This is not a general proof of race-free filesystem behavior against an independently hostile local writer.
- I117-3 partially resolved: all-blocked attempts persist separately from successful sections, status distinguishes offline file receipt from live comparison and validates the feature116 offline receipt hashes. One blocking freshness issue remains below.

### I117-3 remaining — Medium: stored live comparison is reported current after bound bytes change

`DMZHubJobs.status()` returns `value.comparison` unchanged. The stored installedDigest/candidateDigest are checked during publication, but not when serving a later status or review. Independent isolated reproduction: capture identical installed/candidate snapshots and obtain `unchanged`; change the installed first marker title afterward; status still returns `unchanged`. Result: `{before:"unchanged",afterInstalledChange:"unchanged"}`. A similar edited candidate can retain the previous comparison metadata. This violates the repaired contract that changed bytes invalidate readiness even within24hours.

Repair: on serving comparison/readiness, compare stored installedDigest against the current bounded installed bytes and candidateDigest against the exact retained X01 snapshot bytes; report stale or invalidate review readiness on mismatch. Preserve the old comparison timestamp as historical evidence. Add a regression that changes installed and candidate bytes after publication; the current test named "bound to installed and draft bytes" tests only initial equality.

Verdict remains **CHANGES REQUIRED** for this residual freshness defect plus pending final browser/build/acceptance evidence. Registration remains evidence-gated; no threshold waiver or unsupported coverage claim is approved.

## Final implementation re-review — 2026-11-29

I117-3 resolved: `boundComparison` rehashes installed source bytes and the retained X01 snapshot for every status/draft read, returning stale on mismatch. The status component disables stale draft review and independently rejects a stale draft returned by the endpoint. The repaired regression changes both installed and retained candidate data after publication and checks stale on both endpoints.

Independently executed against current files:

- `node --experimental-strip-types --test tools/hajin-map/tests/dmzhub-integration.test.mjs`:17 passed,0 failed/skipped/cancelled.
- `node tools/hajin-map/tests/dmzhub-integration-browser.mjs` against the existing unified local server: passed at1360px and390px, including status, retained Hajin/X01 selection, exact source marker link, existing X01 preview without Apply, real canonical comparison link, unknown recipe scope and no horizontal overflow.

Inspected integration-owner evidence: map suite log reports296 passed,0 failed/skipped/cancelled; guide build reports2279 routes and404 output; map build completes with the existing chunk-size advisory. The root runtime rerun had no terminal summary when inspected, so its final result is not certified here. The reviewer ran the browser script, which refreshed only ignored browser captures; no production/test/owning implementation artifact was edited.

Inspected the later shared-source changes: finite source count grows by one, existing authorization fixtures retain explicit provider boundaries, DMZHub canonical collection remains guarded by the registration-required failure, and no registration threshold is weakened. The key-roster diff updates only the snapshot digest following source-key enrichment; it does not change roster marker identities/positions.

All I117-1–I117-4 findings are resolved for this reviewed code. **No remaining blocking implementation defect was found in this bounded pass.** This approves the implemented capture/status/comparison capability with its stated partial/unknown outcomes. It does not approve complete285-item pagination, complete29-Order objective details, gameplay correctness, registered Hajin placement, public redistribution, deployment, commit/merge or a claim that the full original expansion is complete. Keep the still-unmet coverage/registration work explicit in convergence and acceptance artifacts, and record the final root runtime/repository/format/budget results before closure.

## Final software-evidence closure — 2026-11-29

Confirmed the terminal root runtime log: **1271 passed,0 failed/cancelled/skipped**, duration530114.8691ms. Reviewed final `verification.md`, `analysis.md` and `tasks.md`; map296/296, map TypeScript/build, guide2279-route build and repository0-failure results are recorded with the local/uncommitted boundary. Prior independent focused17/17 and desktop/narrow browser results stand. Independently executed `npm run format:check`: exit0, all matched files use Prettier style. The recorded diff check passes; no budget increase or dropped fixture is claimed.

The conditional software-evidence verdict is **closed/PASS**. T004 registered Hajin activation and T009 full item pagination remain unchecked external acceptance work. Their explicit status avoids claiming complete fulfillment of the original expansion. This review approves the delivered bounded capability and recorded software checks, with no publication, deployment, commit or merge approval implied.
