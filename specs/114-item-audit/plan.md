# Plan
Extend src/ui/item-maintenance.mjs and add a focused client for search/details. Keep /items/manage/ and its existing registry identity and menu label; add /items/audit/ as an alias. Reuse author compose targets and page-editor.mjs. Add optional fieldPolicies to page-document.mjs with backwards compatibility; render in editor. Enforce policy in TCNO transaction before mutation. Tests for hostile/malformed policy, missing fields, stable identity, import preservation, category/search/layout and author save.

The historical navigation contract remains unchanged: Reference → Add or edit items reaches this workspace. Do not introduce redundant registry entries for the same workspace. Narrow audit layouts reduce nested padding and require an expanded fact text column of at least220px at a320px viewport with200% text.

Delivery repair: narrow-screen arithmetic must use shared `--ui-*` variables inside calc expressions to satisfy the existing layout policy. Preserve the same fixed spatial inset at enlarged text sizes; do not expand the exception ledger or weaken width/accessibility assertions. Verify the actual UI audit as well as rendered geometry.

Delivery test-contract repair: the pre-existing all-page edit-link suite must use the new audit card semantics instead of table cells. Its assertions for reader/editor identity and private-copy separation remain; both legacy and new audit routes are tested. This is a fixture/selector migration, not removal of a user journey or an application fallback to the retired table.
