# Feature Specification: Image-to-SVG Workshop

**Branch**: `feature/118-image-svg-workshop` | **Created**: 2026-11-30
**Status**: Planning; no engine installed or artwork changed.
**Input**: Build high-quality SVGs from existing images/icons; research the best conversion, editing and optimization workflow.

**Owner clarification,2026-11-30**: Every subject retains three linked versions in this order: (1) untouched original image; (2) a genuine SVG matching the original appearance, including its background, as the preferred site display asset; (3) a separate transparent raster cutout. SVG production is required for the final subject bundle, but only a reviewed matching SVG may become preferred. Original bytes remain the fidelity master. Game-file asset acquisition is a separately evaluated source option, not a promised extractor capability.

## User Scenarios & Testing

### US1 - Convert and compare one icon (P1)

Choose a registered asset or upload, prepare the subject, trace or reuse vector geometry, then compare with the original before saving.

Independent test: a transparent medical-symbol fixture becomes an editable vector; an unsuitable equipment render can stay raster. Neither changes its original.

Acceptance: previews show source/prepared/vector at16/24/32/48/64px, enlarged, on dark/light/checkerboard/map backgrounds. Existing SVGs offer reuse/cleanup first. Cancellation and newer edits prevent stale results from saving. White foreground is not automatically removed as background. Low-resolution artwork is never claimed to gain authentic detail.

Mandatory raster acceptance: preserve the original bytes and native dimensions, plus an independently editable transparency mask producing a lossless PNG cutout. Foreground RGB is unchanged by default; only alpha changes. Provide erase/restore edge correction and source-versus-cutout comparison. If the background was flattened into antialiased edge pixels, removing it may require a separately labelled color-decontaminated variant; do not claim mathematically exact foreground recovery. A source texture is not labelled a verified in-game display until its composition is compared with the actual UI.

### US2 - Refine, save and reuse a variant (P1)

Adjust palette/layer visibility, smoothness, framing, rotation, padding and alignment. Save a copy and explicitly select affected item/category consumers.

Independent test: apply a reviewed safe-category variant to Hajin/X01, preview affected consumers, then roll back without altering source POIs or player progress.

Acceptance: SVG/PNG downloads retain lineage; save and apply are separate actions. Original, source-colored, monochrome and map-framed variants remain distinct. Old PNG icons, generated recipes and portable backups keep their current behavior and limits. Missing derivatives fall back to current artwork.

### US3 - Review a collection (P2)

Filter assets needing attention, process a bounded batch and review results in a compact gallery.

Independent test:50inputs including duplicates/missing/failing files yield exactly50outcomes; resume preserves completed drafts and applies nothing automatically.

Acceptance: identical bytes/settings reuse work without merging item/provider identities or permissions. Changed sources require re-review and never overwrite approved display. Statuses: original vector, ready to trace, draft, approved, needs cleanup, needs vector work, keep raster, missing source. Keep raster is a fallback disposition and does not complete a subject whose required faithful SVG is pending. Counts describe selected scope, not complete-game coverage.

### Edge cases

Thin lines/holes; semitransparent halos; white-on-white art; unsupported gradients/text; embedded raster SVGs; malformed/animated/huge inputs; malicious XML; missing originals; worker crash; quota; concurrent edits; source drift; interrupted repository writes; repeated apply; old backups/app versions.

## Requirements

