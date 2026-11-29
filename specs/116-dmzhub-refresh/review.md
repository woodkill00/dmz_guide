# Independent preimplementation review — 2026-11-29

## Final implementation reassessment

**Implementation/evidence review: PASS.** I1 is resolved: `input()` now canonically traverses each complete shared-validator-admitted snapshot before any diff. Added and removed records and unknown fields therefore receive the same nonfinite, depth and whole-input node checks. The original finding/failed regression below remain historical evidence, superseded by this reassessment.

Fixed reviewed SHA256 values: root launcher `941a9b31243c856ccc0edcc92dfc3813b1ede7f659f36eb531b21b93d5d42ba6`; reviewer module `1c7eac4965de4b4d6a14b2068c054dda4b8aaf88efe3b5dfae12bc21d2b6da83`; focused test module `0dc5c7b812d892659ffefc58e0cf0d3edff76dacab3dbb513ce3f291b57a2235`. Committed base/HEAD remains `9076eddf645a134e9b7b7b3b824a7c6bd4ea04f5`; reviewed implementation is uncommitted on feature116.

Final wording change accepted: reversing only the new message reconstructs the earlier hash. No behavior or validation changed. Inspected the offline receipt; no broad rerun was needed.

Independently reran the focused module: 25/25 PASS, zero failures/skips/cancellations, 3,234.2749ms. Coverage includes added/removed-record nonfinite data, added depth/node overflow, exact 2,000,000-byte admission and one-byte overflow rejection with prior receipts preserved. Inspected the original I1 red log showing “Missing expected rejection.” Reviewer edited no implementation or tests.

Inspected full map-suite receipt: 278/278 PASS, zero failed/skipped/cancelled. Latest live/default and offline logs report unchanged data and `applied:false`; completed three-engine browser receipts report 76/49 floors, 16 decoded overlays per floor, retained selection, masks/mobile success and zero page/asset errors. `git diff -- tools/hajin-map/src` is empty. Usage/verification correctly distinguish default metadata collection, offline review, optional nontransactional assets, manual private-workspace apply and gameplay uncertainty. No verification boundary discrepancy or additional supported standards/spec finding identified.

T005 independent implementation/evidence acceptance and T006 I1 repair are closed within FR01–FR05. Optional asset crash-atomicity, gameplay audits, physical Android/TalkBack and personal recovery remain outside this acceptance. No GitHub CI, commit, publication or merge result is claimed. Earlier open/unchecked/preimplementation observations below are historical checkpoints superseded by this final assessed state.

## Implementation review

Reviewed the new root PowerShell launcher, fixed-path reviewer and synthetic tests, plus usage documentation and updated plan, against the fixed base below. Independently executed `node --experimental-strip-types --test tools/hajin-map/tests/dmzhub-refresh.test.ts`: 21/21 passed, zero skipped/failed, including native PowerShell orchestration. Inspected the completed three-engine visual log: Chromium, Firefox and WebKit each report both floor counts 76/49, 16 decoded overlays per floor, persistent selection, masks, mobile no overflow, zero errors and asset failures. The original `.leaflet-tile` probe mismatch is a test-target correction, not a supported product defect.

Standards findings: none beyond the bounded-input implementation issue below. Fixed CLI paths, default metadata-only behavior, explicit asset opt-in, offline/no-assets conflict, preflight link checks, hash-bound receipt preparation/recheck and atomic replacement maintain the intended scope. Latest optional asset preflight independently rejected a 500,001-byte synthetic file. Source promotion remains in the existing manual private-workspace UI; no gameplay approval, public asset grant or unrelated audit resumption is inferred.

I1, MEDIUM, `tools/hajin-map/scripts/review-dmzhub-capture.mjs`, `input`/`prepareHubReview`: the plan promises depth/node/nonfinite validation including unknown properties, but `stable` runs only on compared fields. Added or removed marker records do not traverse it. Independently reproduced an isolated synthetic candidate with a newly added valid marker carrying unknown `extra:1e999`; `prepareHubReview` accepted it as changes with the added ID. A deeply nested unknown field on a new marker can similarly avoid the declared canonical traversal. Validate each complete parsed snapshot with a bounded traversal before diffing, including all added/removed records, and add meaningful regression coverage for added nonfinite/deep unknown data plus prior-receipt preservation. Keep existing input-byte, shared model and comparison checks.

Implementation acceptance: OPEN pending I1 repair and focused re-review. The existing 21 tests do not cover this added-record boundary. Reviewer used isolated synthetic temporary data only and edited no implementation/test/private source files. Existing live successful capture and full map-suite/build results remain owner-run evidence; passing checks are not a substitute for repairing the reproduced boundary.

