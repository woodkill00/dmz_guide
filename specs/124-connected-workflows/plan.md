# Implementation Plan: Connected workflows

## Technical Context
Node22/24 ESM static HTML generator; browser native controls and IndexedDB; Vite/Leaflet maps share the unified local service. Existing123implementation is a preserved dependency, not a clean main baseline. No new packages, servers, accounts or providers.

## Constitution Check
Source claims/observations are separate; no fabricated costs/routes. Existing CAS store and backup module remain authoritative. Explicit manual changes only; display state uses session storage and excludes private drafts. Native modal focus and guarded transactional dialogs preserve safety. Current test budgets stay unchanged; inherited map DOM gate remains documented. All gates pass for design; implementation needs independent review and actual evidence.

## Phase0 — Research / alternatives
Use existing field-reference workspace instead of a second trait database. Add optional versioned traitProgress and optional preset/purpose build metadata to schema1; old data remains valid, reading does not fill fields or write migrations. Existing backup exports serialize the whole validated reference module. Retain absent trait references; validate source membership only when adding new observations. Random assignment is per-workspace slot, not a game fact or per-build rule override. A known source node cannot be reassigned.

Use one informational-dialog controller on traits/collection explanation only; transactional craft/progress/delete/restore confirmations keep owner handlers. All public detail surfaces share visual bounds via shared CSS/tokens (native dialogs, weapon detail disclosures, map informational popup). Existing marker/open panel event lifecycle remains untouched.

Extend existing return-context display store instead of a general persistent form saver. Restoring must dispatch existing filter input/change events after dynamic readiness without overwriting trusted input. Directory selection, source versions and content pack identity isolate contexts.

## Phase1 — Contracts and ownership
See data-model.md and contracts/workflows.md. New pure trait-progress/comparison/completeness helpers; minimal existing state-validator/store integration. Client bridge returned by installReferenceWorkspace reuses existing save guard/CAS and retains unsaved build draft. Tree uses source node IDs plus user-observed optional assignment; all selection toggles use canonical build inputs. Saving progress never changes inventory/skin/build ownership automatically. Comparison/preset renderer and tree/path status use the same public catalog and private workspace.

Dashboard adds item-level Collect/Inspect/possible-area actions using current pack and canonical item links; Quick collect exact item query only filters outstanding demand, does not create/increase demand. Existing completion buttons remain in use. Audit filter classifies missing/conflicting/source-reported/verified separately and links exact edits; imagery status distinguishes local/public.

## Phase2 — Serial implementation
T001–T003spec/analysis; T004–T006state/model tests; T007–T009 UI integration; T010next-actions; T011dialog bounds/lifecycle; T012return context; T013audit; T014–T016three-engine/regressions/review/converge. No parallel mutable work. Read-only planning/review can run independently.

## Verification and risks
Tests cover old schema1, invalid/oversized slot observations, stale CAS, export/restore, unresolved retained IDs, manual locks, cross-pack navigation, exact Quick collect item, unknown costs and source deletion. Three engines/five widths/light-dark/200% plus wheel, repeated open/dismiss, focus, source-image fallbacks. Root/map builds refreshed only after production edits. All required runtime/audit/format checks, report existing blockers rather than raising budgets. No snapshot of owner browser data, commit or merge is implied.
