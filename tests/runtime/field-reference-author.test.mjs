import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { pageEditorFixture } from "../helpers/page-editor.mjs";
import { newPageId } from "../../src/domain/page-document.mjs";
test("reference editor roundtrips exact validated source through existing preview/CAS transaction", async () => {
  const f = await pageEditorFixture();
  try {
    const path = "content/references/field-reference.json";
    await mkdir(dirname(join(f.root, path)), { recursive: true });
    await writeFile(
      join(f.root, path),
      await readFile(new URL("../../" + path, import.meta.url)),
    );
    const q = new URLSearchParams({
      adapter: "field-reference",
      catalogId: "field-reference",
      id: "dmz:vehicle-camper",
      intent: "compose",
    });
    const response = await fetch(f.app.url + "/api/page-edits/record?" + q, {
      headers: f.headers,
    });
    assert.equal(response.status, 200, await response.clone().text());
    const r = await response.json();
    assert.equal(r.record.id, "dmz:vehicle-camper");
    r.record.description = "Synthetic transaction verification";
    r.record.locks = ["description"];
    const input = {
      target: r.target,
      record: r.record,
      contentVersion: r.pack.contentVersion,
      document: r.document,
      uploads: [],
      repositoryRevision: r.repositoryRevision,
      pageRevision: r.pageRevision,
    };
    const p = await f.post("/api/page-edits/preview", input);
    const ack = await f.post("/api/page-edits/commit", {
      operationId: newPageId("o").slice(2),
      target: r.target,
      expectedRevision: p.expectedRevision,
      expectedDocumentRevision: p.expectedDocumentRevision,
      previewDigest: p.previewDigest,
    });
    assert.equal(ack.state, "committed");
    await assert.rejects(
      f.post("/api/page-edits/preview", input),
      /changed|revision|reload|source/i,
    );
    const current = await (
      await fetch(f.app.url + "/api/page-edits/record?" + q, {
        headers: f.headers,
      })
    ).json();
    assert.equal(
      current.record.description,
      "Synthetic transaction verification",
    );
    assert.deepEqual(current.record.locks, ["description"]);
    assert.equal(current.record.verification, "locally-authored");
    const invalid = {
      ...input,
      record: { ...current.record, sourceUrl: "https://evil.invalid/" },
      repositoryRevision: current.repositoryRevision,
      pageRevision: current.pageRevision,
      document: current.document,
      contentVersion: current.pack.contentVersion,
    };
    await assert.rejects(
      f.post("/api/page-edits/preview", invalid),
      /source|URL|Invalid/i,
    );
    const data = JSON.parse(await readFile(join(f.root, path), "utf8"));
    assert.equal(
      data.records.find((v) => v.id === r.record.id).description,
      "Synthetic transaction verification",
    );
  } finally {
    await f.close();
  }
});
