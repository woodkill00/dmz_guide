// Explicit owner-run collection. No startup/build fetches or player storage.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { readCatalog } from "./catalog.mjs";
import { isFixture } from "../src/ui/render.mjs";
import {
  itemProviders,
  parseItemDirectory,
  parseItemDetail,
  matchSourceRows,
  itemName,
  approvedURL,
  text,
  hasUnrecheckedConflict,
} from "./lib/item-source-data.mjs";
import {
  fetchBounded,
  collectPicture,
  sha256,
  resumePicture,
  createPictureCheckpoint,
} from "./lib/item-picture-collection.mjs";
import { applyTcnoChanges } from "./lib/tcno-apply.mjs";
import { policyItem } from "./lib/item-import-policy.mjs";
import { parseTcnoBundle } from "./lib/tcno-data.mjs";
import { readPageDocuments } from "./page-documents.mjs";
import { validatePack } from "../src/content/validate.mjs";
import { readCatalogFile } from "./catalog.mjs";
const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const out = join(root, "test-results/content115");
const json = (x) => JSON.stringify(x, null, 2) + "\n";
const pause = () => new Promise((r) => setTimeout(r, 150));
const date = "2026-11-28";
await mkdir(out, { recursive: true });
const registryBytes = await readFile(join(root, "src/content/item-icons.json"));
const registry = JSON.parse(registryBytes);
let previous = { facts: [], pictures: [], details: [] };
let previousBytes = null;
try {
  previousBytes = Buffer.from(
    await readCatalogFile(
      root,
      "content/references/item-sources-20261128.json",
      4 * 1024 * 1024,
    ),
  );
  previous = JSON.parse(previousBytes);
} catch (e) {
  if (e.code !== "ENOENT") throw e;
}
let resumed = [];
try {
  const ledger = JSON.parse(
    Buffer.from(
      await readCatalogFile(
        root,
        ".local/item-picture-progress.json",
        4 * 1024 * 1024,
      ),
    ),
  );
  if (
    ledger.version === 1 &&
    Array.isArray(ledger.pictures) &&
    ledger.pictures.length <= 2000
  )
    resumed = ledger.pictures;
} catch (e) {
  if (e.code !== "ENOENT")
    console.warn("Resume ledger not admitted:", e.message);
}
const schema = JSON.parse(
  await readFile(join(root, "schemas/pack.schema.json")),
);
const catalog = await readCatalog({ root, schema });
const policySnapshot = {
  catalog,
  pages: await readPageDocuments(root, catalog),
};
const items = catalog.entries
  .filter((e) => !isFixture(e.pack))
  .flatMap((e) =>
    e.pack.items
      .filter((i) => !i.spoiler)
      .map((item) => ({ key: e.key, packId: e.pack.id, item })),
  );
const sources = [],
  rows = [];
for (const [provider, url] of Object.entries(itemProviders)) {
  try {
    const { bytes, mime } = await fetchBounded(url, 4 * 1024 * 1024);
    if (mime !== "text/html") throw Error("Expected item directory HTML");
    const parsed = parseItemDirectory(provider, bytes.toString("utf8"));
    await writeFile(join(out, provider + ".html"), bytes);
    rows.push(...parsed);
    sources.push({
      provider,
      url,
      capturedAt: date,
      sha256: sha256(bytes),
      records: parsed.length,
      outcome: "retrieved",
    });
  } catch (e) {
    sources.push({ provider, url, outcome: "unavailable", reason: e.message });
  }
}
let bindings = items.map((r) => ({
  ...r,
  matches: matchSourceRows(r.item, rows),
}));
const details = [];
let detailResume = previous.details || [];
if (process.argv.includes("--reuse-details"))
  try {
    const local = JSON.parse(
      Buffer.from(
        await readCatalogFile(
          root,
          "test-results/content115/receipt.json",
          8 * 1024 * 1024,
        ),
      ),
    );
    if (Array.isArray(local.details) && local.details.length <= 1000)
      detailResume = local.details;
  } catch (e) {
    if (e.code !== "ENOENT")
      console.warn("Local detail receipt not reusable:", e.message);
  }
