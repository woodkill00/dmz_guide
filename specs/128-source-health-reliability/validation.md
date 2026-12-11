# Validation evidence — feature128

Date: 2026-12-11. Local acceptance checkpoint for branch128 based on main `2ac2db3558e4fd4f0b0ef1f9a47b64a1f1caab77`. No hosted-CI pass or merge is claimed by this local receipt; exact delivery commits and GitHub results are recorded in the pull request conversation. Windows, Node24.15.0; synthetic browser contexts and temporary roots only. Owner progress is untouched.

## Measurements

Frozen catalog revision `7e1086aac49dafc97fe006f38c6f3692a97d150e7ccffd0ca105229efec4a1ec` for all samples. Baseline reader: 15,563.636 / 16,435.958 / 17,240.543 ms. Bounded final-verification batches: 7,691.068 / 8,290.686 / 9,567.105 ms. Median improvement 49.56%. These are catalog reader measurements on this machine, not a promise about every test or environment. Full schema validation, per-file path checks, digest/inventory/journal guards and byte limits remain active. No cross-call cache, changed deadlines or removed fixtures. Raw local measurement receipt is ignored.

## Map evidence

Baseline: ten fresh contexts per scenario per affected engine (Firefox157.0/WebKit27.2), 40 original marker/boss journeys passed without retries. The original feature127 intermittent timeouts did not reproduce; their exact root causes remain unconfirmed.

A new controlled test held the actual deferred boss heading-focus callback, focused the increment button and released the callback. WebKit failed before the fix: active focus moved away from the counter. After the fix, deliberate late heading focus respects interactive controls. The test presses Enter and verifies exactly one increment. Existing quota/CAS, decrement/baseline/paused-tag and rapid-activation tests remain.

The first 60-scenario enhanced run passed, but independent review correctly found the new early worker release could consume the original post-save stale-reply scenario. It is not the final acceptance receipt. Final tests split marker-original and marker-draft scenarios and require a pending reply; the draft variant releases while editing, while the original releases after save. Final matrix is recorded below when complete.

## Intermediate checks — superseded by final acceptance below

- Map unit suite: 316 passed, zero failures; map TypeScript typecheck passed.
- Catalog plus initial source boundaries: 23 tests passed. Updated targeted source/navigation/admission checks: 20 passed, including 12 source cases and a held-I/O deadline regression.
- Source summary browser acceptance initially passed Chromium/Firefox/WebKit unavailable/static, four-domain synthetic receipt, keyboard focus, 320px/wide, reduced-motion, no writes and Chromium axe. Screenshots inspected locally. Final public-module boundary and follow-link checks are reported below.
- Intermediate production builds passed, producing 2442 independent HTML routes plus 404. Final build/format results after review repairs are below.

## Retained initial failures

- New browser test initially imported axe from an unavailable root package; corrected to the existing map dependency without installing anything.
- Refresh initially lost keyboard focus when its button was disabled. Test failed; the client now restores focus only if the user has not moved elsewhere.
- Initial full runtime run: 1414 tests, 1410 passed, four failures. Three were current navigation/admission snapshots missing the deliberate new source-summary destination; inventories/assertions now include exactly that destination and preserve every historical feature. One source-stage fixture lacked the newly required descriptor; repaired with a real-shaped descriptor plus a separate failed-provider regression. The final full runtime result is below.

## Limits and deferred work

Read-only status reflects retained receipts, not a fresh collection or gameplay verification. Missing application/review evidence and diff counts remain unknown. Map history is a partial bounded sample. TCNo upgrade import has no durable universal diff/apply receipt. No source is newly scraped by this feature. Physical Android/TalkBack, item/photo/gameplay audits, account access, offline decoder and personal recovery remain parked; recovery stays last.

## Final acceptance — 2026-12-11

