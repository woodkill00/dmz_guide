# Domain-limited Hajin registration research

Date2026-11-29; FR02/FR03. R&D only, direct-path `dmz-research` helper. This report does not approve activation or modify the existing whole-image registration method. An independently reviewed ADR and implementation contract are required before adding a distinct method.

## Finding

The actual provider raster supports a **distinct, explicitly limited measured-domain candidate**. The unchanged whole-image method still fails because no genuine outer10%-of-image landmark has been established. Appearance-confidence selection can establish a central convex hull, with the exact source geometry of677/684records wholly inside it. The remaining7records must stay staged/unplaced; no tolerance, extrapolation or representative-only placement should hide an unsupported full shape.

This is raster alignment evidence, not verification that provider gameplay claims/marker locations are correct. The provider/official raster may share original map provenance; independence means held-out spatial samples excluded from estimation, not an independent game survey.

## Pinned public evidence

- Provider `.local/dmzhub117/hajin-provider-atlas.png`,4096square, SHA-256 `8a02253d99916d3bbe7bbf97fb1ae0ca3f917d18e5fbac36143545364da502d0`.
- Canonical `tools/hajin-map/public/maps/hajin/v1/background.webp`,4096square, SHA-256 `377393bf8bb36140ee97702e2ce3950acc7f62841f9bf66f9a9adc8a9f740acb`.
- Public metadata/features hashes and exact revision/tile/grid descriptors are in `research-registration.md`. The integration owner additionally captured public tile pins in ignored `.local/dmzhub117/domain/frame-pins.json`, reporting identical assembled atlas digest. That receipt is owned by the integration actor; no claim of independent tile acquisition here.
- Raw numerical/code evidence is confined to ignored `.local/dmzhub117/domain/registration-rnd-*`. No production/test/provider/manifest/asset files were changed. Tools: Python via `py`, OpenCV5.0.0/numpy, local CPU image processing; no new network collection.

## Selection without error trimming

First exploratory mutual nearest-descriptor SIFT30000features/image, both-direction ratio<0.60, produced7891candidate pairs. Hash-third holdout with least-squares fit failed RMS22.085403/max584.157646px. These failures are preserved. RANSAC inlier pruning is not a sufficient activation rule and is not used to exclude errors from the final candidate.

A subsequent appearance rule was fixed before its new fit: every mutual pair must also have NCC>=0.90 between64x64grayscale patches centered on rounded source/target keypoints. This uses pixel appearance, not a registration residual, estimated transform, target proximity or error cutoff. It retains4974pairs and rejects2917, all explicitly preserved with original coordinates and NCC. All16original gross (>16px) pairs are in the rejected evidence; their NCC spans approximately-0.1001..0.4765. This fact is observed after selection, not an extra exclusion rule. Several descriptors on the same physical texture are duplicates/correlated samples; raw pair count must not be presented as4974independent landmarks.

An uncovered northern record motivated a fixed northern lattice inspection: x768..3328 step256; y640,768,896. Every96px source patch is globally template-matched against canonical. Accept NCC>=0.90 and the next peak, excluding a96px square radius around the maximum, <=0.80. Four fixed-lattice patches pass. A separate exact source703probe at1211,790 also passes, but is explicitly diagnostic and excluded from support. The resulting support population is4978pairs. No residual-based removal is allowed after this selection. This is exploratory model design; the fresh validation below freezes its confidence criteria before evaluating a new validation lattice.

## Operational measured domain

Compute the ordinary convex hull of **all4978appearance-qualified source centers**, without coordinate padding, manual crop, fitted residual filtering or extra vertices. The domain is this closed source-space convex polygon, expressed in4096pixel coordinates. It is not an image crop and does not claim the full image or peripheral margins are calibrated. Feature acceptance requires its representative point and complete supplied geometry, including nested area geometry, inside this hull.

For Point/LineString/Polygon, check all explicit source vertices. Convexity then ensures all straight segments and polygon interiors are inside. For each Circle, require its center's minimum inward distance to the hull boundary to be at least its source radius; this tests the whole disk analytically, not a handful of sampled circumference points. This treats provider normalized radii as source-world units times4096; any different radius semantics must block conversion until documented. A nonsimilarity affine image of a circle is an ellipse, but full source-disk inclusion in a convex accepted domain remains sufficient for containment of its affine image.

The feed has630Point/22LineString/17Circle/15Polygon primary geometries, plus13Circle/1Polygon nested areas:684records,1606explicit representative/coordinate entries and30complete circles checked. Seven unique records fail full-domain inclusion:

