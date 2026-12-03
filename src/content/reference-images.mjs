import { imageInfo } from "./portable.mjs";
import { fieldSourceURL } from "./field-reference.mjs";
export const REFERENCE_IMAGE_LIMIT = 2 * 1024 * 1024;
export const REFERENCE_IMAGE_ROOT =
  "tools/hajin-map/public/maps/hajin/providers/field-reference/";
const filePattern = /^[a-f0-9]{64}\.(png|webp|jpg)$/;
const plain = (v) => v && typeof v === "object" && !Array.isArray(v);
const exact = (v, keys) => {
  if (!plain(v) || Object.keys(v).sort().join() !== [...keys].sort().join())
    throw Error("Invalid reference image metadata");
};
export function approvedReferenceImageURL(value) {
  try {
    const u = new URL(value);
    return (
      u.origin === "https://cdn.dmzhub.gg" &&
      !u.username &&
      !u.password &&
      !u.search &&
      !u.hash &&
      /^\/storage\/media\/20[0-9]{2}\/[01][0-9]\/[a-z0-9-]+\.(png|webp|jpg|jpeg)$/.test(
        u.pathname,
      ) &&
      u.href === value
    );
  } catch {
    return false;
  }
}
export function referenceImagePath(asset) {
  if (!filePattern.test(asset.file))
    throw Error("Unsafe reference image filename");
  return "/map/maps/hajin/providers/field-reference/" + asset.file;
}
export function validateReferenceImages(value) {
  exact(value, ["version", "capturedAt", "assets", "records"]);
  if (
    value.version !== 1 ||
    !Number.isFinite(Date.parse(value.capturedAt)) ||
    JSON.stringify(value).length > 1024 * 1024 ||
    !plain(value.assets) ||
    !plain(value.records) ||
    Object.keys(value.assets).length > 512 ||
    Object.keys(value.records).length > 4096
  )
    throw Error("Reference image register exceeds bounds");
  if (
    Object.values(value.assets).reduce((sum, a) => sum + (a.bytes || 0), 0) >
    32 * 1024 * 1024
  )
    throw Error("Reference artwork total byte limit");
  for (const [id, a] of Object.entries(value.assets)) {
    exact(a, [
      "file",
      "sha256",
      "bytes",
      "mime",
      "width",
      "height",
      "sourceUrl",
    ]);
    if (
      !/^[a-f0-9]{64}$/.test(id) ||
      id !== a.sha256 ||
      !filePattern.test(a.file) ||
      !a.file.startsWith(id + ".") ||
      !approvedReferenceImageURL(a.sourceUrl) ||
      !Number.isSafeInteger(a.bytes) ||
      a.bytes < 1 ||
      a.bytes > REFERENCE_IMAGE_LIMIT ||
      !Number.isSafeInteger(a.width) ||
      !Number.isSafeInteger(a.height) ||
      a.width < 1 ||
      a.height < 1 ||
      a.width > 8192 ||
      a.height > 8192 ||
      a.width * a.height > 16 * 1024 * 1024 ||
      !{ "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" }[
        a.mime
      ] ||
      !a.file.endsWith(
        "." +
          { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" }[
            a.mime
          ],
      )
    )
      throw Error("Invalid reference raster metadata");
  }
  for (const [id, r] of Object.entries(value.records)) {
    exact(r, ["sourcePage", "status", "assetIds"]);
    if (
      !/^[a-z0-9-]+:(trait|operator|vehicle|skin)-[a-z0-9-]+$/.test(id) ||
      !fieldSourceURL(r.sourcePage) ||
      !["available", "source-no-image", "blocked", "retained"].includes(
        r.status,
      ) ||
      !Array.isArray(r.assetIds) ||
      r.assetIds.length > 16 ||
      new Set(r.assetIds).size !== r.assetIds.length ||
      r.assetIds.some((id) => !value.assets[id]) ||
      (r.status === "available" && !r.assetIds.length)
    )
      throw Error("Invalid image record association");
  }
  return value;
}
export function validateReferenceRaster(asset, bytes) {
  if (bytes.length !== asset.bytes || bytes.length > REFERENCE_IMAGE_LIMIT)
    throw Error("Reference image size mismatch");
  const info = imageInfo(new Uint8Array(bytes), {
    dimension: 8192,
    pixels: 16 * 1024 * 1024,
  });
  if (
    info.mime !== asset.mime ||
    info.width !== asset.width ||
    info.height !== asset.height
  )
    throw Error("Reference image raster mismatch");
  return info;
}
