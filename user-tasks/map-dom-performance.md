# Inherited map DOM performance budget

Feature125 software follow-up: all38 historical route/viewport comparisons and10 navigation samples now pass the original budgets. The three affected map routes also pass six390/1440comparisons using the unchanged historical baseline and1.2growth cap. The fixed931-source fixture retains exact IDs and141safe/160loot candidates. Counts are883/1075for Hajin,775for Safe Run and1067for Loot Run. See [feature125 verification](../specs/125-sitewide-reliability/verification.md); reproduce the full gate with `node tests/browser/performance125-run.mjs` after building the guide/maps, or the affected map checks with `npm run test:map125`.

The software performance follow-up is resolved without resetting baselines or raising limits. Android and owner tests remain parked. The historical investigation below retains its earlier failed/matched evidence; it describes the pre-repair checkpoint rather than the current status.

## Historical investigation

Engineering follow-up recorded2026-12-02. This is not owner testing and does not reopen the parked account, Android, image-review or personal recovery tasks. Do not edit the saved owner browser profile.

The original `tests/browser/usability109-performance.mjs` gate has not passed for the current map pages. Its20% DOM-growth budget and historical baseline remain unchanged. A fresh38-case software sweep passed route/width/overflow checks, then the old DOM comparison exposed accumulated growth. Feature123 repaired Settings/Help by retiring only already-hidden hydrated chrome; SSR/no-JS markup and exact-node disposal restoration remain.

Matched prefeature build `62ff56304ee25f3ecdd2482f3ef04d5d61b3df82`, identical synthetic931-marker fixture,1440px:

| Page | Prefeature nodes | Feature123 nodes | Same markers |
|---|---:|---:|---:|
| Hajin |3613|3623|931|
| Safe Run |1264|1274|141|
| Loot Run |1611|1621|160|

The historical Safe Run baseline was958nodes, so even the matched prefeature1264already exceeds958×1.2. These matched results supplement the historical check; they do not replace its baseline or turn its failure into a pass. Real-source sweep totals vary with marker/category counts and are not directly interchangeable with the fixed software fixture.

1. Keep the original performance budget and failed receipt. Rebuild the exact prefeature and candidate source in isolated worktrees.
2. Use identical source snapshots, viewports and synthetic state. Record marker counts, controls, navigation nodes and map/data nodes separately.
3. Find the owners of duplicated/hidden chrome or eagerly created panels/markers. Test deferred rendering/virtualization only where it preserves selection, map camera, routes, drag targets, accessibility and source layers.
4. Add reproduction tests before changing those owners. Keep all source/floor/marker identities and the no-JS/native fallback.
5. Run the historical gate, current sidebar/selection/route visual tests and fixed-data comparison again. Do not raise thresholds, discard failing fixtures or reset golden baselines.

Feature123 receipts are in its [verification](../specs/123-connected-field-reference/verification.md). Raw software-only logs are ignored in `.local/feature123/`.
