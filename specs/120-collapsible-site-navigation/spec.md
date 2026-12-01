# Feature 120: Collapsible site navigation

Created 2026-11-30. Status: implemented locally on feature/120-collapsible-site-navigation, authorized 2026-12-01. Existing119/unrelated work is preserved in the serialized recovery checkpoint; see verification.md. Active Spec Kit directory is120.

Input: keep every current function, adopt a simple DMZHub-inspired left sidebar which collapses, and give every main section subsections. Initial authorization was planning; the owner explicitly authorized implementation on2026-12-01. Publication and copying provider assets are outside this task.

## User scenarios and testing

### US1 — Find every existing workspace (P1)
A user opens Home, expands a main section, and follows a real subsection link. Home, Maps, Track, Orders, Weapons, Reference and Manage are the proposed seven roots; Search is a persistent utility. A root link and its separate disclosure button have distinct actions. Opening one branch does not close another. The feature directory remains a complete fallback.
Acceptance: every current registry feature is covered by a visible destination, contextual entry or documented canonical alias; no functionality is silently discarded. All nine X01 printer plans remain reachable. Renaming a label leaves links and bookmarks valid.

### US2 — Recover screen space (P1)
On desktop the user collapses the sidebar to an icon rail, then expands it again without losing the current page, form drafts, table scroll or map selection/camera/route. Every icon has an accessible name and a tooltip on hover or focus. Subsections require expanding the rail; no hover flyout is required. Current child and parent remain identifiable.
Acceptance: collapsed/expanded transitions on guide, Hajin, X01, Safe Run, Loot Run and editor surfaces preserve their state. Map controls stay inside the map viewport rather than joining the global sidebar.

### US3 — Use a phone, keyboard or zoom (P1)
At narrow usable widths the rail becomes a Menu button opening a labelled drawer. Closing returns the entire content width. Escape, a visible Close button and backdrop dismiss it; keyboard focus stays in the modal drawer while open and returns to the trigger on dismissal. Link activation closes the drawer after successful navigation/activation.
Acceptance: 320/390px and 200% text have usable navigation with no page-level horizontal scrolling; 400% browser zoom reflows to a usable narrow layout. Maps/data regions retain their legitimate two-dimensional scroll owners. No-JS pages retain ordinary navigable links and native disclosure fallback.

### US4 — Keep shortcuts and settings (P2)
Pins, recent pages, content-pack context, backups, theme, density and authoring entry remain available. Desktop collapse and branch choices persist without changing inventory or progression; mobile open state stays temporary. Corrupt/blocked storage leaves a session-only usable menu and does not erase old data.
Acceptance: existing navigation preferences, layout collapse, all trackers and backup flows remain compatible; precise legacy migration and dirty-state behavior follow the contract.

## Functional requirements