if (process.argv.includes("--collect")) {
  const queue = [...rows];
  await Promise.all(
    Array.from({ length: 2 }, async () => {
      while (queue.length) {
        const row = queue.shift(),
          id = sha256(row.page),
          path = join(out, id + ".html");
        try {
          let bytes;
          const old = detailResume.find(
            (d) => d.page === row.page && d.outcome === "retrieved",
          );
          if (process.argv.includes("--reuse-details") && old) {
            bytes = await readFile(path);
            if (bytes.length > 4 * 1024 * 1024 || sha256(bytes) !== old.sha256)
              throw Error("Detail capture changed");
          } else {
            const capture = await fetchBounded(row.page, 4 * 1024 * 1024);
            if (capture.mime !== "text/html")
              throw Error("Expected item detail HTML");
            bytes = capture.bytes;
            await writeFile(path, bytes);
          }
          const data = parseItemDetail(bytes.toString("utf8"), row);
          details.push({
            page: row.page,
            provider: row.provider,
            capturedAt: date,
            sha256: sha256(bytes),
            outcome: "retrieved",
            ...data,
          });
        } catch (e) {
          details.push({
            page: row.page,
            provider: row.provider,
            outcome: "unavailable",
            reason: e.message,
          });
        }
        if (details.length % 100 === 0)
          console.log("Detail pages", details.length, "/", rows.length);
        await pause();
      }
    }),
  );
}
const supplemental = [];
// Other established resources are accounted for, even when normal access fails.
for (const [provider, url] of [
  ["tcno", "https://tools.tcno.co/dmz/fob"],
  ["codcentral", "https://codcentral.net/blog/mw4-dmz-keys/"],
  [
    "game8",
    "https://game8.co/games/Call-of-Duty-Modern-Warfare-4/archives/634455",
  ],
  [
    "gamerant-ingredients",
    "https://gamerant.com/mw4-dmz-all-ingredients-locations/",
  ],
  [
    "gamerant-printer",
    "https://gamerant.com/mw4-dmz-legendary-materials-x01-3d-printer-location/",
  ],
]) {
  try {
    const { bytes, mime } = await fetchBounded(url, 4 * 1024 * 1024);
    if (mime !== "text/html") throw Error("Expected provider HTML");
    await writeFile(join(out, provider + ".html"), bytes);
    const html = bytes.toString("utf8");
    if (provider === "tcno") {
      const chunks = [
        ...new Set(
          [...html.matchAll(/href="([^"?#]+\.js)"/g)]
            .map((m) => approvedURL(m[1], url))
            .filter(
              (u) =>
                new URL(u).origin === "https://tools.tcno.co" &&
                new URL(u).pathname.startsWith("/_app/immutable/chunks/"),
            ),
        ),
      ];
      if (chunks.length > 60) throw Error("TCNO discovery limit");
      let parsed = false;
      for (const path of chunks) {
        const bundleURL = approvedURL(path, url),
          bundle = await fetchBounded(bundleURL, 2_000_000),
          code = bundle.bytes.toString("utf8");
        if (!code.includes("fobUpgrades") || !code.includes("lootSources"))
          continue;
        const data = parseTcnoBundle(code);
        for (const i of Object.values(data.items))
          rows.push({
            provider: "tcno",
            providerId: i.id,
            name: i.name,
            page: url,
            category: i.category,
            rarity: i.rarity?.toLowerCase(),
            sourceHash: sha256(bundle.bytes),
            ...(i.image ? { image: approvedURL(i.image, url) } : {}),
          });
        sources.push({
          provider: "tcno-item-data",
          url: bundleURL,
          capturedAt: date,
          sha256: sha256(bundle.bytes),
          records: Object.keys(data.items).length,
          outcome: "retrieved",
        });
        parsed = true;
        break;
      }
      if (!parsed)
        sources.push({
          provider: "tcno-item-data",
          url,
          outcome: "unavailable",
          reason:
            "No supported static item dataset found; prior catalog preserved",
        });
    } else {
      const article =
        /<article\b[^>]*>([\s\S]*?)<\/article>/.exec(html)?.[1] || html;
      for (const m of article.matchAll(/<img\b[^>]*>/g)) {
        const alt = text(/\balt="([^"]*)"/.exec(m[0])?.[1] || "");
        const raw =
          /\bdata-src="([^"]*)"/.exec(m[0])?.[1] ||
          /\bsrc="([^"]*)"/.exec(m[0])?.[1];
        if (!raw) continue;
        const u = new URL(text(raw), url);
        if (
          !/\.(png|jpe?g|webp)$/i.test(u.pathname) ||
          !(
            (provider === "codcentral" &&
              /^\/assets\/library\/mw4\/dmz\/map\//.test(u.pathname)) ||
            /key|ingredient|printer|material|recipe/i.test(alt)
          )
        )
          continue;
        try {
          supplemental.push({
            url: approvedURL(u.href, url),
            page: url,
            provider,
            name: alt.slice(0, 160) || "Key location reference",
            role: /\/game\//.test(u.pathname) ? "category-glyph" : "reference",
          });
        } catch {
          /* Non-approved artwork origins are not fetched. */
        }
      }
    }
    sources.push({
      provider,
      url,
      capturedAt: date,
      sha256: sha256(bytes),
      outcome: "retrieved",
    });
  } catch (e) {
    sources.push({ provider, url, outcome: "unavailable", reason: e.message });
  }
}
bindings = items.map((r) => ({ ...r, matches: matchSourceRows(r.item, rows) }));
const facts = [],
  changes = [],
  sourcePacks = new Set();
