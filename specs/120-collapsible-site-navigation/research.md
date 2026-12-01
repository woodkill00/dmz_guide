# Research and decisions — 2026-11-30

## Reference evidence

DMZHub homepage: https://dmzhub.gg/ (retrieved via web reader). Visible source lists a Collapse control, section headings, nested 3D Printer links (Recipes, Recipe Collection, Upgrades, Crafting Calculator) and nested Weapons links. This supports the proposed compact grouped/disclosure pattern. Existing public branding/assets/code are not reused.

A fresh disposable Playwright Chromium visit was challenged by Cloudflare (title Just a moment...). Expanded/collapsed/mobile captures contain that challenge, not real navigation. Do not treat them as visual evidence, bypass the challenge, or claim reference dimensions/mobile behavior were tested. Local ignored inspection log: .local/svg118/120-reference-inspection.log. Design dimensions below are our proposals, not measurements of DMZHub.

Primary accessibility references:
- https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/ — site navigation should use ordinary links/lists/disclosures, not menu/menubar roles; test AT rather than copying illustrative code unchanged.
- https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/ — a mobile modal drawer needs contained focus, inert background, Escape and focus return.
- https://www.w3.org/WAI/WCAG22/Understanding/reflow.html — 320 CSS-pixel reflow; map/table two-dimensional exceptions belong to their regions, not page chrome.

## Existing owner evidence

- src/ui/feature-registry.mjs:93 current feature IDs, centralized labels/groups, featureURL and map/service resolution; several weapon aliases intentionally resolve to the same workspace.
- src/ui/site-navigation.mjs: shared guide/companion renderer with legacy and modern paths; modern puts most destinations in Tools / All features. Main links and old tracker tabs overlap.
- src/ui/workspace-shell.mjs: hub classification currently defaults unmatched IDs to Map; feature120 must add explicit complete ownership without changing unrelated feature semantics accidentally.
- src/client/layout-system.mjs: dmz-layout-109 collapse/reset and measured occupied header geometry; sidebar collapse must replace this one owner, not compete with it.
- src/client/navigation-menu.mjs: label patching, menu filter and catalog-built Orders links; do not leave duplicate injection loops when renderer changes.
- src/client/navigation-state.mjs and src/domain/navigation-hub.mjs: dmz-navigation-v1 pins/recent; preserve those identities and data.
- src/ui/render.mjs, studio-page.mjs, weapon-manager-page.mjs; tools/hajin-map/vite.config.mjs and src/navigation.mjs: shared shell adapters and map build integration.
- src/ui/layout-tokens.css, workspace-shell.css, compact-navigation.css, companion-navigation.css, layout-refinements.css plus map companion stylesheet: existing cascade and measurements must be consolidated at their owners.

## Decisions and alternatives

Decision: shared registry-driven sidebar, seven task roots, Search utility, explicit aliases/context coverage. Rationale: simple first scan without losing93 features. Reject copying another site's exact labels because our current functions differ.
Decision: desktop in-flow sidebar/rail; mobile modal drawer, no desktop hover flyout. Rationale: reclaim content width, predictable focus, fewer covering panels. An always-expanded sidebar loses mobile/map space; a hidden-only menu makes primary destinations hard to discover.
Decision: keep map tools contextual in map bounds. Rationale: global pages and layer/category controls have different responsibilities. Moving all POIs into the sidebar recreates clutter and threatens marker selection.
Decision: extend existing layout owner for collapse, add only separate branch preferences, reuse pin/recent owners. Reject a second independent collapse store.
Decision: implement later in recoverable checkpoint/worktree after preserving uncommitted119 in the ignored recovery snapshot. Planning artifacts can be added without branch switch, committing or stashing the owner's data. No framework rewrite or new server is needed.
Decision: use our existing SVG/icon system and shared tokens; do not copy provider art. Preferred sizes are layout proposals subject to measured fixtures and independent review.
