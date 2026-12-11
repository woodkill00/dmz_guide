import { opendir } from "node:fs/promises";
import { join } from "node:path";
import { readCatalogFile, assertSafePath } from "./catalog.mjs";
import { parseBounded } from "../src/content/limits.mjs";
import { sourceDomains } from "../src/domain/source-status.mjs";
import { recordUrl } from "../src/ui/render.mjs";
export { sourceDomains } from "../src/domain/source-status.mjs";

const KiB = 1024;
const providers = {
  official: "Call of Duty",
  codmunity: "CODMunity",
  wzstats: "WZStats",
  codcentral: "COD Central",
  mapgenie: "MapGenie",
  dmzhub: "DMZHub",
};
const itemProviders = {
  codex: "DMZ Codex",
  tracker: "DMZTracker",
  "tcno-item-data": "TroubleChute items",
  tcno: "TroubleChute FOB",
  codcentral: "COD Central",
  game8: "Game8",
  "gamerant-ingredients": "GameRant ingredients",
  "gamerant-printer": "GameRant X01 printer",
};
const date = (v) =>
  typeof v === "string" &&
  /^(?:\d{4}-\d{2}-\d{2}|\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z)$/.test(
    v,
  ) &&
  Number.isFinite(Date.parse(v))
    ? v
    : null;
const count = (v) =>
  Number.isSafeInteger(v) && v >= 0 && v <= 1000000 ? v : null;
const outcomes = {
  success: "success",
  retrieved: "success",
  unchanged: "unchanged",
  updated: "success",
  ready: "success",
  activated: "success",
  failed: "failed",
  error: "failed",
  blocked: "blocked",
  running: "running",
  queued: "running",
  cancelled: "cancelled",
};
const outcome = (v) => (Object.hasOwn(outcomes, v) ? outcomes[v] : "unknown");
const observation = (provider, stage, result, at, counts = {}) => ({
  provider,
  stage,
  outcome: outcome(result),
  at: date(at),
  counts: Object.fromEntries(
    ["added", "changed", "unchanged", "missing"].map((k) => [
      k,
      count(counts[k]),
    ]),
  ),
});

const emptyRows = () =>
  sourceDomains.map((d) => ({
    ...d,
    state: "unavailable",
    attemptAt: null,
    lastSuccessAt: null,
    observations: [],
    partial: false,
    records: [],
  }));