Reviewer: `/root/delivery_review_115`, using `dmz-review`. Owning feature: `specs/116-dmzhub-refresh`, selected by `.specify/feature.json`; branch `feature/116-dmzhub-refresh`. Fixed committed base/HEAD: `9076eddf645a134e9b7b7b3b824a7c6bd4ea04f5`. Reviewed uncommitted `spec.md`, `plan.md`, `tasks.md` and `analysis.md`, plus existing collector, shared snapshot validator and X01 workbench ownership evidence. No implementation exists in this review scope. Reviewer edits only this document; no production/tests or other reviewer checklists changed.

## Standards findings

- S1, LOW, `plan.md` first paragraph: feature076 is shared icons, not the existing X01 workbench review/apply owner. Correct the reference to [feature077](../077-x01-workbench/spec.md), whose FR005 defines reviewed source updates and whose acceptance records the existing flow. Collector ownership correctly remains [feature075](../075-x01-dmzhub-coverage/spec.md).

## Spec findings

- C1, MEDIUM, FR02 and plan input/test bounds: “bounded” and “oversize” lack a numeric acceptance boundary in the artifacts. Pin the intended maximum JSON byte count for both current and candidate inputs, with boundary tests. An explicit 2,000,000-byte ceiling matches the requested <=2MB scope and existing collector JSON ceiling. Read actual UTF-8 bytes with a bounded read; regular-file and parent/symlink checks remain required.
- C2, MEDIUM, plan semantic comparison and timestamp/reorder tests: define which ordering is immaterial. Marker/category record order and object-key order may be normalized; ordered line-path points must remain material. The existing `validateHubSnapshot` requires floor array entries in floor1/floor2 order, so clarify that canonical floor order remains required, or explicitly normalize validated-unique floor IDs before that validator. Do not promise unconditional array-reorder acceptance while retaining a validator that rejects reversed floors. Preserve all non-timestamp metadata and nested geometry values in comparison.

Requirements review: PASS after bounded artifact reassessment. S1 is resolved by explicitly assigning the workbench to feature077 and shared icons to076. C1 is resolved by FR02/04 and plan limits of 2,000,000 bytes per input and 65,536 bytes per receipt, with fixed checkout paths, ancestor checks and synthetic checkout tests. C2 is resolved by explicitly ignoring object-key and marker/category record ordering while retaining ordered line points and rejecting reversed canonical floors. FR04 additionally requires checking that input bytes remain current immediately before receipt commit. No blocking requirements inconsistency remains; implementation must substantiate these contracts.

No unsupported game-data, rights or authorization blocker identified. The owner resumed only DMZHub technical setup, not map evidence/gameplay approval or other deferred audits. Existing provider access via normal headed Edge is within scope; a headless403 does not establish source outage. Reported live collection results are prior owner-run evidence, not newly executed collection by this reviewer. The finding descriptions above remain historical records of the repaired artifact state. The unchecked implementation criteria below remain unexecuted requirements, not unresolved specification findings.

## Reviewer-owned implementation acceptance criteria

- [x] Scope separates normal headed collection, offline review, local receipt and existing manual apply; default excludes asset writes and adds no service, credentials, challenge bypass or automatic promotion.
- [x] C1 pins actual file-byte limits and boundary rejection; both inputs are bounded regular non-symlink files with guarded parent paths.
- [x] C2 defines record ordering versus ordered geometry and canonical floor validation; stable-ID comparisons detect every material field and reject duplicate/foreign identities.
- [x] S1 links the correct existing collector/workbench owners.
- [x] Tests first demonstrate failure for actual review behavior: timestamp/record reordering, material geometry/icons/category/floor/revision changes, adds/removes, malformed/duplicate/unsafe/oversize inputs.
- [x] Receipt is compact/bounded, contains current/candidate hashes and actual counts/diff, writes via exclusive same-directory temporary file plus atomic replacement, and preserves prior valid receipt on each tested failure.
- [x] Actual offline CLI and root PowerShell launcher execute fixed checkout paths, propagate failures, and safely preflight dependencies; no arbitrary path or provider input becomes executable code.
- [x] Live/default and repeat evidence records actual provider outcomes and unchanged-data status; existing ignored draft/raw data is distinct from receipt and application.
- [x] Existing offline map remains usable; source maps and workbench routes pass relevant regression checks without private state restoration or unintended asset/catalog writes.

Missing/unrun implementation evidence remains unchecked. Optional legacy `-Assets` behavior is explicitly outside the default no-asset-write guarantee and cannot be called transactional without evidence. Final review must bind actual implementation paths/HEAD and independent results; this preanalysis does not certify implementation or publication.