- FR01: One registry-derived navigation model and shared renderer across guide, map companions, standalone map development, Content Studio and weapon manager. Surface URL resolution remains with featureURL/navigationHref; no hardcoded host/port or copied route lists.
- FR02: Seven proposed labelled roots with real nested subsections and a separate Search utility. Each functional registry identity has explicit coverage, including aliases and contextual-only reader/editor pages. Unknown/unassigned feature identities fail the completeness check instead of defaulting to Maps. See navigation-inventory.json and information-architecture.md.
- FR03: Desktop expanded sidebar and collapsed icon rail; one always reachable toggle. Multiple branches can remain open. Clicking an anchor navigates; clicking its chevron only toggles. No hover-only navigation or large flyout panel.
- FR04: Active page, relevant parent branch and context-aware tab/hash have correct semantics. Reveal the current branch on initial navigation without overwriting stored choices for other branches. Search filtering temporarily reveals matches and restores pre-filter branch state when cleared; zero-results has a clear recovery action.
- FR05: Persistent desktop preference and validated branch state; preserve existing dmz-layout-109 collapse owner and dmz-navigation-v1 pins/recent owner. Mobile drawer open is never persisted. Ordinary collapse/branch/filter/drawer interactions never write inventory, profile, Order, upgrade, weapon, route or map settings. Existing explicit Reset layout retains its documented reset of map menu position/side-pane width; navigation-only reset is separately labelled and affects only branch/collapse preferences. Neither reset touches gameplay progress.
- FR06: Narrow modal drawer, keyboard/AT semantics and no-JS fallback. Use ordinary nav/list/anchor/disclosure patterns, not application menu roles. Minimum44px primary hit targets; contrast/focus/reduced-motion support in both themes. Hidden controls are not tabbable; focus is recovered before hiding its owner.
- FR07: Sidebar and content geometry derive from shared density-aware tokens, calc/clamp/minmax, safe-area and measured viewport bounds. Header/toolbars count only the space they occupy. Main has min-inline-size:0. Existing tables and item/weapon cards reflow without clipping. No document-wide overflow hiding to conceal bugs.
- FR08: Global navigation is distinct from per-page tabs and map tool/layer/detail panels. Remove duplicated global headers/overflow lists only after replacement parity. Keep useful contextual tabs, map resize/drag controls, selected marker detail, X01 floor switching and route tracking functional. No map recenter or selection clear caused by navigation sizing.
- FR09: Resize/observer/BFCache lifecycle is single-owned and cleaned up; expand/collapse does not recreate page controllers or trigger progress saves. Focused ingredient links in X01 cards retain their existing behavior.
- FR10: All existing canonical destinations, deep links, hashes, query strings and authorized local-service entry remain valid. Alias consolidation changes presentation only. Orders' Hajin pages1–24 and X01 pages1–5 retain real catalog-driven links; individual mission editing stays reachable.
- FR11: Migrate through reviewed surface slices with an explicit fallback, unchanged CSP/security boundaries and no new runtime service/dependency. Retain historical layout evidence; any CSS budget admission needs new feature-scoped review rather than increasing old caps to fit.
- FR12: Preserve all reference journeys and verify three engines, navigation coverage, responsive geometry, keyboard/focus, storage failures and zero unintended state changes. Record physical Android checks separately; emulation is not real-device proof.

## Entities and edge cases

Navigation section/item identities are stable and distinct from labels and URLs. Child items may represent canonical feature destinations, existing aliases or catalog-driven Order links. Progress remains owned by existing stores. Preferences affect presentation only.
Edge cases: alias routes and hashes; missing pack; direct detail-page loads; unknown feature IDs; no search matches; long names; several open branches; short landscape keyboard viewport; blocked/corrupt/oversized storage; cross-tab updates while focused/typing; breakpoint changes while drawer open; nested editor dialogs; map popups and pointer capture; standalone origins; unavailable author server; BFCache restore; JS failure.

## Success criteria

SC01: Every current feature identity (93 at planning capture) is accounted for with no accidental duplicate main destination; future coverage is set-based, not frozen at93.
SC02: Every visible main root and subsection remains keyboard reachable in both expanded and collapsed-to-expanded workflows; root/disclosure actions do not conflict.
SC03: No document overflow or clipped primary controls in the defined viewport/zoom matrix. Map camera/selection and unsaved editor drafts survive layout transitions.
SC04: Existing progression/quantity/camo/route and backup fixtures pass unchanged. Planner cards still show ingredient totals and secure-return cap.
SC05: No stored player-data mutation from menu-only interactions, including reload, cross-tab and failure cases. Preserve current legacy layout/pins preferences.
SC06: All named surface families pass the implementation matrix and independent design/requirements review before acceptance. No deployment or whole-repo completion inferred from a planning review.

## Out of scope

Provider data imports, account linking/auth, new trackers, redesigned content pages, game-data changes, new icons copied from DMZHub, and automatic Git publication. Existing interface functions are reorganized, not replaced with reduced substitutes.

Additional preservation detail (FR01/FR05/FR08/FR10): retain current save/verification/remote-change notices and workspace recovery controls through their existing site-tools owner, with a compact status affordance and bounded details, never a second save-state store. Registry coverage alone does not cover build-provided extension pages; the run-plan extension and generated entity/detail families require route-topology coverage and explicit parent resolution, not a default Map assignment.
