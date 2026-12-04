import test from "node:test";
import assert from "node:assert/strict";
import {
  createWorkspaceManifest,
  inspectWorkspaceManifest,
} from "../../src/domain/workspace-manifest.mjs";
const file = {
  name: "quality.json",
  text: JSON.stringify({ version: 1, entries: [] }),
};
test("bundle assembly origin never invents an imported module's provenance", async () => {
  for (const origin of ["http://localhost:4173", "http://127.0.0.1:4188"]) {
    const b = await createWorkspaceManifest([file], { exportOrigin: origin });
    assert.equal(b.exportOrigin, origin);
    assert.equal(b.modules[0].origin, null);
    const p = await inspectWorkspaceManifest(b);
    assert.equal(p.modules[0].provenance, "unknown");
    assert.equal(p.exportOrigin, origin);
    assert.equal(p.modules[0].restore, "/quality/");
  }
  const known = await createWorkspaceManifest(
    [{ ...file, origin: "http://localhost:4188" }],
    { exportOrigin: "http://localhost:4188" },
  );
  assert.equal(
    (await inspectWorkspaceManifest(known)).modules[0].provenance,
    "recorded",
  );
});
test("old fixed-origin bundles stay inspectable but cannot certify provenance", async () => {
  const b = await createWorkspaceManifest([file]);
  delete b.exportOrigin;
  delete b.modules[0].provenance;
  b.modules[0].origin = "http://127.0.0.1:4173";
  assert.equal(
    (await inspectWorkspaceManifest(b)).modules[0].provenance,
    "legacy-unverified",
  );
  for (const origin of [
    "javascript:alert(1)",
    "https://user:pass@example.com",
    "https://example.com/path",
  ]) {
    await assert.rejects(
      createWorkspaceManifest([file], { exportOrigin: origin }),
      /origin/,
    );
  }
});