for (const b of bindings) {
  const evidence = b.matches.flatMap((r) => {
    const d = details.find(
      (d) => d.page === r.page && d.outcome === "retrieved",
    );
    const rarity = r.provider === "tcno" ? r.rarity : d?.rarity;
    return /^(common|uncommon|rare|epic|legendary|ultra)$/.test(rarity || "")
      ? [{ ...r, rarity, detailSHA256: d?.sha256 || r.sourceHash }]
      : [];
  });
  const values = [...new Set(evidence.map((r) => r.rarity))];
  if (!values.length) continue;
  const base = {
    packId: b.packId,
    itemId: b.item.id,
    name: b.item.name,
    field: "rarity",
    evidence: evidence.map(({ page, rarity, providerId, detailSHA256 }) => ({
      page,
      rarity,
      ...(providerId ? { providerId } : {}),
      detailSHA256,
    })),
  };
  const prior = previous.facts.find(
    (f) =>
      f.packId === b.packId && f.itemId === b.item.id && f.field === "rarity",
  );
  if (!b.item.rarity && hasUnrecheckedConflict(prior, evidence)) {
    facts.push({
      ...base,
      outcome: "review-required",
      conflictEvidence: prior.conflictEvidence || prior.evidence,
      reason: "Previously disputed evidence could not be fully rechecked.",
    });
    continue;
  }
  const ambiguous = items.some(
    (r) =>
      r.packId === b.packId &&
      r.item.id !== b.item.id &&
      matchSourceRows(r.item, evidence).length,
  );
  if (values.length !== 1 || ambiguous) {
    facts.push({ ...base, outcome: "conflicting" });
    continue;
  }
  if (b.item.rarity) {
    if (itemName(b.item.rarity) !== values[0])
      facts.push({ ...base, outcome: "conflicting", retained: b.item.rarity });
    continue;
  }
  const file = [...catalog.files.keys()].find(
    (p) =>
      p.startsWith(`content/catalog/${b.key}/items/`) &&
      JSON.parse(Buffer.from(catalog.files.get(p))).id === b.item.id,
  );
  if (!file) throw Error("Item source path missing");
  const before = Buffer.from(catalog.files.get(file));
  const after = {
    ...b.item,
    rarity: values[0][0].toUpperCase() + values[0].slice(1),
    sourceIds: [
      ...new Set([...(b.item.sourceIds || []), "source:item-sources-20261128"]),
    ],
  };
  try {
    const protectedItem = await policyItem(
      root,
      file,
      b.item,
      after,
      policySnapshot,
    );
    if (protectedItem.rarity !== after.rarity) {
      facts.push({ ...base, outcome: "manual-locked" });
      continue;
    }
    changes.push({
      file: join(root, file),
      text: json(after),
      expectedBefore: sha256(before),
    });
    sourcePacks.add(b.key);
    facts.push({ ...base, value: after.rarity, outcome: "proposed" });
  } catch (e) {
    facts.push({ ...base, outcome: "review-required", reason: e.message });
  }
}
const pictures = new Map();
for (const [id, entry] of Object.entries(registry.assets)) {
  const targets = [];
  for (const b of bindings)
    if (registry.items[b.packId]?.[b.item.id] === id)
      targets.push({ packId: b.packId, itemId: b.item.id });
  const prior = previous.pictures.find((p) => p.assetId === id);
  pictures.set(id, {
    assetId: id,
    entry,
    role: prior?.role || "item-art",
    targets,
    origin: "existing-register",
  });
}
for (const row of rows.filter((r) => r.image)) {
  let p = [...pictures.values()].find((p) => p.entry.sourceURL === row.image);
  if (!p) {
    const id = "source-" + sha256(row.image).slice(0, 24);
    const extension = /\.(png|webp|jpe?g)$/
      .exec(new URL(row.image).pathname)?.[1]
      ?.replace("jpeg", "jpg");
    if (!extension) continue;
    const slug = new URL(row.page).pathname.split("/").filter(Boolean).at(-1);
    const artSlug = new URL(row.image).pathname
      .split("/")
      .at(-1)
      .replace(/(?:--game-icon|-thumb)?\.(?:png|webp|jpg)$/, "");
    p = {
      assetId: id,
      entry: {
        name: row.name,
        file: id + "." + extension,
        sourceURL: row.image,
        sourcePage: row.page,
        provider:
          row.provider === "codex"
            ? "DMZ Codex"
            : row.provider === "tcno"
              ? "TroubleChute"
              : "DMZTracker",
        attribution:
          "Game imagery: Activision; supplied by provider. Local use under owner-confirmed collection permission; no redistribution grant.",
      },
      role:
        row.provider === "tcno" || slug === artSlug
          ? "item-art"
          : "category-glyph",
      targets: [],
      origin: "directory",
    };
    pictures.set(id, p);
  }
  for (const b of bindings.filter((b) => b.matches.includes(row))) {
    if (!p.targets.some((t) => t.packId === b.packId && t.itemId === b.item.id))
      p.targets.push({ packId: b.packId, itemId: b.item.id });
  }
  if (row.provider === "tcno" && p.assetId.startsWith("source-")) {
    p.entry.provider = "TroubleChute";
    p.role = "item-art";
  }
}
// Full-size art and reference pictures discovered on the detail pages.
for (const d of details.filter((d) => d.outcome === "retrieved")) {
  const row = rows.find((r) => r.page === d.page);
  for (const img of d.images) {
    let p = [...pictures.values()].find((p) => p.entry.sourceURL === img.url);
    if (!p) {
      const id = "source-" + sha256(img.url).slice(0, 24),
        ext = /\.(png|webp|jpe?g)$/i
          .exec(new URL(img.url).pathname)?.[1]
          .toLowerCase()
          .replace("jpeg", "jpg");
      if (!ext) continue;
      const exact =
        itemName(img.alt.replace(/, in-game item icon$/i, "")) ===
        itemName(row.name);
      p = {
        assetId: id,
        entry: {
          name: row.name,
          file: id + "." + ext,
          sourceURL: img.url,
          sourcePage: row.page,
          provider: row.provider === "codex" ? "DMZ Codex" : "DMZTracker",
          attribution:
            "Game imagery: Activision; supplied by provider. Local use under owner-confirmed collection permission; no redistribution grant.",
        },
        role: exact ? "item-art" : "reference",
        targets: [],
        origin: "detail",
      };
      pictures.set(id, p);
    }
    // Related-item pictures belong to their own known identities, never the page host.
    const imageOwner = rows.filter(
      (r) =>
        r.image === img.url ||
        itemName(r.name) ===
          itemName(img.alt.replace(/, in-game item icon$/i, "")),
    );
    for (const b of bindings.filter((b) =>
      b.matches.some((r) => imageOwner.includes(r)),
    ))
      if (
        !p.targets.some((t) => t.packId === b.packId && t.itemId === b.item.id)
      )
        p.targets.push({ packId: b.packId, itemId: b.item.id });
    if (!imageOwner.length && p.origin === "detail")
      for (const b of bindings.filter((b) => b.matches.includes(row)))
        if (
          !p.targets.some(
            (t) => t.packId === b.packId && t.itemId === b.item.id,
          )
        )
          p.targets.push({ packId: b.packId, itemId: b.item.id });
  }
}
for (const s of supplemental)
  if (![...pictures.values()].some((p) => p.entry.sourceURL === s.url)) {
    const id = "source-" + sha256(s.url).slice(0, 24),
      ext = /\.(png|webp|jpe?g)$/i
        .exec(new URL(s.url).pathname)[1]
        .toLowerCase()
        .replace("jpeg", "jpg");
    pictures.set(id, {
      assetId: id,
      entry: {
        name: s.name,
        file: id + "." + ext,
        sourceURL: s.url,
        sourcePage: s.page,
        provider: s.provider,
        attribution:
          "Game imagery: Activision; supplied by provider. Local use under owner-confirmed collection permission; no redistribution grant.",
      },
      role: s.role,
      targets: [],
      origin: "reference-page",
    });
  }
