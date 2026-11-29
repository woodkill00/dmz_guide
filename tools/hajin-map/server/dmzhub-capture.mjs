import { chromium } from "playwright";
import { captureHajinArtifacts } from "./dmzhub-hajin.mjs";
import {
  boundedTree,
  decodeSection,
  routes,
  sections,
} from "./dmzhub-reference.mjs";
export const publicKey = (v) =>
  typeof v === "string" &&
  /^f_[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(v);
const unit = (v) =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1;
const pair = (v) => Array.isArray(v) && v.length === 2 && v.every(unit);
export function validateMapCapture(map, metadata, feeds) {
  boundedTree(metadata);
  boundedTree(feeds);
  const x01 = map === "x01-black-site",
    revision = x01 ? "x01-v1-wm" : "hajin_v1";
  if (
    !["hajin", "x01-black-site"].includes(map) ||
    metadata?.data?.map?.slug !== map ||
    metadata.data.revision?.slug !== revision ||
    !Array.isArray(metadata.data.layers) ||
    !Array.isArray(metadata.data.surfaces) ||
    metadata.data.surfaces.length !== (x01 ? 2 : 1) ||
    feeds.length !== metadata.data.surfaces.length
  )
    throw Error("Unsupported map frame.");
  const categories = metadata.data.layers.flatMap((l) => {
    if (!Array.isArray(l.categories)) throw Error("Invalid category layer.");
    return l.categories.map((c) => ({ ...c, layer: l.slug }));
  });
  const ids = new Set(categories.map((c) => c.id));
  if (
    categories.length < 1 ||
    categories.length > 100 ||
    ids.size !== categories.length
  )
    throw Error("Invalid categories.");
  for (const c of categories)
    if (
      !Number.isSafeInteger(c.id) ||
      c.id < 1 ||
      typeof c.slug !== "string" ||
      !/^[-a-z0-9]{1,80}$/.test(c.slug) ||
      typeof c.layer !== "string" ||
      !/^[-a-z0-9]{1,80}$/.test(c.layer) ||
      typeof c.name !== "string" ||
      c.name.length < 1 ||
      c.name.length > 100 ||
      /[<>\u0000-\u001f]/.test(c.name) ||
      !["marker", "polygon", "line", "circle", "label"].includes(
        c.renderer_type,
      )
    )
      throw Error("Invalid category metadata.");
  const seen = new Set();
  let vertices = 0,
    unadvertised = 0;
  for (let i = 0; i < feeds.length; i++) {
    const surface = metadata.data.surfaces[i],
      feed = feeds[i],
      expectedSlug = x01 ? `x01-${i ? "2nd" : "1st"}-v1-wm` : "hajin_v1";
    if (
      surface.slug !== expectedSlug ||
      surface.tile_set?.key !== (x01 ? expectedSlug : "hajin_dmz_wm_4k_v2") ||
      surface.tile_set?.manifest?.image?.width !== 4096 ||
      surface.tile_set.manifest.image.height !== 4096 ||
      feed.meta?.truncated !== false ||
      !Array.isArray(feed.data) ||
      !feed.data.length ||
      feed.data.length > 5000
    )
      throw Error("Incomplete map feed or changed raster.");
    const frame = surface.grid?.frame;
    if (
      !frame ||
      ![frame.x, frame.y, frame.width, frame.height].every(unit) ||
      frame.width <= 0 ||
      frame.height <= 0 ||
      frame.x + frame.width > 1 ||
      frame.y + frame.height > 1
    )
      throw Error("Invalid declared grid frame.");
    for (const c of categories) {
      const count = feed.data.filter((r) => r.category_id === c.id).length;
      if (count !== (surface.counts[c.id] ?? 0))
        throw Error("Active category count mismatch.");
    }
    for (const [id, count] of Object.entries(surface.counts))
      if (!ids.has(Number(id))) {
        if (!Number.isInteger(count) || count < 0)
          throw Error("Invalid count.");
        unadvertised += count;
      }
    for (const row of feed.data) {
      if (
        !Number.isSafeInteger(row.id) ||
        seen.has(row.id) ||
        !ids.has(row.category_id) ||
        !unit(row.x) ||
        !unit(row.y) ||
        !publicKey(row.public_key) ||
        (row.title != null &&
          (typeof row.title !== "string" ||
            row.title.length > 120 ||
            /[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(row.title)))
      )
        throw Error("Invalid map feature.");
      seen.add(row.id);
      if (seen.size > 5000) throw Error("Map capacity exceeded.");
      const g = row.geometry;
      let points;
      if (g?.type === "Point") {
        points = [g.coordinates];
        if (
          !pair(g.coordinates) ||
          Math.abs(g.coordinates[0] - row.x) > 1e-8 ||
          Math.abs(g.coordinates[1] - row.y) > 1e-8
        )
          throw Error("Invalid point.");
      } else if (g?.type === "LineString") points = g.coordinates;
      else if (
        !x01 &&
        g?.type === "Polygon" &&
        Array.isArray(g.coordinates) &&
        g.coordinates.length <= 20
      )
        points = g.coordinates.flat();
      else if (!x01 && g?.type === "Circle" && pair(g.center) && unit(g.radius))
        points = [g.center];
      else throw Error("Unsupported source geometry.");
      if (
        !Array.isArray(points) ||
        !points.length ||
        points.length > 1000 ||
        !points.every(pair) ||
        (vertices += points.length) > 100000
      )
        throw Error("Invalid geometry bounds.");
    }
  }
  return {
    map,
    revision,
    categories,
    metadata,
    feeds,
    observed: seen.size,
    unadvertised,
    registration: x01
      ? "native source frame"
      : "required — edge coverage not established",
  };
}
export function x01Snapshot(capture, capturedAt) {
  const file = (v) => v?.split("/").at(-1) || null;
  return {
    schemaVersion: 1,
    mapId: "x01",
    coordinateVersion: "dmzhub-x01-v1-wm-4096",
    source: "https://dmzhub.gg/maps/x01-black-site",
    apiSource: "https://api.dmzhub.gg/api/v2/maps/x01-black-site",
    capturedAt,
    revision: capture.revision,
    categories: capture.categories.map((c) => ({
      id: c.id,
      slug: c.slug,
      name: c.name,
      layer: c.layer,
      renderer: c.renderer_type,
      icon: file(c.icon_url || c.presentation?.icon_url),
    })),
    floors: capture.metadata.data.surfaces.map((s, i) => ({
      id: i + 1,
      slug: s.slug,
      name: s.name,
      grid: s.grid,
    })),
    markers: capture.feeds.flatMap((f, i) =>
      f.data.map((r) => ({
        id: `dmzhub-${r.id}`,
        sourceId: r.id,
        sourceKey: r.public_key,
        floor: i + 1,
        categoryId: r.category_id,
        title: r.title?.replace(/\s+/g, " ").trim() || null,
        x: r.x,
        y: r.y,
        renderer: r.presentation?.renderer || null,
        path: r.geometry.type === "LineString" ? r.geometry.coordinates : null,
        icon: file(r.presentation?.icon_url),
      })),
    ),
  };
}
// The browser is fresh, headed and closed on completion, abort or timeout.
let browserInUse = false;
export async function collectDMZHub(
  scope,
  {
    signal,
    hajinArtifacts = false,
    launch = () =>
      chromium.launch({
        channel: "msedge",
        headless: false,
        chromiumSandbox: true,
      }),
  } = {},
) {
  if (!["maps", "references"].includes(scope))
    throw Error("Unknown capture scope.");
  signal?.throwIfAborted();
  if (browserInUse)
    throw Error("A DMZHub browser collection is already running.");
  browserInUse = true;
  let browser;
  try {
    browser = await launch();
  } catch (e) {
    browserInUse = false;
    throw e;
  }
  const close = () => {
    void browser.close().catch(() => {});
  };
  signal?.addEventListener("abort", close, { once: true });
  const capturedAt = new Date().toISOString(),
    result = { version: 1, capturedAt, sections: {} };
  let artifacts;
  let total = 0;
  try {
    signal?.throwIfAborted();
    let page;
    async function navigate(path) {
      signal?.throwIfAborted();
      await page?.close();
      page = await browser.newPage();
      const url = `https://dmzhub.gg${path}`,
        r = await page.goto(url, {
          waitUntil: "domcontentloaded",
          timeout: 30000,
        });
      if (r?.status() !== 200 || page.url() !== url)
        throw Error("Public page unavailable or redirected.");
      const header = r.headers()["content-length"];
      if (header && Number(header) > 2000000)
        throw Error("Page exceeds bounds.");
      await page.waitForSelector("main", { timeout: 10000 });
      const html = await page.content();
      const bytes = Buffer.byteLength(html);
      total += bytes;
      if (bytes > 2000000 || total > 32000000)
        throw Error("Page budget exceeded.");
      return html;
    }
    async function json(url) {
      return page.evaluate(async (target) => {
        const r = await fetch(target, { redirect: "error" });
        if (
          r.status !== 200 ||
          !r.headers.get("content-type")?.includes("json")
        )
          throw Error("Public API unavailable.");
        const reader = r.body.getReader(),
          parts = [];
        let n = 0;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          n += value.length;
          if (n > 2000000) {
            await reader.cancel();
            throw Error("API budget exceeded.");
          }
          parts.push(value);
        }
        const bytes = new Uint8Array(n);
        let p = 0;
        for (const part of parts) {
          bytes.set(part, p);
          p += part.length;
        }
        return JSON.parse(new TextDecoder().decode(bytes));
      }, url);
    }
    if (scope === "maps")
      for (const map of hajinArtifacts
        ? ["hajin"]
        : ["hajin", "x01-black-site"]) {
        try {
          await navigate(`/maps/${map}`);
          const api = `https://api.dmzhub.gg/api/v2/maps/${map}`,
            metadata = await json(api),
            revision = map === "hajin" ? "hajin_v1" : "x01-v1-wm",
            surfaces =
              map === "hajin"
                ? ["hajin_v1"]
                : ["x01-1st-v1-wm", "x01-2nd-v1-wm"],
            feeds = [];
          for (const surface of surfaces)
            feeds.push(
              await json(
                `${api}/features?revision=${revision}&surface=${surface}&min_x=0&min_y=0&max_x=1&max_y=1`,
              ),
            );
          const capture = validateMapCapture(map, metadata, feeds);
          if (hajinArtifacts)
            artifacts = await captureHajinArtifacts(page, capture, signal);
          result.sections[map] = {
            status: "complete",
            capturedAt,
            ...capture,
            ...(map === "x01-black-site"
              ? { snapshot: x01Snapshot(capture, capturedAt) }
              : {}),
          };
        } catch {
          signal?.throwIfAborted();
          result.sections[map] = {
            status: "blocked",
            diagnostic:
              "Map capture failed validation or public access. Previous data retained.",
          };
        }
      }
    else
      for (const section of sections) {
        try {
          const html = await navigate(routes[section]);
          const directory = await page.evaluate((kind) => {
            const config =
              kind === "weapons"
                ? [
                    "main a.weapon-card",
                    ".weapon-card__name",
                    ".weapon-card__class",
                  ]
                : kind === "missions"
                  ? [
                      "main a.mw4-mission-card",
                      ".mw4-mission-card__name",
                      ".mw4-mission-card__place",
                    ]
                  : ["orders", "orders-x01"].includes(kind)
                    ? [
                        "main .order-page-card a.order-page-card__link",
                        ".order-page-card__title",
                        ".order-page-card__number",
                      ]
                    : null;
            if (!config) return [];
            return [...document.querySelectorAll(config[0])]
              .slice(0, 2001)
              .map((a) => ({
                url: a.getAttribute("href"),
                name: a.querySelector(config[1])?.textContent?.trim(),
                facts: {
                  sourceContext:
                    a.querySelector(config[2])?.textContent?.trim() ?? null,
                },
              }));
          }, section);
          result.sections[section] = decodeSection(
            section,
            html,
            capturedAt,
            directory,
          );
        } catch {
          signal?.throwIfAborted();
          result.sections[section] = {
            status: "blocked",
            records: [],
            observed: 0,
            diagnostic:
              "Public access or data contract unavailable; previous data retained.",
          };
        }
      }
    return { ...boundedTree(result), ...(artifacts ? { artifacts } : {}) };
  } finally {
    signal?.removeEventListener("abort", close);
    try {
      await browser.close();
    } finally {
      browserInUse = false;
    }
  }
}
