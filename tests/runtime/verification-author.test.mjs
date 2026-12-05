import test from "node:test";
import assert from "node:assert/strict";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join, dirname } from "node:path";
import { pageEditorFixture } from "../helpers/page-editor.mjs";
import {
  verificationCase,
  verificationHash,
} from "../../src/domain/verification-cases.mjs";
import { syntheticDecision } from "../fixtures/verification/records.mjs";
import { projectVerificationSubjects } from "../../scripts/verification-documents.mjs";
import { verificationCase as makeCase } from "../../src/domain/verification-cases.mjs";

test("protected facts cannot reappear through public reverse links, shared sources or asset metadata", async () => {
  const f = await pageEditorFixture();
  try {
    const pack = structuredClone(f.pack),
      secret = pack.guides[0];
    secret.spoiler = true;
    secret.relatedIds = [pack.items[0].id];
    pack.sources = [
      { id: "test:shared-source", name: "Public source", notes: secret.title },
    ];
    pack.items[0].sourceIds = ["test:shared-source"];
    pack.items[0].assetId = "test:public-art";
    pack.assets = [
      {
        id: "test:public-art",
        sha256: "a".repeat(64),
        description: secret.title,
      },
    ];
    const data = await projectVerificationSubjects({
      root: f.root,
      catalog: { entries: [{ key: "test", pack }] },
    });
    const text = JSON.stringify(data.subjects);
    assert.ok(data.subjects.some((s) => s.ref.recordId === pack.items[0].id));
    assert.ok(!text.includes(secret.id));
    assert.ok(!text.includes(secret.title));
  } finally {
    await f.close();
  }
});

test("replacing a local X01 floor tile reopens only markers on that floor", async () => {
  const f = await pageEditorFixture();
  try {
    const file = "tools/hajin-map/src/x01/dmzhub-snapshot.json";
    const snapshot = {
      mapId: "x01",
      coordinateVersion: "dmzhub-x01-v1-wm-4096",
      floors: [
        { id: 1, slug: "synthetic-floor-1" },
        { id: 2, slug: "synthetic-floor-2" },
      ],
      markers: [
        { id: "synthetic-a", floor: 1, x: 0.2, y: 0.3 },
        { id: "synthetic-b", floor: 2, x: 0.4, y: 0.6 },
      ],
    };
    await mkdir(dirname(join(f.root, file)), { recursive: true });
    await writeFile(join(f.root, file), JSON.stringify(snapshot));
    const project = () =>
      projectVerificationSubjects({
        root: f.root,
        catalog: { entries: [{ key: "test", pack: f.pack }] },
      });
    const positions = async () =>
      Promise.all(
        (await project()).subjects
          .filter((s) => s.ref.owner === "map-source")
          .map((s) => makeCase(s, "position")),
      );
    const before = await positions(),
      tile =
        "tools/hajin-map/public/maps/x01/dmzhub/tiles/synthetic-floor-1/2/0/0.webp";
    await mkdir(dirname(join(f.root, tile)), { recursive: true });
    await writeFile(
      join(f.root, tile),
      "Synthetic inert image bytes; not game data.",
    );
    const after = await positions();
    assert.notEqual(before[0].binding, after[0].binding);
    assert.equal(before[1].binding, after[1].binding);
  } finally {
    await f.close();
  }
});