- Full root runtime suite: **1418 passed, zero failed/skipped**, 294.055 seconds. This includes the final 13 source-status security/domain tests. Earlier failures are retained above and were repaired rather than retried unchanged.
- Map unit suite: **316 passed**, TypeScript typecheck passed. Existing full map engine suite passed Chromium156.0.8078.4, Firefox157.0 and WebKit27.2 with zero page errors/axe violations.
- Final focused matrix: **80/80** (ten fresh-context trials × four scenarios × Firefox/WebKit), plus **4/4 Chromium smoke**. Scenarios are original post-save stale reply, separate in-editor draft reply, complete boss counter/recovery journey and controlled delayed focus with six-provider health rendering. Original pending replies are explicitly nonempty before release. No retries or timeout increases.
- Final source-summary UI tests passed Chromium/Firefox/WebKit, including actual affected item-page navigation, fixed manager handoff through an isolated stub, pure public-module import, static fallback, 320px/wide/reduced-motion/keyboard, readonly requests and Chromium axe. Five fixed tool links remain present without JavaScript. Local screenshots retained, not committed.
- Final guide build: **2442 HTML routes plus 404**. Map production build and map typecheck passed. The pre-existing Vite large-chunk advisory remains a nonfatal optimization note; no warning threshold was changed. Final formatting and git diff whitespace checks passed.
- Independent reviewer item127_review accepted requirements and all implementation repair rounds; no actionable blocker remained. Reviewer independently ran the final 13 source tests and checked real known weapon links. Reviewer did not certify hosted CI.
- Live guide restarted at **http://127.0.0.1:4173/** with owner-local status support. Source updates, Hajin, X01 and Safe Run returned200. Real saved status showed four domains, eight item providers and six known affected weapon links. A fresh Chromium context rendered all four domains and six weapon links with zero page errors. No owner browser profile was reset or restored.

At this local acceptance checkpoint, work was implemented/tested before commit/push/merge and feature128 hosted CI had not run. The pull request conversation records subsequent delivery commits, hosted checks and merge evidence. The existing CI matrix includes source-summary acceptance and the map engine suite includes the delayed regression. Deferred tasks and the unconfirmed original intermittent editor timeout remain explicitly distinct from completed software work.

## Hosted admission repair — PR57

Initial head889c7b0 failed runtime-core UI audit on [Ubuntu](https://github.com/woodkill00/dmz_guide/actions/runs/48695710354/job/149682183806) and [Windows](https://github.com/woodkill00/dmz_guide/actions/runs/48695710354/job/149682183792): Unclassified family source-updates. Visual-navigation failed the corresponding explicit visual-family gate on Ubuntu job149682183882 and Windows job149682183794. These are retained failures, not green reruns. T015 adds explicit admission, retains unknown-family rejection, uses existing sizing tokens and budgets only the929-byte new stylesheet at1280bytes. Historical stylesheet caps and layout exceptions remain unchanged.

After family admission, a strict local visual run reproduced an automatic404 probe for the owner-only endpoint on static hosts. The client now waits for explicit Refresh status; no HTTP/console failures are filtered or ignored. Source browser tests assert zero initial probes, manual unavailable feedback and successful read/link behavior.

Repair validation: actual `npm run ui:audit` passed102features/2443routes/46stylesheets and strict layout/budget checks. Policy/source tests14passed; visual-regression runtime tests9passed (including explicit new-family coverage and retained unknown-family rejection). Source browser acceptance passed all three engines. Targeted Chromium visual check passed all10 registered profiles, including320px, enlarged text, light/dark, collapsed rail and reduced motion; no unexpected HTTP/console errors. Build/format/diff checks passed. Independent reviewer accepted the scoped and expanded repairs; hosted results for the repair head remain in the PR conversation.

## Hosted history-fixture repair

Head26757b0 passed the repaired admission checks but [map engine job149686605231](https://github.com/woodkill00/dmz_guide/actions/runs/48696948898/job/149686605231) failed all three engines waiting12seconds for health history details. The history response was mocked, but the preceding capability GET depended on the real updater being enabled. Local isolated testing with `DMZ_ENABLE_SOURCE_UPDATES=0` reproduced the same timeout after the other three focused scenarios passed. This disclosed a fixture dependency that the earlier owner-enabled local matrix did not cover.

T016 supplies both synthetic GET responses, verifies the exact synthetic token on the history request and asserts exactly one capability plus one history read after startup. Production authorization, source collection, six-provider assertions, counter/focus behavior and deadlines are unchanged. With the repair, all four focused scenarios passed in Chromium/Firefox/WebKit with updater disabled (12/12) and enabled (12/12). Independent reviewer accepted the fixture isolation and syntax check. Original hosted/local failures remain recorded; hosted delivery of this repair is tracked in the PR conversation.
