import test from "node:test";
import assert from "node:assert/strict";
import { paintIssues } from "../helpers/visual-paint.mjs";
import {
  visualManifest,
  visualProfiles,
  continuityIssues,
  destinationIssues,
  visualTotals,
  replaceVisualReport,
  finalizeVisualEvidence,
} from "../helpers/visual-regression.mjs";

test("122 report I/O and browser-close failures still stop all owned resources and retain first failure", async () => {
  const priorError = Error("original visual failure");
  const calls = [];
  await assert.rejects(
    finalizeVisualEvidence({
      priorError,
      writeEvidence: async () => {
        calls.push("write");
        throw Error("ENOSPC");
      },
      closeBrowser: async () => {
        calls.push("close");
        throw Error("close");
      },
      stopServer: async () => {
        calls.push("stop");
      },
    }),
    (error) => error === priorError,
  );
  assert.deepEqual(calls, ["write", "close", "stop"]);
  for (const fail of ["write", "close"]) {
    const calls = [],
      original = Error(fail);
    await assert.rejects(
      finalizeVisualEvidence({
        writeEvidence: async () => {
          calls.push("write");
          if (fail === "write") throw original;
        },
        closeBrowser: async () => {
          calls.push("close");
          throw fail === "close" ? original : Error("secondary");
        },
        stopServer: async () => {
          calls.push("stop");
        },
      }),
      (error) => error === original,
    );
    assert.deepEqual(calls, ["write", "close", "stop"]);
  }
});

test("122 report replacement retries only bounded sharing failures without deleting evidence", async () => {
  let calls = 0;
  const waits = [];
  await replaceVisualReport("next", "current", {
    move: async (from, to) => {
      assert.equal(from, "next");
      assert.equal(to, "current");
      if (++calls < 3) throw Object.assign(Error("sharing"), { code: "EPERM" });
    },
    delay: async (ms) => waits.push(ms),
  });
  assert.equal(calls, 3);
  assert.deepEqual(waits, [50, 100]);
  for (const [code, expected] of [
    ["EBUSY", 6],
    ["ENOSPC", 1],
  ]) {
    calls = 0;
    await assert.rejects(
      replaceVisualReport("next", "current", {
        move: async () => {
          calls++;
          throw Object.assign(Error(code), { code });
        },
        delay: async () => {},
      }),
      { code },
    );
    assert.equal(calls, expected);
  }
});

test("128 source status is an explicit visual target, while unknown families remain rejected", () => {
  const manifest = visualManifest({
    features: [
      { id: "source-updates", path: "/sources/updates/", kind: "guide" },
    ],
    topology: {
      nodes: [
        {
          id: "route:/sources/updates/",
          href: "/sources/updates/",
          family: "source-updates",
        },
      ],
    },
    resolve: (f) => f.path,
  });
  assert.equal(manifest.familyCount, 1);
  assert.equal(manifest.targets.length, 1);
  assert.deepEqual(manifest.targets[0].families, ["source-updates"]);
});

test("122 coverage preserves aliases and rejects an unknown family", () => {
  const features = [
    { id: "a", kind: "guide", path: "/inventory/" },
    { id: "alias", kind: "guide", path: "/inventory/" },
    { id: "owner", kind: "studio", path: "/" },
  ];
  const topology = {
    nodes: [
      { id: "route:/inventory/", href: "/inventory/", family: "inventory" },
    ],
  };
  const m = visualManifest({ features, topology, resolve: (f) => f.path });
  assert.equal(m.targets.length, 1);
  assert.throws(
    () =>
      visualManifest({
        features: [
          ...features,
          { id: "new-kind", kind: "unrecognised", path: "/" },
        ],
        topology,
        resolve: (f) => f.path,
      }),
    /Unclassified/,
  );
  assert.deepEqual(m.targets[0].features, ["a", "alias"]);
  assert.equal(m.excluded.length, 1);
  assert.throws(
    () =>
      visualManifest({
        features,
        topology: {
          nodes: [
            ...topology.nodes,
            { id: "route:/new/", href: "/new/", family: "unclassified-new" },
          ],
        },
        resolve: (f) => f.path,
      }),
    /Unclassified/,
  );
});