test("author review saves no-change confirmation, retries safely and never alters canonical catalog", async () => {
  const fixture = await pageEditorFixture();
  try {
    const get = async (path) => {
      const response = await fetch(fixture.app.url + path, {
        headers: fixture.headers,
      });
      assert.equal(response.status, 200, await response.clone().text());
      return response.json();
    };
    const index = await get("/api/verification/index");
    const meta = index.subjects.find((s) => s.recordId === "test:material");
    assert.ok(meta);
    const subject = await get(
      "/api/verification/subject?" + new URLSearchParams({ key: meta.key }),
    );
    const active = await verificationCase(subject, "rarity");
    const before = await verificationHash(
      (await get("/api/catalog")).entries.map((e) => e.pack),
    );
    const decision = syntheticDecision(active),
      input = { decision, expectedRevision: 0, operationId: "a".repeat(32) };
    const post = (body) =>
      fetch(fixture.app.url + "/api/verification/save", {
        method: "POST",
        headers: fixture.headers,
        body: JSON.stringify(body),
      });
    const response = await post(input);
    assert.equal(response.status, 200, await response.clone().text());
    assert.equal((await response.json()).canonicalChange, "none");
    const retry = await post(input);
    assert.equal(retry.status, 200);
    assert.equal((await retry.json()).revision, 1);
    const changed = await post({
      ...input,
      decision: { ...decision, reason: "Different payload" },
    });
    assert.notEqual(changed.status, 200);
    const conflict = await post({ ...input, operationId: "b".repeat(32) });
    assert.notEqual(conflict.status, 200);
    const stale = await post({
      ...input,
      operationId: "c".repeat(32),
      expectedRevision: 1,
      decision: { ...decision, binding: "f".repeat(64) },
    });
    assert.notEqual(stale.status, 200);
    const after = await verificationHash(
      (await get("/api/catalog")).entries.map((e) => e.pack),
    );
    assert.equal(after, before);
    for (const [i, conclusion] of [
      "disputed",
      "not-applicable",
      "unassessed",
    ].entries()) {
      const d = {
        ...decision,
        id: String(i + 4).repeat(32),
        conclusion,
        workflow: conclusion === "unassessed" ? "deferred" : "reviewed",
        reason: "Synthetic reason for " + conclusion,
      };
      const result = await post({
        decision: d,
        expectedRevision: i + 1,
        operationId: String(i + 4).repeat(32),
      });
      assert.equal(result.status, 200, await result.clone().text());
    }
    const doc = await get(
      "/api/verification/document?" + new URLSearchParams({ key: active.id }),
    );
    assert.equal(doc.events.length, 4);
    const unauth = await fetch(fixture.app.url + "/api/verification/save", {
      method: "POST",
      headers: {
        Origin: "https://evil.invalid",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
    });
    assert.equal(unauth.status, 403);
  } finally {
    await fixture.close();
  }
});
test("replacing referenced artwork and map metadata reopens exact dependent cases", async () => {
  const fixture = await pageEditorFixture();
  try {
    const pack = structuredClone(fixture.pack);
    pack.items[0].assetId = "test:art";
    pack.assets = [
      { id: "test:art", sha256: "a".repeat(64), role: "item-art" },
    ];
    const project = () =>
      projectVerificationSubjects({
        root: fixture.root,
        catalog: { entries: [{ key: "test", pack }] },
      });
    let rows = (await project()).subjects;
    const item = rows.find((s) => s.ref.recordId === "test:material"),
      location = rows.find((s) => s.ref.recordId === "test:location");
    const picture = await verificationCase(item, "picture"),
      position = await verificationCase(location, "position");
    pack.assets[0].sha256 = "b".repeat(64);
    pack.maps[0].coordinateVersion = "2";
    rows = (await project()).subjects;
    assert.notEqual(
      (
        await verificationCase(
          rows.find((s) => s.key === item.key),
          "picture",
        )
      ).binding,
      picture.binding,
    );
    assert.notEqual(
      (
        await verificationCase(
          rows.find((s) => s.key === location.key),
          "position",
        )
      ).binding,
      position.binding,
    );
  } finally {
    await fixture.close();
  }
});
test("reviewed recipe correction attaches only its real owner receipt and computes read-only requirement impact", async () => {
  const f = await pageEditorFixture();
  try {
    const get = async (path) => {
      const r = await fetch(f.app.url + path, { headers: f.headers });
      assert.equal(r.status, 200, await r.clone().text());
      return r.json();
    };
    const index = await get("/api/verification/index"),
      meta = index.subjects.find((s) => s.kind === "recipe");
    assert.ok(meta);
    const subjectURL =
      "/api/verification/subject?" + new URLSearchParams({ key: meta.key });
    const old = await makeCase(await get(subjectURL), "requirements");
    const state = await f.get(meta.recordId);
    state.record.inputs[0].quantity += 2;
    const preview = await f.post("/api/page-edits/preview", {
      target: state.target,
      record: state.record,
      contentVersion: "2",
      document: state.document,
      uploads: [],
      repositoryRevision: state.repositoryRevision,
      pageRevision: state.pageRevision,
    });
    const op = "d".repeat(32),
      receipt = await f.post("/api/page-edits/commit", {
        operationId: op,
        target: state.target,
        expectedRevision: preview.expectedRevision,
        expectedDocumentRevision: preview.expectedDocumentRevision,
        previewDigest: preview.previewDigest,
      });
    assert.equal(receipt.state, "committed");
    assert.ok(receipt.canonicalChangedFields.includes("inputs"));
    const active = await makeCase(await get(subjectURL), "requirements");
    assert.notEqual(old.binding, active.binding);
    const impact = await f.post("/api/verification/impact", {
      subjectKey: meta.key,
      field: "requirements",
      binding: active.binding,
      beforeValue: old.value,
    });
    assert.match(impact.scope, /synthetic stock/);
    assert.ok(Array.isArray(impact.rows));
    const payload = {
      decision: syntheticDecision(active),
      expectedRevision: 0,
      operationId: "e".repeat(32),
      correctionOperation: op,
    };
    const result = await f.post("/api/verification/save", payload);
    assert.equal(result.canonicalChange, "applied");
    const retry = await f.post("/api/verification/save", payload);
    assert.equal(retry.revision, 1);
    assert.equal(retry.canonicalChange, "applied");
    const unrelated = await makeCase(await get(subjectURL), "identity");
    const editorial = await f.post("/api/verification/save", {
      decision: syntheticDecision(unrelated),
      expectedRevision: 0,
      operationId: "1".repeat(32),
      correctionOperation: op,
    });
    assert.equal(
      editorial.canonicalChange,
      "none",
      "An input change cannot certify an identity correction.",
    );
    const wrong = index.subjects.find((s) => s.recordId === "test:material"),
      other = await makeCase(
        await get(
          "/api/verification/subject?" +
            new URLSearchParams({ key: wrong.key }),
        ),
        "rarity",
      );
    const invalid = await fetch(f.app.url + "/api/verification/save", {
      method: "POST",
      headers: f.headers,
      body: JSON.stringify({
        ...payload,
        decision: syntheticDecision(other),
        operationId: "f".repeat(32),
      }),
    });
    assert.notEqual(invalid.status, 200);
  } finally {
    await f.close();
  }
});
