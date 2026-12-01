# Local verification

Build serially with `npm run build` and `npm run build:maps`; use `npm run local` for the unified reader, preserving its existing origin for saved progress.

Open `/armory/` for the directory and `/armory/camos/` for all catalogued weapon camos. Weapon names open `/armory/ID/`; details expose the existing acquisition/camo/attachment/build/stat panels. Updates are documented in `docs/weapon-database.md` and `docs/codmunity-baseline.md`; owner scripts and manager are opt-in.

Run the scoped browser runner with `node tests/browser/weapons-directory-run.mjs`. It owns a disposable server and browser contexts, checks all three engines, and runs current unified/public armory regressions in Chromium. It does not access the owner's browser profile. Runtime assertions are in `tests/runtime/weapons-directory.test.mjs` alongside existing weapon/nav suites. Actual evidence belongs in verification.md; these instructions are not a passing receipt.
