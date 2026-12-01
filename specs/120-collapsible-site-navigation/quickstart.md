# Running and checking feature120

Implemented locally on feature/120-collapsible-site-navigation. No commit/push/merge performed for this feature.

1. Run npm run local with the existing installed dependencies. Open http://127.0.0.1:4173/; guide and maps share that origin.
2. Use the hamburger to expand/collapse the rail; open multiple section arrows, filter destinations, clear the filter and inspect the active page. Workspace retains theme/density/save status/backups and distinct navigation/layout resets.
3. At390px use Menu, keyboard Tab/ShiftTab, Escape or Close menu. Keep a map marker/route selected while opening/closing navigation. Verify sticky headings stay below the mobile bar.
4. Run npm run build followed by npm run build:maps after source edits. Build freshness deliberately rejects stale map assets; do not bypass that check. Avoid editing build inputs during generation.
5. Run npm run test:sidebar for owned-server Chromium/Firefox/WebKit checks. Existing npm run test:x01:runs and npm run test:tracker cover affected planner and quantity/progression journeys. All contexts are disposable; owner data is not a test fixture.
6. Run npm run format:check, node scripts/check-python.mjs, npm run ui:audit, npm test and npm run map:test according to affected scope. Test outcomes and exact revision limits belong in verification.md.
7. The navigation-specific CSS/DOM and map-repaint protocols are recorded in analysis.md and the reviewer-owned implementation-review.md. Do not raise historical limits or treat desktop timing as an Android guarantee.
8. For a build fallback, use DMZ_NAVIGATION_VARIANT=legacy and rebuild both guide/maps; the existing DMZ_UI_VARIANT=legacy override also retains its old renderer. No player-state migration is required.
9. Physical Android, assistive technology and genuine400% browser-zoom checks remain separately deferred in user-tasks/android-testing.md.320px viewport reflow and200% text emulation do not certify those checks.
