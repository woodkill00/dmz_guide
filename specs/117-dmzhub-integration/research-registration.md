# Hajin DMZHub registration research

Date: 2026-11-29. Scope: FR02/FR03, public provider metadata/features and the existing official marker capture only. Direct-path use of `.agents/skills/dmz-research/SKILL.md`; no network collection, account/private-state access, production/test/provider/manifest/asset changes, or threshold changes. The research file is the only authored artifact.

## Verdict

**Registration is blocked on the present evidence under the existing gates.** Six semantically matched compounds support a near-identity affine candidate with an independent, identity-selected holdout RMS of 4.598002px and maximum 6.261981px. They do not satisfy the required held-out image-edge coverage. No one of the 684 source representative points can satisfy that full-image edge requirement. A metadata grid rectangle is not sufficient evidence to redefine the image crop. The metadata also does not supply a digest of the actual provider raster bytes. Do not assign the canonical image digest, fabricate edge landmarks, register by identity, or describe this candidate as approved.

## Inputs and applicability

Read only these public raw captures under `.local`: `.local/dmzhub117/hajin-metadata.json` and `.local/dmzhub117/hajin-features.json`. Comparison: `tools/hajin-map/public/maps/hajin/official/markers.json`, capturedAt `2026-10-25T18:41:00.744Z`, upstream `https://www.callofduty.com/guides/modernwarfare4/dmz-maps/hajin`. Provider metadata reports map update `2026-11-27T13:18:27Z`; that is not an independently verified gameplay timestamp or local capture time.

SHA-256 of exact files:

| Input | SHA-256 |
| --- | --- |
| DMZHub metadata | `484e17f2bfe807c926b82a55895ee420ebd8fb6f1ac5071850f8a3179020101a` |
| DMZHub features | `82010ccfdaafa78417b413274ae982fe0699719c98ea89d717b91444f9339959` |
| Official markers | `5f92ecee20f76f70705c0d95d727944c1bc990995e75597bf3ec7eb572f7a414` |

Metadata: revision/default surface `hajin_v1`, surface `ground`, floor null; tile-set ID3/key `hajin_dmz_wm_4k_v2`, schema `dmzhub.tiles.v1`, 4096x4096 image, XYZ WebP tiles, tile size512, zoom0–3. The grid has10 columns/10rows, normalized frame `{x:0.167,y:0.167,width:0.665,height:0.667}`, all extension flags false. Metadata advertises47 categories; active feed has684 records and `truncated:false`. Counts across all metadata IDs total725; the41 outside advertised categories are a separate scope, not missing active markers.

## Deterministic named candidate

Rule fixed by semantic identity: take **every** source category12 compound and uniquely match the normalized name to official `dmz_compound`. Normalize case and non-alphanumeric separators only. Each compound name is unique in both populations. No nearest-coordinate matching, guessed aliases, unnamed points or residual-based exclusion. Sort by name and alternate: Alpha/Charlie/Echo fit; Bravo/Delta/Foxtrot hold out. All six records are retained. Convert normalized source and official x/y to pixels by multiplying4096.

| Name | Source ID | Official ID | Source pixels x,y | Official pixels x,y | Identity error px | Role |
| --- | --- | --- | --- | --- | --- | --- |
| Alpha |99|6043|1909.96250624,2858.32560640|1911,2865|6.754548|fit|
| Bravo |98|6044|2118.02787840,3022.36311552|2120,3022|2.005272|holdout|
| Charlie |95|6045|1680.12140544,2098.68050432|1679,2106|7.404902|fit|
| Delta |96|6046|2787.09272576,2170.22267392|2786,2174|3.932206|holdout|
| Echo |97|6047|2542.66761216,2850.91770368|2544,2855|4.294229|fit|
| Foxtrot |94|6042|1104.50896896,1991.65779968|1107,1999|7.753266|holdout|

Independent three-point affine calculation, transform array in existing `[a,b,c,d,e,f]` order:

```text
[1.0004975966261067, 0.002691429245187407, -7.605878268428238,
 -0.004092294877501436, 1.0003889651610127, 13.378734300785224]
```

Holdout errors: Bravo6.261980703, Delta1.196870204, Foxtrot4.772835038px; RMS4.598001555/max6.261980703. This establishes a mathematical candidate, not a registration. Exactly three fit points interpolate their targets and cannot alone prove accuracy. Holdout independence here means distinct named source records excluded from fitting; provider independence/common original-map provenance has not been demonstrated.

## Coverage and counterevidence

`tools/hajin-map/src/workspace/registration.ts` requires at least3fit and2holdout anchors, known extent/axes/image digest, at least3 quadrants across all anchors, and a held-out landmark in the outer10% of at least one coordinate of the documented image/crop. It enforces holdout RMS<=8px/max<=16px. Compound controls cover3 whole-image quadrants, but none is an edge landmark.

All684 source representatives span x=`0.19536686..0.77316124`, y=`0.19281187..0.81952785`. Number satisfying x<=0.1 or x>=0.9 or y<=0.1 or y>=0.9: **0**. Consequently every split using only these feed representative points fails the whole-image edge gate. The existing function was exercised using Node `--experimental-strip-types` and the compound split; after supplying a clearly synthetic research-only nonempty digest solely to reach its coverage check, it rejected with `Distribute landmarks across the map and include a held-out crop-edge landmark.` No Registration was created or persisted. That synthetic input is not image evidence.

The grid rectangle describes grid placement; neither input documents it as the raster crop/coordinate domain. Source x/y remain normalized image coordinates, not coordinates to stretch again into that grid rectangle. Using this rectangle solely because it makes an existing label an edge anchor would change the meaning of the coverage gate without evidence.

Name labels are different evidence from exact point landmarks. Complete unique, category-consistent name matches under identity have:

| Semantic population | Matches | RMS px | Examples |
| --- | --- | --- | --- |
| Major POI labels, category1/official `poiLabel` |13|27.347404|Songdo Wharf83.121499; Chang-san Air Base26.747635|
| Minor POI labels, category2/official `poiLabelSecondary` |20|27.513437|Imjin Suburb88.218003; Daesong Ridge59.772591|
| Compounds, category12/official `dmz_compound` |6|5.751716|All six included above|
| Fortresses, category14/official `dmz_fortress_*` |6|16.133358|The Citadel32.938299; Admin Complex No.2 13.011121|

Those are diagnostics of identity, not assertions that no other affine transform could fit any population. Duplicated Russian Border Crossing source labels are excluded as ambiguous; matching hospital/mall label versus fortress requires category context. Selecting only low-error general labels, selecting among duplicate labels by proximity, or treating label centers as exact building corners would overstate evidence. The six compounds are a defensible semantic cohort but cannot establish full-image coverage.

## Raster and frame binding

`identityRegistration` requires exact canonical version `hajin-official-v1-4096`,4096px/top-left/right/down/no crop and actual canonical image digest `377393bf8bb36140ee97702e2ce3950acc7f62841f9bf66f9a9adc8a9f740acb`. Equal dimensions and near-identity points do not establish equal bytes or an identical image frame. Tile-set key/revision/grid are useful descriptors, not raster-byte identity. No provider raster was supplied with these two raw files; no pixel correspondence or actual provider image digest has been independently established in this research.

Future evidence should bind the map/revision/surface/floor, image width/height, tile-set key, manifest schema, tile URL identity, tile size/format/scheme/zoom range, grid frame/dimensions/extensions and the acquired raster/tile-byte digests. Metadata/file hashes above identify this research snapshot; do not silently put them in `imageDigest` as though they hashed raster bytes. Existing `frameSignature` only serializes frame ID/map/version/extent/units/origin/axes/crop/imageDigest, so descriptor changes must feed a validated frame identity/fingerprint or independently invalidate registration. Feature feed changes alone need not change the image frame; transformed records still require independent validity checks.

