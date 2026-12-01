# Navigation model and state

## Section/item model

Section: stable id, display label, existing overview feature ID, icon ID from local SVG system, ordered children. Item: stable id, feature ID or catalog-driven target resolver, optional aliasOf/contextualOnly metadata. Never persist display strings or raw URLs as identity. Trees are bounded (max3levels,128static feature entries plus bounded catalog children), unique/cycle-free; every feature must have coverage. Record pages are contextual children resolved through existing page owners.

Catalog Order page children: keys based on map+page ID, label includes page number and source title, destination from existing mission routing with selected pack retained. Missing source/catalog yields an explicit unavailable state with All Orders link. Expected supported sections cover Hajin1–24 and X01 1–5; do not invent missing records to fill counts.

## Preferences

Existing dmz-layout-109 version1 navigationCollapsed remains the only desktop collapse preference. Read without writing on load; preserve current malformed-storage behavior and explicit Reset. Existing dmz-navigation-v1 pins/recent keep their owner, limits and canonical IDs.

Proposed dmz-navigation-tree-v1: version1; openSections array of known stable branch IDs, max32, unique, UTF-8<=8KiB. Store only on explicit branch interaction. Unsupported branch IDs make the saved preference invalid; use usable in-memory defaults and retain the original raw storage until explicit Reset. Future branch-identity migrations need an explicit versioned decision. Invalid/oversized/malformed preference is retained until explicit Reset; session state stays usable. Failed writes retain consecutive local changes even if stale stored data remains readable. Cross-tab valid updates reconcile unchanged branches without closing a currently focused subtree or replacing an active search draft. A conflicting local dirty search/open interaction wins until completed; reset is explicit.

Ephemeral: drawerOpen, returnFocus, temporary filter, pre-filter branch state, active route ancestry and breakpoint mode. No mobile state, DOM node, private record or inventory is serialized. On initial entry reveal active ancestry without storing it; later user disclosure can close it. Clearing filter restores manual branch states. Root ID is distinct from a catalog entity ID.

## Transitions

Expanded <-> rail: same page, no re-mount/progress write; when collapsing while focus lies in hidden children, move focus to surviving root/toggle before hiding.
Desktop -> mobile: close drawer initially, keep desktop preference; visible trigger owns focus recovery. Mobile -> desktop: dismiss modal/inert state, recover focus to equivalent visible root/toggle; do not persist mobile transitions.
Drawer open/close: trap focus/inert background only while modal; Escape/Close/backdrop handled by the topmost interaction owner, not a global handler which dismisses map/editor dialogs. A successful same-page map-tool activation dismisses drawer after the activation, without clearing selected marker.
Reset navigation: an explicitly labelled action restores branch/collapse defaults only; pin/recent reset remains its existing explicit owner. Preserve the broader existing Reset layout action and its map-menu-reset/ui-layout-reset events: it also restores map panel positions/side-pane width, as docs/layout-system.md already documents. Ordinary navigation never invokes either reset. Neither reset changes profile/progress, map datasets, markers or routes.
