import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  parseItemDirectory,
  matchSourceRows,
  approvedURL,
  parseItemDetail,
  hasUnrecheckedConflict,
} from "../../scripts/lib/item-source-data.mjs";
import {
  collectPicture,
  fetchBounded,
  sha256,
  resumePicture,
  createPictureCheckpoint,
} from "../../scripts/lib/item-picture-collection.mjs";
import { imageInfo } from "../../src/content/portable.mjs";
import { applyTcnoChanges } from "../../scripts/lib/tcno-apply.mjs";
import { loadFixturePack } from "../helpers/catalog.mjs";
const directory =
  '<article data-tile style="--rc: var(--r-common)"><img src="/img/items/chemicals-thumb.webp"><h3><a href="/items/chemicals/">Chemicals</a></h3><span class="tile__accent">common</span></article>';
test("complete source pass preserves disputed unknowns and exact supported fills", async () => {
  const r = JSON.parse(
    await readFile("content/references/item-sources-20261128.json", "utf8"),
  );
  const reverted = r.appliedFacts.filter(
    (f) => f.currentState === "reverted-conflicting",
  );
  assert.equal(reverted.length, 4);
  assert.equal(r.appliedFacts.length - reverted.length, 81);
  for (const f of r.appliedFacts) {
    const pack = loadFixturePack(
        f.packId === "official:mw4-dmz-starter"
          ? "official-starter"
          : "upgrade-observations",
      ),
      i = pack.items.find((i) => i.id === f.itemId);
    assert(i);
    if (f.currentState === "reverted-conflicting") {
      assert.equal(i.rarity, undefined);
      assert(!i.sourceIds.includes("source:item-sources-20261128"));
      assert.equal(
        r.facts.find(
          (c) =>
            c.packId === f.packId &&
            c.itemId === f.itemId &&
            c.field === "rarity",
        ).outcome,
        "conflicting",
      );
    } else {
      assert.equal(i.rarity, f.value);
      assert(i.sourceIds.includes("source:item-sources-20261128"));
    }
  }
  assert.equal(r.items.length, 495);
  assert.equal(
    r.pictures.filter((p) =>
      ["downloaded", "verified-existing"].includes(p.outcome),
    ).length,
    1288,
  );
  assert.equal(
    r.pictures.filter((p) => p.outcome === "unsupported").length,
    22,
  );
});
test("inert directory adapters require exact item identities, approved paths and finite rows", () => {
  const rows = parseItemDirectory("tracker", directory);
  assert.equal(rows[0].rarity, "common");
  assert.equal(
    parseItemDetail("<h1>Chemicals</h1><dt>Rarity</dt><dd>common</dd>", rows[0])
      .rarity,
    "common",
  );
  assert.equal(
    parseItemDetail("<h1>Chemicals</h1><dt>Rarity</dt><dd>rare</dd>", {
      ...rows[0],
      rarity: undefined,
    }).rarity,
    "rare",
  );
  assert.throws(
    () =>
      parseItemDetail(
        "<h1>Chemicals</h1><dt>Rarity</dt><dd>epic</dd>",
        rows[0],
      ),
    /conflicts/,
  );
  assert.throws(() => parseItemDetail("<h1>Other</h1>", rows[0]), /identity/);
  assert.throws(
    () =>
      parseItemDirectory("tracker", directory.replace(">common<", ">epic<")),
    /Conflicting/,
  );
  const prior = {
    outcome: "conflicting",
    evidence: [{ page: "a" }, { page: "b", providerId: "x" }],
  };
  assert(hasUnrecheckedConflict(prior, [{ page: "a" }]));
  assert(
    hasUnrecheckedConflict(
      {
        outcome: "review-required",
        evidence: [{ page: "a" }],
        conflictEvidence: prior.evidence,
      },
      [{ page: "a" }],
    ),
  );
  assert(hasUnrecheckedConflict(prior, []));
  assert(
    !hasUnrecheckedConflict(prior, [
      { page: "a" },
      { page: "b", providerId: "x" },
    ]),
  );
  assert.equal(
    parseItemDirectory(
      "tracker",
      directory.replace('<span class="tile__accent">common</span>', ""),
    )[0].rarity,
    undefined,
  );
  assert.equal(matchSourceRows({ name: "CHEMICALS" }, rows).length, 1);
  assert.equal(matchSourceRows({ name: "Chemical" }, rows).length, 0);
  assert.equal(
    matchSourceRows({ name: "Owner", aliases: ["Chemicals"] }, rows).length,
    1,
  );
  assert.throws(
    () => parseItemDirectory("tracker", directory + directory),
    /duplicate/,
  );
  assert.throws(
    () => parseItemDirectory("tracker", "<script>" + directory + "</script>"),
    /Empty/,
  );
  assert.throws(
    () =>
      parseItemDirectory(
        "tracker",
        directory.replace("/img/items/", "https://evil.test/"),
      ),
    /image path/,
  );
  for (const u of [
    "http://dmzcodex.com/a",
    "https://user@dmzcodex.com/a",
    "https://dmzcodex.com:444/a",
    "https://dmzcodex.com.evil.test/a",
    "file:///a",
  ])
    assert.throws(() => approvedURL(u, "https://dmzcodex.com/"));
});
test("bounded streaming, validated raster, cache reuse, failed decode and stale overwrite preserve files", async () => {
  const root = await mkdtemp(join(tmpdir(), "dmz-images-"));
  try {
    const bytes = await readFile(
      "media/bundled-pictures/items/demo_bundled-token/original.jpg",
    );
    const entry = {
      name: "Fixture",
      file: "fixture.jpg",
      sourceURL: "https://dmzcodex.com/images/items/fixture.jpg",
    };
    let requests = 0,
      decodes = 0;
    const fetcher = async () => {
      requests++;
      return new Response(bytes, { headers: { "content-type": "image/jpeg" } });
    };
    const first = await collectPicture(root, entry, {
      fetcher,
      decode: async () => {
        decodes++;
      },
    });
    assert.equal(first.outcome, "downloaded");
    assert.equal(first.entry.sha256, sha256(bytes));
    assert.equal(
      (await collectPicture(root, first.entry, { fetcher })).outcome,
      "verified-existing",
    );
    assert.equal(requests, 1);
    assert.equal(decodes, 1);
    const checkpoint = createPictureCheckpoint(root);
    await Promise.all([
      checkpoint({ version: 1, pictures: [], pending: ["fixture"] }),
      checkpoint({
        version: 1,
        pictures: [{ assetId: "fixture", ...first }],
        pending: [],
      }),
    ]);
    const ledger = JSON.parse(
      await readFile(join(root, ".local/item-picture-progress.json"), "utf8"),
    );
    const resumed = resumePicture(entry, "fixture", ledger.pictures);
    assert.equal(
      (await collectPicture(root, resumed, { fetcher })).outcome,
      "verified-existing",
    );
    assert.equal(
      requests,
      1,
      "Interrupted pre-register download must resume without fetching",
    );
    assert.equal(
      resumePicture(
        { ...entry, sourceURL: entry.sourceURL + "?changed" },
        "fixture",
        ledger.pictures,
      ).sha256,
      undefined,
    );
    const renamed = await collectPicture(
      root,
      { ...entry, file: "real-format.png" },
      { fetcher, decode: async () => {} },
    );
    assert.equal(renamed.entry.file, "real-format.jpg");
    await assert.rejects(
      collectPicture(root, { ...entry, file: "../bad.jpg" }, { fetcher }),
      /filename/,
    );
    await assert.rejects(
      collectPicture(root, entry, {
        fetcher,
        decode: async () => {
          throw Error("decode failed");
        },
      }),
      /decode failed/,
    );
    assert.deepEqual(
      await readFile(join(root, ".local/item-icons/fixture.jpg")),
      bytes,
    );
    await assert.rejects(
      fetchBounded(entry.sourceURL, 4, { fetcher }),
      /byte limit/,
    );
    await assert.rejects(
      collectPicture(
        root,
        { ...entry, file: "bad.jpg" },
        {
          fetcher: async () =>
            new Response(bytes, { headers: { "content-type": "text/html" } }),
          decode: async () => {},
        },
      ),
      /MIME/,
    );
    assert.equal(
      (
        await collectPicture(
          root,
          { ...entry, file: "budget.jpg" },
          { fetcher, decode: async () => {}, budget: { remaining: 0 } },
        )
      ).outcome,
      "deferred-limit",
    );
    const stale = {
      ...entry,
      ...imageInfo(new Uint8Array(bytes)),
      bytes: bytes.length,
      sha256: "0".repeat(64),
    };
    await assert.rejects(
      collectPicture(root, stale, { fetcher, decode: async () => {} }),
      /register/,
    );
    assert.deepEqual(
      await readFile(join(root, ".local/item-icons/fixture.jpg")),
      bytes,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
test("batch metadata CAS rejects stale data before any write", async () => {
  const root = await mkdtemp(join(tmpdir(), "dmz-cas-"));
  try {
    await mkdir(join(root, "content"), { recursive: true });
    const file = join(root, "content/snapshot.json");
    await writeFile(file, "owner data");
    await assert.rejects(
      applyTcnoChanges(root, [
        { file, text: "changed", expectedBefore: "0".repeat(64) },
      ]),
      /changed/,
    );
    assert.equal(await readFile(file, "utf8"), "owner data");
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
