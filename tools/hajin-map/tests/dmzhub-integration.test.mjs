import { test } from "node:test";
import assert from "node:assert/strict";
import {
  decodeSection,
  compareIdentity,
  boundedTree,
} from "../server/dmzhub-reference.mjs";
import { validateMapCapture } from "../server/dmzhub-capture.mjs";
import { DMZHubJobs, dmzhubPlugin } from "../server/dmzhub-plugin.mjs";
import {
  mkdtemp,
  rm,
  writeFile,
  readFile,
  mkdir,
  link,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:http";
import { validateHubSnapshot, hubFeatureURL } from "../src/x01/dmzhub-model.ts";
import { localProviderSources } from "../src/map/local-providers.ts";
const html = (p) =>
  `<script>self.__next_f.push(${JSON.stringify([1, `1:${JSON.stringify(["$", null, p])}\n`])})</script>`;
test("Flight props use actual recipes, quantities and unknown scope", () => {
  const p = decodeSection(
    "recipes",
    html({
      initial: { search: "" },
      recipes: [
        {
          id: 1,
          slug: "sample",
          item: { name: "Sample" },
          items: [{ quantity: 4 }],
          costs: [],
          max_printable: 11,
          availability: null,
        },
      ],
    }),
  );
  assert.equal(p.status, "complete");
  assert.equal(p.records[0].facts.items[0].quantity, 4);
  assert.equal(p.records[0].facts.availability, null);
  assert.match(
    compareIdentity(p.records[0], [{ id: "a", name: "Sample" }]).facts,
    /Unknown/,
  );
});
test("partial items never establish complete coverage; stable IDs unique", () => {
  const p = {
    endpoint: "/items?sort=newest&per_page=50",
    lastPage: 6,
    initial: [{ id: 1, name: "Example", slug: "example" }],
  };
  assert.equal(decodeSection("items", html(p)).status, "partial");
  assert.throws(
    () =>
      decodeSection(
        "items",
        html({ ...p, initial: [...p.initial, ...p.initial] }),
      ),
    /Duplicate/,
  );
});
test("inert decoder does not execute scripts or mistake challenge for empty data", () => {
  assert.equal(
    decodeSection("orders", '<script>throw Error("executed")</script>').status,
    "unsupported",
  );
  assert.equal(
    decodeSection("recipes", "Just a moment...").status,
    "unsupported",
  );
  assert.throws(() => decodeSection("items", "x".repeat(2000001)), /2MB/);
  let v = {};
  for (let i = 0; i < 82; i++) v = { v };
  assert.throws(() => boundedTree(v), /limits/);
});
test("identity matching normalizes names but retains ambiguity", () => {
  const r = { name: " EXAMPLE ", type: "items" };
  assert.equal(
    compareIdentity(r, [{ id: "1", name: "Example" }]).state,
    "identity match",
  );
  assert.equal(
    compareIdentity(r, [
      { id: "1", name: "Example" },
      { id: "2", name: "example" },
    ]).state,
    "ambiguous",
  );
});
test("shared comparison uses declared aliases and shows explicit field differences", () => {
  const r = compareIdentity(
    {
      name: "Synthetic alias",
      type: "items",
      facts: { rarity: "Epic", category: { name: "Gear" } },
    },
    [
      {
        id: "item",
        name: "Synthetic item",
        aliases: ["Synthetic alias"],
        rarity: "Rare",
        category: "Gear",
      },
    ],
  );
  assert.equal(r.state, "differences");
  assert.equal(r.differences[0].current, "Rare");
  assert.equal(r.differences[0].source, "Epic");
});
test("manual ownership remains unknown and directory-only references cannot claim full details", () => {
  const manual = decodeSection(
    "manuals",
    html({
      manuals: [
        {
          id: 1,
          slug: "manual-synthetic",
          name: "Manual: Synthetic",
          rarity: null,
          weapon: { id: 1, slug: "synthetic", name: "Synthetic" },
        },
      ],
      account: null,
    }),
  );
  assert.equal(manual.records[0].facts.rarity, null);
  assert.equal(
    manual.records[0].url,
    "https://dmzhub.gg/items/manual-synthetic",
  );
  const directory = decodeSection("weapons", "", undefined, [
    {
      name: "Synthetic weapon",
      url: "/weapons/synthetic",
      facts: { sourceContext: "Synthetic class" },
    },
  ]);
  assert.equal(directory.status, "partial");
  assert.throws(
    () =>
      decodeSection("weapons", "", undefined, [
        { name: "Synthetic weapon", url: "https://evil.example/weapon" },
      ]),
    /identity/,
  );
});
test("map validation rejects unsupported revisions, malformed geometry and truncated feeds", () => {
  assert.throws(() => validateMapCapture("hajin", { data: {} }, []));
});
test("all supported raw geometry remains staged behind registration, inactive counts disclosed", () => {
  const types = [
    { type: "Point", coordinates: [0.5, 0.5] },
    { type: "Circle", center: [0.5, 0.5], radius: 0.1 },
    {
      type: "LineString",
      coordinates: [
        [0.4, 0.4],
        [0.5, 0.5],
      ],
    },
    {
      type: "Polygon",
      coordinates: [
        [
          [0.4, 0.4],
          [0.5, 0.4],
          [0.4, 0.4],
        ],
      ],
    },
  ];
  const metadata = {
    data: {
      map: { slug: "hajin" },
      revision: { slug: "hajin_v1" },
      layers: [
        {
          slug: "loot",
          categories: [
            {
              id: 1,
              slug: "synthetic",
              name: "Synthetic",
              renderer_type: "marker",
            },
          ],
        },
      ],
      surfaces: [
        {
          slug: "hajin_v1",
          counts: { 1: 4, 2: 3 },
          tile_set: {
            key: "hajin_dmz_wm_4k_v2",
            manifest: { image: { width: 4096, height: 4096 } },
          },
          grid: { frame: { x: 0, y: 0, width: 1, height: 1 } },
        },
      ],
    },
  };
  const feed = {
    meta: { truncated: false },
    data: types.map((geometry, i) => ({
      id: i + 1,
      public_key: `f_00000000-0000-0000-0000-00000000000${i}`,
      category_id: 1,
      x: 0.5,
      y: 0.5,
      geometry,
    })),
  };
  const result = validateMapCapture("hajin", metadata, [feed]);
  assert.equal(result.observed, 4);
  assert.equal(result.unadvertised, 3);
  assert.match(result.registration, /required/);
  assert.deepEqual(result.feeds[0].data[3].geometry, types[3]);
  assert.throws(
    () =>
      validateMapCapture("hajin", metadata, [
        { ...feed, meta: { truncated: true } },
      ]),
    /Incomplete/,
  );
  feed.data[1].geometry.radius = -1;
  assert.throws(
    () => validateMapCapture("hajin", metadata, [feed]),
    /geometry/,
  );
});
test("source UUID links are exact, legacy compatible and malformed keys refused", async () => {
  const snapshot = JSON.parse(
    await readFile(new URL("../src/x01/dmzhub-snapshot.json", import.meta.url)),
  );
  validateHubSnapshot(snapshot);
  assert.equal(snapshot.markers.filter((r) => r.sourceKey).length, 125);
  assert.match(hubFeatureURL(snapshot, snapshot.markers[0]), /\?point=f_/);
  const old = structuredClone(snapshot);
  delete old.markers[0].sourceKey;
  validateHubSnapshot(old);
  assert.equal(hubFeatureURL(old, old.markers[0]), old.source);
  old.markers[0].sourceKey = "https://evil.example";
  assert.throws(() => validateHubSnapshot(old), /marker/);
});
test("sixth source still requires reviewed digest-bound registration", () => {
  const entry = {
    id: "dmzhub",
    authorization: "Synthetic fixture",
    canonicalDigest:
      "377393bf8bb36140ee97702e2ce3950acc7f62841f9bf66f9a9adc8a9f740acb",
    rms: 4,
    maxError: 8,
    heldOut: 3,
    snapshotDigest: "a".repeat(64),
    registrationDigest: "b".repeat(64),
  };
  assert.equal(
    localProviderSources({ version: 1, sources: [entry] })[0].id,
    "dmzhub",
  );
  assert.throws(
    () => localProviderSources({ version: 1, sources: [{ ...entry, rms: 9 }] }),
    /registration/,
  );
});
const candidate = (status = "complete") => ({
  version: 1,
  capturedAt: "2026-11-29T12:00:00.000Z",
  sections: {
    recipes: {
      status,
      capturedAt: "2026-11-29T12:00:00.000Z",
      records: [{ id: "1", name: "Synthetic example" }],
    },
  },
});
async function fixture(t, options = {}) {
  const root = await mkdtemp(join(tmpdir(), "dmzhub117-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  return new DMZHubJobs({ root, enabled: true, ...options });
}
test("simultaneous starts admit one job and cancellation waits for owned cleanup", async (t) => {
  let finish, started;
  const called = new Promise((r) => {
    started = r;
  });
  const jobs = await fixture(t, {
    collect: async () =>
      new Promise((r) => {
        finish = r;
        started();
      }),
  });
  const attempts = await Promise.allSettled([
    jobs.start("maps"),
    jobs.start("maps"),
  ]);
  assert.equal(attempts.filter((r) => r.status === "fulfilled").length, 1);
  await called;
  jobs.cancel(jobs.job.id);
  await jobs.completion;
  await assert.rejects(jobs.start("maps"), /already/);
  finish({ sections: {} });
  await new Promise((r) => setImmediate(r));
  assert.equal(jobs.busy, false);
});
test("all-blocked checks remain visible and do not replace previously successful facts", async (t) => {
  let blocked = false;
  const jobs = await fixture(t, {
    collect: async () =>
      blocked
        ? {
            sections: {
              recipes: {
                status: "blocked",
                diagnostic: "Synthetic blocked scope",
              },
            },
          }
        : candidate(),
  });
  await jobs.start("references");
  await jobs.completion;
  blocked = true;
  await jobs.start("references");
  await jobs.completion;
  const s = await jobs.status();
  assert.equal(s.lastAttempt.recipes.status, "blocked");
  assert.equal(s.sections.recipes.status, "complete");
  assert.equal((await jobs.draft()).sections.recipes.records.length, 1);
});
test("X01 live comparison is bound to installed and draft bytes", async (t) => {
  const snapshot = JSON.parse(
    await readFile(new URL("../src/x01/dmzhub-snapshot.json", import.meta.url)),
  );
  const jobs = await fixture(t, {
    collect: async () => ({
      capturedAt: "2026-11-29T12:00:00Z",
      sections: {
        "x01-black-site": {
          status: "complete",
          snapshot,
          capturedAt: "2026-11-29T12:00:00Z",
        },
      },
    }),
  });
  const folder = join(jobs.root, "tools/hajin-map/src/x01");
  await mkdir(folder, { recursive: true });
  await writeFile(
    join(folder, "dmzhub-snapshot.json"),
    JSON.stringify(snapshot),
  );
  await jobs.start("maps");
  await jobs.completion;
  assert.equal((await jobs.status()).comparison.status, "unchanged");
  const installedFile = join(folder, "dmzhub-snapshot.json"),
    original = await readFile(installedFile);
  const changed = structuredClone(snapshot);
  changed.markers[0].title = "Synthetic changed title";
  await writeFile(installedFile, JSON.stringify(changed));
  assert.equal((await jobs.status()).comparison.status, "stale");
  assert.equal((await jobs.draft()).comparison.status, "stale");
  await writeFile(installedFile, original);
  const draftFile = join(jobs.directory, "latest.json"),
    draft = JSON.parse(await readFile(draftFile));
  draft.sections["x01-black-site"].snapshot.markers[0].title =
    "Synthetic changed candidate";
  await writeFile(draftFile, JSON.stringify(draft));
  assert.equal((await jobs.status()).comparison.status, "stale");
  assert.equal((await jobs.draft()).comparison.status, "stale");
});
test("jobs preserve complete data on partial/error, expose freshness and hash", async (t) => {
  let next = candidate();
  const jobs = await fixture(t, {
    collect: async () => next,
    now: () => Date.parse("2026-12-01T12:00:00Z"),
  });
  await jobs.start("references");
  await jobs.completion;
  const first = await jobs.draft();
  assert.equal(jobs.job.state, "complete");
  assert.equal((await jobs.status()).sections.recipes.stale, true);
  next = candidate("partial");
  await jobs.start("references");
  await jobs.completion;
  assert.equal((await jobs.draft()).sections.recipes.status, "complete");
  next = { sections: { recipes: { status: "blocked" } } };
  await jobs.start("references");
  await jobs.completion;
  assert.equal(jobs.job.state, "failed");
  assert.equal(
    (await jobs.draft()).sections.recipes.records[0].id,
    first.sections.recipes.records[0].id,
  );
  assert.match(first.sha256, /^[a-f0-9]{64}$/);
});
test("disabled, duplicate, wrong-ID cancel and timeout retain candidate", async (t) => {
  const jobs = await fixture(t, {
    collect: async (_, { signal }) =>
      new Promise((_, reject) =>
        signal.addEventListener("abort", () => reject(Error("abort"))),
      ),
    timeout: 40,
  });
  jobs.enabled = false;
  await assert.rejects(jobs.start("maps"), /disabled/);
  jobs.enabled = true;
  const first = await jobs.start("maps");
  await assert.rejects(jobs.start("maps"), /already/);
  assert.throws(
    () => jobs.cancel("00000000-0000-0000-0000-000000000000"),
    /changed/,
  );
  assert.equal(jobs.job.state, "running");
  jobs.cancel(first.id);
  await jobs.completion;
  assert.equal(jobs.job.state, "cancelled");
  await jobs.start("maps");
  await jobs.completion;
  assert.equal(jobs.job.state, "failed");
  assert.deepEqual((await jobs.draft()).sections, {});
});
test("changed candidate and hardlinked storage are refused without replacing data", async (t) => {
  let change = false;
  const jobs = await fixture(t, {
    collect: async () => {
      if (change) await writeFile(join(jobs.directory, "latest.json"), "{}");
      return candidate();
    },
  });
  await jobs.start("references");
  await jobs.completion;
  change = true;
  await jobs.start("references");
  await jobs.completion;
  assert.equal(jobs.job.state, "failed");
  const original = join(jobs.directory, "latest.json"),
    other = join(jobs.directory, "linked.json");
  await link(original, other);
  await assert.rejects(jobs.read(), /Linked/);
});
test("middleware requires loopback, exact Origin/token, finite scope and body bounds", async (t) => {
  const jobs = await fixture(t, { collect: async () => candidate() });
  let handler;
  const server = createServer((req, res) =>
    handler(req, res, () => {
      res.statusCode = 404;
      res.end();
    }),
  );
  dmzhubPlugin({ service: jobs }).configureServer({
    httpServer: server,
    middlewares: { use: (_, h) => (handler = h) },
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  t.after(() => new Promise((r) => server.close(r)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const initial = await fetch(`${base}/status`).then((r) => r.json());
  assert.equal(initial.enabled, true);
  const headers = {
    "content-type": "application/json",
    "x-dmzhub-token": initial.token,
    origin: base,
  };
  assert.equal(
    (
      await fetch(`${base}/check`, {
        method: "POST",
        headers: { ...headers, origin: "https://evil.example" },
        body: '{"scope":"maps"}',
      })
    ).status,
    403,
  );
  assert.equal(
    (
      await fetch(`${base}/check`, {
        method: "POST",
        headers,
        body: '{"scope":"arbitrary"}',
      })
    ).status,
    409,
  );
  assert.equal(
    (
      await fetch(`${base}/check`, {
        method: "POST",
        headers,
        body: "x".repeat(4097),
      })
    ).status,
    413,
  );
  assert.equal(
    (
      await fetch(`${base}/check`, {
        method: "POST",
        headers,
        body: '{"scope":"references"}',
      })
    ).status,
    200,
  );
  await jobs.completion;
  assert.equal((await fetch(`${base}/draft`)).status, 200);
});