for (const p of pictures.values()) {
  if (/local-illustration|placeholder|generic/.test(p.entry.sourceURL)) {
    p.role = "reference";
    p.roleNote =
      "Provider illustration or generic placeholder; not confirmed game artwork.";
  }
  const names = new Set(
    rows
      .filter((r) => r.image === p.entry.sourceURL)
      .map((r) => itemName(r.name)),
  );
  if (names.size > 1) p.role = "category-glyph";
  p.entry = resumePicture(p.entry, p.assetId, resumed);
}
for (const p of previous.pictures)
  if (!pictures.has(p.assetId)) {
    approvedURL(p.entry.sourceURL, p.entry.sourceURL);
    if (
      !/^source-[a-f0-9]{24}$/.test(p.assetId) ||
      !p.entry.file.startsWith(p.assetId + ".")
    )
      continue;
    pictures.set(p.assetId, {
      ...p,
      origin: "prior-discovery",
      targets: p.targets.filter((t) =>
        items.some((i) => i.packId === t.packId && i.item.id === t.itemId),
      ),
    });
  }
const receipt = {
  version: 1,
  capturedAt: date,
  scope:
    "Existing nonspoiler catalogs; source-reported fields, not gameplay verification. Pictures are unreviewed and local-only.",
  sources,
  facts,
  items: bindings.map((b) => ({
    packId: b.packId,
    itemId: b.item.id,
    name: b.item.name,
    category: b.item.category || "Uncategorized",
    sourcePages: b.matches.map((r) => r.page),
    outcome: b.matches.length ? "matched" : "unmatched",
    missingFields: ["category", "rarity", "description"].filter(
      (k) => !b.item[k],
    ),
  })),
  unmatchedSources: rows.filter(
    (r) => !bindings.some((b) => b.matches.includes(r)),
  ),
  pictures: [],
};
receipt.details = details.map(({ images, ...d }) => ({
  ...d,
  discoveredPictures: images?.length || 0,
}));
receipt.appliedFacts =
  previous.appliedFacts ||
  previous.facts.filter((f) => f.outcome === "applied");
{
  for (const f of previous.facts.filter(
    (f) =>
      ["applied", "conflicting"].includes(f.outcome) ||
      Array.isArray(f.conflictEvidence),
  ))
    if (
      !receipt.facts.some(
        (n) =>
          n.packId === f.packId && n.itemId === f.itemId && n.field === f.field,
      )
    )
      receipt.facts.push(f);
}
const checkpoint = createPictureCheckpoint(root);
const saveProgress = () =>
  checkpoint({
    version: 1,
    pictures: [
      ...receipt.pictures,
      ...resumed.filter(
        (p) =>
          pictures.has(p.assetId) &&
          !receipt.pictures.some((r) => r.assetId === p.assetId),
      ),
    ],
    pending: [...pictures.keys()].filter(
      (id) => !receipt.pictures.some((p) => p.assetId === id),
    ),
  });

