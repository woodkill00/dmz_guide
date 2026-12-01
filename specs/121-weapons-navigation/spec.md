# Feature121: Weapons directory and camo navigation

Authorized 2026-12-01 following the owner-approved live-route review. Implement locally; preserve unrelated118/119/120 work. No publication or player-data migration.

## Scenarios and requirements

- R1: Weapons root opens a searchable, class-grouped all-weapons directory with existing manual, extraction, prestige and current-camo controls. No weapon is presented as selected by default. Weapon names lead to dedicated weapon pages.
- R2: Weapons has one direct Camos subsection, without repeated Weapons, Acquisition, Weapon reference or Source updates menu entries. Root and disclosure remain distinct accessible controls.
- R3: /armory/camos/ is a real all-weapons overview: class/search filters, tiered swatches, expandable requirements, completion checkboxes and links to individual weapon pages. Existing shared mode gates and recorded source uncertainty remain unchanged.
- R4: Individual weapon pages retain acquisition, camo, attachment, build, comparison, evidence, source attribution and backup functions. Existing canonical weapon/camo/attachment deep links remain valid.
- R5: Source-update startup/CLI/recovery instructions live in repository documentation. Reader links and menus no longer advertise a maintenance page. Keep opt-in owner manager and scripts intact; old update page bookmarks resolve to Weapons.
- R6: Save using existing armory store/revision/failure owners. Completion changes synchronize on navigation/reload across overview, directory, weapon and dashboard. No inventory access or new storage schema.
- R7: All surfaces resolve links centrally, retain accepted pack/query context, keyboard access, mobile reflow and no-JS ordinary navigation. Retired bookmarks remain compatible without redirect loops.

## Boundaries

Use existing captured catalog/artwork; no new game facts, scraping or downloads. No broad card restyling, gameplay rules, storage migrations or commits. Weapons landing reuses the existing transactional controller, with no default selected-weapon panel. Compare/build/evidence/backups remain explicit hub tools. Individual page retains its existing tab names rather than speculative tab renaming.

## Acceptance

Runtime tests verify routing/menu/builded page contracts. Real browsers verify directory-first initial view, full overview roster, expandable camo requirements, completion persistence into individual page and directory, manual counter persistence, old bookmark redirects, responsive no overflow and no reader update links. Retain existing weapon workflow regression coverage and documented failures.
