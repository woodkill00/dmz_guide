# Independent review of bounded Hajin activation

Latest verdict: **PASS for the delivered bounded Hajin activation and reviewed convergence repairs.** No unresolved implementation finding remains from this review. A1–A9 and the local activation acceptance evidence are satisfied, with677supported records/seven retained unplaced; full item pagination remains separate pending work.

Reviewer: independent requirements/contracts reviewer,2026-11-29. Read-only inspection of `registration.ts`, current activation/source contracts, source-update/manifest consumers and feature117 research. Base remains `9076eddf645a134e9b7b7b3b824a7c6bd4ea04f5`; current work is uncommitted. Only this file is reviewer-owned output. The user's new instruction explicitly requests finishing T004; it authorizes investigation/design of a bounded alternative, not fabricated calibration evidence.

Initial verdict: **pending evidence and owning-artifact revision**. `research-domain.md` was not yet present at initial inspection. Current `contracts.md` requires the existing whole-frame registration gates, so a new method must first be specified and analyzed as a deliberate contract change. Prior implementation approval does not approve this extension.

## Requirements and decision criteria

A bounded registration can be technically defensible when the provider raster differs at its periphery. It must describe the region for which correspondence is supported, not claim approval for the whole4096px frame or invent a raster crop. Preserve `registerFrame` and its tests unchanged. A separate versioned method can retain8px holdout RMS/16px maximum residual gates while replacing the applicability/coverage contract with an explicitly reviewed domain.

- [x] A1 The research binds exact source atlas/tile bytes, canonical raster bytes, map/revision/surface/floor, extent, orientation, tile layout and descriptor fingerprint. Atlas stitching identity/provenance is recorded; a metadata hash is not an image digest.
- [x] A2 The supported domain is stated quantitatively in source pixels and derived from independently observed common raster content. It is not a bounding box of the684 desired marker points or a rectangle chosen to make failed edge controls pass. Call it a support domain, not an undocumented crop.
- [x] A3 A reproducible correspondence selection rule precedes fitting/error filtering. Fit and holdout identities are disjoint; neighboring descriptors from one feature/building cannot masquerade as independent holdouts. Preserve excluded/failed candidates and explain geometric/semantic ambiguity. RANSAC inliers alone are not independent validation.
- [x] A4 Holdouts cover the supported domain's boundary and interior with explicit deterministic spatial coverage requirements. All displayed points must lie within validated interpolation support; a wide bounding box containing only central anchors does not establish coverage. Retain8px RMS and16px maximum bounds; verify transform finiteness, non-singularity, axis/orientation, canonical bounds and fit residuals. No post-hoc outlier deletion to pass.
- [x] A5 Every mapped representative point and any transformed geometry extent is checked against the approved domain. Validate LineString/Polygon vertices and Circle extent when geometry is transformed/claimed covered. An out-of-domain record remains retained but unregistered/staged and counts honestly reflect that. Never clip/clamp unsupported source positions into the domain. If only representatives are rendered, preserve raw geometry and explicit representation disclosure without claiming unsupported footprints.
- [x] A6 A new registration version binds domain, transform, controls/holdouts, exact frame/descriptor/bytes, snapshot digest, review identity/time and residual/coverage results. The source frame remains DMZHub; never copy the canonical image digest/version onto it to satisfy identity registration. Evidence changes invalidate approval, and subsequent captures revalidate their positions/domain and frame.
- [x] A7 Every actual consumer enforces that version: local provider manifest loading, server prepared-source validation/publication, current-capture selection and workspace snapshot/apply paths. No route can fall through to official-only `identityRegistration` or accept a summary RMS without bound evidence. Unknown/foreign versions fail closed; legacy providers keep existing behavior.
- [x] A8 Tasks identify owned files and meaningful red/green tests for domain boundary/outside geometry, spatially deficient or dependent controls, failed holdouts/outliers, changed raster/descriptor/snapshot, stale evidence, foreign version and server/client activation. Live684 active/41 unadvertised scope, repeat no-duplicate behavior, selectable source/categories, Show/Hide all, duplicate suppression and existing player masks/state remain verified acceptance outcomes.
- [x] A9 Spec/plan/contracts/tasks/analysis explicitly reflect the changed applicability contract, record the reviewed alternative and preserve unknown facts. Independent requirements approval precedes implementation; implementation review and actual browser/map/runtime checks follow. No public asset rights or distribution is implied.

## Limitations

These are requirements-quality criteria, not completed implementation tasks. They permit a principled alternative to whole-image registration; they do not guarantee the available raster evidence can meet it. If every displayed marker/geometry falls inside independently validated support, the domain can justify those positions without claiming unsupported peripheral accuracy. If it cannot, leave affected records unregistered and retain the blocker.

## Final preimplementation evidence and consistency review

