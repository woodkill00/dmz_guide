# Implementation Plan: Image-to-SVG Workshop

**Branch**: `feature/118-image-svg-workshop` | **Date**: 2026-11-30 | [Specification](spec.md)
**Status**: Proposed; planning only, no implementation or dependency admission.

## Summary and Technical Context

Extend the existing studio: inventory -> prepare -> trace/reuse -> compare/refine -> save variant -> explicit assignment. Existing vanilla JS guide, TypeScript/Vite map, Node22/24 unified server and opt-in author service remain. No new framework, cloud upload or mandatory service. Native canvas preparation and a lazy isolated worker behind a pinned engine adapter. VTracer is the preferred benchmark candidate; ImageTracerJS the comparison candidate. Inkscape is optional external cleanup; SVGO optional conservative optimization.

## Constitution Check

Improve item recognition and shared visual consistency while preserving player decisions, keyboard/mobile access, rights, provenance and original data. No account, paid tool, publication, player-state migration or capture rewrite. Quality approval does not grant distribution rights or certify game accuracy.

## Proposed Project Structure and Integration

| Boundary | Owners to extend/create | Constraint |
| --- | --- | --- |
| Asset audit | `scripts/audit-icon-assets.mjs`; current manifests/source catalogs | Read declared roots, exclude profiles/backups/screenshots/map tiles |
| Pure schema/settings | `src/domain/vector-icons.mjs`, `src/content/vector-icons.mjs` | Restricted typed document, hashes, no HTML |
| Preparation/worker | `src/client/vector-workshop/` | Lazy engine; no tracer/WASM on normal reader/map startup |
| Shared editor | `src/ui/vector-workshop.mjs` and `.css` | One component reused by Manage and existing My icons |
| Legacy map bridge | `tools/hajin-map/src/workspace/{icon-studio,icons,icon-packs}.ts` | Existing sanitized PNG storage/limits retained |
| Consumers | Existing shared item-icon resolver/card and `tools/hajin-map/src/x01/shared-icons.ts` | Explicit approved binding -> current icon -> labelled placeholder |
| Repository save | `scripts/author.mjs` and owning author contracts | Existing owner/origin/token/path boundaries, CAS and recovery |
| Verification | `tests/runtime/vector-*.test.mjs`, `tests/browser/vector-*.mjs`, existing map icon tests | Synthetic committed fixtures; real benchmark bytes ignored |

Proposed `/manage/icons/` route must be registered through current navigation/build owners; no hard-coded server origins or duplicate menu. Item Edit icon and map category Customize open the same workshop with a validated identity. T001 confirms exact current router/author/resolver contracts before changing them. Missing author service offers private save/download instead of silently launching a process.

## Phase 0 - Engine Admission

Inventory first, then benchmark both candidates on the fixed30-image set using identical prepared pixels. Record recognition at actual sizes, holes/alpha, output complexity, render time, cold/warm conversion, observed memory and package bytes. Existing vectors are controls, not conversion successes. Use fixed palettes/deterministic seeds.

Prefer VTracer only after a pinned browser-worker pixel-buffer API passes Chromium/Firefox/WebKit under existing CSP and terminates safely. Node WASM availability does not prove browser compatibility. Audit exact dependency/transitive notices. If it fails, evaluate ImageTracerJS against the same criteria. If neither passes, stop engine implementation and revise the plan; do not silently add a native installer/server, weaken quality or increase budgets. Do not ship both engines merely because both were benchmarked.

## Phase 1 - One Icon End to End

First deliver the mandatory fidelity pair: untouched native-resolution original and a lossless transparent PNG cutout with non-destructive alpha mask. Add manual erase/restore edge refinement to simple threshold/background preparation; do not promise automatic subject segmentation for every item. Preserve foreground RGB by default, with separately labelled optional decontamination for flattened edge pixels. Mask coordinates retain native source resolution; a smaller preview is not the only saved mask. Retain the original, faithful SVG and transparent cutout as the final three-version bundle, with approved faithful SVG preferred for display. Map-sized PNG is a compatibility derivative. Compare extracted textures against the in-game UI before asserting exact appearance; frames/backgrounds/shaders may be composed separately. See [original-assets.md](original-assets.md) for source feasibility and limits.

Implement validator and job protocol before accepting engine output. Preserve originals. Crop/alpha preparation -> deterministic trace -> restricted document -> validation -> optional optimization -> validation -> comparison. Recompute comparisons after edits. No upscaling claims. Offer monochrome and4/8/16-color presets; advanced controls collapse. Imported SVGs use the same restricted representation; unsupported content is reported rather than silently removed.

Layout: compact toolbar, library/results left, comparison center, collapsible settings right; stack on narrow screens with one document scroll. Use existing tokens, `calc()`, `minmax(0,1fr)`, `min-width:0` and container-aware stacking. Real-size preview strip, checkerboard/dark/light/map samples and enlarged zoom reveal halos/clipping. Palette/layer controls, undo/reset and framing are in scope; full path-node editing is not.

## Phase 2 - Durable Reuse

Map-private save still creates an existing<=256px normalized PNG under32icon/8MiB caps. Editable vectors use a separate bounded versioned project store/export. Do not append unknown fields to old map backups. Label both backup scopes and omitted original dependencies explicitly; no automatic combined-schema migration.

Repository save stages immutable derivative bytes and separate binding metadata, validates, checks source/binding revisions, previews affected consumers and commits through a journaled pointer transaction with recovery. Repeated apply is a no-op; failed save leaves active bindings intact. Preserve source snapshot/hash files. Explicit category mappings may unify Hajin/X01 artwork without changing source semantics or deduplicating markers. Source changes flag review freshness while last approved display remains.

## Phase 3 - Batches and Verification

Serial<=50-input batches, cancellation/resume, exact per-row outcomes and cached work. Cache includes source/prepared hashes, crop/settings and engine/optimizer/schema versions; aliases and rights stay separate. Bulk selection can choose reviewed rows, never auto-approve from a score.

Test [contracts](contracts/workshop.md), then run root/map units/builds/format/repository checks and affected three-engine browser flows. Inspect icons at intended sizes and compare100/500marker rendering against baseline. Independent implementation/security/visual review and actual CI are required before delivery claims. Physical Android remains a distinct owner task.

## Rollback and Limits

Owner clarification makes raster fidelity/cutout work mandatory before trace integration. T001 -> T013/T014/T015 delivers that independent slice; later required vector work needs T002/T003 engine admission. The raster slice is an incremental milestone, not completion of the full three-version feature. T007/T009/T011 cover reuse/legacy acceptance. The original independent verdict predates this clarification; obtain scoped re-review before implementation.

Disable/revert bindings to recover original display while preserving variants. Reject incompatible imports without touching old map state. No bulk conversion of every image, remote/AI conversion, arbitrary raw SVG execution, public artwork distribution or full illustration editor is included. Engine selection and performance remain unproven until T002.

## Owner Display Priority

Final ordering is original -> faithful SVG -> transparent raster, retained together. The faithful SVG is preferred for normal display after exact-role fidelity review; background removal only creates version3 and must not accidentally remove the background from version2. First deliver raster preservation/masking as infrastructure, then required vector fidelity, then bindings and batch review. A source whose SVG cannot meet fidelity/complexity constraints stays Needs vector work; use a visible original fallback without claiming the final bundle is complete. Enlarge and difference-check original versus generated vector including background; optimization must pass fidelity review again.
