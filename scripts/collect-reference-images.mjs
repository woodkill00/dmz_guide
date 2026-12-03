import { sourceArtworkCards } from "../src/content/reference-image-sources.mjs";
// Explicit owner-authorized local collection. No credentials, stealth or challenge solving.
import { chromium } from "playwright";
import { readFile, mkdir, writeFile, rename, unlink } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createHash, randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { assertSafePath, readCatalogFile } from "./catalog.mjs";
import { imageInfo } from "../src/content/portable.mjs";
import { parseFieldReference } from "../src/content/field-reference.mjs";
import {
  approvedReferenceImageURL,
  validateReferenceImages,
  validateReferenceRaster,
  REFERENCE_IMAGE_LIMIT,
  REFERENCE_IMAGE_ROOT,
} from "../src/content/reference-images.mjs";
const root = resolve(fileURLToPath(new URL("..", import.meta.url))),
  registryPath = "src/content/field-reference-images.json";
const requested = process.argv
  .find((arg) => arg.startsWith("--section="))
  ?.split("=")[1];
if (requested && !["traits", "operators", "vehicles"].includes(requested))
  throw Error("Choose traits, operators or vehicles");
const skipDetails = process.argv.includes("--skip-details");
const skinsOnly = process.argv.includes("--skins-only");
const catalog = parseFieldReference(
  new TextDecoder().decode(
    await readCatalogFile(
      root,
      "content/references/field-reference.json",
      8 * 1024 * 1024,
    ),
  ),
);
let previous;
try {
  previous = validateReferenceImages(
    JSON.parse(
      new TextDecoder().decode(
        await readCatalogFile(root, registryPath, 1024 * 1024),
      ),
    ),
  );
} catch (error) {
  throw Error(
    "Existing image register is unreadable; preserved: " + error.message,
  );
}
if (process.argv.includes("--verify")) {
  for (const asset of Object.values(previous.assets)) {
    for (const prefix of [
      ".local/field-reference-images/",
      REFERENCE_IMAGE_ROOT,
    ]) {
      const bytes = await readCatalogFile(
        root,
        prefix + asset.file,
        REFERENCE_IMAGE_LIMIT,
      );
      validateReferenceRaster(asset, bytes);
      if (createHash("sha256").update(bytes).digest("hex") !== asset.sha256)
        throw Error("Reference image digest mismatch");
    }
  }
  console.log(
    JSON.stringify({
      verifiedAssets: Object.keys(previous.assets).length,
      recordsWithArtwork: Object.values(previous.records).filter(
        (r) => r.assetIds.length,
      ).length,
      records: Object.keys(previous.records).length,
    }),
  );
  process.exit(0);
}
const result = {
    version: 1,
    capturedAt: new Date().toISOString(),
    assets: { ...previous.assets },
    records: { ...previous.records },
  },
  observations = [],
  failures = [];
let total = 0,
  pages = 0;
