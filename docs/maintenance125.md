# Maintenance and release readiness

Feature125 keeps the public guide static and local player records separate. No public launch, account linking or server authentication is implemented here.

## Measured CI baseline

Read-only GitHub metadata for [quality run318](https://github.com/woodkill00/dmz_guide/actions/runs/47090736358), main57a623b, records these wall-clock seconds: Ubuntu core365, Windows core692, Ubuntu browser1239, Windows browser1725, Ubuntu Studio552, Windows Studio1038, field-reference Chromium89/Firefox113/WebKit153. The combined Firefox/WebKit job took2812seconds: clean root install2, map install1, build15, map build3, browser provisioning37, measured-scale101, contributor41, engine smoke1544 and Studio1022. Setup/artifact overhead explains the remainder. These are one run's observations, not promised performance.

That combined job is now two isolated Firefox/WebKit matrix jobs. Each retains its four sequential suites; the old “Firefox and WebKit smoke (Ubuntu)” check is a fail-closed aggregate. Windows/Ubuntu Node22, Ubuntu Node24, map Node22/24 and focus jobs remain. Workflow/ref cancellation now applies consistently. Explicit setup-node npm caches hash root/map lockfiles and retain clean installs; mutable node_modules, dist, private state and release output are never cached. [setup-node cache guidance](https://github.com/actions/setup-node/blob/main/docs/advanced-usage.md#caching-packages-data) and [GitHub concurrency guidance](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency) describe the mechanisms.

Post-change hosted timing remains unmeasured until this branch is published and CI runs. No claim of remote green checks or faster measured delivery follows from local contract tests. Build artifact reuse is deferred: clean packaging and reproducibility stay independent checks. Route captures wait for owner readiness, fonts and completed non-lazy images instead of arbitrary sleeps; broken optional art remains a declared fallback rather than verified artwork.

## Dependency ownership and cadence

The repository maintainer owns root package-lock.json, Node22/24 support and Playwright1.58.2. The map maintainer owns tools/hajin-map/package-lock.json, Leaflet1.9.4, TypeScript5.9.3, Vite7.3.7 and map Playwright1.64.1. These versions describe the current lockfiles, not claims that they are newest. Review advisories and supported engines monthly and before a release, using npm audit plus upstream security/release notices. Record unavailable checks. Do not print credentials or use npm audit fix blindly.

Update one bounded dependency group on a reviewed branch, retain lockfile pins and run its owner tests plus shared browser/build/package contracts. Browser downloads belong to their matching Playwright version; root and map browser caches are not interchangeable. Review action commit pins and downloaded artifact trust separately. Roll back through a normal reviewed revert, regenerate the lockfile with its supported Node/npm toolchain, rebuild and reverify; never reset player browser storage as part of a dependency rollback.

## Windows runtime scheduling

Hosted Windows runtime fixtures missed existing probe/cleanup bounds in the four-worker run. The Windows core job therefore runs the complete unchanged test glob with one worker; Linux and the local npm command retain four. Individual startup/request/cleanup deadlines and the45-minute job cap are unchanged. This is scheduling isolation, not reduced coverage or a measured speed improvement; hosted results remain the acceptance gate.

## Future public-host acceptance

Before deployment, name a host and verify HTTPS, same-origin route/status handling, cache invalidation, static asset availability and content security headers against actual output. Test CSP, nosniff, referrer policy and permissions policy without breaking workers, local imports, inert media or account-free reading. Inventory every distributable asset's permission/attribution, exclude private backups and owner screenshots, and require the existing clean release/package verification. These are prospective gates, not claims that headers or a host are configured.

Before enabling shared edits, implement authenticated owner roles, authorization on every write, CSRF/session protections, rate/size limits, moderation, audit/export/rollback and deletion retention rules. Browser-local progress needs an explicit sync/conflict/privacy design before any upload. Verify backup recovery in the separately deferred owner exercise; software fixtures do not certify a real restore. Physical Android/TalkBack, item/image review and game-fact verification remain in their user task lists.
