# Workflow contracts

Trait progress pure APIs: readTraitProgress(workspace) returns defaults without writes; updateTraitProgress(workspace,catalog,{type,traitId,slotId,value}) returns cloned candidate or throws, preserving unrelated fields. Resolve layout uses explicit sourceId plus optional observation and reports unavailable IDs rather than inventing names. UI waits for validated workspace bridge, disables progress writes on recovery/foreign pack/saving and uses expected revision; failed candidate stays exportable/retryable, old valid state remains.

Tree controller receives bridge, dispatches existing build input changes only. Path highlighting means endpoints selected; no auto-selection/unlock/eligibility claim. Source-derived paths never change public prerequisites.

Informational-dialog API installInformationDialog(dialog,{closeButton,getTrigger,onClose}) exposes open/dismiss/dispose; Close/Escape/outside press+click only, no hover/focusout auto-dismiss; shared closeDialog restores focus without scroll. Transaction dialogs remain separately guarded. Pure detail-surface CSS supplies compact/viewport maximum bounds; content overflow scrolls within surface.

Dashboard Collect uses /quick-collect/?pack=<id>&item=<id>; Quick collect filters exact current outstanding row (and reports absent demand). Inspect uses dashboardItemLink; map actions use existing itemMapAreas and explicitly possible-area labels, no coordinate guess.

Context restore must be pack/version-scoped, bound all strings/groups/scroll, preserve trusted user input and use existing filter events after readiness. No numeric editor IDs allowed. Audit uses existing exact record/edit URLs; unknown public media rights and source-provided facts remain visible independently.

Duplicate policy: one observed traitId can occupy at most one reveal slot across all51ordinary/Prestige slots; no gameplay repetition assumption. Tests explicitly reject repeats in both categories. Existing preview/restore/export must retain unavailable observation IDs and unlock IDs; malformed/corrupt/future input is preserved and rejected through existing recovery guards, with CAS-stale writes blocked.