for (const dir of [
  ".local",
  ".local/field-reference-images",
  "tools/hajin-map/public/maps/hajin/providers",
  "tools/hajin-map/public/maps/hajin/providers/field-reference",
]) {
  await assertSafePath(root, dir, { optional: true, directory: true });
  await mkdir(join(root, dir), { recursive: true });
  await assertSafePath(root, dir, { directory: true });
}
async function atomic(path, bytes) {
  await assertSafePath(root, path, { optional: true });
  const temp = path + "." + randomUUID() + ".tmp";
  await assertSafePath(root, temp, { optional: true });
  try {
    await writeFile(join(root, temp), bytes, { flag: "wx" });
    await assertSafePath(root, path, { optional: true });
    await rename(join(root, temp), join(root, path));
  } finally {
    await unlink(join(root, temp)).catch((e) => {
      if (e.code !== "ENOENT") throw e;
    });
  }
}
async function checkpoint() {
  validateReferenceImages(result);
  await atomic(registryPath, JSON.stringify(result, null, 2) + "\n");
  await atomic(
    ".local/field-reference-images/coverage.json",
    JSON.stringify(
      {
        capturedAt: result.capturedAt,
        records: Object.entries(result.records).map(([id, row]) => ({
          id,
          ...row,
        })),
        latestBatch: observations,
        failures,
        uniqueAssets: Object.keys(result.assets).length,
        downloadBytes: total,
      },
      null,
      2,
    ) + "\n",
  );
}
const browser = await chromium.launch({ channel: "msedge", headless: false });
try {
  const context = await browser.newContext(),
    page = await context.newPage(),
    assetContext = await browser.newContext(),
    assetPage = await assetContext.newPage(),
    responses = new Map();
  page.on("response", (r) => {
    if (approvedReferenceImageURL(r.url()) && responses.size < 1024)
      responses.set(r.url(), r);
  });
  async function visit(url) {
    if (++pages > 150) throw Error("Page budget exceeded");
    const r = await page.goto(url, {
      waitUntil: "domcontentloaded",
      timeout: 30000,
    });
    if (r?.status() !== 200 || page.url() !== url)
      throw Error("Public source unavailable: HTTP " + r?.status());
    await page.waitForSelector("main", { timeout: 10000 });
    return true;
  }
  async function asset(url) {
    if (!approvedReferenceImageURL(url)) throw Error("Unapproved raster URL");
    const old = Object.values(result.assets).find((a) => a.sourceUrl === url);
    if (old) {
      try {
        const bytes = await readCatalogFile(
          root,
          REFERENCE_IMAGE_ROOT + old.file,
          REFERENCE_IMAGE_LIMIT,
        );
        validateReferenceRaster(old, bytes);
        if (createHash("sha256").update(bytes).digest("hex") === old.sha256) {
          result.assets[old.sha256] = old;
          return old.sha256;
        }
      } catch {}
    }
    if (Object.keys(result.assets).length >= 512 || total >= 32 * 1024 * 1024)
      throw Error("Image collection budget reached");
    const response = await assetPage.goto(url, {
      waitUntil: "commit",
      timeout: 20000,
    });
    if (
      !response ||
      response.status() !== 200 ||
      assetPage.url() !== url ||
      response.request().redirectedFrom()
    )
      throw Error("Source image response rejected: HTTP " + response?.status());
    const mime = response.headers()["content-type"]?.split(";")[0];
    if (
      !["image/png", "image/jpeg", "image/webp"].includes(mime) ||
      Number(response.headers()["content-length"]) > REFERENCE_IMAGE_LIMIT
    )
      throw Error("Raster MIME/size rejected");
    const bytes = await response.body();
    if (
      bytes.length > REFERENCE_IMAGE_LIMIT ||
      total + bytes.length > 32 * 1024 * 1024
    )
      throw Error("Raster byte limit");
    await assetPage.waitForFunction(
      () => document.querySelector("img")?.naturalWidth > 0,
      {},
      { timeout: 10000 },
    );
    const dims = await assetPage
      .locator("img")
      .first()
      .evaluate((img) => ({
        width: img.naturalWidth,
        height: img.naturalHeight,
      }));
    const info = imageInfo(new Uint8Array(bytes), {
      dimension: 8192,
      pixels: 16 * 1024 * 1024,
    });
    if (
      info.mime !== mime ||
      info.width !== dims.width ||
      info.height !== dims.height
    )
      throw Error("Decoded dimensions differ");
    const sha256 = createHash("sha256").update(bytes).digest("hex"),
      file =
        sha256 +
        "." +
        { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" }[mime];
    const entry = {
      file,
      sha256,
      bytes: bytes.length,
      mime,
      width: info.width,
      height: info.height,
      sourceUrl: url,
    };
    validateReferenceRaster(entry, bytes);
    await atomic(".local/field-reference-images/" + file, bytes);
    await atomic(REFERENCE_IMAGE_ROOT + file, bytes);
    total += bytes.length;
    result.assets[sha256] = entry;
    return sha256;
  }
  const directories = new Map();
  for (const [type, section] of [
    ["vehicle", "vehicles"],
    ["trait", "traits"],
    ["operator", "operators"],
  ]) {
    if (skinsOnly || (requested && requested !== section)) continue;
    try {
      await visit("https://dmzhub.gg/" + section);
      const cards = await page
        .locator("main")
        .evaluate(sourceArtworkCards, { type });
      if (cards.length > 500) throw Error("Directory capacity");
      await page
        .locator('main img[src^="https://cdn.dmzhub.gg/storage/media/"]')
        .evaluateAll((ns) => ns.forEach((n) => (n.loading = "eager")));
      await page.waitForFunction(
        () =>
          [
            ...document.querySelectorAll(
              'main img[src^="https://cdn.dmzhub.gg/storage/media/"]',
            ),
          ].every((n) => n.complete && n.currentSrc),
        {},
        { timeout: 12000 },
      );

      for (const record of catalog.records.filter((r) => r.type === type)) {
        const matches = cards.filter((c) => c.name === record.name);
        if (matches.length !== 1) {
          observations.push({
            id: record.id,
            status: "unmatched-source-identity",
          });
          continue;
        }
        const card = matches[0],
          ids = [],
          errors = [];
        directories.set(record.id, card);
        for (const url of [...new Set(card.images)].slice(0, 16)) {
          try {
            ids.push(await asset(url));
          } catch (error) {
            errors.push(error.message);
            failures.push({
              recordId: record.id,
              sourcePage: card.url,
              url,
              httpStatus: responses.get(url)?.status() || null,
              error: error.message,
            });
          }
        }
        const old = previous.records[record.id];
        const retained = !ids.length && old?.assetIds.length;
        result.records[record.id] = {
          sourcePage: card.url,
          status: ids.length
            ? "available"
            : retained
              ? "retained"
              : card.images.length
                ? "blocked"
                : "source-no-image",
          assetIds: ids.length ? ids : retained ? old.assetIds : [],
        };
        observations.push({
          id: record.id,
          sourcePage: card.url,
          status: result.records[record.id].status,
          observedImages: card.images.length,
          assets: result.records[record.id].assetIds.length,
          errors,
        });
      }
      await checkpoint();
      console.log(
        section,
        JSON.stringify({
          records: cards.length,
          available: Object.values(result.records).filter(
            (r) => r.status === "available",
          ).length,
          assets: Object.keys(result.assets).length,
        }),
      );
    } catch (error) {
      failures.push({ section, error: error.message });
      for (const r of catalog.records.filter(
        (r) => r.type === type && !result.records[r.id],
      ))
        result.records[r.id] = {
          sourcePage: r.sourceUrl,
          status: "blocked",
          assetIds: [],
        };
      await checkpoint();
      console.log(section, "unavailable", error.message);
    }
  }
  // Inspect exact observed detail URLs; collect additional explicitly named hero images and known skin cards.
  for (const record of catalog.records.filter(
    (r) => !skinsOnly && !skipDetails && r.type !== "skin",
  )) {
    const card = directories.get(record.id);
    if (!card) continue;
    try {
      await visit(card.url);
      const detail = await page.locator("main").evaluate((main) => ({
        name: main.querySelector("h1")?.textContent.trim(),
        images: [...main.querySelectorAll("img[alt]")]
          .filter((i) => i.alt.trim())
          .map((i) => ({ name: i.alt.trim(), url: i.currentSrc || i.src })),
        skins: [...main.querySelectorAll("article.skin-card")]
          .filter((n) => n.querySelector("h3"))
          .map((n) => ({
            name: n.querySelector("h3").textContent.trim(),
            images: [...n.querySelectorAll(".skin-card__image > img")].map(
              (i) => i.currentSrc || i.src,
            ),
          })),
      }));
      if (detail.name !== record.name) throw Error("Detail identity mismatch");
      const row = result.records[record.id];
      for (const image of detail.images.filter(
        (i) => i.name === record.name && approvedReferenceImageURL(i.url),
      )) {
        const id = await asset(image.url);
        if (!row.assetIds.includes(id)) row.assetIds.push(id);
        row.status = "available";
      }
      for (const skin of catalog.records.filter(
        (r) => r.type === "skin" && r.operatorId === record.id,
      )) {
        const matches = detail.skins.filter((s) => s.name === skin.name),
          ids = [];
        if (matches.length === 1) {
          for (const url of matches[0].images
            .filter(approvedReferenceImageURL)
            .slice(0, 16))
            ids.push(await asset(url));
          result.records[skin.id] = {
            sourcePage: card.url,
            status: ids.length ? "available" : "source-no-image",
            assetIds: [...new Set(ids)],
          };
          observations.push({
            id: skin.id,
            sourcePage: card.url,
            status: result.records[skin.id].status,
            assets: ids.length,
          });
        } else if (!result.records[skin.id]) {
          result.records[skin.id] = {
            sourcePage: card.url,
            status: "blocked",
            assetIds: [],
          };
          observations.push({
            id: skin.id,
            sourcePage: card.url,
            status: "skin-selector-unresolved",
          });
        }
      }
    } catch (error) {
      failures.push({
        recordId: record.id,
        sourcePage: card.url,
        error: error.message,
      });
    }
    if (pages % 10 === 0) {
      await checkpoint();
      console.log("details", pages);
    }
  }
  if (skinsOnly) {
    for (const parentId of new Set(
      catalog.records.filter((r) => r.type === "skin").map((r) => r.operatorId),
    )) {
      const parent = catalog.records.find((r) => r.id === parentId),
        url = result.records[parentId]?.sourcePage || parent.sourceUrl;
      const publicContext = await browser.newContext(),
        publicPage = await publicContext.newPage();
      try {
        const response = await publicPage.goto(url, {
          waitUntil: "domcontentloaded",
          timeout: 20000,
        });
        if (response?.status() !== 200 || publicPage.url() !== url)
          throw Error("Skin source unavailable: HTTP " + response?.status());
        const title = await publicPage.locator("main h1").innerText();
        if (title.trim() !== parent.name)
          throw Error("Skin parent identity mismatch");
        const cards = await publicPage
          .locator("main")
          .evaluate(sourceArtworkCards, { type: "skin", sourcePage: url });
        for (const skin of catalog.records.filter(
          (r) => r.type === "skin" && r.operatorId === parentId,
        )) {
          const matches = cards.filter((r) => r.name === skin.name);
          if (matches.length !== 1) throw Error("Skin card identity mismatch");
          const ids = [];
          for (const image of matches[0].images) ids.push(await asset(image));
          result.records[skin.id] = {
            sourcePage: url,
            status: ids.length ? "available" : "source-no-image",
            assetIds: [...new Set(ids)],
          };
          observations.push({
            id: skin.id,
            sourcePage: url,
            status: result.records[skin.id].status,
            coverImages: matches[0].images.length,
          });
        }
      } catch (error) {
        failures.push({
          recordId: parentId,
          sourcePage: url,
          error: error.message,
        });
      } finally {
        await publicContext.close();
      }
      await checkpoint();
    }
  }
  for (const r of catalog.records)
    if (!result.records[r.id])
      result.records[r.id] = {
        sourcePage: r.sourceUrl,
        status: "blocked",
        assetIds: [],
      };
  await checkpoint();
  const failureCounts = {};
  for (const row of failures)
    failureCounts[row.error.split("\n")[0]] =
      (failureCounts[row.error.split("\n")[0]] || 0) + 1;
  console.log("FAILURE_SUMMARY", JSON.stringify(failureCounts));
  console.log(
    "DONE",
    JSON.stringify({
      records: Object.keys(result.records).length,
      available: Object.values(result.records).filter((r) => r.assetIds.length)
        .length,
      assets: Object.keys(result.assets).length,
      bytes: total,
      failures: failures.length,
    }),
  );
} finally {
  await browser.close();
}
