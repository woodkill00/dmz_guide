# Collapsible site navigation

The same left sidebar is available on the guide, Hajin/X01 maps, Safe Run, Loot Run and local editing tools.

- Use the hamburger button to collapse the desktop sidebar into an icon rail or expand it. Root icons remain links; keyboard focus and hover expose their names. Search stays available on the rail.
- Expand a section using its separate arrow. Clicking the name opens its overview page. Several sections can stay open together; their choices are remembered in this browser.
- Use Find a link to temporarily reveal matching destinations. Clear it to restore your section choices. Search everything opens the existing site-wide search.
- On a narrow screen, Menu opens a drawer. Close menu, Escape or its backdrop closes it and returns focus. The mobile drawer does not change your saved desktop collapse preference.
- Orders includes the existing source-backed Hajin and X01 chapter links for the selected catalog. If its catalog cannot load, All Orders remains available. Stale responses from an earlier catalog do not replace the current selection.
- Workspace at the bottom retains save/verification status, other-tab save notices, recent/pinned work, theme, density, backups and recovery. Reset navigation changes only the navigation presentation. Reset layout additionally restores map-menu placement/width, as before; neither clears inventory/progression or map data.

Map layers, markers, source controls, route tracking and per-page views keep their existing owners. Global navigation does not replace those controls. Navigation resizing preserves a selected marker, its camera and saved workspace. Mobile sticky content uses the measured menu-bar clearance.

Preferences reuse dmz-layout-109 for desktop collapse and dmz-navigation-v1 for pins/recent. Only section choices use the new bounded dmz-navigation-tree-v1 key. Invalid storage is retained until explicit reset; blocked writes leave a usable current-session menu. These are layout preferences, not an inventory backup.

For deployment rollback, set DMZ_NAVIGATION_VARIANT=legacy when building the guide and map bundles together. The existing DMZ_UI_VARIANT=legacy override also retains its old renderer. Rebuild both bundles through the normal commands; this is not a browser query parameter. The content presentation flags were not switched as part of this feature.

Browser emulation and screenshots are not physical Android or assistive-technology certification. Existing deferred device checks remain separate user tasks.
## Weapons destinations

Weapons opens the class-grouped directory. Its Camos child opens the all-weapons camo overview. Weapon names open their dedicated workspaces; individual pages retain acquisition, camos, attachments, builds and statistics. Source-update instructions are maintained in [weapon database documentation](weapon-database.md), outside the reader menu. Old bookmarks retain compatibility destinations.
