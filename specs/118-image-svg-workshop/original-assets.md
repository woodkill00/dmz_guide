# Original Game Images and Transparent Variants

**Acquisition status**: Deferred by owner on2026-11-30. See [the user TODO](../../user-tasks/game-asset-extraction.md). Further decoder compatibility/security investigation, installation, development and extraction stay parked until explicitly resumed; the workshop plan using existing images is unaffected.

Owner clarification:2026-11-30. Owner final ordering is untouched original, faithful genuine SVG (preferred display), then transparent raster cutout; retain all three. Tracing does not certify exact game appearance.

## Local Observation

A read-only Steam library/app-manifest inspection found the installed Call of Duty HQ directory. A shallow filename listing found cod26/sp26 directories and packed .ff/.fp/.xpak/.xsub assets. No archive was decoded, tool installed, executable run, process attached, image extracted or game file modified. The HQ installation identity does not certify a particular DMZ build or asset-layout/tool compatibility. Personal installation paths and manifests are not copied into this public planning artifact.

## Primary-source Feasibility Research

- [Greyhound README](https://github.com/Scobalula/Greyhound): community asset extractor; its RICOCHET section directs extraction through Cordycep. Its older [support table](https://scobalula.github.io/Greyhound/docs/supported-games/) is not evidence of current MW4 DMZ build compatibility. Current [MW4 source](https://github.com/Scobalula/Greyhound/blob/master/src/WraithXCOD/WraithXCOD/GameModernWarfare4.cpp) contains image-related code, but source presence is not a demonstrated offline export of this installation's UI assets.
- [Cordycep README](https://github.com/Scobalula/Cordycep): documents a workflow that patches executables and uses internal loading code. This does not satisfy a blanket promise of no modifications or account impact; no such tool was downloaded or run.
- [Activision enforcement policy](https://support.activision.com/articles/call-of-duty-security-and-enforcement-policy): explicitly includes decompiling/reverse engineering data on disk or in memory. Read-only access alone cannot establish publisher approval or zero account risk. This is a relevant technical/source constraint, not a legal ruling or a request for credentials.

Technical possibility and suitability are separate. Game assets may be textures/atlases with existing alpha, packed references, or only components of a UI composition. Actual on-screen rendering can add frames/backgrounds/lighting/scaling. Preserve original texture bytes and decode losslessly where supported, but compare with the intended in-game view before marking it exact. A screenshot is an appearance reference, not proof of original native texture resolution.

## Bounded Next Step

Inventory standalone images and file/header metadata without modifying the installation, then determine whether a documented extractor supports that exact build as offline files. Inspect tool source/release provenance before any use. Do not attach to a live game, inject, patch executables, bypass anti-cheat, or represent third-party tools as risk-free. If the only available workflow depends on those operations, keep it outside this feature's no-change acquisition path and use existing authorized images or manually supplied references instead. Separate publisher/asset rights from prior provider-collection permissions.

The workshop itself does not depend on game extraction. It must accept existing local source images now, preserve exact original pixels/metadata, create reversible native-resolution alpha masks/cutouts, and create the faithful preferred SVG as a separately reviewed required version. No cloud background-removal upload is proposed. Local-only originals/cutouts remain ignored and excluded from public packaging.

## Read-only Filename Search Result

A subsequent bounded filesystem metadata scan completed with7,419files and no errors in0.16seconds. It excluded shader/cache/legal/crash directories and followed no symlinks/junctions. No loose PNG/JPEG/WebP/SVG/DDS/TGA/BMP/TIFF/IWI/KTX image candidates were found in the scanned scope. Counts included6,590.ff,330.fp,218.xsub,67.xpak and16.xpakdata files. UI-named candidates include frontend_ui_boot bundles and localized/techset variants under cod26/sp26. These are filename clues, not verified contents or evidence that item icons reside there.

The raw relative-path inventory remains ignored in .local/svg118/game-file-inventory.json. It contains metadata, not extracted assets. No archive content was decoded or modified, no game/loader/extractor was run and no process was attached. This proves absence of recognized loose image extensions within the scanned scope, not absence of images inside packed assets. A compatible offline archive decoder remains unverified.

## Decoder Effort and Risk Assessment

Further primary-source research on2026-11-30 found the maintainer's current [CoD HQ guide](https://dest1yo.github.io/cod-extract-wiki/quickstart/cod_hq_games/) explicitly lists MW4 and a Cordycep/Saluki workflow. This establishes a documented community route, not verified compatibility with our build or a pure file parser. The author's low-ban-risk claim is not independent evidence or publisher approval. The [older maintainer tutorial](https://dest1yo.github.io/docs/codwiki/test/quick-cordycep-tutorial) labels Modern Warfare2019 as RunMW4; names like MW4 in old tool code are not proof of2026title support. Current guide labels2026MW4 RunMW7. Do not infer compatibility from enum/filename names alone.

Rough engineering planning ranges, not measured commitments:1-2working days for source/release/build compatibility and isolation feasibility; several days to2weeks for a narrow image-only pipeline if an already compatible trustworthy decoder exists; several weeks to months for a genuinely new offline parser, with feasibility uncertain until container/index/compression/texture metadata and naming/atlas requirements are understood. No encryption or particular codec is inferred merely from file extensions. Compatibility maintenance after patches is additional work.

Distinguish risks: (1) installation writes can be prevented by OS-enforced read-only source access/copies and separate output; verify original hashes, (2) third-party binaries/native parsers/decompressors can execute code, crash, consume resources or introduce supply-chain risk even offline, (3) a patched-game loader executes game loading code and is different from a data-only decoder, (4) publisher account/terms risk remains separate from technical isolation. Activision's policy includes reverse engineering data on disk/memory; no zero-risk claim is justified.

For any separately approved feasibility execution, prefer pinned reviewed source, ordinary-user privilege, network-disabled disposable isolation, minimal read-only input and a separate output location with size/time limits. [Microsoft's Sandbox documentation](https://learn.microsoft.com/en-us/windows/security/application-security/application-isolation/windows-sandbox/windows-sandbox-configure-using-wsb-file) documents configurable networking and folder mappings; default networking is enabled, so isolation must be deliberate. Availability/compatibility of that isolation on this machine is unverified. Validate exported image signatures/dimensions before import. No admin/driver/antivirus exclusions, patching, attachment to the game, or loader execution follows from this assessment. No decoder has been installed, built or executed.
