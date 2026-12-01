# Feature122: Visual and interaction regression checks

Created2026-12-01. Branch feature/122-visual-interaction-regressions.
Input: inspect all screens after the new build, detect flashing during clicks, and verify intended links/navigation. No publication requested.

## User scenarios and requirements

P1 Stable navigation: open a page, expand a section/mobile menu, follow a link and return. No temporary full-page menu, unexpected panel closure, repeated redirect or lost catalog context.
P1 Usable screens: inspect every registered public destination and representative detail family on narrow/large screens. Identify clipping, overflow, unreadable controls and missing destinations.
P2 Review evidence: one command produces local screenshots and a machine-readable coverage/failure report; new screen families cannot silently escape coverage.

- R1 Coverage: derive canonical public guide/map targets from the feature registry and built topology families. Preserve aliases in the report; explicitly classify nonpublic/owner-service/retired targets and fail unclassified additions. Report tested/discovered denominators.
- R2 Profiles: phone320/390, tablet768, compact900, desktop1440 and wide1920; named light/dark,200% text,reduced-motion and collapsed/expanded profiles. A bounded selected matrix defined in contracts.md, not pairwise or exhaustive Cartesian coverage.
- R3 Temporal: bounded rAF geometry/visibility samples and relevant mutations around real pointer/keyboard actions. Expected panels must survive until intentional dismissal; unrelated anchors must not jump; hash actions must not navigate documents. Retain strict health checks.
- R4 First paint: reproduce delayed shell hydration and saved-theme behavior before repair. Reserve shell geometry before modules mount, without blanket hide-until-ready. Preserve native no-JS/failed-module navigation, CSP and invalid/blocked-storage fallback. Bootstrap may only read bounded theme/layout/menu view preferences defined in contracts; mounted controllers own writes. No player-profile reads or writes.
- R5 Destinations: validate same-site rendered links/fragments through existing route owners; exercise real click,back,reload and accepted-pack preservation. At most one canonical document request per deliberate navigation. Do not fetch arbitrary external links.
- R6 Evidence: build identity, exact profile/target/action, screenshots and bounded sample summaries; no private inputs/profiles/captures committed. Label synthetic map imagery. Chrome/Firefox provide pixels; WebKit keeps strict CSP/functional checks under existing no-capture policy.
- R7 Integration: quick/full commands, detector fault-injection negatives, bounded CI/artifacts, independent review and unchanged security/performance gates. No automatic golden-image approval or physical-device certification.

## Clarifications and acceptance

"All screens" means every registered public destination plus representative built route families, not every repeated record or possible saved value. Named exclusions remain visible. Fresh disposable profiles only; deferred Android/owner-data review stays deferred. The owner identified navigating to Weapons as the loading-flash example. Exercise that actual menu destination, including light/dark first-paint captures and retained card geometry across deferred progress loading.

Success:100% classification of discovered targets/families, deliberate panel-removal/jump/wrong-destination faults fail detectors, original shell reproduction passes after repair without losing fallback links, and executed counts/manual-review limitations are explicit. Discovered/eligible/excluded/attempted/passed/failed/not-run counts remain separate; excluded and not-run never count as passed. No new game facts, storage migration, scraping, broad restyle or automatic merge.

Follow-up clarified by owner: weapon names and the Weapons menu also flicker/move when already on that page. Normal exact-current Weapons/name activations must preserve the document, scroll and focused controls; modified/new-window/download/different-query/section links keep native behavior. Weapon-name entry opens the heading without an implicit Acquisition jump. Dedicated detail pages prepaint only the requested panel; public reference remains readable without JavaScript. The earlier940-cell receipt did not cover these paths; C5–C7 require focused reproduction-based repair and review.
