# Planned Owner Journey

Not implemented yet. Current shape-based studio remains at Map -> Workspace -> My icons.

1. Open planned Manage -> Icon workshop, or Edit icon on an item/category; both open the same editor.
2. Select a registered local image or upload PNG/JPEG/WebP. Review source and intended use. Missing assets show references, not automatic downloads.
3. Crop and preview alpha. Existing vectors offer reuse; detailed art may stay raster. Start monochrome for symbols or a small fixed palette for items.
   Keep the untouched in-game-reference image and save a separate native-resolution transparent PNG/mask first. Use erase/restore for edge correction; then produce version2: a faithful SVG retaining the complete original appearance. Keep version3: transparent raster, separately. Inspect both on light/dark backgrounds. An extracted texture needs comparison with the in-game composition before being marked exact.
4. Compare original/prepared/vector at actual sizes and on light/dark/map backgrounds. Inspect holes/halos, undo or reset. Expand advanced controls when necessary.
5. Save a variant; export SVG/PNG or explicitly save through the enabled local author service. Review affected consumers, then apply chosen bindings. Rollback restores previous display.
6. Export editable vector projects separately from legacy map backup, which retains applied PNGs. Restore tests use isolated storage, not the owner's profile.
7. Batch<=50sources serially, review each result and choose explicit approvals. Keep poor results as Needs cleanup/Keep raster; source updates reopen review without replacing approved icons.

Verification must cover hostile SVG, decoder limits, cancellation/stale results, alpha/holes, deterministic cache, rights/identity aliases, quota/old backups, author conflicts/crash recovery, resolver fallback, three-engine keyboard/narrow/200%zoom and real-size visual review. Physical Android and publication rights remain separate evidence gates.

Normal site display prefers the approved faithful SVG (version2). Keep the original and transparent image available. If the SVG is still being refined, show original fallback status rather than claiming the SVG is complete. Review differences at native and intended display sizes; no automatic trace is guaranteed perfect for arbitrary artwork.
