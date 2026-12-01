# Plan

Node24 static guide + existing browser modules; no dependency/schema change. Prior feature120 implementation stays intact. Follow pinned lifecycle through direct-path installed skills; no extension hooks are installed.

1. Central route owner: restore Camos root destination in featureURL/canonicalWeaponHref; retain per-weapon legacy redirects and query validation. Old root #camos navigates to overview without losing query context. Root #acquisition/#reference show directory unless a valid weapon is specified.
2. Sidebar config: retain all93 feature identities via explicit canonical aliases; only Camos remains a rendered child under Weapons. Use a direct group to avoid an additional repeated heading; keep historical branch IDs valid.
3. Directory: reuse unified workspace controller and picker, but suppress default selected caption/art/card and default detail panels in emitted markup, before JS. Hub tools Compare/Builds/My evidence/Backups explicitly reveal existing panels. No selected weapon stats/camos presented on initial load or no-JS directory.
4. Overview: restore existing all-weapons renderer/controller/session, keep per-weapon camo routes as compatibility aliases. Central link rewriting must explicitly exempt the now-real overview root. Preserve existing source labels and unknown states.
5. Maintenance: route old updates page to Weapons; remove reader update links, preserve scripts and opt-in manager. Existing docs/weapon-database.md and docs/codmunity-baseline.md own maintenance directions.
6. Tests: red public render/route contracts first; scoped green runtime, actual disposable browser state round trip, current unified weapon regressions, guide/maps build, format/repository/UI audit. No blanket UI budget increase or CSS change planned. Review all current call sites and retired tests before changing fixtures.

Constitution check: local/public state separate; no facts invented; no private data touched; native navigation and current CAS owners retained. All changes bounded/reversible, no external writes.

Risk: restoring a previously redirected route also requires canonical link migration, featureURL, runtime tab resolution and old query paths to agree. Risk: existing root tests assume a selected Han86; update only tests of intentionally changed hub semantics while retaining per-weapon state assertions. Risk: dormant overview controller may expose issues; test its actual rendering and persistence before acceptance.

Delivery repair addendum R7/T15: the quantity failure is a confirmed intrinsic-width toolbar rewrap, not merely unsettled focus. Use the data disclosure's existing32rem/100% responsive maximum as stable flex-basis; preserve complete draft text and the existing save/navigation owners. Test default and deliberately wider inventory fonts with exact document/viewport row geometry. The map browser helper must await actual modern navigation/theme evaluation before leaving/reloading a page or importing workspace state, while retaining strict failed-module errors and adding bounded URL/phase/stack diagnostics. All CSS limits remain unchanged.
