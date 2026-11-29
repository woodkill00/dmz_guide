import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { createHash } from "node:crypto";
import {
  reviewedDomain,
  project,
  frameDescriptor,
  sameDescriptor,
  containsGeometry,
  validateDMZHubCapture,
  domainVersion,
} from "../src/map/dmzhub-registration.mjs";
export const reviewedProofPath = fileURLToPath(
  new URL("../registrations/dmzhub-hajin-domain-v1.json", import.meta.url),
);
export const categoryAliases = Object.freeze({
  exfiltration: "dmz_exfil",
  hospital: "dmz_clinic",
  "police-station": "dmz_policeStation",
  "fire-station": "dmz_fireStation",
  "gas-station": "dmz_gasStation",
  "water-gas-station": "dmz_marineGasStation",
  "ammo-armor-cache": "dmz_ammoCache",
  "lieutenant-tower": "dmz_lieutenantHunt",
  "sam-site": "dmz_samSite",
  compound: "dmz_compound",
  "major-poi-labels": "poiLabel",
  "minor-poi-labels": "poiLabelSecondary",
  safe: "safe",
  "bounty-terminal": "bounty",
  "player-s-spawn": "spawn",
  "key-room": "key",
  fortress: "fortress",
});
const hash = (b) => createHash("sha256").update(b).digest("hex");
export function normalizeHajin(
  capture,
  proof,
  iconDirectory,
  icons = {},
  capturedAt = new Date().toISOString(),
) {
  const d = reviewedDomain(proof),
    sourceFrame = frameDescriptor(capture.metadata);
  if (!sameDescriptor(sourceFrame, d.proof.descriptor))
    throw Error("DMZHub frame changed; registration review required.");
  const names = new Map(),
    categories = capture.categories.map((c) => {
      const id = categoryAliases[c.slug] ?? `dmzhub-${c.slug}`;
      names.set(c.id, { id, name: c.name });
      return {
        id,
        name: c.name,
        group: c.layer.replaceAll("-", " "),
        icon:
          iconDirectory + (icons[id]?.name ?? hash(id).slice(0, 20) + ".svg"),
      };
    });
  if (new Set(categories.map((c) => c.id)).size !== categories.length)
    throw Error("Conflicting DMZHub category aliases.");
  const records = capture.feeds.flatMap((feed) =>
    feed.data.map((r) => {
      const category = names.get(r.category_id);
      if (!category) throw Error("Unknown source category.");
      const point = project([r.x * 4096, r.y * 4096], d.matrix),
        ok =
          containsGeometry(r, d.hull) &&
          point.every((n) => Number.isFinite(n) && n >= 0 && n <= 4096);
      return {
        id: r.public_key,
        name: r.title?.replace(/\s+/g, " ").trim() || category.name,
        category: category.id,
        mapId: "hajin",
        coordinateSpaceVersion: "hajin-official-v1-4096",
        x: ok ? point[0] / 4096 : null,
        y: ok ? point[1] / 4096 : null,
        ...(ok ? {} : { placement: "reference" }),
        sourceId: r.id,
        sourceX: r.x * 4096,
        sourceY: r.y * 4096,
        sourceGeometry: r.geometry,
        ...(r.area ? { sourceArea: r.area } : {}),
        notes: `DMZHub source claim; not gameplay verified. ${r.geometry.type !== "Point" || r.area ? "Representative point; full source geometry retained. " : ""}${ok ? "Position inside reviewed raster support." : "Unplaced: full source geometry extends outside reviewed raster support."}`,
      };
    }),
  );
  const normalized = {
    schemaVersion: 1,
    sourcePage: "https://dmzhub.gg/maps/hajin",
    capturedAt,
    sourceFrame,
    registrationEvidence: { version: domainVersion, proof },
    categories,
    records,
  };
  validateDMZHubCapture(normalized);
  return normalized;
}
export async function captureHajinArtifacts(page, capture, signal) {
  const proof = await readFile(reviewedProofPath, "utf8"),
    domain = reviewedDomain(proof);
  if (
    !sameDescriptor(frameDescriptor(capture.metadata), domain.proof.descriptor)
  )
    throw Error("DMZHub map descriptor changed.");
  const icons = capture.categories.map((c) => ({
    id: categoryAliases[c.slug] ?? `dmzhub-${c.slug}`,
    url: c.icon_url || c.presentation?.icon_url || null,
  }));
  for (const row of icons)
    if (
      row.url &&
      !/^https:\/\/cdn\.dmzhub\.gg\/storage\/map-icons\/[a-z0-9-]{1,80}\.webp$/.test(
        row.url,
      )
    )
      throw Error("Unexpected public icon route.");
  signal?.throwIfAborted();
  const result = await page.evaluate(
    async ({ tiles, icons }) => {
      let total = 0,
        fatalBudget = false;
      const hex = (b) =>
        [...new Uint8Array(b)]
          .map((n) => n.toString(16).padStart(2, "0"))
          .join("");
      async function get(url) {
        if (fatalBudget || total >= 16000000)
          throw Error("Source raster budget.");
        const r = await fetch(url, { redirect: "error" });
        if (
          r.status !== 200 ||
          !r.headers.get("content-type")?.includes("image/webp")
        )
          throw Error("Source raster unavailable.");
        const reader = r.body.getReader(),
          parts = [];
        let n = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          n += value.length;
          total += value.length;
          if (total > 16000000) {
            fatalBudget = true;
            await reader.cancel();
            throw Error("Source raster budget.");
          }
          if (n > 500000) {
            await reader.cancel();
            throw Error("Raster exceeds bounds.");
          }
          parts.push(value);
        }
        const b = new Uint8Array(n);
        let p = 0;
        for (const part of parts) {
          b.set(part, p);
          p += part.length;
        }
        return b;
      }
      for (let i = 0; i < tiles.length; i += 4)
        await Promise.all(
          tiles.slice(i, i + 4).map(async ([url, digest]) => {
            const bytes = await get(url);
            if (hex(await crypto.subtle.digest("SHA-256", bytes)) !== digest)
              throw Error("Source tiles changed; registration invalidated.");
            const image = await createImageBitmap(new Blob([bytes]));
            if (image.width !== 512 || image.height !== 512)
              throw Error("Tile dimensions changed.");
            image.close();
          }),
        );
      const output = {};
      for (const row of icons) {
        try {
          if (!row.url) continue;
          const bytes = await get(row.url),
            image = await createImageBitmap(new Blob([bytes]));
          if (
            image.width < 1 ||
            image.height < 1 ||
            image.width > 512 ||
            image.height > 512
          ) {
            image.close();
            throw Error("Icon dimensions.");
          }
          const canvas = document.createElement("canvas");
          canvas.width = canvas.height = 40;
          canvas.getContext("2d").drawImage(image, 0, 0, 40, 40);
          image.close();
          const blob = await new Promise((r) => canvas.toBlob(r, "image/png"));
          const png = new Uint8Array(await blob.arrayBuffer());
          if (png.length > 500000) throw Error("Icon bytes.");
          output[row.id] = [...png];
        } catch (error) {
          if (fatalBudget)
            throw error; /* A missing icon gets an explicit generic local fallback. */
        }
      }
      return output;
    },
    { tiles: domain.proof.tiles, icons },
  );
  signal?.throwIfAborted();
  return {
    proof,
    icons: Object.fromEntries(
      Object.entries(result).map(([id, bytes]) => [id, Buffer.from(bytes)]),
    ),
  };
}
const fallback = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#18231c" stroke="#e7ce7f" stroke-width="3"/><text x="20" y="26" text-anchor="middle" fill="#fff" font-size="19">?</text></svg>',
);
export function collectedHajin(capture, artifacts, iconDirectory) {
  const icons = {};
  for (const c of capture.categories) {
    const id = categoryAliases[c.slug] ?? `dmzhub-${c.slug}`,
      bytes = artifacts.icons[id] ?? fallback,
      ext = artifacts.icons[id] ? "png" : "svg";
    icons[id] = {
      name: hash(id).slice(0, 20) + "." + ext,
      bytes,
      digest: hash(bytes),
    };
  }
  return {
    capture: normalizeHajin(capture, artifacts.proof, iconDirectory, icons),
    icons,
    warnings: [
      "Domain-limited raster alignment; unsupported full geometries retained unplaced. Source claims remain unverified in game.",
    ],
  };
}
export async function reuseSharedHajinIcons(root, result) {
  const { readBounded } = await import("./dmzhub-plugin.mjs");
  let pointer;
  try {
    pointer = JSON.parse(
      await readBounded(
        join(root, "public/maps/hajin/current-captures.local.json"),
        32768,
      ),
    );
  } catch {
    return result;
  }
  let reused = 0;
  for (const sourceId of ["official", "codcentral", "mapgenie"]) {
    const source = pointer.sources?.find((s) => s.id === sourceId);
    if (
      !source ||
      !/^\/maps\/hajin\/captures\/[a-f0-9-]{36}\/(official|codcentral|mapgenie)\/markers\.json$/.test(
        source.snapshot,
      )
    )
      continue;
    try {
      const snapshot = JSON.parse(
        await readBounded(
          join(root, "public", source.snapshot),
          2 * 1024 * 1024,
        ),
      );
      for (const category of result.capture.categories) {
        const target =
          sourceId === "official"
            ? category.id
            : sourceId === "codcentral" &&
                ["safe", "key", "bounty"].includes(category.id)
              ? category.id
              : sourceId === "mapgenie" && category.id === "spawn"
                ? "mapgenie-28409"
                : null;
        if (!target) continue;
        const existing = snapshot.categories.find((c) => c.id === target),
          icon = existing?.icon;
        if (
          typeof icon !== "string" ||
          !icon.startsWith(source.iconDirectory) ||
          !/^[a-zA-Z0-9_.-]+\.(png|svg)$/.test(
            icon.slice(source.iconDirectory.length),
          )
        )
          continue;
        const bytes = await readBounded(join(root, "public", icon), 512 * 1024),
          name = hash(category.id).slice(0, 20) + "." + icon.split(".").at(-1);
        result.icons[category.id] = { name, bytes, digest: hash(bytes) };
        category.icon =
          category.icon.slice(0, category.icon.lastIndexOf("/") + 1) + name;
        reused++;
      }
    } catch {
      /* Retain the bounded source icon or generic fallback. */
    }
  }
  result.warnings.push(`Reused ${reused} existing common map symbols.`);
  return result;
}