export async function readSourceStatus({
  root,
  now = Date.now,
  readFile = readCatalogFile,
  timeoutMs = 3000,
} = {}) {
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 3000)
    throw Error("Invalid deadline");
  const controller = new AbortController();
  let timer;
  try {
    return await Promise.race([
      readSourceEvidence({ root, now, readFile, signal: controller.signal }),
      new Promise((resolve) => {
        timer = setTimeout(() => {
          controller.abort();
          resolve({
            version: 1,
            generatedAt: new Date(now()).toISOString(),
            domains: emptyRows().map((d) => ({ ...d, partial: true })),
          });
        }, timeoutMs);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

async function readSourceEvidence({ root, now, readFile, signal }) {
  const started = now();
  let reserved = 0;
  const rows = emptyRows();
  const check = () => {
    signal.throwIfAborted();
    if (now() - started > 3000) throw Error("budget");
  };
  const read = async (path, cap) => {
    check();
    // Reserve the maximum allocation before any read; fixed independent domains
    // cannot multiply the aggregate allocation budget.
    if (reserved + cap > 8 * 1024 * KiB) throw Error("budget");
    reserved += cap;
    const bytes = await readFile(root, path, cap);
    check();
    return parseBounded(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes),
      cap,
      { depth: 32, nodes: 100000 },
    );
  };
  const attempt = async (work) => {
    try {
      check();
      await work();
    } catch {
      /* Domain stays unavailable; never return raw errors. */
    }
  };
  await attempt(async () => {
    const row = rows[0],
      folder = "tools/hajin-map/.local/source-updates";
    await assertSafePath(root, folder, { directory: true });
    const directory = await opendir(join(root, folder));
    let visited = 0,
      receipts = 0;
    for await (const file of directory) {
      check();
      if (++visited > 64 || receipts >= 16) {
        row.partial = true;
        break;
      }
      if (
        !file.isFile() ||
        !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.json$/.test(file.name)
      )
        continue;
      receipts++;
      try {
        const job = await read(`${folder}/${file.name}`, 128 * KiB);
        if (!Array.isArray(job.outcomes) || job.outcomes.length > 6) {
          row.partial = true;
          continue;
        }
        const at = date(job.createdAt);
        if (at && (!row.attemptAt || at > row.attemptAt)) row.attemptAt = at;
        for (const o of job.outcomes) {
          if (
            !Object.hasOwn(providers, o?.id) ||
            row.observations.length >= 32
          ) {
            row.partial = true;
            continue;
          }
          const descriptor = o.descriptor;
          const captured =
            ["updated", "unchanged"].includes(o.status) &&
            descriptor?.id === o.id &&
            /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(
              descriptor.generation || "",
            ) &&
            /^[a-f0-9]{64}$/.test(descriptor.snapshotDigest || "");
          row.observations.push(
            observation(
              providers[o.id],
              captured && job.state === "activated"
                ? "activated"
                : captured && job.state === "ready"
                  ? "staged"
                  : "attempt",
              o.status,
              at,
              o.diff || o,
            ),
          );
        }
        row.state = "available";
      } catch {
        row.partial = true;
      }
    }
    // Filesystem enumeration is a bounded sample, never latest-global history.
    row.partial = true;
    row.observations.sort((a, b) => (b.at || "").localeCompare(a.at || ""));
  });
  await attempt(async () => {
    const row = rows[1],
      receipt = await read(
        ".local/weapon-updates/manager-status.json",
        128 * KiB,
      );
    const c = receipt.lastCheck;
    if (c?.action === "check" && date(c.time)) {
      row.state = "available";
      row.attemptAt = date(c.time);
      row.observations.push(
        observation("Official patches", "attempt", c.result, c.time),
      );
      if (c.result === "success") row.lastSuccessAt = date(c.time);
    }
  });
  await attempt(async () => {
    const row = rows[1],
      receipt = await read(".local/codmunity-monitor.json", 128 * KiB);
    if (date(receipt.latestAttempt)) {
      row.state = "available";
      if (!row.attemptAt || receipt.latestAttempt > row.attemptAt)
        row.attemptAt = date(receipt.latestAttempt);
      row.observations.push(
        observation(
          "CODMunity DMZ reachability",
          "probe",
          receipt.error
            ? "failed"
            : receipt.lastSuccess?.time === receipt.latestAttempt
              ? "success"
              : "unknown",
          receipt.latestAttempt,
        ),
      );
    }
    if (date(receipt.lastSuccess?.time)) {
      const at = date(receipt.lastSuccess.time);
      row.observations.push(
        observation("CODMunity DMZ reachability", "probe", "success", at),
      );
      if (!row.lastSuccessAt || at > row.lastSuccessAt) row.lastSuccessAt = at;
    }
  });
  await attempt(async () => {
    const receipt = await read(".local/weapon-patch-proposal.json", 1024 * KiB);
    if (receipt.version === 1 && Array.isArray(receipt.observations)) {
      rows[1].state = "available";
      rows[1].observations.push(
        observation("Official patches", "proposal", "unknown", null),
      );
      const header = await read(
        "content/catalog/official-starter/pack.json",
        128 * KiB,
      );
      if (
        header.pack?.id !== "official:mw4-dmz-starter" ||
        !Array.isArray(header.order?.items) ||
        header.order.items.length > 20000
      )
        return;
      const known = new Set(header.order.items),
        seen = new Set();
      for (const o of receipt.observations) {
        const slug = o?.weapon;
        if (
          typeof slug !== "string" ||
          slug.length > 100 ||
          !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
          !known.has("mw4:" + slug) ||
          seen.has(slug)
        )
          continue;
        if (seen.size >= 6) break;
        seen.add(slug);
        try {
          const record = await read(
            `content/catalog/official-starter/weapons/mw4_${slug}.json`,
            16 * KiB,
          );
          if (
            record.id === "mw4:" + slug &&
            record.kind === "weapon" &&
            typeof record.name === "string" &&
            record.name.length <= 200
          )
            rows[1].records.push({
              label: record.name,
              href: recordUrl("weapon", record.id),
            });
        } catch {
          rows[1].partial = true;
        }
      }
    }
  });
  await attempt(async () => {
    const receipt = await read(
      "content/references/item-sources-20261128.json",
      2048 * KiB,
    );
    if (
      receipt.version !== 1 ||
      !Array.isArray(receipt.sources) ||
      receipt.sources.length > 32
    )
      return;
    for (const s of receipt.sources) {
      if (!Object.hasOwn(itemProviders, s?.provider)) {
        rows[2].partial = true;
        continue;
      }
      rows[2].observations.push(
        observation(
          itemProviders[s.provider],
          "capture",
          s.outcome,
          s.capturedAt,
        ),
      );
      if (s.provider === "tcno")
        rows[3].observations.push(
          observation(itemProviders.tcno, "capture", s.outcome, s.capturedAt),
        );
    }
    for (const row of rows.slice(2))
      if (row.observations.length) {
        row.state = "available";
        row.lastSuccessAt =
          row.observations
            .filter((o) => o.outcome === "success" && o.at)
            .map((o) => o.at)
            .sort()
            .at(-1) || null;
      }
  });
  return {
    version: 1,
    generatedAt: new Date(now()).toISOString(),
    domains: rows,
  };
}

export function createSourceStatusHandler({ root, enabled = false }) {
  return async (req, res) => {
    if (!req.url?.startsWith("/__source-status")) return false;
    const send = (status, value) => {
      res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(JSON.stringify(value));
      return true;
    };
    const countHeader = (name) =>
      req.rawHeaders.filter((v, i) => i % 2 === 0 && v.toLowerCase() === name)
        .length;
    const host = req.headers.host;
    if (
      countHeader("host") !== 1 ||
      countHeader("origin") > 1 ||
      countHeader("sec-fetch-site") > 1 ||
      !/^(?:127\.0\.0\.1|localhost):\d+$/.test(host || "") ||
      !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
        req.socket.remoteAddress,
      ) ||
      (req.headers.origin && req.headers.origin !== `http://${host}`) ||
      (req.headers["sec-fetch-site"] &&
        req.headers["sec-fetch-site"] !== "same-origin")
    )
      return send(403, { error: "Local same-origin requests only" });
    if (!enabled)
      return send(503, { error: "Owner-local source status unavailable" });
    if (req.method !== "GET") return send(405, { error: "GET only" });
    if (req.url !== "/__source-status")
      return send(404, { error: "Unknown status route" });
    try {
      const value = await readSourceStatus({ root });
      if (Buffer.byteLength(JSON.stringify(value)) > 64 * KiB)
        throw Error("output");
      return send(200, value);
    } catch {
      return send(503, { error: "Source status unavailable" });
    }
  };
}
