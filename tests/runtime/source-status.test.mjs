import test from "node:test";
import assert from "node:assert/strict";
import {
  mkdtemp,
  mkdir,
  writeFile,
  readFile,
  rm,
  symlink,
  readdir,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import {
  createSourceStatusHandler,
  readSourceStatus,
} from "../../scripts/source-status.mjs";
import { features, featureURL } from "../../src/ui/feature-registry.mjs";

const itemPath = "content/references/item-sources-20261128.json";
const jobPath =
  "tools/hajin-map/.local/source-updates/12345678-1234-1234-1234-123456789abc.json";
async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), "dmz-source128-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const put = async (path, value) => {
    await mkdir(dirname(join(root, path)), { recursive: true });
    await writeFile(
      join(root, path),
      typeof value === "string" ? value : JSON.stringify(value),
    );
  };
  return { root, put };
}
test("missing sources preserve four domains, fixed routes and unknown counts", async (t) => {
  const { root } = await fixture(t),
    value = await readSourceStatus({ root });
  assert.deepEqual(
    value.domains.map((d) => d.id),
    ["maps", "weapons", "items", "upgrades"],
  );
  for (const d of value.domains) {
    assert.equal(d.state, "unavailable");
    assert.equal(d.attemptAt, null);
    assert.equal(d.lastSuccessAt, null);
    for (const [, url] of d.tools)
      assert.ok(url.startsWith("/") && !url.includes("undefined"));
  }
  assert.equal(
    featureURL(features.find((f) => f.id === "source-updates")),
    "/sources/updates/",
  );
});
test("six map providers retain staged counts, never claim application or capture timestamp", async (t) => {
  const { root, put } = await fixture(t);
  await put(jobPath, {
    createdAt: "2026-12-11T10:00:00Z",
    state: "activated",
    outcomes: [
      "official",
      "codmunity",
      "wzstats",
      "codcentral",
      "mapgenie",
      "dmzhub",
    ].map((id) => ({
      id,
      status: "updated",
      descriptor: {
        id,
        generation: "12345678-1234-1234-1234-123456789abc",
        snapshotDigest: "a".repeat(64),
      },
      diff: { added: 2, changed: 3, missing: 1 },
      private: "SECRET",
    })),
  });
  const value = await readSourceStatus({ root }),
    d = value.domains[0];
  assert.equal(d.state, "available");
  assert.equal(d.observations.length, 6);
  assert.equal(d.partial, true);
  assert.equal(d.lastSuccessAt, null);
  for (const o of d.observations) {
    assert.equal(o.stage, "activated");
    assert.deepEqual(o.counts, {
      added: 2,
      changed: 3,
      unchanged: null,
      missing: 1,
    });
  }
  assert.ok(!JSON.stringify(value).includes("SECRET"));
});
test("failed newest probe retains previous success and does not leak errors", async (t) => {
  const { root, put } = await fixture(t);
  await put(".local/codmunity-monitor.json", {
    latestAttempt: "2026-12-11T10:00:00Z",
    error: "SECRET_TOKEN C:/private",
    lastSuccess: {
      time: "2026-12-10T10:00:00Z",
      result: { profile: "SECRET" },
    },
  });
  const value = await readSourceStatus({ root }),
    d = value.domains[1];
  assert.equal(d.attemptAt, "2026-12-11T10:00:00Z");
  assert.equal(d.lastSuccessAt, "2026-12-10T10:00:00Z");
  assert.equal(d.observations[0].outcome, "failed");
  assert.ok(!JSON.stringify(value).includes("SECRET"));
});
test("mixed activated jobs keep failed providers at attempt stage", async (t) => {
  const { root, put } = await fixture(t);
  await put(jobPath, {
    createdAt: "2026-12-11",
    state: "activated",
    outcomes: [
      { id: "official", status: "error", error: "PRIVATE" },
      {
        id: "dmzhub",
        status: "updated",
        descriptor: {
          id: "dmzhub",
          generation: "12345678-1234-1234-1234-123456789abc",
          snapshotDigest: "a".repeat(64),
        },
      },
    ],
  });
  const d = (await readSourceStatus({ root })).domains[0];
  assert.deepEqual(
    d.observations.map((o) => [o.stage, o.outcome]),
    [
      ["attempt", "failed"],
      ["activated", "success"],
    ],
  );
});
test("all eight gathered item providers are represented; unknown provider scope is marked partial", async (t) => {
  const { root, put } = await fixture(t),
    ids = [
      "codex",
      "tracker",
      "tcno-item-data",
      "tcno",
      "codcentral",
      "game8",
      "gamerant-ingredients",
      "gamerant-printer",
    ];
  await put(itemPath, {
    version: 1,
    sources: ids.map((provider) => ({
      provider,
      capturedAt: "2026-11-28",
      outcome: "retrieved",
    })),
  });
  let d = (await readSourceStatus({ root })).domains[2];
  assert.equal(d.observations.length, 8);
  assert.equal(d.partial, false);
  await put(itemPath, {
    version: 1,
    sources: [{ provider: "unknown-unapproved" }],
  });
  d = (await readSourceStatus({ root })).domains[2];
  assert.equal(d.partial, true);
  assert.equal(d.state, "unavailable");
});
test("affected weapon links resolve against actual public catalog membership; source-only IDs never create routes", async (t) => {
  const { root, put } = await fixture(t);
  await put(".local/weapon-patch-proposal.json", {
    version: 1,
    observations: [
      { weapon: "rezi-12" },
      { weapon: "source-only" },
      { weapon: "../../private" },
      { weapon: "rezi-12" },
    ],
  });
  await put("content/catalog/official-starter/pack.json", {
    pack: { id: "official:mw4-dmz-starter" },
    order: { items: ["mw4:rezi-12"] },
  });
  await put("content/catalog/official-starter/weapons/mw4_rezi-12.json", {
    id: "mw4:rezi-12",
    kind: "weapon",
    name: "Rezi 12",
  });
  const row = (await readSourceStatus({ root })).domains[1];
  assert.deepEqual(row.records, [
    { label: "Rezi 12", href: "/items/mw4--rezi-12/" },
  ]);
  assert.ok(
    row.tools.some(
      ([label, url]) =>
        label === "Review weapon updates" &&
        url === "/local-services/manager/?destination=%2F",
    ),
  );
});
test("current-sized valid snapshots and proposals fit their caps; cumulative facts are not diffs", async (t) => {
  const { root, put } = await fixture(t);
  await put(itemPath, {
    version: 1,
    capturedAt: "2026-11-28",
    sources: [
      { provider: "tcno", capturedAt: "2026-11-28", outcome: "retrieved" },
      { provider: "tracker", capturedAt: "2026-11-28", outcome: "retrieved" },
    ],
    facts: "x".repeat(15000),
    padding: Array(100).fill("x".repeat(15000)),
    totals: { proposedFacts: 900 },
  });
  await put(".local/weapon-patch-proposal.json", {
    version: 1,
    observations: [],
    padding: Array(22).fill("x".repeat(15000)),
  });
  const value = await readSourceStatus({ root });
  assert.equal(value.domains[1].state, "available");
  assert.equal(value.domains[2].state, "available");
  assert.equal(value.domains[3].state, "available");
  assert.equal(value.domains[3].attemptAt, null);
  assert.equal(value.domains[3].lastSuccessAt, "2026-11-28");
  assert.equal(value.domains[3].observations[0].counts.changed, null);
  assert.ok(JSON.stringify(value).length < 65536);
});
test("malformed, oversize, unsafe and deeply nested receipts fail independently", async (t) => {
  const { root, put } = await fixture(t);
  await put(".local/weapon-updates/manager-status.json", "{");
  await put(".local/weapon-patch-proposal.json", " ".repeat(1024 * 1024 + 1));
  await put(itemPath, "[".repeat(34) + "0" + "]".repeat(34));
  await put(jobPath, {
    createdAt: "2026-12-11",
    outcomes: Array(7).fill({ id: "official" }),
  });
  const value = await readSourceStatus({ root });
  assert.ok(value.domains.every((d) => d.state === "unavailable"));
  await put(itemPath, '{"__proto__":{"secret":"x"}}');
  assert.equal(
    (await readSourceStatus({ root })).domains[2].state,
    "unavailable",
  );
});
test("reads never cache stale inputs or modify source files", async (t) => {
  const { root, put } = await fixture(t),
    path = ".local/codmunity-monitor.json";
  await put(path, {
    latestAttempt: "2026-12-10",
    lastSuccess: { time: "2026-12-10" },
    error: null,
  });
  const before = await readFile(join(root, path));
  await readSourceStatus({ root });
  assert.deepEqual(await readFile(join(root, path)), before);
  await put(path, { latestAttempt: "2026-12-11", error: "failure" });
  const value = await readSourceStatus({ root });
  assert.equal(value.domains[1].attemptAt, "2026-12-11");
  assert.equal(value.domains[1].observations[0].outcome, "failed");
  assert.deepEqual(await readdir(root), [".local"]);
});
test("source status refuses symlinked directories", async (t) => {
  const { root, put } = await fixture(t);
  await put("outside/manager-status.json", {
    lastCheck: { action: "check", time: "2026-12-11", result: "success" },
  });
  await mkdir(join(root, ".local"));
  await symlink(
    join(root, "outside"),
    join(root, ".local/weapon-updates"),
    "junction",
  );
  assert.equal(
    (await readSourceStatus({ root })).domains[1].state,
    "unavailable",
  );
});
test("time budget terminates evidence gathering without pretending zero changes", async (t) => {
  const { root } = await fixture(t);
  let clock = 0;
  const v = await readSourceStatus({ root, now: () => (clock += 4000) });
  assert.ok(v.domains.every((d) => d.state === "unavailable"));
});
test("a held file read cannot hold the status response; late completion starts no further reads", async (t) => {
  const { root } = await fixture(t);
  let release,
    calls = 0;
  const held = new Promise((resolve) => (release = resolve)),
    started = performance.now();
  const value = await readSourceStatus({
    root,
    timeoutMs: 30,
    readFile: async () => {
      calls++;
      await held;
      return new TextEncoder().encode("{}");
    },
  });
  assert.ok(performance.now() - started < 1000);
  assert.ok(value.domains.every((d) => d.state === "unavailable" && d.partial));
  assert.equal(calls, 1);
  release();
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(calls, 1);
});
test("HTTP handler rejects mutations, arbitrary paths, origins, remote peers and ambiguous headers", async (t) => {
  const { root } = await fixture(t),
    handler = createSourceStatusHandler({ root, enabled: true });
  async function call(overrides = {}) {
    let status, value, headers;
    const req = {
      url: "/__source-status",
      method: "GET",
      headers: { host: "127.0.0.1:4173" },
      rawHeaders: ["Host", "127.0.0.1:4173"],
      socket: { remoteAddress: "127.0.0.1" },
      ...overrides,
    };
    const handled = await handler(req, {
      writeHead: (s, h) => {
        status = s;
        headers = h;
      },
      end: (v) => (value = JSON.parse(v)),
    });
    return { handled, status, value, headers };
  }
  assert.equal((await call()).status, 200);
  assert.equal((await call()).headers["Cache-Control"], "no-store");
  assert.equal((await call({ method: "POST" })).status, 405);
  assert.equal(
    (await call({ url: "/__source-status?path=secret" })).status,
    404,
  );
  assert.equal(
    (
      await call({
        headers: { host: "127.0.0.1:4173", origin: "https://evil.example" },
      })
    ).status,
    403,
  );
  assert.equal(
    (await call({ socket: { remoteAddress: "8.8.8.8" } })).status,
    403,
  );
  assert.equal(
    (
      await call({
        rawHeaders: ["Host", "127.0.0.1:4173", "Host", "localhost:4173"],
      })
    ).status,
    403,
  );
  assert.equal(
    (
      await call({
        headers: { host: "127.0.0.1:4173", "sec-fetch-site": "cross-site" },
      })
    ).status,
    403,
  );
  assert.equal((await call({ url: "/other" })).handled, false);
});
