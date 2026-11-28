import test from "node:test";
import assert from "node:assert/strict";
import {
  protectItemFields,
  validateFieldPolicies,
} from "../../src/domain/item-update-policy.mjs";
import { renderItemMaintenance } from "../../src/ui/item-maintenance.mjs";
import { loadFixturePack } from "../helpers/catalog.mjs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createHash } from "node:crypto";
import {
  pageKey,
  pagePath,
  newPageId,
} from "../../src/domain/page-document.mjs";
import { pageEditorFixture } from "../helpers/page-editor.mjs";
import { applyTcnoChanges } from "../../scripts/lib/tcno-apply.mjs";
const hash = (b) => createHash("sha256").update(b).digest("hex");
test("manual policies preserve absent/null/values and stable identity", () => {
  const b = { id: "x", name: "Owner", rarity: null },
    a = { id: "x", name: "Source", rarity: "Epic", description: "new" };
  assert.deepEqual(
    protectItemFields(b, a, {
      name: "manual",
      rarity: "manual",
      description: "manual",
    }),
    b,
  );
  assert.deepEqual(protectItemFields(b, a, {}), a);
  for (const p of [{ id: "manual" }, { name: "auto" }, [], null])
    assert.throws(() => validateFieldPolicies(p));
  assert.throws(() => protectItemFields(b, { id: "y" }, {}));
  assert.equal(b.name, "Owner");
});
test("audit includes every public item with stable edit links and no JSON dump", () => {
  const pack = loadFixturePack("official-starter"),
    h = renderItemMaintenance([{ key: "official-starter", pack }]);
  assert.equal(
    (h.match(/data-audit-card/g) || []).length,
    pack.items.filter((i) => !i.spoiler).length,
  );
  assert(h.includes("All information"));
  assert(h.includes("intent%3Dcompose"));
  assert(!h.includes("<pre>"));
});
async function savePolicy(f) {
  const r = await f.get("test:material");
  r.document.fieldPolicies = { name: "manual", rarity: "manual" };
  const p = await f.post("/api/page-edits/preview", {
    target: r.target,
    record: r.record,
    contentVersion: r.pack.contentVersion,
    document: r.document,
    uploads: [],
    repositoryRevision: r.repositoryRevision,
    pageRevision: r.pageRevision,
  });
  await f.post("/api/page-edits/commit", {
    operationId: newPageId("o").slice(2),
    target: r.target,
    expectedRevision: p.expectedRevision,
    expectedDocumentRevision: p.expectedDocumentRevision,
    previewDigest: p.previewDigest,
  });
  return f.get("test:material");
}
async function itemFile(f) {
  const { readCatalog } = await import("../../scripts/catalog.mjs");
  const schema = JSON.parse(
      await readFile(join(f.root, "schemas/pack.schema.json")),
    ),
    c = await readCatalog({ root: f.root, schema });
  return join(
    f.root,
    [...c.files].find(
      ([p, b]) =>
        p.includes("/items/") &&
        JSON.parse(Buffer.from(b)).id === "test:material",
    )[0],
  );
}
test("admitted policies preserve locked fields, require source review and reject stale candidates without writes", async () => {
  const f = await pageEditorFixture();
  try {
    await savePolicy(f);
    const file = await itemFile(f),
      before = await readFile(file),
      old = JSON.parse(before);
    const change = {
      file,
      text: JSON.stringify({ ...old, name: "Provider", rarity: "Epic" }),
      expectedBefore: hash(before),
    };
    await applyTcnoChanges(f.root, [change]);
    const kept = JSON.parse(await readFile(file));
    assert.equal(kept.name, old.name);
    assert.equal(kept.rarity, undefined);
    const latest = await readFile(file);
    await assert.rejects(
      applyTcnoChanges(f.root, [
        {
          ...change,
          text: JSON.stringify({ ...old, description: "Provider text" }),
          expectedBefore: hash(latest),
        },
      ]),
      /require review/,
    );
    assert.deepEqual(await readFile(file), latest);
    await writeFile(
      file,
      JSON.stringify({ ...old, description: "New owner edit" }),
    );
    const owner = await readFile(file);
    await assert.rejects(applyTcnoChanges(f.root, [change]), /fingerprint/);
    assert.deepEqual(await readFile(file), owner);
  } finally {
    await f.close();
  }
});
for (const attack of ["digest", "target", "orphan"])
  test("policy admission rejects " + attack + " without writes", async () => {
    const f = await pageEditorFixture();
    try {
      const r = await savePolicy(f),
        file = await itemFile(f),
        before = await readFile(file),
        path = join(f.root, pagePath(await pageKey(r.target)));
      if (attack === "digest") await writeFile(path, "{}");
      if (attack === "orphan")
        await writeFile(
          join(f.root, "content/page-documents/manifest.json"),
          JSON.stringify({ version: 1, documents: [] }),
        );
      if (attack === "target") {
        const doc = JSON.parse(await readFile(path));
        doc.target.recordId = "test:product";
        const bytes = JSON.stringify(doc);
        await writeFile(path, bytes);
        const mp = join(f.root, "content/page-documents/manifest.json"),
          m = JSON.parse(await readFile(mp));
        m.documents[0].sha256 = hash(bytes);
        await writeFile(mp, JSON.stringify(m));
      }
      await assert.rejects(
        applyTcnoChanges(f.root, [
          {
            file,
            text: JSON.stringify({ ...JSON.parse(before), name: "Source" }),
            expectedBefore: hash(before),
          },
        ]),
      );
      assert.deepEqual(await readFile(file), before);
    } finally {
      await f.close();
    }
  });

test("audit API requires the author session; nonitem policy saves are rejected", async () => {
  const f = await pageEditorFixture();
  try {
    const unauth = await fetch(f.app.url + "/api/item-audit");
    assert.equal(unauth.status, 403);
    const r = await f.get("test:order");
    r.document.fieldPolicies = { name: "manual" };
    await assert.rejects(
      f.post("/api/page-edits/preview", {
        target: r.target,
        record: r.record,
        contentVersion: r.pack.contentVersion,
        document: r.document,
        uploads: [],
        repositoryRevision: r.repositoryRevision,
        pageRevision: r.pageRevision,
      }),
      /item record/,
    );
  } finally {
    await f.close();
  }
});
