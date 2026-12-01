# Game-image extraction and offline decoder investigation

**Status**: Deferred by owner on 2026-11-30. Resume only on explicit request. No decoder installation, development, executable patching or asset extraction is underway.

## Goal

Determine whether original in-game item/icon images can be exported from the installed game through a compatible, suitably isolated offline workflow that preserves the installation. This is separate from building the image/SVG workshop using our existing sources.

## Findings retained

- Read-only filename inventory examined7,419files in the selected installation scope. No loose common image formats were found; packed fastfiles/streaming archives and UI-named bundles were found.
- No archive was decoded, game file modified, process attached or extraction tool installed/run.
- Current community documentation lists MW4 extraction, but its Cordycep-based loading workflow patches executables; it is not established as a pure file-only decoder or verified against this build.
- Rough estimates only:1-2working days for compatibility/security feasibility; several days to2weeks for integration if trustworthy compatible tooling exists; weeks to months for a new decoder, with uncertain feasibility and later patch maintenance.
- Installation integrity, third-party tool/parser security, account/publisher policy and redistribution rights are separate questions. Offline operation alone does not establish safety or permission.

Research and sources: [feature118 original-asset assessment](../specs/118-image-svg-workshop/original-assets.md). The detailed metadata inventory stays ignored locally at `.local/svg118/game-file-inventory.json`; do not commit installation dumps or original game images.

## Resume checklist

- [ ] Confirm the exact installed title/build and whether the desired images are textures, atlas regions or composed UI views.
- [ ] Recheck maintained source/releases and exact-build compatibility; distinguish pure archive decoding from loaders that patch or execute game code.
- [ ] Resolve applicable source/asset permissions and the proposed workflow's account/security constraints before dependent extraction.
- [ ] Review code/dependencies and decide whether disposable network-disabled isolation with minimal read-only inputs is feasible. Do not expose accounts, personal profiles or the working repository.
- [ ] Record a bounded feasibility verdict and scope before installing, developing or running a decoder. No antivirus exclusions, drivers, live-game attachment or executable patching are implied by resuming research.
- [ ] If a suitable route is established, validate a small image-only export, original hashes, provenance, native dimensions/alpha and actual in-game appearance before considering bulk collection.
- [ ] If no suitable route exists, record the limit and continue with existing authorized image sources.

## Result template

Date/build; tool/source revision; isolation and input/output scope; permissions/constraints; actual operations performed; results; original hash comparison; remaining risks; proceed/defer verdict. Never mark extraction successful from filenames or tool-support claims alone.
