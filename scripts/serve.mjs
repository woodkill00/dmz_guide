import { createServer } from "node:http";
import { stat, readFile } from "node:fs/promises";
import { resolve, join, extname, sep, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../dist");
// Static release archives retain the standalone server without repository tools.
let keyImageReader;
async function keyImage(raw) {
  keyImageReader ||= import("./key-images.mjs").then(
    ({ createKeyImageReader }) =>
      createKeyImageReader({ root: resolve(root, "..") }),
  );
  try {
    return await (
      await keyImageReader
    )(raw);
  } catch {
    return { status: 404 };
  }
}
let weaponArtReader;
let camoImageReader;
async function camoImage(raw) {
  try {
    camoImageReader ||= import("./camo-images.mjs").then(
      ({ createCamoImageReader }) =>
        createCamoImageReader({ root: resolve(root, "..") }),
    );
    return await (
      await camoImageReader
    )(raw);
  } catch {
    return { status: 404 };
  }
}
async function weaponArt(raw) {
  weaponArtReader ||= import("./weapon-art.mjs").then(
    ({ createWeaponArtReader }) =>
      createWeaponArtReader({ root: resolve(root, "..") }),
  );
  try {
    return await (
      await weaponArtReader
    )(raw);
  } catch {
    return { status: 404 };
  }
}
let itemIconReader;
let itemIconAvailability;
async function availableItemIcons() {
  try {
    itemIconAvailability ||= import("./item-icons.mjs").then(
      ({ listAvailableItemIcons }) =>
        listAvailableItemIcons({ root: resolve(root, "..") }),
    );
    return await itemIconAvailability;
  } catch {
    return [];
  }
}
async function itemIcon(raw) {
  try {
    itemIconReader ||= import("./item-icons.mjs").then(
      ({ createItemIconReader }) =>
        createItemIconReader({ root: resolve(root, "..") }),
    );
    return await (
      await itemIconReader
    )(raw);
  } catch {
    return { status: 404 };
  }
}
let siteAuditReader;
async function siteAudit(raw) {
  try {
    siteAuditReader ||= import("./site-audit-report.mjs").then(
      ({ createSiteAuditReader }) =>
        createSiteAuditReader({ root: resolve(root, "..") }),
    );
    return await (
      await siteAuditReader
    )(raw);
  } catch {
    return { status: 404 };
  }
}
let configuredGuidePort;
try {
  configuredGuidePort = (await import("../src/domain/local-services.mjs"))
    .LOCAL_SERVICE_PORTS.guide;
} catch (error) {
  if (error.code !== "ERR_MODULE_NOT_FOUND") throw error;
}
const args = process.argv.slice(2),
  portIndex = args.indexOf("--port");
const port = Number(
  process.env.PORT ||
    (portIndex >= 0
      ? args[portIndex + 1]
      : args.find((a) => /^\d+$/.test(a))) ||
    configuredGuidePort ||
    4173,
);
if (!Number.isInteger(port) || port < 1 || port > 65535)
  throw new Error("Port must be an integer from 1 to 65535.");
try {
  if (!(await stat(join(root, "index.html"))).isFile())
    throw new Error("Missing reader index");
} catch {
  console.error(
    "Reader build is missing. In a source checkout run npm run build, then npm start. For a static release, extract the complete ZIP. Repository Content Studio uses npm run author and needs no reader build.",
  );
  process.exit(1);
}
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".wasm": "application/wasm",
  ".gz": "application/gzip",
};
let mapHandler, serviceLinks, inlineItems, sourceStatus;
let serviceSources = () => "";
const server = createServer(async (req, res) => {
  if (args.includes("--maps")) {
    const match = /^(127\.0\.0\.1|localhost):(\d+)$/.exec(
      req.headers.host || "",
    );
    const hostCount = req.rawHeaders.filter(
      (value, index) => index % 2 === 0 && value.toLowerCase() === "host",
    ).length;
    if (!match || Number(match[2]) !== port || hostCount !== 1) {
      res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end(
        req.method === "HEAD"
          ? undefined
          : "Use the local server address and port.",
      );
    }
  }
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; script-src 'self'" +
      (req.url?.startsWith("/field-desk/") ||
      req.url?.startsWith("/assets/src/vendor/ocr/")
        ? " 'wasm-unsafe-eval'"
        : "") +
      "; worker-src 'self' blob:; style-src 'self'" +
      (args.includes("--maps") && req.url?.startsWith("/map/")
        ? " 'unsafe-inline'"
        : "") +
      "; img-src 'self' data: blob:; connect-src 'self'" +
      serviceSources(req) +
      "; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
  );
  if (sourceStatus && (await sourceStatus(req, res))) return;
  if (inlineItems && (await inlineItems(req, res))) return;
  if (mapHandler && (await mapHandler(req, res))) return;
  if (!mapHandler && req.url === "/local-site/status.json") {
    const allowed = ["GET", "HEAD"].includes(req.method);
    res.writeHead(allowed ? 200 : 405, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...(allowed ? {} : { Allow: "GET, HEAD" }),
    });
    return res.end(
      req.method === "HEAD"
        ? undefined
        : JSON.stringify({
            kind: "dmz-unified-local-site",
            version: 1,
            guide: true,
            maps: false,
            mapBase: "/map/",
            bundleId: null,
            reason: "disabled",
          }),
    );
  }

  if (serviceLinks && serviceLinks(req, res)) return;
  if (!serviceLinks && req.url?.startsWith("/local-services/")) {
    if (
      ![
        "/local-services/guide/",
        "/local-services/author/",
        "/local-services/manager/",
        "/local-services/legacyMap/",
      ].includes(req.url.split("?")[0])
    ) {
      res.writeHead(404);
      return res.end(
        req.method === "HEAD" ? undefined : "Unknown local service",
      );
    }
    res.writeHead(503, {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    });
    return res.end(
      req.method === "HEAD"
        ? undefined
        : "Local repository tools require the source checkout. Run npm run local, and start the optional author or weapon manager tool. Configure companion ports in src/domain/local-services.json.",
    );
  }
  if (
    !mapHandler &&
    [
      "/map/",
      "/map/x01/",
      "/map/safes/",
      "/map/loot/",
      "/map/migrate/",
      "/map/help.html",
      "/map/index.html",
      "/map/safes.html",
      "/map/loot.html",
      "/map/x01.html",
      "/map/x01-dmzhub.html",
      "/map/x01-workspace.html",
      "/map/migration.html",
    ].includes((req.url || "").split("?")[0])
  ) {
    res.writeHead(503, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(
      req.method === "HEAD"
        ? undefined
        : "<!doctype html><title>Local maps</title><h1>Local maps</h1><p>In the source checkout, run npm run local to start the guide and maps together. Your old map workspace remains in its original browser at port 5175.</p>",
    );
  }
  if (!["GET", "HEAD"].includes(req.method)) {
    res.writeHead(405, { Allow: "GET, HEAD" });
    return res.end("Method not allowed");
  }
  try {
    if (req.url?.startsWith("/local-site-audit/")) {
      if (
        !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
          req.socket.remoteAddress,
        )
      ) {
        res.writeHead(403);
        return res.end("Local report only");
      }
      const report = await siteAudit(req.url);
      res.writeHead(report.status, {
        "Content-Type": report.type || "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
      });
      return res.end(
        req.method === "HEAD"
          ? undefined
          : report.bytes || "Report route not found",
      );
    }
    if (req.url === "/local-item-icons-available.json") {
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      });
      return res.end(
        req.method === "HEAD"
          ? undefined
          : JSON.stringify(await availableItemIcons()),
      );
    }
    if (req.url?.startsWith("/local-item-icons/")) {
      const image = await itemIcon(req.url);
      res.writeHead(image.status, {
        "Content-Type": image.type || "text/plain",
        "Cache-Control": "no-store",
        "Cross-Origin-Resource-Policy": "same-origin",
      });
      return res.end(
        req.method === "HEAD"
          ? undefined
          : image.bytes || "Item icon unavailable locally",
      );
    }
    if (req.url?.startsWith("/local-key-images/")) {
      const image = await keyImage(req.url);
      res.writeHead(image.status, {
        "Content-Type": image.type || "text/plain",
        "Cache-Control": "no-store",
      });
      return res.end(
        req.method === "HEAD"
          ? undefined
          : image.bytes || "Screenshot unavailable locally",
      );
    }
    if (req.url?.startsWith("/local-camo-images/")) {
      const art = await camoImage(req.url);
      res.writeHead(art.status, {
        "Content-Type": art.type || "text/plain",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });
      return res.end(
        req.method === "HEAD"
          ? undefined
          : art.bytes || "Camo artwork unavailable locally",
      );
    }
    if (req.url?.startsWith("/local-weapon-art/")) {
      const art = await weaponArt(req.url);
      res.writeHead(art.status, {
        "Content-Type": art.type || "text/plain",
        "Cache-Control": "no-store",
      });
      return res.end(
        req.method === "HEAD"
          ? undefined
          : art.bytes || "Artwork request unavailable",
      );
    }
    const raw = (req.url || "/").split("?")[0];
    const path = decodeURIComponent(raw);
    if (
      path.includes("\0") ||
      path.includes("\\") ||
      path.split("/").some((s) => s === "..")
    ) {
      res.writeHead(400);
      return res.end("Invalid path");
    }
    let file = resolve(root, "." + path);
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403);
      return res.end("Forbidden");
    }
    let info = await stat(file);
    if (info.isDirectory()) {
      file = join(file, "index.html");
      info = await stat(file);
    }
    if (!info.isFile()) throw new Error("Not a file");
    const body = await readFile(file);
    res.writeHead(200, {
      "Content-Type": types[extname(file)] || "application/octet-stream",
      "Cache-Control": "no-cache",
    });
    return res.end(req.method === "HEAD" ? undefined : body);
  } catch (error) {
    if (error instanceof URIError) {
      res.writeHead(400);
      return res.end("Invalid URL");
    }
    let body;
    try {
      body = await readFile(join(root, "404.html"));
    } catch {
      body = "Not found. Build the site first with npm run build.";
    }
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end(req.method === "HEAD" ? undefined : body);
  }
});
// Source checkouts can route companion tools without enabling maps. Portable
// archives omit this repository module and retain explicit setup instructions.
try {
  const { createServiceLinkHandler } = await import(
    "./local-service-links.mjs"
  );
  const { LOCAL_SERVICE_PORTS, serviceOrigin } = await import(
    "../src/domain/local-services.mjs"
  );
  for (const name of Object.keys(LOCAL_SERVICE_PORTS))
    serviceOrigin(name, "http://127.0.0.1:" + port);
  serviceLinks = createServiceLinkHandler();
  serviceSources = (req) => {
    try {
      return (
        " " +
        Object.keys(LOCAL_SERVICE_PORTS)
          .map((name) => serviceOrigin(name, "http://" + req.headers.host))
          .join(" ")
      );
    } catch {
      return "";
    }
  };
} catch (error) {
  if (error.code !== "ERR_MODULE_NOT_FOUND") throw error;
}
if (args.includes("--item-editing")) {
  const { createSourceStatusHandler } = await import("./source-status.mjs");
  sourceStatus = createSourceStatusHandler({
    root: resolve(root, ".."),
    enabled: true,
  });
  const { createInlineItemHandler } = await import("./inline-item-editor.mjs");
  inlineItems = createInlineItemHandler({
    root: resolve(root, ".."),
    enabled: true,
  });
}
if (args.includes("--maps")) {
  const { createMapHandler } = await import("./unified-map-server.mjs");
  mapHandler = createMapHandler({
    root: resolve(root, ".."),
    server,
    enabled: true,
    updates: process.env.DMZ_ENABLE_SOURCE_UPDATES === "1",
  });
}
server.on("error", (error) => {
  console.error(
    error.code === "EADDRINUSE"
      ? `Port ${port} is already in use. Stop the other server or explicitly choose a port. No port was changed: private browser data belongs to its original address and port.`
      : `Reader startup failed: ${error.message}`,
  );
  process.exitCode = 1;
});
server.listen(port, process.env.HOST || "127.0.0.1", () =>
  console.log(`DMZ Guide: http://${process.env.HOST || "127.0.0.1"}:${port}`),
);