test("122 selected profiles have all six widths and explicit variants", () => {
  assert.deepEqual(
    [...new Set(visualProfiles.map((p) => p.width))].sort((a, b) => a - b),
    [320, 390, 768, 900, 1440, 1920],
  );
  assert(visualProfiles.some((p) => p.text === 200));
  assert(visualProfiles.some((p) => p.motion === "reduce"));
  assert(visualProfiles.some((p) => p.collapsed));
});

test("122 continuity catches disappearance, reversal and unrelated anchor jump", () => {
  const row = {
    visible: true,
    open: true,
    x: 64,
    y: 0,
    width: 390,
    scrollWidth: 390,
  };
  assert.deepEqual(continuityIssues([row, row, row]), []);
  assert(
    continuityIssues([row, { ...row, visible: false }, row]).includes(
      "panel-disappeared",
    ),
  );
  assert(
    continuityIssues([row, { ...row, open: false }, row]).includes(
      "open-state-reversed",
    ),
  );
  assert(
    continuityIssues([row, { ...row, x: 70 }, row]).includes("anchor-jumped"),
  );
  assert(
    continuityIssues([row, { ...row, scrollWidth: 410 }]).includes(
      "document-overflow",
    ),
  );
  assert(continuityIssues([]).includes("no-samples"));
  assert(
    continuityIssues([row], { truncated: true }).includes(
      "mutation-records-truncated",
    ),
  );
  const opening = [
    { ...row, open: false },
    ...Array.from({ length: 32 }, () => row),
  ];
  assert.deepEqual(continuityIssues(opening, { allowOpening: true }), []);
  assert(
    continuityIssues([...opening, { ...row, open: false }], {
      allowOpening: true,
    }).includes("open-state-reversed"),
  );
  assert(
    continuityIssues([row, row], {
      mutations: [{ panelRemoved: true }],
    }).includes("panel-disappeared"),
  );
});

test("122 destination checks detect duplicates, wrong paths and lost pack", () => {
  assert(
    destinationIssues({
      expected: "http://test/map/?tool=settings",
      actual: "http://test/map/?tool=recovery",
      documents: [],
    }).includes("wrong-query"),
  );
  const target = "http://127.0.0.1:1/armory/camos/?pack=demo%3Atraining-pack";
  assert.deepEqual(
    destinationIssues({
      expected: target,
      actual: target,
      documents: [target],
    }),
    [],
  );
  assert(
    destinationIssues({
      expected: target,
      actual: target,
      documents: [target, target],
    }).includes("duplicate-document"),
  );
  assert(
    destinationIssues({
      expected: target,
      actual: "http://127.0.0.1:1/",
      documents: [],
    }).includes("wrong-destination"),
  );
  assert(
    destinationIssues({
      expected: target,
      actual: target.split("?")[0],
      documents: [target],
    }).includes("lost-context"),
  );
});

test("122 incomplete/failed cells cannot become complete or passing", () => {
  assert.deepEqual(
    visualTotals(3, [{ status: "passed" }, { status: "failed" }]),
    {
      eligible: 3,
      attempted: 2,
      passed: 1,
      failed: 1,
      notRun: 1,
      complete: false,
      ok: false,
    },
  );
  assert.equal(visualTotals(1, [{ status: "passed" }]).ok, true);
});
test("122 paint oracle rejects opposite-theme blank frames and absent evidence", () => {
  assert(
    paintIssues([{ bright: 0.8, dark: 0 }], "dark").includes(
      "opposite-theme-frame",
    ),
  );
  assert.deepEqual(paintIssues([{ bright: 0.05, dark: 0.8 }], "dark"), []);
  assert(
    paintIssues([{ bright: 1, dark: 0 }], "dark").includes(
      "opposite-theme-frame",
    ),
  );
  assert(
    paintIssues([{ bright: 0, dark: 1 }], "light").includes(
      "opposite-theme-frame",
    ),
  );
  assert(paintIssues([], "dark").includes("no-painted-frames"));
});
