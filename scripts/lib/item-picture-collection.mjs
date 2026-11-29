import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile, rename, unlink } from "node:fs/promises";
import { join } from "node:path";
import { assertSafePath, readCatalogFile } from "../catalog.mjs";
import { imageInfo } from "../../src/content/portable.mjs";
import { validateItemIconBytes } from "../item-icons.mjs";
import { approvedURL } from "./item-source-data.mjs";
export const sha256 = (b) => createHash("sha256").update(b).digest("hex");
export function resumePicture(entry, assetId, records) {
  const saved = records.find(
    (s) =>
      s.assetId === assetId &&
      s.entry?.file?.replace(/\.(png|jpg|webp)$/, "") ===
        entry.file.replace(/\.(png|jpg|webp)$/, "") &&
      s.entry?.sourceURL === entry.sourceURL &&
      /^[a-f0-9]{64}$/.test(s.entry?.sha256) &&
      ["downloaded", "verified-existing"].includes(s.outcome),
  );
  if (entry.sha256 || !saved) return entry;
  return {
    ...entry,
    ...Object.fromEntries(
      ["file", "sha256", "bytes", "mime", "width", "height"].map((k) => [
        k,
        saved.entry[k],
      ]),
    ),
  };
}
export function createPictureCheckpoint(root) {
  let pending = Promise.resolve();
  return (value) => {
    const bytes = JSON.stringify(value, null, 2) + "\n";
    if (Buffer.byteLength(bytes) > 4 * 1024 * 1024)
      throw Error("Picture ledger byte limit");
    pending = pending.then(async () => {
      await assertSafePath(root, ".local", { optional: true, directory: true });
      await mkdir(join(root, ".local"), { recursive: true });
      const rel = ".local/item-picture-progress.json",
        temp = rel + "." + randomUUID() + ".tmp";
      await assertSafePath(root, rel, { optional: true });
      await assertSafePath(root, temp, { optional: true });
      try {
        await writeFile(join(root, temp), bytes, { flag: "wx" });
        await assertSafePath(root, rel, { optional: true });
        await rename(join(root, temp), join(root, rel));
      } finally {
        await unlink(join(root, temp)).catch((e) => {
          if (e.code !== "ENOENT") throw e;
        });
      }
    });
    return pending;
  };
}
export async function fetchBounded(url, limit, { fetcher = fetch } = {}) {
  approvedURL(url, url);
  const r = await fetcher(url, {
    redirect: "error",
    signal: AbortSignal.timeout(20000),
  });
  if (!r.ok || !r.body) throw Error("Source HTTP " + r.status);
  if (Number(r.headers.get("content-length")) > limit)
    throw Error("Source byte limit");
  const chunks = [];
  let n = 0;
  for await (const b of r.body) {
    n += b.length;
    if (n > limit) throw Error("Source byte limit");
    chunks.push(b);
  }
  return {
    bytes: Buffer.concat(chunks),
    mime: r.headers.get("content-type")?.split(";")[0],
  };
}
// Caller supplies isolated raster decoding; never execute imported HTML/SVG.
export async function collectPicture(
  root,
  entry,
  { decode, fetcher = fetch, budget } = {},
) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:png|webp|jpg)$/.test(entry.file))
    throw Error("Unsafe image filename");
  let rel = ".local/item-icons/" + entry.file;
  try {
    const bytes = await readCatalogFile(root, rel, 1024 * 1024);
    validateItemIconBytes(entry, bytes);
    return { outcome: "verified-existing", entry };
  } catch {
    /* A failed validation never deletes the old file. */
  }
  if (!decode) throw Error("Raster decoder required");
  if (budget && budget.remaining < 1024 * 1024)
    return { outcome: "deferred-limit", entry };
  if (budget) budget.remaining -= 1024 * 1024; // Reserve before concurrent fetches.
  const { bytes, mime } = await fetchBounded(entry.sourceURL, 1024 * 1024, {
    fetcher,
  });
  if (budget) budget.remaining += 1024 * 1024 - bytes.length;
  const info = imageInfo(new Uint8Array(bytes));
  if (info.mime !== mime) throw Error("Image MIME mismatch");
  if (entry.sha256) validateItemIconBytes(entry, bytes);
  const metadata = {
    ...entry,
    ...info,
    bytes: bytes.length,
    sha256: sha256(bytes),
  };
  const ext = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" }[
    info.mime
  ];
  if (!ext || (entry.sha256 && !entry.file.endsWith("." + ext)))
    throw Error("Image extension mismatch");
  metadata.file = entry.file.replace(/\.(png|jpg|webp)$/, "." + ext);
  rel = ".local/item-icons/" + metadata.file;
  await decode(bytes, info.mime);
  for (const dir of [".local", ".local/item-icons"]) {
    await assertSafePath(root, dir, { optional: true, directory: true });
    await mkdir(join(root, dir), { recursive: true });
  }
  const temp = rel + "." + randomUUID() + ".tmp";
  await assertSafePath(root, rel, { optional: true });
  await assertSafePath(root, temp, { optional: true });
  try {
    await writeFile(join(root, temp), bytes, { flag: "wx" });
    await assertSafePath(root, rel, { optional: true });
    await rename(join(root, temp), join(root, rel));
  } finally {
    await unlink(join(root, temp)).catch((e) => {
      if (e.code !== "ENOENT") throw e;
    });
  }
  return { outcome: "downloaded", entry: metadata };
}
