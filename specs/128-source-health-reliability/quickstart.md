# Validation guide

Use Node 24 and installed root/map dependencies. Select `128-source-health-reliability` with scripts/select-feature.py. Use synthetic/temp roots and new browser contexts; never clear the owner's storage.

1. Run `node --test tests/runtime/source-status.test.mjs` and affected catalog runtime tests: malformed/oversized/symlink receipts, private fields, missing domains and changed catalog input must remain safe.
2. Run `npm --prefix tools/hajin-map run test:reliability128` for isolated repeated point-editor and boss-counter journeys. Read the trial report including first failures; no retries/deadline increases.
3. Run `node tests/browser/source-updates.mjs`: owner status, unavailable/static fallback, keyboard, 320px/wide and reduced motion. Viewing must not run updates.
4. Run the catalog benchmark three times on frozen inputs before/after; same revision and validation, at least 20% lower median for the measured reader workload. Record environment and absolute timings.
5. Run affected map tests, root runtime tests, format check and production build. Read validation.md for actual results and limitations. Open `/sources/updates/` through Manage; follow existing tool/review links. No real source collection is part of this feature's tests.
