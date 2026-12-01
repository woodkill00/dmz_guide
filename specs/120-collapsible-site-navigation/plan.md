# Implementation plan: collapsible site navigation

Date2026-11-30. [Specification](spec.md). Implementation authorized2026-12-01 and delivered locally on feature/120-collapsible-site-navigation using the reviewed ignored recovery checkpoint; no stash/commit/push/merge. Historical planning decisions below retain their original context.

## Technical context and constitution check

Existing static Node22/24 ESM guide and Vite/TypeScript map companion; semantic HTML/CSS, existing Playwright Chromium/Firefox/WebKit and Node/Python checks. No new framework/backend/dependency.93 registry features and all generated detail routes; guide, map/help/safe/loot/X01, Studio and manager surfaces.

Player decisions remain intact; keyboard/mobile and honest evidence are required; progress stores unchanged; only bounded navigation presentation state changes. Shared model/renderer and reversible surface rollout satisfy small-slice and measured-simplicity principles. No rights, security or data-loss exception is needed for planning. Reference visual inspection is unavailable and disclosed, not passed.

## Architecture and source owners

1. Extend navigationConfig through a typed/validated navigation tree keyed by stable section/item IDs. Keep featureURL/navigationHref canonical for surface, pack, query/hash and local service paths. New pure model validates completeness/unique parents/cycles/aliases; no catch-all Map assignment. Planning inventory is input to review, not copied route strings in production.
2. Refine renderMainNavigation into one shared sidebar renderer used by guide, Vite map injection, Studio and weapon manager. Preserve surface context and dynamic Orders page links. Render native links/disclosures for no-JS fallback; enable rail/drawer enhancement only after successful controller initialization.
3. Extend mountLayoutSystem as the single collapse/geometry owner. A small controller module may own tree branch/drawer behavior, but it cannot own a second collapse value. Retire competing modern mobile-details and old overflow behavior behind the selected presentation path; retain legacy surface fallback until parity verified.
4. Keep dmz-layout-109 navigationCollapsed shape/key and exact legacy semantics (hidden becomes rail under sidebar presentation). Keep dmz-navigation-v1 pins/recent unchanged. New bounded branch key described in data-model.md. Theme/density/reset remain their existing owners. Order catalog fetch failure keeps All Orders and audits reachable, never fabricates missing page links.
5. Use a root grid with navigation-width and minmax(0,1fr) content; preferred expanded width clamp(14rem,calc(13rem + 2vi),18rem), rail about4rem derived from shared unit and44px hit floors. Propose drawer mode below56rem or when usable content width would be insufficient; finalize via geometry fixtures, not copied reference measurements. Use logical CSS, density-aware units and calc for available blocks, safe areas and occupied top/bottom chrome. Avoid JS hardcoded pixel positioning and arbitrary calc wrappers.
6. Sidebar owns one vertical scrolling link area bounded by usable viewport; no separate scrolling subsection panels. Global sidebar is outside the map viewport, while map layer/detail/tool panels retain their existing owners inside it. Derive map popup/control bounds from actual map container, run existing map resize/invalidation without recentering, and do not dispatch close/select events from navigation.
7. Route-specific tabs remain where meaningful; remove only redundant global navigation after coverage proof. Any dismissal/reset changes layout only. Studio unsaved-change guards remain authoritative; a navigation click cannot bypass them.

## Rollout and dependency discipline

Planning lives alongside119 but production starts only from a reviewed checkpoint which contains119 or a clean isolated checkout with that required source. No stash, private capture or unrelated feature118 data enters commits. Start with pure model/coverage and guide shell, then browser interactions, map geometry adapters, Studio/manager and cleanup. Keep old renderer/presentation selectable until all surface fixtures pass. Rollback restores navigation code/config without touching user progress; obsolete branch preferences can remain inert. Do not add a permanently separate header/sidebar route model.

## Verification strategy and budgets

Use behavior-first model tests, surface-aware render/link tests, exact feature-coverage/alias checks and real browser navigation. Run existing format, repository, guide/map builds, full root runtime, map unit and affected sitewide navigation/geometry workflows. Add a focused sidebar suite to existing browser entry points, with owned server and disposable contexts.

Browser matrix: 320/390/768/1024/1440 widths; short landscape;200% text and400% browser zoom; expanded/rail/drawer; dark/light/high contrast/reduced motion; keyboard and blocked/corrupt/oversized storage; BFCache/cross-tab; active deep links and pack context. Representative journeys cover dashboard/inventory/Needed/Quick collect, upgrades/Orders edits, weapons manuals/camos, X01 printer and map pages. Preserve dirty editor form, marker detail for at least5seconds, camera/route/floor state and profile bytes on menu-only changes. Include background isolation/focus restoration and nested dialog behavior.

Keep historical109 and119 budget files/evidence unchanged. Measure baseline and candidate source CSS, DOM and interactions on identical fixtures; remove only superseded navigation rules with ownership proof. If additional CSS budget is genuinely needed, obtain an explicit120 additive admission with cap/tests; do not bypass audits or freeze new tests against a rewritten passing baseline. Target no source budget increase until measured need is reviewed. Pre-code guards are fixed in analysis.md: matched DOM ratio<=1.2, existing466ms local navigation ceiling,44px primary controls, complete identity coverage and explicit no-overflow/state-preservation matrix. Genuine400% browser zoom/physical Android may require separately recorded manual checks; viewport-equivalent automation is not that evidence.

## Artifacts

spec.md, research.md, information-architecture.md, navigation-inventory.json, data-model.md, contracts/sidebar.md, quickstart.md, tasks.md, analysis.md and reviewer-owned review.md. No shipped status or full implementation testing is inferred from these planning documents.

## Additional owner and route coverage

renderWorkspaceTools/setupSiteTools currently own save verification, remote-change notices, recovery actions, recent work and density. Adapt their presentation to a compact sidebar status/footer while retaining the same state/action owner; show details within a bounded panel/drawer, not a full-width popup. A collapsed rail still exposes status/recovery access. T011/T013 must preserve these notices and behavior.

The93-feature inventory is only registry coverage. Existing renderMainNavigation also accepts extra extension pages; run-plan is one such nonregistry page. T002/T003/T005 must compare build/site-topology route families, assign extension pages and generated item/recipe/mission/location/weapon details to existing parent sections, and test direct links. Additional routes may not disappear merely because the static registry has no ID. New generated routes use explicit owner resolution or fail a build-time coverage check; a detail record needs no artificial duplicate primary navigation link.

## Approved pre-code implementation adaptation — 2026-12-01

User authorized implementation. Serial integration in branch feature/120-collapsible-site-navigation preserves dirty119 rather than stashing or committing it. Ignored .local/navigation120/checkpoint contains exact tracked binary patch/hash, capturedHEAD and copied public untracked119/120files. No browser/private files copied. This recovery checkpoint supersedes clean-onlyT001 wording; no parallel production writes. Baseline1440fixtures captured before edits in .local/navigation120/baseline.json. Reviewer approved fixed sidebar-only CSS cap12000 with historical109/119caps preserved; new HTML stylesheetlinks avoid oldCSSimportgrowth. DOM guard: navigation-only<=350nodes default fixture plus non-navDOM<=1.2×matched baseline non-navDOM. Fully expanded Orders/pins/recent is separately measured before acceptance; no functions dropped to satisfy cap.

Map resize performance acceptance follows the independently reviewed operation-specific protocol in analysis.md. Preserve466ms for guide interactions and synchronous menu work; compare three matched map repaint samples per direction at<=1.2reference and<=2000ms. Do not reinterpret the older non-resizing-menu fixture as a canvas resize baseline.
