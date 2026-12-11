# Implementation plan: Source health and reliability

Branch: `128-source-health-reliability` · Spec: [spec.md](spec.md)

## Technical context

Existing Node 22/24 ESM static guide, owner-local HTTP server and TypeScript/Leaflet map workspace. No new runtime dependencies, accounts, storage migrations or external services. Catalog and operational source receipts retain their current ownership. Tests use temporary roots and isolated Playwright contexts. See [research](research.md), [model](data-model.md) and [contract](contracts/source-status.md).

## Constitution check

Preserve unknown game facts and source permissions; source observation is not gameplay verification. Preserve owner data, bounded parsing, same-origin guards, manual locks and staged application. Keep provenance and deterministic builds. Reviewer-owned quality criteria require independent review. All four stories have explicit tasks and tests; deferred owner testing and recovery remain parked. No constitution exception is requested.

## Architecture and delivery

1. US1: focused map runner imports the existing marker-cache and boss-counter browser journeys. Baseline, instrument focus/panel lifecycle, repair demonstrated ownership/readiness races, then ten fresh-context trials per affected engine. Add deterministic delayed-work regression rather than broad retry.
2. US2: bounded parallel final verification in scripts/catalog.mjs, retaining sequential metadata budget accounting, all path/digest/journal checks and deterministic revision. No cache or stale-input reuse. Add mutation/unsafe-path regressions, measure three identical reads before/after.
3. US3: scripts/source-status.mjs reads only allowlisted public operational metadata, with byte/count/time limits and per-domain failure isolation. GET /__source-status is owner-only; static fallback remains useful. New Manage → Source updates page uses shared shell/navigation, compact responsive cards, timestamps and nullable counts, explicit stage/scope labels and fixed review/tool links. No polling, source fetch or automatic apply. Repair six-provider validation and old reference link.
4. US4: update docs/roadmap.md and user-tasks/today.md with dated completion evidence and current work; preserve historical failure evidence and deferred tasks. Correct obsolete inline-edit guidance.

## Risks and mitigations

The original intermittent failure may not reproduce: report trials and preserve its uncertainty. Bounded concurrency may not meet measured target: tune only after measurements, retain checks, amend plan before any alternate optimization. Local receipts can be stale, malformed or absent: show unavailable/unknown independently, never zero or inferred fresh timestamps. Avoid raw identifiers and receipt text in output; known native links require registry resolution. No real browser profile is touched.

## Verification

Targeted Node domain/security tests and existing catalog negative cases; frozen-input benchmark; focused Firefox/WebKit trials, Chromium smoke and delayed route tests; responsive 320px/wide keyboard/reduced-motion/static-status UI tests. Run existing affected map suite, runtime suite, formatting and production build. Independent requirements and implementation review, analysis → artifact fixes → reanalysis and convergence evidence are required. Complete relevant failures before delivery; do not substitute retried results for repairs.

## Structure

Feature artifacts live here. Product owners: scripts/catalog.mjs, scripts/source-status.mjs, scripts/serve.mjs, scripts/build.mjs, src/ui/feature-registry.mjs, src/ui/source-updates-page.mjs, src/client/source-updates.mjs, map workspace files. Tests live in tests/runtime/source-status.test.mjs, tests/browser/source-updates.mjs and tools/hajin-map/scripts/reliability128.cjs. Evidence is summarized in validation.md; bulky private diagnostics remain ignored under .local.
