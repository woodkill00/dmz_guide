# Research: Image-to-SVG Workshop

Date:2026-11-30. Primary documentation and repository code inspected. No conversion package installed, artwork edited or engine benchmark executed. Recommendations below are design inferences, not measured engine wins.

## Current Repository

Feature025 and `tools/hajin-map/src/workspace/{icon-design,icon-studio,icons,icon-packs}.ts` show a studio composing fixed original shapes/colors/labels. It exports generated SVG and saves sanitized<=256px PNG with an optional constrained design recipe. It does not trace a supplied raster. Current custom map limits32icons/8MiB must remain.

Read-only manifest inventory: `src/content/item-icons.json` has1,288entries,1,086distinct SHA256s and202additional identities sharing bytes. MIME totals1,002WebP/194PNG/92JPEG. Common sizes:513at128x128,144at160x160,75at512x512. Maximum declared file928,268bytes. Counts do not prove availability, game identity or suitability; no image decode occurred.

Local map `public/maps/**/icons` inventory:862files,522SVG/303PNG/37WebP,1,593,178bytes total. No literal `<image` appeared in those522SVGs; that text scan is not safety certification. Immutable captures may repeat assets, so this is a file count, not unique-symbol count. Reuse existing vectors and hash-deduplicate work first.

## Candidate Evidence

| Tool | Primary evidence | Assessment |
| --- | --- | --- |
| VTracer | [Tagged README](https://github.com/visioncortex/vtracer/blob/1.0.0-alpha.4/README.md), [releases](https://github.com/visioncortex/vtracer/releases), [license](https://github.com/visioncortex/vtracer/blob/master/LICENSE) | Color/monochrome tracing, palette and simplification make it the preferred benchmark candidate. Inspected latest tag1.0.0-alpha.4 is alpha-labelled despite a false GitHub prerelease flag. Pin exact source/package bytes before adoption. Root license is MIT; transitive notices still need audit. |
| VTracer runtimes | [Node wrapper](https://github.com/visioncortex/vtracer/blob/master/nodejs/README.md), [browser build](https://github.com/visioncortex/vtracer/blob/master/webapp/Readme.md) | Node WASM and a browser app exist; this does not prove interchangeable APIs. Verify worker pixel-buffer interface, CSP, memory and reproducibility. |
| ImageTracerJS | [API/source](https://github.com/jankovicsandras/imagetracerjs), [license](https://github.com/jankovicsandras/imagetracerjs/blob/master/LICENSE) | Lightweight JS comparator/fallback. ImageData tracing is synchronous, requiring a killable worker. Unlicense; exact revision/maintenance/seed behavior must be checked. Never copy its raw append-SVG-to-DOM example. |
| Potrace | [Official site](https://potrace.sourceforge.net/), [library manual](https://potrace.sourceforge.net/potracelib.pdf) | Monochrome specialist, not proposed default. Official GPL distribution and separate licensing program require a distinct dependency decision. No legal conclusion about this app is inferred. |
| Inkscape | [Tracing guide](https://inkscape-manuals.readthedocs.io/en/latest/tracing-an-image.html) | Optional manual cleanup. Silhouettes suit tracing; multiple color scans can be hard to edit. Tracing cannot promise fully faithful photographs. |
| SVGO | [Introduction](https://svgo.dev/docs/introduction/), [plugins](https://svgo.dev/docs/preset-default/) | Output optimizer, not tracer/sanitizer. Explicit conservative plugin configuration, pre/post validation and visual checks; preserve viewBox/accessibility, retain provenance separately. |

## Browser/Safety Evidence

[MDN SVG-as-image](https://developer.mozilla.org/en-US/docs/Web/SVG/Guides/SVG_as_an_image) distinguishes image rendering restrictions from document embedding. Use validated regenerated SVG as image bytes, not raw inline markup/object/iframe. Downloadable SVG must itself be safe; image-context restrictions alone are insufficient.

[MDN OffscreenCanvas](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas) documents worker processing. Feature-detect it; bounded canvas decode fallback needs cross-browser measurement. Only files and registered same-origin assets are admitted; no CORS workaround/arbitrary URL fetching.

## Recommendations and Remaining Gates

Reuse vectors, trace flat/limited-color artwork, preserve textured renders when vectorization loses recognition. Crop and alpha preparation plus actual-size review matter more than enlargement. Opt-in background removal must protect white foreground. Do not invent source detail with AI/upscaling. A simplified original redraw is a separate variant, not an exact game image.

Optimize workload with byte-hash grouping, lazy loading, one worker, fixed presets and cached derivations. Optimize artwork using bounded palette/curve complexity and conservative cleanup. Measure100/500marker rendering as well as file size; PNG display may remain faster. SVG is not inherently smaller or faster for every image.

T001 must audit available inputs/consumer contracts; T002 must pin dependencies and execute30-image quality/browser/performance/license admission. No candidate performance claim is verified yet. Each output still requires visual approval. Conversion preserves the current distribution class; it grants no new asset rights. Android emulation is not a physical-device test.