if (process.argv.includes("--collect")) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    offline: true,
    serviceWorkers: "block",
  });
  const queue = [...pictures.values()];
  const budget = { remaining: 128 * 1024 * 1024 };
  try {
    await saveProgress();
    await Promise.all(
      Array.from({ length: 3 }, async () => {
        const page = await context.newPage();
        await page.setContent(
          '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:">',
        );
        while (queue.length) {
          const p = queue.shift();
          try {
            const result = await collectPicture(root, p.entry, {
              budget,
              decode: async (bytes, mime) => {
                await page.evaluate(
                  ({ data, mime }) =>
                    new Promise((resolve, reject) => {
                      const img = new Image();
                      const timer = setTimeout(() => {
                        img.src = "";
                        reject(Error("Image decode deadline"));
                      }, 5000);
                      img.onload = () => {
                        clearTimeout(timer);
                        img.naturalWidth && img.naturalHeight
                          ? resolve()
                          : reject(Error("Empty image"));
                      };
                      img.onerror = () => {
                        clearTimeout(timer);
                        reject(Error("Invalid raster"));
                      };
                      img.src = "data:" + mime + ";base64," + data;
                    }),
                  { data: bytes.toString("base64"), mime },
                );
              },
            });
            p.entry = result.entry;
            p.outcome = result.outcome;
          } catch (e) {
            p.outcome = /limit|MIME|raster|extension/.test(e.message)
              ? "unsupported"
              : p.entry.sha256
                ? "conflicting-or-unavailable"
                : "unavailable";
            p.reason = e.message;
          }
          p.review = "unreviewed";
          if (receipt.pictures.length % 50 === 0)
            console.log(
              "Pictures",
              receipt.pictures.length,
              "/",
              pictures.size,
            );
          receipt.pictures.push(p);
          if (
            p.outcome !== "verified-existing" ||
            receipt.pictures.length % 25 === 0
          )
            await saveProgress();
          if (p.outcome !== "verified-existing") await pause();
        }
      }),
    );
    await saveProgress();
  } finally {
    await context.close();
    await browser.close();
  }
} else
  receipt.pictures = [...pictures.values()].map((p) => ({
    ...p,
    outcome: "not-attempted",
    review: "unreviewed",
  }));