| Source ID | Public title | Unsupported evidence |
| --- | --- | --- |
|26|unnamed|representative/Point37.440785px outside|
|360|Haneul Boat House|representative/Point27.865749px outside|
|381|Colossus Spawn|area Circle extends7.109406px outside|
|544|unnamed|representative/Point30.169724px outside|
|546|unnamed|representative/Point8.001989px outside|
|547|unnamed|representative/Point51.675221px outside|
|548|unnamed|representative/Point0.828451px outside|

Preserve these raw records, categories, source IDs, deep links and geometries. Status677eligible/7unplaced is scoped to this exact feed and hull; future captures must rerun full-shape eligibility. Small negative containment distances remain failures, including source548. No automatic snap-to-hull or error tolerance was introduced.

## Earlier buffered spatial holdout experiment (superseded for final fit)

A stronger exploratory spatial partition groups every support center into128px cells. Cell role is SHA256 of decimal `floor(x/128),floor(y/128)`, first8hex interpreted base16, modulo3:0=holdout. All remaining samples may fit only if at least96px from **every** held-out source center. This gives1385holdout samples in78cells,1392fit in169cells,2201guard-excluded-from-fitting samples. Minimum fit-to-holdout center distance96.032505px;64px patch windows therefore do not overlap across roles. No fit/holdout point is removed based on error.

Least-squares affine from the1392fit samples yields holdout RMS0.346161715/max3.746259404px. **All4978support pairs** have maximum5.314001313px under that fit, so no inaccurate pair inflates the measured hull. Guard-excluded means excluded from parameter estimation for spatial independence, not deleted from support or from all-pair validation.

Boundary band is measured from the actual convex hull, not the image or a renamed crop: nonnegative Euclidean inward distance <=0.10*min(hull-bounding-box width,height)=250.846905518px.221holdout and277fit samples lie in this band. Separate bounding-box-side counts show holdouts on left63/right43/top8/bottom49; these are diagnostic summaries, not the boundary-band definition. Some hull vertices are up to362.038672px from their nearest held-out sample, so this report does not claim uniform pointwise perimeter sampling or a proven worst-case continuum error bound.

## Conditions for a separate method

An independently reviewed ADR must explicitly distinguish `domain-limited raster correspondence` from whole-image registration. It must preserve existing global gates,8px RMS/16px max, canonical bounds and exact input/frame fingerprint checks; validate every support pair as well as untouched held-outs; bind domain vertices/selection rules/raw source identifiers and complete-geometry containment outcomes; expose partial/unplaced states; and invalidate rather than extrapolate when image bytes/descriptors/method evidence change. Hashing metadata is not a substitute for raster-byte pins.

Numerical evidence can justify proposing this method. It does not itself supply reviewer approval, a production implementation, named gameplay landmark validation or complete provider coverage. The full-image method remains blocked. The seven outside records remain unsupported under the measured hull even though their representative locations may look plausible near it.
## Fresh untouched validation and final machine contract (corrected square-window guard)

To validate the exploratory method without tuning on the preceding errors, froze a **new110location lattice** before template matching: x896..3200 step256, y768..3328 step256. Use96x96source patches, global canonical template search, NCC>=0.90 and distant second peak<=0.80 exactly as above. Fit only the existing support pairs whose source centers are at least96px from **every one of the110validation centers**, including patches later rejected for appearance confidence. The initial Euclidean-center guard produced2843fit pairs but did not guarantee square-window non-overlap at diagonal offsets. That fit is superseded by the L-infinity correction below. Validation centers are256px apart. No transform/error cutoff participates in confidence selection; all110results are preserved, including39appearance rejections and their gross or small errors.

Before final approval, review identified a flaw in the Euclidean guard: two square patches may overlap diagonally despite center Euclidean distance>=96px. Recomputed the fit with **no new point/confidence selection and no residual exclusions**. Round support centers exactly as used for their appearance patches. Require source-window center L-infinity distance `max(abs(dx),abs(dy))>=96px` from every one of all110fixed validation source centers. Additionally require target-window center L-infinity distance>=96px from every one of all71appearance-qualified validation target centers. This yields **2270fit pairs**; minimum measured source and target guards are both96.0px. Fit64px/holdout96px windows require only80px axial separation for non-overlap, and the occasional96px fixed-northern fit patch requires96px; this conservative rule covers both. Validation source patches are256px apart and their accepted targets are also distinct. The frozen lattice, appearance thresholds, all4978support pairs, measured domain and seven unsupported IDs are unchanged. Earlier Euclidean-fit metrics remain historical evidence only.

