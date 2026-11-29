# Item audit workspace
Status: implemented and locally verified. Branch:feature/114-item-audit.

Owner asks for every item and all known information, category cards, editing and controlled future updates.

FR01: list every admitted nonspoiler item, preserving catalog identity, search and category sections. Compact cards and progressive detail; no raw JSON dump.
FR02: expose known fields, unknowns, sources and owning recipes/upgrades/missions/locations; links edit the actual owning record.
FR03: use existing validated repository editor; IDs remain stable; missing editable fields can be added. No player data writes.
FR04: persist review-source/manual field policies with page documents; manual fields survive configured automated item imports, review changes require preview. No silent auto replacement.
FR05: reachable navigation, narrow/enlarged text, keyboard, save/error states and meaningful tests.

Default: review source. Manual locks never certify facts. Existing no-policy documents remain valid. No login/hosting/new permissions.


Clarification2026-11-28: owner selected **Review source changes; allow manual locks**. The existing menu identity stays **Add or edit items** at `/items/manage/`; the new `/items/audit/` route opens the same workspace without changing historical navigation contracts.
