import { readWeaponCamos } from "../../src/content/weapon-camos.mjs";
import { camoImagePath } from "../../src/domain/weapon-camos.mjs";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";

// Software acceptance data only. Never reads, copies or changes owner captures.
export async function installSidebarMapFixture(context, base) {
  const painter = await context.newPage();
  let artwork;
  try {
    artwork = await painter.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 4096;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#304837";
      ctx.fillRect(0, 0, 4096, 4096);
      ctx.strokeStyle = "#d5e4b8";
      for (let n = 0; n < 4096; n += 128) {
        ctx.strokeRect(n, 0, 1, 4096);
        ctx.strokeRect(0, n, 4096, 1);
      }
      ctx.font = "64px sans-serif";
      ctx.fillStyle = "white";
      ctx.fillText("SYNTHETIC NAVIGATION FIXTURE", 128, 128);
      const background = canvas.toDataURL("image/png").split(",")[1];
      const tileCanvas = document.createElement("canvas");
      tileCanvas.width = tileCanvas.height = 1024;
      tileCanvas.getContext("2d").drawImage(canvas, 0, 0, 1024, 1024);
      const tile = tileCanvas.toDataURL("image/png").split(",")[1];
      canvas.width = canvas.height = 128;
      ctx.fillStyle = "#d5e4b8";
      ctx.fillRect(16, 16, 96, 96);
      ctx.fillStyle = "#172015";
      ctx.font = "20px sans-serif";
      ctx.fillText("TEST", 36, 70);
      return {
        background,
        tile,
        icon: canvas.toDataURL("image/png").split(",")[1],
      };
    });
  } finally {
    await painter.close();
  }
  const canonical = await readFile(
    new URL("../../tools/hajin-map/src/map/hajin.ts", import.meta.url),
    "utf8",
  );
  const canonicalDigest = canonical.match(/sha256:\s*'([a-f0-9]{64})'/)?.[1];
  assert(canonicalDigest, "Synthetic pointer uses the actual registered frame");
  const icon = "/maps/hajin/official/icons/sidebar-synthetic.png";
  const snapshot = {
    schemaVersion: 1,
    sourcePage:
      "https://www.callofduty.com/guides/modernwarfare4/dmz-maps/hajin",
    capturedAt: "2026-11-01T00:00:00Z",
    synthetic: true,
    categories: [
      { id: "safe", name: "Safes", group: "Synthetic", icon },
      { id: "clinic", name: "Clinics", group: "Synthetic", icon },
      { id: "spawn", name: "Spawn Point", group: "Synthetic", icon },
      {
        id: "other",
        name: "Synthetic other locations",
        group: "Synthetic",
        icon,
      },
    ],
    records: Array.from({ length: 931 }, (_, i) => ({
      id: `sidebar-synthetic-${i}`,
      name: `SYNTHETIC sidebar location ${i}`,
      category:
        i < 141 ? "safe" : i < 160 ? "clinic" : i < 171 ? "spawn" : "other",
      mapId: "hajin",
      coordinateSpaceVersion: "hajin-official-v1-4096",
      x: 0.05 + (i % 31) * 0.029,
      y: 0.05 + Math.floor(i / 31) * 0.029,
    })),
  };
  const bytes = JSON.stringify(snapshot);
  const pointer = {
    version: 1,
    canonicalDigest,
    sources: [
      {
        id: "official",
        snapshot: "/maps/hajin/official/markers.json",
        snapshotDigest: createHash("sha256").update(bytes).digest("hex"),
        iconDirectory: "/maps/hajin/official/icons/",
      },
    ],
  };
  const json = new Map([
    ["/map/maps/hajin/current-captures.local.json", JSON.stringify(pointer)],
    [
      "/map/maps/hajin/providers.local.json",
      JSON.stringify({ version: 1, sources: [] }),
    ],
    ["/map/maps/hajin/official/markers.json", bytes],
    [
      "/map/maps/hajin/roads.local.json",
      JSON.stringify({
        kind: "dmz-road-network",
        version: 1,
        mapId: "hajin",
        coordinateSpaceVersion: "hajin-official-v1-4096",
        name: "SYNTHETIC sidebar roads",
        attribution: "Synthetic software fixture",
        verification: "unverified",
        nodes: [],
        edges: [],
      }),
    ],
  ]);
  const unhandledAssets = [];
  const mediaCoverage = { camoRequests: 0 };
  const camoCatalog = await readWeaponCamos();
  const camoURLs = new Set(
    camoCatalog.weapons.flatMap((weapon) =>
      weapon.rows.map(
        (row) => new URL(camoImagePath(weapon.id, row.id), base).href,
      ),
    ),
  );
  await context.route(base + "/local-camo-images/**", (route) => {
    if (
      camoURLs.has(route.request().url()) &&
      route.request().method() === "GET" &&
      route.request().resourceType() === "image"
    ) {
      mediaCoverage.camoRequests++;
      return route.fulfill({
        contentType: "image/png",
        body: Buffer.from(artwork.icon, "base64"),
      });
    }
    unhandledAssets.push(route.request().url());
    return route.continue();
  });
  await context.route(base + "/map/maps/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (json.has(path))
      return route.fulfill({
        contentType: "application/json",
        body: json.get(path),
      });
    if (
      path === "/map/maps/hajin/v1/background.webp" ||
      /^\/map\/maps\/x01\/(?:dmzhub\/tiles\/[^/]+\/2\/[0-3]\/[0-3]\.webp|codcentral\/floor-[12]\.webp)$/.test(
        path,
      )
    )
      return route.fulfill({
        contentType: "image/png",
        body: Buffer.from(
          path.includes("/dmzhub/tiles/") ? artwork.tile : artwork.background,
          "base64",
        ),
      });
    if (
      path === "/map" + icon ||
      /^\/map\/maps\/x01\/dmzhub\/icons\/[a-z0-9_-]+\.webp$/.test(path)
    )
      return route.fulfill({
        contentType: "image/png",
        body: Buffer.from(artwork.icon, "base64"),
      });
    unhandledAssets.push(path);
    return route.continue();
  });
  return {
    kind: "synthetic-sidebar-931-v1",
    locations: 931,
    safes: 141,
    clinics: 19,
    spawns: 11,
    backgroundPixels: 4096,
    camoPictures: camoURLs.size,
    mediaCoverage,
    unhandledAssets,
  };
}