Read revised `activation-plan.md`, `adr-domain-registration.md`, spec clarification, contracts and T010–T014 convergence tasks. The ADR's distinct limited-domain method, exact trust anchor, fixed finite provider/schema extensions and unchanged global registration make the revised applicability contract reviewable. The original Euclidean-neighborhood experiment is superseded: Euclidean separation alone does not establish disjoint square patches. Only the final source/target L∞ guards below are approved.

Independently read and hashed the final complete numerical research:1644622bytes, SHA256 `e5dfd74ec10cd28fae2a71eb2d53e29824a1e1658ec261c06d1bf938a8c70ed6`. The exact compact proof is478557bytes, SHA256 `3452d9f342753f13f861df3103da7dcbdce89c6d9009b5c5d961316d74cac883`. Independently verified that its4978support coordinates/NCC values and110validation coordinates/NCC/second-peak values match the complete evidence without omissions, its hull matches the recomputed convex hull, and all64tile URL/digest pairs match the previously hashed frame-pin receipt. The immutable projection hash is the runtime trust anchor; arbitrary submitted NCC values cannot self-approve a new proof.

Using independent Python/numpy/OpenCV calculations directly on the compact evidence, recomputed confidence admission and fit partition from rounded patch centers. All110source validation windows participate in the source guard, including confidence rejections; all71accepted target windows participate in the target guard. Both required L∞ distances are>=96px. Recomputed2270fit samples, matching every compact fit-role bit, with minimum source and target guards each96px. Least-squares fit gives all-support maximum5.3035240746px and71holdout RMS0.2008933442px/max0.2147542628px. No support or holdout was removed by error.

Recomputed70accepted inside-hull holdouts,24in the actual inward-distance boundary band, bbox-side coverage9/1/1/7 and all four quadrants. These meet the exact revised coverage predicates. One outside-hull accepted validation remains diagnostic only. The independently checked full primary+nested geometry eligibility remains677eligible and seven unsupported IDs26/360/381/544/546/547/548; the runtime must recompute eligibility for future inputs rather than trust those historical counts. Raster correspondence is not independent gameplay verification.

The proof-enforced server/client/workspace/parser integration, DMZHub-only `sourceCapture`, finite six-source admission/seven-source rejection, guarded install/rollback and negative tests are explicitly owned in the revised plan. Existing whole-image `registerFrame` and its tests remain unchanged. A1–A9 are approved at the preimplementation requirements/evidence level; T011–T014 may proceed under these exact contracts. No production implementation or its eventual tests are certified here. Any change to trust-anchor bytes, selection/partition rules, raster/frame pins, domain coverage or schema scope requires owning-artifact repair and renewed review before dependent activation.

## Independent numerical and plan review

Reviewed `activation-plan.md`, new research and the exact ignored machine evidence, with local read-only Python/numpy/OpenCV calculations. Did not execute the research scripts or collect network assets. Exact research evidence SHA256 is `f6ca50e1110f46e807e634fd044313281e9e99837c075db82e5d8decbde1dcc9`; frame-pin receipt SHA256 is `01f1978e8d10bb1af6cb2ca5380c4162e09a0786ac6eaf647dd6d4c6f5332d40`. All machine-listed raw/code evidence hashes match their local files.

Independently recomputed least-squares transform from2843 fit pairs (design matrix rank3), all4978 support residuals (maximum5.2922416136px), and71 appearance-accepted fresh holdout residuals (RMS0.2019334953px/max0.2358785705px). Minimum fit-to-any-of110-lattice-centers distance is96.00674px. The reconstructed convex hull's vertex set matches the artifact. Independently checked representative points, primary geometry and nested area geometry, including analytical complete-circle containment:677 eligible, seven ineligible IDs exactly26/360/381/544/546/547/548. These calculations agree with the research report.

The distinct method is supported in principle by actual appearance-based interpolation evidence. It is explicitly weaker in spatial scope than whole-image registration: it cannot approve peripheral positions, a physical gameplay survey or extrapolation. The fixed fresh lattice, spatial fit buffer, all-support validation, exact convex hull and retained seven unsupported shapes are defensible for the bounded capability. Named gameplay landmark independence is not implied.

At this review point the owning plan still needs two precise contracts before implementation readiness:

1. Runtime evidence trust: pin the exact independently reviewed evidence and frame-pin receipt, or validate confidence against actual raster data. Imported self-reported NCC/support fields alone cannot authorize a new transform. State how an evidence change requires independent re-review and fails closed in every consumer. Give the exact spatial coverage/buffer predicates rather than only "independently sampled boundary/interior coverage"; a fixed reviewed evidence fingerprint plus recomputation is acceptable.
2. Strict import/storage integration: explicitly name the DMZHub-only optional raw/proof fields in strict `SourceSnapshot` parsing and six-source bounds, including byte/node budgets for the1.32MB proof and icon/capture data. Preserve all other providers' existing schemas and legacy unplaced behavior. A generic schema relaxation or summary-RMS-only acceptance does not satisfy A7.