Seventy-one patches qualify on appearance. Their corrected untouched holdout RMS is **0.200893344px**, maximum **0.214754263px**. All4978support pairs, including every hull vertex and support excluded from fitting by the spatial buffer, have maximum **5.303524075px** under this final fit; none was removed after residual measurement. The3x3row-major affine map, multiplying `[sourceX,sourceY,1]`, is:

```text
[ 0.99999436054459701, -1.9243111559293005e-06, 0.1533704601246593 ]
[ -1.1051822062537342e-05, 1.0000063664361525, 0.14989799714944829 ]
[ 0, 0, 1 ]
```

The final accepted domain stays the4978support-pair hull; fresh validation does **not** expand it. Seventy qualifying holdouts are inside this domain, with RMS0.200688395/max0.213861444px. One qualifying patch center,896,3328, is4.1903px outside the hull; retain it as diagnostic validation, never as domain padding. Twenty-four qualifying inside-domain holdouts are in the exact nonnegative inward-distance boundary band defined above. Inside-domain bounding-box-side counts are left9/right1/top1/bottom7. This is measurable perimeter support, not uniformly dense validation on every hull edge; the reviewer must judge this explicit coverage limitation before accepting the distinct method.

The unchanged hull bounding box is `[727.2514038086,640]..[3235.7204589844,3479.4309082031]`. There are4300distinct support source coordinates among4978pairs; repeats remain in raw evidence and must not be misrepresented as distinct physical controls. The full677eligible/7unplaced classification remains unchanged. Source/canonical bytes, full descriptor pins, hull, support population, confidence algorithm/version and all-record full-geometry eligibility must remain bound together.

The self-contained machine contract is ignored `.local/dmzhub117/domain/registration-rnd-evidence.json`, schema `dmzhub-domain-research.v1`,1,644,622bytes, SHA-256 `e5dfd74ec10cd28fae2a71eb2d53e29824a1e1658ec261c06d1bf938a8c70ed6`. It contains:

- Source/canonical raster digests and final `transform3x3`.
- `domain.vertices`, exact boundary-band rule, confidence/selection/buffer rules.
- All4978`supportPairs` with source/target coordinates, pixel NCC, origin, exact corrected fit/support-validation role, final-fit error and source/target L-infinity window guards.
- All110`validationPatches` with source/target, NCC, second peak, confidence acceptance, final error, signed hull distance and holdout/rejected role.
- All684`geometryEligibility` entries with raw source ID/public key and exact eligibility; complete outside vertex/circle failures.
- Final metrics and hashes of raw numerical evidence and Python selection/analysis code.

Raw files preserve all7891initial mutual pairs and all2917appearance rejections. Selection implementation hashes (SHA-256):

| File under `.local/dmzhub117/domain/` | SHA-256 |
| --- | --- |
|registration-rnd-analyze.py|`dd6a72c1db5d96a1dcfbee8ce05efa2382f854f916d54c67b292ceb8ebe47b69`|
|registration-rnd-patches.py|`aa9276c22886b1e1d3a9bb456d0c2d2c18541e07ffbc5534fe00eebd799da935`|
|registration-rnd-appearance.py|`9dad1517d46fab4bc5bf2da207cc5ea74ff7120548a24251bf0abcd1215d58ec`|
|registration-rnd-spatial.py|`a6c3b81e91e6d44621a85f0045340007d7634c43267360505107e1e116be63a7`|
|registration-rnd-fresh-grid.py|`bf5c44e314287b2861c90137cd82f17bd9fb3af60c2cd85bceec763571102c93`|
|registration-rnd-linf-guard.py|`5bcee435c06cbfb7ab6d8884e5f6cfbd35a986a682a7e50ce473e225f29c8a6b`|

The machine artifact is authoritative for exact code hashes; the research prose does not claim a timestamp notarization or external preregistration proof. Scripts and raw numerical outputs are reproducible local evidence. **This remains an R&D proposal requiring independently reviewed ADR/specification and verification before any production activation.** Existing global registration remains unchanged and cannot accept this raster by image identity or a fabricated crop.

An independent numerical recheck of the final manifest explicitly tested square-window intersections using the actual rounded source/target centers and fit patch sizes (64px SIFT or96px fixed northern lattice), against96px validation patches. Overlapping fit/validation window pairs: **source0**, **target0**. All110source validation windows and all71accepted target validation windows were included in the respective checks.
