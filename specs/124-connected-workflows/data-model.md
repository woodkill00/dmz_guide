# Data model

Existing reference schema1 remains readable with optional `traitProgress:{version:1, unlocked:[traitId...], revealed:[{slotId,traitId}...]}`. Max4096unlocked IDs,51revealedslots; fixed slots/duplicate slots or duplicate traitId assignments across all51normal/Prestige slots rejected; ID/string/byte caps retained. Public trait identities may become unavailable later and are retained for visible resolution. Every new assignment checks current catalog's type/tree; Prestige only into Prestige reveal slots, Random Skills only into ordinary random slots. Stored observations never populate public prerequisites/costs.

Build optionally has `preset:boolean`, `purpose:Solo|Looting|Combat|X01|Custom`. Absent fields mean ordinary Custom build; no read-side mutation. Existing hash/buildRevision covers selections and rules, not display labels/preset tags. Using a preset creates an unsaved copy; Save makes a new identity through the existing path. Both fields pass export/import/whole-reference backups unchanged.

Completeness model returns missing fields, source quality and conflict flags from existing records/relations; no verification promotion. Session context remains version1 and finite allowlist of display fields/groups/scroll, excluding editors. Shared dialog controller owns dismissal/focus only, never data commit.