No further source collection is required by these findings. Once the owning contracts state those boundaries, the numerical evidence can clear requirements readiness; this is not yet implementation approval or a completed T004.

## Independent activation implementation review — 2026-11-29

Read current domain validator/hash/collector/installer and the shared source-contract, service, map parser, strict workspace parser and adapter integration. Production files were changing during this pass; findings require a repaired-version re-review. No local activation was performed. Only this file was edited.

Independently ran `node --experimental-strip-types --test tools/hajin-map/tests/dmzhub-activation.test.mjs`: **7 passed,0 failed/skipped/cancelled**. Passing focused tests do not cover the defects below.

### ACT-I1 — High: retained proof is not bound to the full derived workspace frame

`src/workspace/validation.ts`, DMZHub branch of `parseSnapshot`: compares sourceCapture positions and canonical image digest, but does not require the complete derived frame. Independently normalized the actual captured feed, adapted it, changed `snapshot.frame.xAxis='left'`, and `parseSnapshot(...,'dmzhub')` accepted it. Width/height, axes, origin, units/crop and coordinate identity can reinterpret the same validated numerical points. A later identity-only adapter rejecting it does not establish the promised strict import/save/restore boundary.

Require the exact canonical derived frame and supported applicability (map/version/extent/units/origin/axes/crop/digest, plus applicable floor semantics) before accepting a DMZHub native snapshot. Add negative native import/backup tests for each changed frame dimension/axis/origin/crop/version and ensure all consumers reject them before rendering or registration.

### ACT-I2 — Medium: malformed nested area can bypass full-shape validation

`src/map/dmzhub-registration.mjs`, `containsGeometry`: `if(row.area?.geometry)` skips any non-null area whose geometry is null/missing. Independently reproduced `containsGeometry({x:.5,y:.6,geometry:{type:'Point',coordinates:[.5,.6]},area:{geometry:null}},hull) === true`. An unsupported or changed nested-area contract can thus be silently ignored while its representative marker is placed.

When area is non-null, require the expected object and valid non-null geometry; reject missing/malformed area geometry. Preserve null/absent area only where the source contract defines it as no area. Test null/missing/primitive area geometry and unsupported nested geometry before activation.

### ACT-I3 — Medium: optional icon fallback swallows aggregate-budget exhaustion

`server/dmzhub-hajin.mjs`, browser `get`/icon loop in `captureHajinArtifacts`: aggregate16MiB is tested after each completed fetch; all icon errors are caught as optional fallback. After the budget is exceeded, subsequent icon iterations still fetch before checking total again. With up to100categories this permits substantially more than the approved aggregate16MiB, even though each response is capped.

Enforce the remaining aggregate allowance while streaming and reject or stop further acquisition on budget exhaustion. Distinguish that fatal resource condition from an individual unavailable icon. Verify injected multi-icon responses cannot download beyond the defined budget and that prior valid capture/head data is retained.

The exact pinned proof, recomputed affine/hull, source-coordinate retention, full-circle containment and six-source bounds otherwise follow the approved design in this bounded read. Installer error outcomes are checked before activation and use the existing explicit reserve/activate path. Final install/repeat/rollback, stale-proof consumer and live browser evidence remains pending; no activation approval is given until these findings and verification close.

## Fixed-version implementation re-review — 2026-11-29

Read the repaired pure validator, native parser, icon collector and new regression cases with production code frozen for this pass. Independently executed `node --experimental-strip-types --test tools/hajin-map/tests/dmzhub-activation.test.mjs`: **9 passed,0 failed/skipped/cancelled**.

- ACT-I1 resolved: native admission now pins the full canonical derived frame, null map-wide floor/build, capture timestamp binding and per-record floor/build. Existing generic checks bind per-record map/version to snapshot applicability. An additional independent probe mutating native record map/version was rejected with `Record applicability mismatch`; the focused frame/coordinate/proof regressions passed.
- ACT-I2 resolved: every non-null nested area must now supply valid geometry; missing/null/primitive areas fail closed. Focused malformed-area and full-circle tests passed.
- ACT-I3 resolved: aggregate bytes are accounted while streaming; fatal budget exhaustion prevents later requests and escapes optional fallback handling. The injected browser-evaluation regression passed and confirms no further icon acquisition after exhaustion. Standard streaming limit detection can receive the chunk that crosses the cap; no successful candidate is published from that condition.

