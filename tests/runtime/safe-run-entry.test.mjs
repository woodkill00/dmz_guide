import test from "node:test";
import assert from "node:assert/strict";
import { renderDashboard } from "../../src/ui/hub-page.mjs";
import { renderMapWorkspace } from "../../src/ui/navigation-page.mjs";
import { features, featureURL } from "../../src/ui/feature-registry.mjs";
test("modern Home gives the existing Safe Run map a native quick link without replacing its registry identity", () => {
  const previous = process.env.DMZ_UI_VARIANT;
  process.env.DMZ_UI_VARIANT = "modern";
  try {
    const html = renderDashboard(),
      quick = html.split('aria-label="Quick tools">')[1].split("</div>")[0];
    assert.match(
      quick,
      /href="\/map\/safes\/" data-feature-id="safe-runs" target="_blank" rel="noopener noreferrer">Safe Run map/,
    );
    const matches = features.filter((f) => f.id === "safe-runs");
    assert.equal(matches.length, 1);
    assert.equal(featureURL(matches[0]), "/map/safes/");
  } finally {
    if (previous === undefined) delete process.env.DMZ_UI_VARIANT;
    else process.env.DMZ_UI_VARIANT = previous;
  }
});
test("map administration retains generated native Hajin and Safe Run links and separate storage guidance", () => {
  const html = renderMapWorkspace();
  for (const id of ["hajin-map", "safe-runs", "loot-runs"]) {
    const url = featureURL(features.find((f) => f.id === id));
    assert.ok(html.includes(`data-feature-id="${id}" href="${url}"`));
  }
  assert.ok(html.includes("npm run local"));
  assert.ok(html.includes("Guide and map backups use separate formats"));
  assert.ok(html.includes("do not automatically synchronize"));
});
