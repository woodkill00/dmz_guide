import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, copyFile, readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { pageEditorFixture } from "../helpers/page-editor.mjs";
import {
  allKeys,
  keyAccess,
  validateKeyAccess,
  requiredKeyChain,
} from "../../src/content/key-access.mjs";
import { renderAccessCell } from "../../src/ui/key-access-view.mjs";
import { verificationCase } from "../../src/domain/verification-cases.mjs";
import { syntheticDecision } from "../fixtures/verification/records.mjs";

test("explicit entrance alternatives preserve OR routes and AND keys without merging uncertain identities", () => {
  const model = structuredClone(keyAccess),
    u = model.uses[0],
    others = model.uses
      .filter(
        (r) =>
          r.keyId !== u.keyId &&
          !r.requiredUses.length &&
          !r.possibleUses.length,
      )
      .slice(0, 3);
  u.requiredUses = [];
  u.possibleUses = [];
  u.alternativeUses = [[others[0].id, others[1].id], [others[2].id]];
  u.status = "player-reported";
  u.sources = [];
  u.ownerReport = {
    date: "2026-12-05",
    statement: "Synthetic software fixture; not a game claim.",
  };
  validateKeyAccess(model, allKeys);
  assert.deepEqual(
    requiredKeyChain(u, model.uses).map((r) => r.id),
    [u.id],
    "Alternative branches must not become mandatory keys.",
  );
  const html = renderAccessCell(u, model);
  assert.match(html, /Choose one entrance route/);
  assert.match(html, / \+ /);
  u.alternativeUses.push([u.id]);
  assert.throws(() => validateKeyAccess(model, allKeys));
});

test("typed attachment and access owners read, preview and commit in an isolated checkout", async () => {
  const f = await pageEditorFixture();
  try {
    for (const path of [
      "content/weapon-intel.json",
      "src/ui/keys.json",
      "src/ui/key-images.json",
      "src/ui/key-supplemental.json",
      "src/ui/key-access.json",
    ]) {
      await mkdir(dirname(join(f.root, path)), { recursive: true });
      await copyFile(
        new URL("../../" + path, import.meta.url),
        join(f.root, path),
      );
    }
    const intel = JSON.parse(
        await readFile(join(f.root, "content/weapon-intel.json")),
      ),
      access = JSON.parse(
        await readFile(join(f.root, "src/ui/key-access.json")),
      );
    const { createHash } = await import("node:crypto");
    for (const [adapter, catalogId, id] of [
      ["weapon-attachments", "weapon-attachments", intel.attachments[0].id],
      [
        "key-access",
        "key-access",
        "use-" + createHash("sha256").update(access.uses[0].id).digest("hex"),
      ],
    ]) {
      const params = new URLSearchParams({
        adapter,
        catalogId,
        id,
        intent: "compose",
      });
      const response = await fetch(
        f.app.url + "/api/page-edits/record?" + params,
        { headers: f.headers },
      );
      assert.equal(response.status, 200, await response.clone().text());
      const state = await response.json();
      if (adapter === "weapon-attachments")
        state.record.name += " (synthetic editor check)";
      else {
        const target = access.uses.find(
          (u) =>
            u.keyId !== state.record.keyId &&
            !u.requiredUses.length &&
            !u.possibleUses.length,
        );
        state.record.requiredUses = [target.id];
        state.record.possibleUses = [];
        state.record.status = "player-reported";
        state.record.sources = [];
        state.record.ownerReport = {
          date: "2026-12-05",
          statement: "Synthetic access editor check; not a game claim.",
        };
      }
      const preview = await f.post("/api/page-edits/preview", {
        target: state.target,
        record: state.record,
        contentVersion: "2",
        document: state.document,
        uploads: [],
        repositoryRevision: state.repositoryRevision,
        pageRevision: state.pageRevision,
      });
      const receipt = await f.post("/api/page-edits/commit", {
        operationId: adapter === "key-access" ? "3".repeat(32) : "4".repeat(32),
        target: state.target,
        expectedRevision: preview.expectedRevision,
        expectedDocumentRevision: preview.expectedDocumentRevision,
        previewDigest: preview.previewDigest,
      });
      assert.equal(receipt.state, "committed");
      assert.ok(
        receipt.canonicalChangedFields.includes(
          adapter === "key-access" ? "requiredUses" : "name",
        ),
      );
      if (adapter === "key-access") {
        const response = await fetch(f.app.url + "/api/verification/index", {
            headers: f.headers,
          }),
          index = await response.json();
        const meta = index.subjects.find(
          (s) =>
            s.key.startsWith("key-access|") && s.recordId === state.record.id,
        );
        const raw = await fetch(
          f.app.url +
            "/api/verification/subject?" +
            new URLSearchParams({ key: meta.key }),
          { headers: f.headers },
        );
        const active = await verificationCase(await raw.json(), "access");
        const result = await f.post("/api/verification/save", {
          decision: syntheticDecision(active),
          expectedRevision: 0,
          operationId: "5".repeat(32),
          correctionOperation: "3".repeat(32),
        });
        assert.equal(result.canonicalChange, "applied");
      }
    }
  } finally {
    await f.close();
  }
});