`tools/hajin-map/src/workspace/source-updates.ts` currently calls `identityRegistration` when applying a new prepared snapshot. That existing official-only path cannot approve DMZHub by relabeling its frame canonical. Unsupported or changed provider frames must remain unregistered, with source evidence retained for review.

## Required evidence to unblock

Acquire or use an already authorized public provider raster with actual byte identity and documented coordinate orientation. Independently identify fit and held-out visual landmarks across the image, including a real outer10% edge landmark, or independently document an actual raster crop and then meet that crop's coverage gate. Bind any accepted transform to the exact verified frame descriptor/bytes, retain all selected correspondences and semantic selection rationale, and run the unchanged registration function. If peripheral raster space contains no defensible landmarks, report that limitation rather than manufacturing coordinates or weakening the current requirement. No production/test/asset/manifest changes or network activity were performed here.
## Follow-up: actual public raster inspection

The integration owner subsequently supplied the explicitly public saved atlas `.local/dmzhub117/hajin-provider-atlas.png` for this read-only follow-up. This supersedes the earlier statement that a provider raster was unavailable; the edge-coverage blocker remains. Both source atlas and canonical `tools/hajin-map/public/maps/hajin/v1/background.webp` decode to4096x4096. Exact SHA-256:

- Provider atlas PNG: `8a02253d99916d3bbe7bbf97fb1ae0ca3f917d18e5fbac36143545364da502d0`.
- Canonical WebP: `377393bf8bb36140ee97702e2ce3950acc7f62841f9bf66f9a9adc8a9f740acb`, matching existing `canonicalFrame.imageDigest`.

An actual provider raster identity is now available. Its hash differs from canonical, so it still cannot use `identityRegistration`. No claim is made that the saved atlas alone proves tile stitching provenance or unchanged future CDN bytes.

Python through `py` has OpenCV/numpy installed. A read-only grayscale SIFT comparison used15000features/image, BF nearest-two matching and a fixed0.65 descriptor-ratio criterion, yielding4487candidate correspondences. OpenCV `estimateAffine2D`, RANSAC with4px reprojection threshold, retained4451inliers. The resulting affine candidate was:

```text
x_target = 0.9999818103228004*x + 0.0000054056975588*y + 0.18625805239290605
y_target = -0.0001350164702264*x + 1.0000944627363249*y + 0.15097437295548674
```

Across all4487candidate pairs, affine-error median was0.193216px,90th percentile0.589697px,95th0.974230px,99th3.571256px; maximum2602.280422px. RANSAC excludes gross mismatches; these statistics are exploratory raster correspondence evidence, **not independent named holdout validation or authorization to remove inconvenient controls**. They strongly support central-map near-identity correspondence, consistently with the complete compound cohort.

Only7of4487candidate pairs were in the source image's outer10% edge bands. **All7were rejected as outliers**, with approximately2152–2396px errors. No edge inlier was established.

To avoid a global feature-budget bias hiding peripheral controls, repeated source feature detection separately in each edge band (first/last410pixels), against canonical full-image SIFT with30000features. Fixed0.65 ratio matching found:

| Source image band | Source SIFT keypoints | Ratio matches | Matches within16px of identity |
| --- | --- | --- | --- |
| Top |78|2|0|
| Bottom |0|0|0|
| Left |0|0|0|
| Right |440|13|0|

For top/right candidates the smallest identity distance was1397.327838px. Peripheral pixel samples and grayscale statistics differ materially from the canonical raster; for example top-left pixel source1/target136 and center-top source14/target113. This is consistent with differing peripheral rendering; it does not establish a legitimate shared edge landmark or a documented crop. No named landmark was inferred from a SIFT keypoint or an unmatched corner, and no crop was derived from feature bounds, image darkness or the desired gate outcome.

**Updated activation verdict:** actual raster evidence establishes a measurable provider digest and strong central correspondence, but supplies no defensible outer10% held-out landmark. Leave the source unregistered under the unchanged current gate. A reviewed, independently documented true crop or genuine shared edge landmark would be new evidence; neither has been established here. These experiments wrote no image, code, test, provider, manifest or asset files.
