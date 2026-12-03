# Local DMZHub artwork verification — 2026-12-02

Scope: owner-requested local artwork follow-up to FR002/FR011/FR013/FR014, tasks T031–T034. This receipt reports implementer execution, not independent checklist approval or public media rights.

## Observed coverage

| Type | Admitted entries | With source artwork | Source has no artwork |
| --- | ---: | ---: | ---: |
| Traits | 78 | 55 | 23 |
| Operators | 36 | 5 | 31 |
| Vehicles | 15 | 13 | 2 |
| Skins | 7 | 0 | 7 |
| Total | 136 | 73 | 63 |

72 unique original raster files, 758,878 bytes. One image is shared between records; storage deduplicates by SHA256. Final register has no blocked/unresolved artwork observations. Source-no-image means the observed source has a placeholder/no raster, not that an in-game image cannot exist. Four operator detail pages cover all seven admitted skins; nested bonus-trait artwork is deliberately excluded from portraits. No game identity, inventory quantity, progression, source facts or public-approved media array was changed by collection.

## Storage and display

Originals: ignored `.local/field-reference-images/`. Serving copies: ignored `tools/hajin-map/public/maps/hajin/providers/field-reference/`, using the existing bounded local map-asset reader. Metadata: `src/content/field-reference-images.json`, with exact observed source URLs/hash/MIME/bytes/dimensions. Raw raster bytes are unmodified. Public static guide builds contain zero reference raster files. Local use permission is not redistribution approval.

The collector is explicit, bounded and uses anonymous normal Edge contexts. Existing valid entries survive source failures. Source URLs are observed, never guessed; no login, challenge solving, unsafe SVG or browser-security changes. Local hydration checks loopback and unified-map readiness, reserves compact card dimensions and retains placeholders for missing/corrupt/absent local files. Detail artwork uses native aspect ratio with CSS bounds. No owner browser or storage was accessed.

## Executed checks

- `npm run reference:images -- --verify`: passed; all72 assets validated in both local directories against bytes, raster metadata and SHA256.
- Actual scoped collection completed with zero failures in final traits/skins batches. Repeat/cache observations reused downloaded artwork; final skin verification downloaded zero bytes.
- `node --test tests/runtime/reference-images.test.mjs tests/runtime/field-reference.test.mjs tests/runtime/field-reference-navigation.test.mjs tests/runtime/browser-health.test.mjs tests/runtime/unified-map-server.test.mjs`: 24 passed, zero failed.
- `node tests/browser/reference-images-run.mjs`: Chromium, Firefox and WebKit passed. Every engine decoded all73 directory images, checked 390/1440px overflow, detail artwork, missing404 and corrupt200 fallbacks, maps-disabled fallback, and no false skin portraits. No page JavaScript errors. Fresh isolated contexts/server only; no player data seeded or changed.
- `npm run build`: passed,2425 routes plus404.
- `npm run build:maps`: passed.
- `npm run ui:audit`: passed,101 features/2426 routes.
- Existing owner service4173: maps ready; direct local artworkHTTP200 and SHA256 matches register. No restart/reset.
- `npm run format:check`: passed after formatting the new unit test; its two tests were rerun and passed.
- `git diff --check`: passed. Both binary directories confirmed ignored.

Machine-local execution logs, coverage and three-engine screenshots: `.local/feature123-media/`; aggregate per-record observations: `.local/field-reference-images/coverage.json`.

## Analysis and remaining scope

Source selectors are restricted to each card's cover image; skin trait bonuses cannot become portraits. Missing media and public media approval remain distinct. No map/marker registrations, progress schemas, route identities or source facts changed. The existing browser-health optional404 allowance accepts only exact registered local imageGET URLs and retains its existing maximum count. Source constraints have not been converted to invented artwork or coverage claims.

This focused image follow-up does not claim to fix or pass the inherited historical map DOM performance gate documented in `verification.md` and `user-tasks/map-dom-performance.md`. Full repository CI/release checks were not rerun for this bounded follow-up. Public redistribution and63 unavailable source images remain outside this local collection delivery.
