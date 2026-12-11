# Research and decisions

Date: 2026-12-11. Read-only research covered the catalog reader, map browser fixtures, source services and current roadmap. Independent research: source128_research; no collection or owner-state access.

## Performance

Three identical catalog reads on the feature baseline took 15,564 / 16,436 / 17,241 ms. Complete schema validation of the resulting packs took 162 / 175 / 197 ms. Therefore optimize bounded file I/O rather than omitting validation. Preserve ordered assembly, byte budgets, symlink checks before/after reads, final digest/inventory verification and journal guards. Independent final verification reads can run in small batches; their byte allocations must share a fixed aggregate reservation. No persistent cache: external changes are checked on every call. Compare three frozen-input samples and revisions; target 20% median improvement.

## Reliability

Feature 127 retained two original 12-second failures: Firefox point-notes after workspace-search Open item; WebKit keyboard quick boss increment. An unchanged rerun passed; this is evidence of intermittency, not a repair. Run the actual existing scenarios in fresh contexts, record focus and panel state, and add controlled delayed-work regressions. Fix only demonstrated races. Do not increase timeouts or add retries. If baseline cannot reproduce, explicitly record that limitation.

## Source metadata

Map history has six configured providers, while health-panel currently accepts only five: repair that mismatch. Map updated means staged, not applied; missing means absent from capture, not deleted. Weapon manager receipts and CODMunity monitor/proposals are separate evidence; preserve WZ scope. Item completeness receipts contain cumulative counts, not per-attempt diffs. Upgrade imports currently lack a universal durable diff receipt: unknown counts stay unknown. Never infer attempt time from publication dates or file modification times.

Use a narrow GET-only, same-origin owner-server projection with fixed input paths and bounded reads. Never return raw receipts, paths, source prose, recovery journals, secrets or player data. Missing/malformed inputs fail per domain. No collection or application occurs on reads. A static fallback shows four domains and links without pretending to have local results. Fix the obsolete reference-changes route through the feature registry. No additional providers or research downloads are required.

## Alternatives rejected

Persistent mtime caches can miss external edits; unbounded Promise.all can break memory limits; wider test deadlines/retries mask races; bundling local receipts leaks operational data; calling collectors to render status creates surprising writes. Preserve existing checks and review gates instead.
