# Source-backed item pages

Status: inline editing and source refresh implemented; final delivery evidence is tracked in verification.md and acceptance.md. Supersedes the unmerged feature 126 verification desk and the intermediate separate-editor flow.

## User scenarios and acceptance

US1: Open an item and read the information already gathered from the sources. Known source descriptions, loot hints, pictures and linked uses remain available without completing a verification form.

US2: Choose Edit item on a published or saved-catalog item page, edit its recorded fields in that same page, then Save or Cancel without navigating elsewhere. Private-only items cannot target repository records. Canonical identities remain protected; related records and player progress are separate.

## Requirements

- FR001: Preserve every mapped source item and its attribution; never invent missing facts or imply that source coverage is complete game coverage.
- FR002: Expose in-page editing on both item entry points. Use schema-driven fields for all item properties, including optional fields and picture references. Keep stable identity read-only. Save in place using existing transactional save/recovery, revision checks and page-document preservation. No separate editor page is required.
- FR003: Do not ship feature 126's verification desk, evidence forms or mandatory field-check workflow.
- FR004: Preserve inventory, progression, private records, pictures, authored descriptions and existing import protections.
- FR005 (supersedes the intermediate navigation repair): An item edit click must acknowledge inline field loading immediately and retain unsaved-draft protection. Loading feedback must not imply that any content was saved. Ordinary item editing does not navigate away.
- FR006: Inline drafts survive validation, conflict and transport failures; explicit Cancel leaves repository and profile unchanged. Warn before leaving a dirty draft. Show saved facts on the same page after confirmed commit; never silently replace the player's saved catalog/profile.
- FR007: The inline repository API is opt-in on the local source server, loopback/same-origin only, token protected, size bounded and restricted to existing item identities. Static releases remain read-only. Saving source-derived loot hints must use explicit catalog overrides, preserving the captured source snapshot.
- FR008 (released weapon follow-up): Add the source-confirmed JAK12shotgun and ZLRTalonhawk melee identities to the weapon selector, individual pages and item catalog, with sourced acquisition/reference data and their published camo rows. Preserve all previous weapons and saved player progress. Accept the reviewed37-weapon roster while retaining validation support for historical35-weapon progress metadata; reject arbitrary roster drift. Do not change the reported33-weapon completionist gates or invent DMZ combat stats.

## Clarifications

- FR009 (December9 refresh): Recheck configured Hajin/X01 map sources and gathered item, upgrade, mission and weapon references. Review material differences before applying validated changes through existing source-update transactions. Preserve owner edits, private progress, duplicate suppression, coordinate/floor registrations and prior data when providers change contracts. Report source gaps and blocked checks explicitly; source freshness never certifies complete-game coverage.

The owner explicitly requests ordinary source-populated pages and editing, replacing the guided verification process. Latest clarification: all recorded item fields must be edited on the item page itself, not Content Studio. Gathered snapshots are the starting data; a new scrape, account integration and verification questionnaire are outside this change. Missing source information remains honestly absent and can be entered manually. Linked recipe/upgrade/order definitions and computed tracking counts remain owned by those records rather than duplicated as item facts.

## Success criteria

All 256 captured TroubleChute identities resolve to attributed item records. Both item entry points edit their exact published item in place; private-only records do not expose a repository target. Save updates the visible facts after confirmed commit; Cancel and failures retain safe behavior. Source and authored descriptions render without a verification prerequisite. The rebuilt local site has no feature 126 routes or navigation.