receipt.totals = {
  items: items.length,
  discoveredPictures: pictures.size,
  attemptedPictures: receipt.pictures.filter(
    (p) => !["not-attempted", "deferred-limit"].includes(p.outcome),
  ).length,
  outcomes: Object.fromEntries(
    [...new Set(receipt.pictures.map((p) => p.outcome))].map((v) => [
      v,
      receipt.pictures.filter((p) => p.outcome === v).length,
    ]),
  ),
  proposedFacts: changes.length,
};
const validPictures = receipt.pictures.filter((p) =>
  ["downloaded", "verified-existing"].includes(p.outcome),
);
receipt.totals.uniqueSourceURLs = new Set(
  receipt.pictures.map((p) => p.entry.sourceURL),
).size;
receipt.totals.uniqueHashes = new Set(
  validPictures.map((p) => p.entry.sha256),
).size;
receipt.totals.localBytes = validPictures.reduce(
  (n, p) => n + p.entry.bytes,
  0,
);
await writeFile(join(out, "receipt.json"), json(receipt));
if (process.argv.includes("--apply")) {
  if (!process.argv.includes("--collect"))
    throw Error("Collect before applying");
  for (const p of receipt.pictures)
    if (["downloaded", "verified-existing"].includes(p.outcome))
      registry.assets[p.assetId] = p.entry;
  for (const map of Object.values(registry.items))
    for (const [itemId, assetId] of Object.entries(map))
      if (
        assetId.startsWith("source-") &&
        /local-illustration|placeholder|generic/.test(
          registry.assets[assetId]?.sourceURL || "",
        )
      )
        delete map[itemId];
  // New art binds only exact identities and never replaces an existing picture.
  for (const p of receipt.pictures.filter(
    (p) =>
      p.role === "item-art" &&
      ["downloaded", "verified-existing"].includes(p.outcome),
  ))
    for (const t of p.targets) {
      registry.items[t.packId] ||= {};
      const item = items.find(
        (b) => b.packId === t.packId && b.item.id === t.itemId,
      )?.item;
      if (item && itemName(item.name) === itemName(p.entry.name))
        registry.items[t.packId][t.itemId] ||= p.assetId;
    }
  const source = {
    id: "source:item-sources-20261128",
    type: "community",
    title: "DMZTracker and DMZ Codex item-directory capture",
    url: itemProviders.tracker,
    publishedAt: "Not stated",
    reviewedAt: date,
    supports:
      "Exact-name rarity labels reported in the captured item directories; provider reports can be pre-release or outdated. See content/references/item-sources-20261128.json for per-item evidence and conflicts. Not gameplay verification.",
    provenance: {
      kind: "web",
      captureDate: date,
      buildStatus: "unknown",
      lineageKey: "dmztracker-items",
      observationKey: "items-20261128",
    },
  };
  for (const key of sourcePacks) {
    const pack = structuredClone(
      catalog.entries.find((e) => e.key === key).pack,
    );
    for (const change of changes.filter((c) =>
      c.file.includes(join("catalog", key, "items")),
    )) {
      const item = JSON.parse(change.text);
      pack.items[pack.items.findIndex((i) => i.id === item.id)] = item;
    }
    if (!pack.sources.some((s) => s.id === source.id))
      pack.sources.push(source);
    validatePack(pack, schema, { profile: "published" });
  }
  for (const key of sourcePacks) {
    const sourcePath = `content/catalog/${key}/sources/source_item-sources-20261128.json`;
    changes.push({
      file: join(root, sourcePath),
      text: json(source),
      expectedBefore: catalog.files.has(sourcePath)
        ? sha256(Buffer.from(catalog.files.get(sourcePath)))
        : null,
    });
    const path = `content/catalog/${key}/pack.json`,
      bytes = Buffer.from(catalog.files.get(path)),
      descriptor = JSON.parse(bytes);
    if (!descriptor.order.sources.includes(source.id))
      descriptor.order.sources.push(source.id);
    changes.push({
      file: join(root, path),
      text: json(descriptor),
      expectedBefore: sha256(bytes),
    });
  }
  changes.push({
    file: join(root, "src/content/item-icons.json"),
    text: json(registry),
    expectedBefore: sha256(registryBytes),
  });
  for (const f of receipt.facts)
    if (f.outcome === "proposed") {
      f.outcome = "applied";
      if (
        !receipt.appliedFacts.some(
          (a) =>
            a.packId === f.packId &&
            a.itemId === f.itemId &&
            a.field === f.field,
        )
      )
        receipt.appliedFacts.push({ ...f });
    }
  changes.push({
    file: join(root, "content/references/item-sources-20261128.json"),
    text: JSON.stringify(receipt) + "\n",
    expectedBefore: previousBytes ? sha256(previousBytes) : null,
  });
  for (const change of changes)
    if (change.expectedBefore === undefined) {
      try {
        change.expectedBefore = sha256(await readFile(change.file));
      } catch (e) {
        if (e.code !== "ENOENT") throw e;
        change.expectedBefore = null;
      }
    }
  console.log(await applyTcnoChanges(root, changes));
  await writeFile(join(out, "receipt.json"), json(receipt));
}
console.log(receipt.totals);
