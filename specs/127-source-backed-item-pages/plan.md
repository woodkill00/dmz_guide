# Implementation plan

## December 9 refresh (FR009)

Check configured map collectors and gathered item/upgrade/mission/weapon feeds. Review changes before applying through existing hash/revision writers and source-update activation. Preserve owner facts, player storage, source attribution and floor registrations. Treat directory summaries as partial references; never replace detailed records with them. Repair only reproduced publisher-heading and display-overzoom contract changes, retaining unknown-input rejection and tile fingerprints. Validate data, repeat marker comparisons, rebuild and test in isolated browsers. Record unavailable optional services and source coverage separately from passing checks.

## Released weapon visibility follow-up

The December source check identified JAK12andZLRTalonhawk but did not import them. Add exactly those two identities to the existing acquisition/intelligence/camo catalogs and canonical weapon items, using the official December1Season1Reloaded announcement and published CODCentral guides (updatedDecember6). Capture new-only swatches into the existing ignored local cache. Keep old weapon and camo records unchanged. Apply joined public records with the existing repository transaction writer and expected hashes, preserving owner facts and page documents. Extend exact roster checks to the reviewed37 identities and permit historical35-entry progress metadata; do not use an unbounded roster or alter class/33-weapon progression requirements. Existing saved ownership/extractions/camos stay in player storage. Run schema/domain/browser checks and rebuild the current local site. Unknown weapon artwork or damage remains an explicit missing value.

## Owner's inline-edit revision

Replace ordinary edit navigation with an in-page panel. Reuse createGuidedEditor against the item schema and the existing page-editor transaction store. Add a bounded local-only HTTP adapter enabled explicitly by npm run local (--item-editing); ordinary static serving has no write API. Read returns an exact existing item, supporting pack/schema and an edit token. Save previews and commits the exact record using the original repository/page revisions and existing page document, preserving layout and source policies. Reject stable-ID or target changes and any attempt to write other groups. Existing journal/CAS and unresolved-operation recovery stay authoritative.

Add optional lootSources to item records so source-derived loot hints can be overridden without mutating captured provider snapshots. Render overrides for both mapped and unmapped items. The client updates the item's factual sections from the confirmed saved record in place; no player state or stored catalog is replaced. Cancel/dirty departure and errors preserve safe behavior. Schema-driven picture references are editable; this does not fetch arbitrary pictures or invent media rights. Unrelated linked record definitions are edited through their own pages.

Reuse the existing catalog, source snapshots, item rendering, Content Studio and repository writer. No new storage, permissions or migration. Feature 126 remains preserved on its separate draft branch and is excluded from this branch based on main.

Make the recorded-facts action primary for items, with page composition secondary. Use the same rendering helper from saved-catalog pages, passing the already identity-checked repository target. Retain private-copy editing separately. Preserve current actions for other record types.

Validate source mapping and source text rendering, exact edit targets, private-only exclusion, authored-text precedence and existing page-edit/save contracts. Rebuild guide/maps and restart the opt-in author service from this branch so the running site does not retain feature 126 code. Never use the owner's profile as test data.

Risk: a saved catalog is a snapshot; repository saves still require rebuild/reload and any existing explicit catalog update. This change must not silently replace saved player data. Provider snapshots remain attribution, while editable catalog facts and page content retain their existing ownership boundaries.
