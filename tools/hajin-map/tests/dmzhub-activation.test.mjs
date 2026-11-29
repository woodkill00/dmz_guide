import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { sha256Text } from "../src/map/evidence-sha256.mjs";
import {
  reviewedDomain,
  containsGeometry,
  validateDMZHubCapture,
} from "../src/map/dmzhub-registration.mjs";
import { normalizeHajin } from "../server/dmzhub-hajin.mjs";
import { adaptOfficial } from "../src/workspace/import.ts";
import { parseSnapshot as parsePrivate } from "../src/workspace/validation.ts";
import { parseSnapshot as parseMap } from "../src/map/source-snapshot.ts";
import { captureSource } from "../src/map/current-captures.ts";
import { displayDuplicates } from "../src/map/display-duplicates.ts";
import { SourceUpdates } from "../server/source-update-service.mjs";
import { sites, semantic } from "../server/source-contract.mjs";
import { mkdir, mkdtemp, writeFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { runInNewContext } from "node:vm";
import { webcrypto } from "node:crypto";
import { defaultVisibility } from "../src/workspace/visibility.ts";
import {
  makePublicView,
  parsePublicView,
} from "../src/workspace/field-guide.ts";
import { captureHajinArtifacts } from "../server/dmzhub-hajin.mjs";
const proof = () =>
  readFile(
    new URL("../registrations/dmzhub-hajin-domain-v1.json", import.meta.url),
    "utf8",
  );
test("six-source public masks round-trip, hidden layers persist and seventh source is refused", () => {
  const available = Object.fromEntries(
      Object.keys(sites).map((id) => [id, ["synthetic"]]),
    ),
    v = defaultVisibility();
  v.sourceEnabled.dmzhub = false;
  v.categoryMask.dmzhub = { synthetic: false };
  const shared = makePublicView([2000, 2000], -1, v, available);
  assert.equal(Object.keys(shared.sources).length, 6);
  const restored = parsePublicView(JSON.stringify(shared), available);
  assert.equal(restored.sources.dmzhub, false);
  assert.equal(restored.categories.dmzhub.synthetic, false);
  shared.sources.extra = true;
  shared.categories.extra = {};
  assert.throws(
    () => parsePublicView(JSON.stringify(shared), { ...available, extra: [] }),
    /masks/,
  );
});
function sample(text, iconDirectory = "/maps/hajin/providers/dmzhub/icons/") {
  const p = JSON.parse(text),
    d = p.descriptor;
  return normalizeHajin(
    {
      metadata: {
        data: {
          map: { slug: d.map },
          revision: { slug: d.revision },
          surfaces: [
            {
              slug: d.surface,
              grid: d.grid,
              tile_set: { key: d.tileSetKey, manifest: d.manifest },
            },
          ],
        },
      },
      categories: [
        { id: 30, slug: "safe", name: "Safe", layer: "discoveries" },
      ],
      feeds: [
        {
          data: [
            {
              id: 1,
              public_key: "f_00000000-0000-0000-0000-000000000001",
              category_id: 30,
              title: null,
              x: 0.5,
              y: 0.6,
              geometry: { type: "Point", coordinates: [0.5, 0.6] },
            },
          ],
        },
      ],
    },
    text,
    iconDirectory,
  );
}
test("portable evidence hashing matches Node vectors and Unicode input", () => {
  for (const text of ["", "abc", "☃ café ".repeat(1000), "x".repeat(100000)])
    assert.equal(
      sha256Text(text),
      createHash("sha256").update(text).digest("hex"),
    );
});
test("reviewed domain recomputes fit, untouched errors and exact trusted proof", async () => {
  const text = await proof(),
    r = reviewedDomain(text);
  assert.equal(r.fitCount, 2270);
  assert.equal(r.holdoutCount, 71);
  assert.equal(r.insideHoldouts, 70);
  assert.ok(r.rms < 1);
  assert.ok(r.maxError < 1);
  assert.ok(r.supportMax < 6);
  assert.throws(() => reviewedDomain(text + " "), /reviewed|digest/i);
  const p = JSON.parse(text);
  p.support[0][2] += 100;
  assert.throws(() => reviewedDomain(JSON.stringify(p)), /reviewed|digest/i);
});
test("full circles and nested areas cannot be clipped into interpolation support", async () => {
  const r = reviewedDomain(await proof());
  assert.equal(
    containsGeometry(
      { x: 0.5, y: 0.6, geometry: { type: "Point", coordinates: [0.5, 0.6] } },
      r.hull,
    ),
    true,
  );
  assert.equal(
    containsGeometry(
      {
        x: 0.5,
        y: 0.6,
        geometry: { type: "Point", coordinates: [0.5, 0.6] },
        area: { geometry: { type: "Circle", center: [0.5, 0.6], radius: 0.4 } },
      },
      r.hull,
    ),
    false,
  );
  assert.equal(
    containsGeometry(
      {
        x: 0.99,
        y: 0.99,
        geometry: { type: "Point", coordinates: [0.99, 0.99] },
      },
      r.hull,
    ),
    false,
  );
});
test("normalization keeps stable IDs, true categories, raw geometry and unsupported references", async () => {
  const text = await proof(),
    p = JSON.parse(text),
    category = { id: 30, slug: "safe", name: "Safe", layer: "discoveries" };
  const raw = {
    metadata: {
      data: {
        map: { slug: p.descriptor.map },
        revision: { slug: p.descriptor.revision },
        surfaces: [
          {
            slug: p.descriptor.surface,
            grid: p.descriptor.grid,
            tile_set: {
              key: p.descriptor.tileSetKey,
              manifest: p.descriptor.manifest,
            },
          },
        ],
      },
    },
    categories: [category],
    feeds: [
      {
        data: [
          {
            id: 1,
            public_key: "f_00000000-0000-0000-0000-000000000001",
            category_id: 30,
            title: null,
            x: 0.5,
            y: 0.6,
            geometry: { type: "Point", coordinates: [0.5, 0.6] },
          },
          {
            id: 2,
            public_key: "f_00000000-0000-0000-0000-000000000002",
            category_id: 30,
            title: null,
            x: 0.99,
            y: 0.99,
            geometry: { type: "Point", coordinates: [0.99, 0.99] },
          },
        ],
      },
    ],
  };
  const a = normalizeHajin(raw, text, "/maps/hajin/providers/dmzhub/icons/");
  assert.equal(a.records[0].name, "Safe");
  assert.equal(a.records[0].category, "safe");
  assert.equal(a.records[1].placement, "reference");
  assert.equal(a.records[1].x, null);
  assert.deepEqual(a.records[1].sourceGeometry, raw.feeds[0].data[1].geometry);
  assert.equal(validateDMZHubCapture(a).mapped, 1);
  const again = normalizeHajin(
    raw,
    text,
    "/maps/hajin/providers/dmzhub/icons/",
  );
  assert.deepEqual(
    a.records.map((r) => r.id),
    again.records.map((r) => r.id),
  );
  const bad = structuredClone(a);
  bad.records[0].x += 0.01;
  assert.throws(() => validateDMZHubCapture(bad), /coordinate|derived/i);
});
test("map/private readers retain proof and reject stripped or edited derived coordinates", async () => {
  const text = await proof(),
    raw = sample(text),
    source = captureSource({
      id: "dmzhub",
      snapshot: "/maps/hajin/providers/dmzhub/markers.json",
      snapshotDigest: "a".repeat(64),
      iconDirectory: "/maps/hajin/providers/dmzhub/icons/",
    });
  assert.equal(parseMap(raw, source).records.length, 1);
  const native = adaptOfficial(raw, "dmzhub");
  assert.ok(native.sourceCapture);
  assert.equal(
    parsePrivate(JSON.stringify(native), "dmzhub").records.length,
    1,
  );
  const stripped = structuredClone(raw);
  delete stripped.registrationEvidence;
  assert.throws(() => parseMap(stripped, source), /proof/);
  assert.throws(() => adaptOfficial(stripped, "dmzhub"), /proof/);
  const bad = structuredClone(native);
  bad.records[0].rawGeometry.x += 1;
  assert.throws(() => parsePrivate(JSON.stringify(bad), "dmzhub"), /proof/);
  delete bad.sourceCapture;
  assert.throws(() => parsePrivate(JSON.stringify(bad), "dmzhub"), /fields/);
  for (const [key, value] of [
    ["xAxis", "left"],
    ["origin", "bottom-left"],
    ["units", "normalized"],
    ["width", 2048],
    ["coordinateVersion", "other"],
  ]) {
    const badFrame = structuredClone(native);
    badFrame.frame[key] = value;
    assert.throws(
      () => parsePrivate(JSON.stringify(badFrame), "dmzhub"),
      /frame|applicability|coordinate|dimension/i,
    );
  }
  const badFloor = structuredClone(native);
  badFloor.records[0].applicability.floor = "2";
  assert.throws(
    () => parsePrivate(JSON.stringify(badFloor), "dmzhub"),
    /proof|applicability/i,
  );
});
test("malformed nested areas fail closed rather than becoming eligible points", async () => {
  const d = reviewedDomain(await proof()),
    row = {
      x: 0.5,
      y: 0.6,
      geometry: { type: "Point", coordinates: [0.5, 0.6] },
    };
  for (const area of [{}, { geometry: null }, "invalid"])
    assert.throws(
      () => containsGeometry({ ...row, area }, d.hull),
      /area|geometry/i,
    );
});
test("icon fallback cannot swallow aggregate budget exhaustion or start more requests", async () => {
  const d = reviewedDomain(await proof()).proof.descriptor;
  let requests = 0;
  const page = {
    evaluate: async (fn, args) =>
      runInNewContext("(" + fn.toString() + ")", {
        Uint8Array,
        Blob,
        crypto: webcrypto,
        fetch: async () => {
          requests++;
          return new Response(new Uint8Array(499999), {
            headers: { "content-type": "image/webp" },
          });
        },
        createImageBitmap: async () => ({ width: 40, height: 40, close() {} }),
        document: {
          createElement: () => ({
            getContext: () => ({ drawImage() {} }),
            toBlob: (callback) => callback(new Blob([new Uint8Array(10)])),
          }),
        },
      })({ ...args, tiles: [] }),
  };
  const capture = {
    metadata: {
      data: {
        map: { slug: d.map },
        revision: { slug: d.revision },
        surfaces: [
          {
            slug: d.surface,
            grid: d.grid,
            tile_set: { key: d.tileSetKey, manifest: d.manifest },
          },
        ],
      },
    },
    categories: Array.from({ length: 100 }, (_, i) => ({
      slug: "synthetic-" + i,
      icon_url: `https://cdn.dmzhub.gg/storage/map-icons/synthetic-${i}.webp`,
    })),
  };
  await assert.rejects(captureHajinArtifacts(page, capture), /budget/);
  assert.ok(
    requests <= 33,
    `Started ${requests} requests despite exhausted budget`,
  );
});
test("duplicate suppression needs matching name, nearby position and compatible floor; hiding official reveals source", () => {
  const row = (key, sourceId, extra = {}) => ({
      key,
      sourceId,
      title: "Safe",
      category: "safe",
      x: 2000,
      y: 2400,
      floor: null,
      build: null,
      visible: true,
      ...extra,
    }),
    a = row("official", "official"),
    b = row("dmzhub", "dmzhub", { x: 2004 });
  assert.equal(displayDuplicates([a, b]).suppressed.has("dmzhub"), true);
  assert.equal(
    displayDuplicates([{ ...a, visible: false }, b]).suppressed.size,
    0,
  );
  assert.equal(
    displayDuplicates([a, { ...b, title: "Different Safe" }]).suppressed.size,
    0,
  );
  assert.equal(displayDuplicates([a, { ...b, x: 2050 }]).suppressed.size, 0);
  assert.equal(
    displayDuplicates([
      { ...a, floor: "1" },
      { ...b, floor: "2" },
    ]).suppressed.size,
    0,
  );
  assert.equal(displayDuplicates([a, b], true).suppressed.size, 0);
});
test("actual registered provider stages transactionally, preserves old head and repeats without appended IDs", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "dmzhub-activation-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const text = await proof(),
    dir = join(root, "public/maps/hajin/providers/dmzhub");
  await mkdir(dir, { recursive: true });
  const hash = (b) => createHash("sha256").update(b).digest("hex"),
    receipt = Buffer.from(
      JSON.stringify({
        version: "dmzhub-domain-affine-v1",
        proof: text,
        reviewedBy: "Synthetic test owner",
        reviewedAt: "2026-11-29T12:00:00Z",
      }),
    );
  await writeFile(join(dir, "registration.local.json"), receipt);
  const auth = {
    version: 1,
    canonicalDigest: JSON.parse(text).canonicalRasterDigest,
    authorizedSources: ["dmzhub"],
    dmzhub: { registrationDigest: hash(receipt) },
  };
  await writeFile(
    join(root, "public/maps/hajin/update-authorization.local.json"),
    JSON.stringify(auth),
  );
  const collect = async (id, { iconDirectory }) => {
    assert.equal(id, "dmzhub");
    const capture = sample(text, iconDirectory),
      bytes = Buffer.from(
        '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"/>',
      ),
      name = "a".repeat(20) + ".svg";
    capture.categories[0].icon = iconDirectory + name;
    return {
      capture,
      icons: { safe: { name, bytes, digest: hash(bytes) } },
      warnings: [],
    };
  };
  const oldHeads = [];
  for (const id of Object.keys(sites).filter((id) => id !== "dmzhub")) {
    const generation = "11111111-1111-4111-8111-111111111111",
      base = `/maps/hajin/captures/${generation}/${id}/`,
      folder = join(root, "public", base);
    await mkdir(join(folder, "icons"), { recursive: true });
    const icon = Buffer.from(
      '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"/>',
    );
    await writeFile(join(folder, "icons", "a".repeat(20) + ".svg"), icon);
    const c = {
        schemaVersion: 1,
        sourcePage: sites[id].page,
        capturedAt: "2026-11-29T00:00:00Z",
        categories: [
          {
            id: "safe",
            name: "Safe",
            group: "Synthetic fixture",
            icon: base + "icons/" + "a".repeat(20) + ".svg",
          },
        ],
        records: [
          {
            id: "synthetic-retained",
            name: "SYNTHETIC retained point",
            category: "safe",
            mapId: "hajin",
            coordinateSpaceVersion: "hajin-official-v1-4096",
            x: 0.5,
            y: 0.5,
          },
        ],
      },
      bytes = Buffer.from(JSON.stringify(c));
    await writeFile(join(folder, "markers.json"), bytes);
    oldHeads.push({
      id,
      generation,
      snapshot: base + "markers.json",
      iconDirectory: base + "icons/",
      snapshotDigest: hash(bytes),
      semanticDigest: semantic(c, { safe: hash(icon) }),
    });
  }
  await writeFile(
    join(root, "public/maps/hajin/current-captures.local.json"),
    JSON.stringify({
      version: 1,
      canonicalDigest: auth.canonicalDigest,
      sources: oldHeads,
    }),
  );
  const service = new SourceUpdates(root, { enabled: true, collect });
  t.after(() => service.dispose());
  const first = await service.prepare();
  await service.jobs.get(first.id).work;
  assert.equal((await service.current()).value.sources.length, 5);
  assert.equal(
    (await service.get(first.id)).outcomes.find((o) => o.id === "dmzhub")
      .status,
    "updated",
  );
  await service.reserve(first.id);
  await service.activate(first.id);
  const initial = await service.current();
  assert.equal(initial.value.sources.length, 6);
  assert.deepEqual(initial.value.sources.slice(0, 5), oldHeads);
  const second = await service.prepare();
  await service.jobs.get(second.id).work;
  assert.equal(
    (await service.get(second.id)).outcomes.find((o) => o.id === "dmzhub")
      .status,
    "unchanged",
  );
  await service.reserve(second.id);
  await service.activate(second.id);
  assert.equal((await service.current()).hash, initial.hash);
  await writeFile(
    join(dir, "registration.local.json"),
    receipt.toString() + " ",
  );
  const rejected = await service.prepare();
  await service.jobs.get(rejected.id).work;
  assert.equal(
    (await service.get(rejected.id)).outcomes.find((o) => o.id === "dmzhub")
      .status,
    "error",
  );
  assert.equal((await service.current()).hash, initial.hash);
});