- **FR01** Inventory declared local sources, provenance, rights, availability, dimensions and exact-byte duplicates; no arbitrary remote fetching or private-directory indexing.
- **FR02** Preserve originals and deterministic crop/alpha/palette/threshold/simplification settings; background removal requires explicit preview.
- **FR03** Produce real vector geometry; never claim a renamed raster or SVG-embedded image is vectorized. Reuse suitable existing vectors.
- **FR04** Provide reversible refinement, undo/reset/save-copy and accepted external-vector round trips. Full freehand/node editing is deferred.
- **FR05** Provide real-size comparisons, zoom, complexity/byte counts, clipping/transparency warnings and explicit quality review. Scores never auto-approve.
- **FR06** Keep conversion local, bounded, cancellable and isolated; late or failed work cannot replace approved assets.
- **FR07** Use stable references, exact affected-consumer previews, explicit assignment rollback and source-change review. No marker geometry, item identity, inventory or progression changes.
- **FR08** Separate private project save, download and explicit owner-local repository save. Validate conflicts, provenance and recovery; no automatic Git/publication action.
- **FR09** Validate imports/generated/optimized output before preview and every save/restore; exclude executable markup, remote resources and embedded raster.
- **FR10** Preserve raster fallback and legacy icons/backups; local-only originals and derivatives remain excluded from public builds.
- **FR11** Compact keyboard/touch controls, labelled states, progressive settings and one page scroll; no horizontal overflow at360px or200%zoom.
- **FR12** Bounded resumable batches, exact row outcomes, deterministic cache and idempotent apply; no automatic mass replacement or fuzzy identity merging.
- **FR13** Keep all three required variants: untouched original, reviewed matching SVG preferred for display, and transparent raster cutout with editable mask. Record native dimensions and whether appearance was actually compared with the game. Do not replace the fidelity master with a trace, redraw or upscaled image.

## Key Entities

SourceAsset, PreparedSource, TraceSettings, VectorDocument, VectorVariant, ReviewDecision, Binding and ConversionJob; see [data-model.md](data-model.md).

## Success Criteria

- **SC01** Every accepted SVG passes the restricted vector format; raster references/cutouts/masks pass their own signature, dimensions, alpha and byte-limit validation. All derivatives retain lineage and reversible assignments; malformed inputs never replace approved artwork.
- **SC02** Review a fixed30-image set:10flat/line symbols,10limited-color icons,5textured renders and5difficult low-resolution/background cases. All10simple fixtures retain defining holes/lines at intended sizes; at least8of10limited-color fixtures pass all four predeclared quality criteria in the contract. Every other result has an explicit keep-raster/redraw decision, not a false success. Freeze fixture annotations before comparing engines; no post-result substitutions.
- **SC03** On a documented desktop, eligible<=512px warm conversions have p95<=2s; cancel releases the owned worker within250ms; hard job deadline20s. Cold load/memory are separately recorded. These are proposed targets, not measurements.
- **SC04** A50-input batch has50outcomes, resumes safely and preserves100%of aliases. No binding changes without approval/apply.
- **SC05** Affected three-engine,360/390/768/1360px,200%zoom, keyboard, storage/recovery and existing icon tests pass with actual visual inspection. Physical Android is a separate owner task.
- **SC06** Every approved subject retains its untouched source hash and a lossless cutout/mask. On synthetic foreground fixtures, RGB stays bit-identical wherever only alpha was edited. Native-resolution export is not silently reduced to the256px map compatibility image. The final subject bundle requires its reviewed matching SVG; a failed or unsuitable trace remains Needs vector work and uses a clearly disclosed original-image display fallback until resolved. Unavailable original dependencies and unverified in-game composition remain explicit.

## Assumptions and Clarifications

Extend feature025, not a second unrelated studio. Local owner operation first; shared-public authorization is future work. Collection permission does not change distribution classification. Do not automatically convert map tiles, screenshots, camo textures or photorealistic renders. A simplified redraw is not labelled an exact game original. No unanswered user preference blocks planning; engine adoption requires the benchmark gate in the plan.

## Preferred SVG Clarification

The owner selects version2 (SVG) for normal site use. Match the complete original appearance; monochrome, simplified or background-free SVGs may be additional variants but cannot silently replace the faithful SVG. Compare both full source and actual display sizes using side-by-side and difference overlay; record residual differences and original color/profile handling. Do not describe a recognizable approximation as identical or wrap a bitmap in SVG to claim genuine vector geometry. Arbitrary raster artwork cannot be guaranteed mathematically identical under the fixed vector budgets. Failed fidelity/complexity review leaves SVG status Needs vector work, retains all existing versions and exposes the original fallback explicitly; no automatic approval or budget relaxation.