The expanded transaction test starts from five retained immutable heads, stages this real reviewed provider contract, activates a synthetic sixth source through the existing transaction, preserves the other five descriptors, repeats unchanged without appending, then rejects changed registration bytes while preserving the active head. Shared map/private readers reject stripped proof and modified derived coordinates. This is meaningful synthetic contract evidence, not a claim of actual owner installation or live gameplay verification.

## Final installed activation/evidence review — 2026-11-29

Inspected `activation-verification.md`, the actual live repeat receipt, final map/runtime/build logs and current convergence code. Live repeat reports explicit activation through the existing transaction, unchanged/0added/0changed/0missing and immutable generation `14de0f2a-6f16-4619-8629-44f0a37cef81`. Current head retains684records,677mapped and seven unplaced. The initial five source descriptors are retained. Source status reads the actual digest-checked head and validates its domain proof before reporting active-domain counts.

Inspected the narrowly scoped startup-order repair (apply initial filters before refreshing summary), six-source share/default-mask support and live-owner popup retention. Retention requires an actual known imported marker still attached to the map; category/source hiding removes that owner and closes the popup. These preserve the reviewed masks and point-selection behavior without weakening import/editor protections.

Independently executed on the installed local unified service:

- `node --experimental-strip-types tools/hajin-map/tests/dmzhub-activation-browser.mjs`: **PASS1360px and390px**, including current six sources,677mapped/seven unplaced,156DMZHub matching copies hidden, initial summary agreement, Show/Hide all, individual category mask persistence, official-hidden fallback, keyboard Safe selection retained1200ms, intentional selected-category popup removal, no overflow/page errors.
- `node tools/hajin-map/tests/dmzhub-integration-browser.mjs`: **PASS1360px and390px**, covering physical marker retention, exact source links, X01 preview without Apply and canonical reference comparison.
- `npm --prefix tools/hajin-map test`: **306passed,0failed/skipped/cancelled**.
- `npm run format:check` and `git diff --check`: **PASS** (ordinary CRLF conversion notices only).

Inspected integration-owner terminal evidence: full root runtime **1271passed,0failed/skipped/cancelled**; unified map build/typecheck succeeds; guide build produces2279routes plus404. Prior browser-navigation failure is resolved through normal idempotent disclosure opening, and the later popup persistence/removal assertions now pass independently. No forced control interaction or dropped assertion is accepted as evidence.

**T004/T010–T017 bounded activation and convergence review PASS.** This approves the exact reviewed domain and supported positions, not whole-image calibration, seven unsupported shapes, independent gameplay correctness or complete item pagination. T009 remains pending. No account/private-profile access, public image distribution, deployment, commit or merge is approved or claimed. Only this reviewer file was edited; independent browser runs refreshed ignored test captures in fresh isolated contexts.

No remaining blocking implementation defect was found in this repaired bounded pass. The owner-authorized fixed local installation and final capture/repeat/browser verification may proceed without another permission request. Preserve677currently supported/7unplaced disclosure, existing layers and all private player state. Final T004 completion still requires actual installation/selection/show-hide/dedupe/deep-link/retention/narrow browser evidence and the owning build/regression checks; do not replace those with this review verdict. Public distribution, deployment and commit/merge remain outside this review.

## Installed-layer and convergence re-review — 2026-11-29

Read the later source-status installed-head checks, the two-line startup ordering repair, default visibility/public-mask six-source changes and their regression/browser assertions. Applying persisted legacy filters before refreshing the workspace correctly aligns the initial summary with actual marker suppression. Public share retains finite six-source admission and rejects a seventh; no arbitrary provider expansion is introduced. Installed status checks the current DMZHub snapshot path/digest and validates its domain proof before displaying mapped/unplaced counts. No new production code defect was identified in these changes.

Independent focused command now passes **10/10**,0 failed/skipped/cancelled, including six-source public share/mask persistence and seventh-source rejection. Inspected terminal activation logs report map306/306 and root1271/1271, both0 failed/skipped/cancelled. The actual repeat receipt reports activated/unchanged,0added/changed/missing and unchanged categories, bound to immutable DMZHub generation `14de0f2a-6f16-4619-8629-44f0a37cef81`.

An independent execution of `node --experimental-strip-types tools/hajin-map/tests/dmzhub-activation-browser.mjs` did **not** complete: at line117 `safeMask.uncheck()` timed out because the resolved Safe checkbox was not visible after toggling the discoveries group. The earlier count/Show-Hide/official-fallback assertions reached this point, but the new category-mix/popup/narrow continuation was not certified by this failed run. Repair idempotent visible navigation and rerun both viewports; do not treat this as a passing or skipped category assertion. No production fix is prescribed without a reproduced product defect.

Final evidence closure remains pending this browser rerun and updating stale owning acceptance prose that still describes Hajin activation as blocked. The bounded code approval stands; T004 completion must reflect the actual final evidence and677mapped/7retained unplaced scope.
