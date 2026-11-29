import { validateDMZHubCapture } from "../src/map/dmzhub-registration.mjs";
import {
  randomBytes,
  randomUUID,
  createHash,
  timingSafeEqual,
} from "node:crypto";
import { mkdir, lstat, open, rename, unlink } from "node:fs/promises";
import { resolve, dirname, join } from "node:path";
import { localRequest } from "./source-update-plugin.mjs";
import { collectDMZHub } from "./dmzhub-capture.mjs";
import {
  boundedTree,
  sections as referenceSections,
} from "./dmzhub-reference.mjs";
const hash = (v) => createHash("sha256").update(v).digest("hex");
export async function readBounded(file, limit = 4000000) {
  await safePath(file, true);
  const handle = await open(file, "r");
  try {
    const stat = await handle.stat();
    if (!stat.isFile() || stat.nlink !== 1 || stat.size > limit)
      throw Error("Unsafe or oversized input.");
    const buffer = Buffer.alloc(limit + 1);
    let length = 0;
    while (length <= limit) {
      const { bytesRead } = await handle.read(
        buffer,
        length,
        buffer.length - length,
        length,
      );
      if (!bytesRead) break;
      length += bytesRead;
    }
    const after = await handle.stat();
    if (
      length > limit ||
      after.size !== length ||
      after.mtimeMs !== stat.mtimeMs
    )
      throw Error("Input changed or exceeds bounds.");
    return buffer.subarray(0, length);
  } finally {
    await handle.close();
  }
}
export async function safePath(path, file = false) {
  const parent = dirname(path);
  if (parent !== path) await safePath(parent);
  let s;
  try {
    s = await lstat(path);
  } catch (e) {
    if (e.code === "ENOENT") return;
    throw e;
  }
  if (s.isSymbolicLink() || (file && (!s.isFile() || s.nlink !== 1)))
    throw Error("Linked or irregular local storage refused.");
  if (!file && !s.isDirectory()) throw Error("Invalid storage directory.");
}
export class DMZHubJobs {
  constructor({
    root,
    enabled = false,
    collect = collectDMZHub,
    timeout = 300000,
    now = () => Date.now(),
  } = {}) {
    this.root = resolve(root);
    this.directory = resolve(root, ".local/dmzhub117/live");
    this.enabled = enabled;
    this.collect = collect;
    this.timeout = timeout;
    this.now = now;
    this.job = null;
  }
  async read() {
    const file = join(this.directory, "latest.json");
    await safePath(this.directory);
    await safePath(file, true);
    try {
      const s = await lstat(file);
      if (s.size > 4000000) throw Error("Candidate exceeds bounds.");
      const raw = await readBounded(file),
        value = boundedTree(JSON.parse(raw));
      if (
        value.version !== 1 ||
        !value.sections ||
        typeof value.sections !== "object"
      )
        throw Error("Invalid local candidate.");
      return { value, digest: hash(raw) };
    } catch (e) {
      if (e.code === "ENOENT")
        return { value: { version: 1, sections: {} }, digest: null };
      throw e;
    }
  }
  async status() {
    const { value, digest } = await this.read();
    const comparison = await this.boundComparison(value);
    let hajinLayer = { state: "not-installed" };
    try {
      const base = join(this.root, "tools/hajin-map/public"),
        pointer = JSON.parse(
          await readBounded(
            join(base, "maps/hajin/current-captures.local.json"),
            32768,
          ),
        ),
        entry = pointer.sources?.find((s) => s.id === "dmzhub");
      if (entry) {
        if (
          !/^[a-f0-9-]{36}$/.test(entry.generation) ||
          entry.snapshot !==
            `/maps/hajin/captures/${entry.generation}/dmzhub/markers.json`
        )
          throw Error("Invalid DMZHub current head.");
        const bytes = await readBounded(
          join(base, entry.snapshot),
          2 * 1024 * 1024,
        );
        if (hash(bytes) !== entry.snapshotDigest)
          throw Error("Changed source head.");
        const capture = JSON.parse(bytes),
          result = validateDMZHubCapture(capture);
        hajinLayer = {
          state: "active-domain",
          mapped: result.mapped,
          unplaced: result.unplaced,
          capturedAt: capture.capturedAt,
        };
      }
    } catch {
      hajinLayer = { state: "unavailable" };
    }

    let offlineComparison = null;
    try {
      const receipt = boundedTree(
        JSON.parse(
          await readBounded(
            join(this.root, ".local/x01-dmzhub/last-check.json"),
            65536,
          ),
        ),
      );
      if (receipt.kind === "dmz-dmzhub-review" && receipt.version === 1) {
        const current = hash(
            await readBounded(
              join(this.root, "tools/hajin-map/src/x01/dmzhub-snapshot.json"),
              2000000,
            ),
          ),
          candidate = hash(
            await readBounded(
              join(this.root, ".local/x01-dmzhub/snapshot.json"),
              2000000,
            ),
          );
        offlineComparison = {
          status:
            receipt.inputs?.currentSha256 === current &&
            receipt.inputs?.candidateSha256 === candidate
              ? receipt.status
              : "stale",
          comparedAt: receipt.checkedAt,
        };
      }
    } catch {
      /* Optional offline receipt is not live freshness. */
    }
    return {
      version: 1,
      enabled: this.enabled,
      hajinLayer,
      busy: !!this.busy,
      job: this.job,
      sha256: digest,
      lastAttempt: Object.fromEntries(
        Object.entries(value.lastAttempt ?? {}).map(([id, s]) => [
          id,
          {
            status: s.status,
            diagnostic: s.diagnostic,
            capturedAt: s.capturedAt,
          },
        ]),
      ),
      comparison,
      offlineComparison,
      sections: Object.fromEntries(
        Object.entries(value.sections).map(([id, s]) => [
          id,
          {
            status: s.status,
            observed: s.observed ?? s.records?.length ?? 0,
            capturedAt: s.capturedAt,
            sha256: hash(JSON.stringify(s)),
            stale:
              !Number.isFinite(Date.parse(s.capturedAt)) ||
              this.now() - Date.parse(s.capturedAt) > 86400000,
            registration: s.registration,
          },
        ]),
      ),
    };
  }
  async draft() {
    const a = await this.read(),
      b = await this.read();
    if (a.digest !== b.digest) throw Error("Candidate changed; retry review.");
    return {
      ...a.value,
      comparison: await this.boundComparison(a.value),
      sha256: a.digest,
    };
  }
  async boundComparison(value) {
    if (!value.comparison) return null;
    try {
      const installed = await readBounded(
        join(this.root, "tools/hajin-map/src/x01/dmzhub-snapshot.json"),
        2000000,
      );
      if (
        hash(installed) === value.comparison.installedDigest &&
        hash(JSON.stringify(value.sections?.["x01-black-site"]?.snapshot)) ===
          value.comparison.candidateDigest
      )
        return value.comparison;
    } catch {}
    return { ...value.comparison, status: "stale" };
  }
  async start(scope) {
    if (!this.enabled) throw Error("Owner-local source updates are disabled.");
    if (!["maps", "references"].includes(scope))
      throw Error("Unknown capture scope.");
    if (this.busy) throw Error("A DMZHub check is already running.");
    this.busy = true;
    try {
      await this.read();
    } catch (e) {
      this.busy = false;
      throw e;
    }
    const job = {
      id: randomUUID(),
      scope,
      state: "running",
      startedAt: new Date(this.now()).toISOString(),
    };
    this.job = job;
    this.busy = true;
    const controller = new AbortController();
    this.controller = controller;
    this.completion = this.run(job, controller);
    return { ...job };
  }
  async run(job, controller) {
    const timer = setTimeout(
      () => controller.abort(Error("timeout")),
      this.timeout,
    );
    let temp;
    let collecting,
      settled = false;
    try {
      const before = await this.read();
      collecting = Promise.resolve()
        .then(() => {
          controller.signal.throwIfAborted();
          return this.collect(job.scope, { signal: controller.signal });
        })
        .finally(() => {
          settled = true;
        });
      const captured = await Promise.race([
        collecting,
        new Promise((_, reject) => {
          if (controller.signal.aborted) reject(Error("aborted"));
          else
            controller.signal.addEventListener(
              "abort",
              () => reject(Error("aborted")),
              { once: true },
            );
        }),
      ]);
      controller.signal.throwIfAborted();
      boundedTree(captured);
      const sections = { ...before.value.sections };
      let success = 0,
        partial = 0;
      for (const [id, s] of Object.entries(captured.sections ?? {})) {
        if (
          !(
            job.scope === "maps"
              ? ["hajin", "x01-black-site"]
              : referenceSections
          ).includes(id) ||
          !["complete", "partial", "blocked", "unsupported"].includes(s.status)
        )
          throw Error("Invalid captured scope.");
        if (["complete", "partial"].includes(s.status)) {
          success++;
          if (s.status === "partial") partial++;
          if (!(s.status === "partial" && sections[id]?.status === "complete"))
            sections[id] = s;
        } else partial++;
      }
      let comparison = before.value.comparison;
      let installedBinding;
      const snapshot = captured.sections?.["x01-black-site"]?.snapshot;
      if (snapshot) {
        const installedFile = join(
          this.root,
          "tools/hajin-map/src/x01/dmzhub-snapshot.json",
        );
        await safePath(installedFile, true);
        const raw = await readBounded(installedFile);
        if (raw.length > 2000000)
          throw Error("Installed snapshot exceeds bounds.");
        const installed = boundedTree(JSON.parse(raw));
        const semantic = (v) =>
          JSON.stringify(v, (key, value) =>
            key === "capturedAt"
              ? undefined
              : value && typeof value === "object" && !Array.isArray(value)
                ? Object.fromEntries(
                    Object.entries(value).sort(([a], [b]) =>
                      a.localeCompare(b),
                    ),
                  )
                : value,
          );
        comparison = {
          status:
            semantic(installed) === semantic(snapshot)
              ? "unchanged"
              : "changes",
          comparedAt: new Date(this.now()).toISOString(),
          installedDigest: hash(raw),
          candidateDigest: hash(JSON.stringify(snapshot)),
        };
        installedBinding = { file: installedFile, digest: hash(raw) };
      }
      const candidate = {
          version: 1,
          jobId: job.id,
          capturedAt: captured.capturedAt,
          sections,
          comparison,
          lastAttempt: { ...before.value.lastAttempt, ...captured.sections },
        },
        bytes = Buffer.from(JSON.stringify(candidate));
      if (bytes.length > 4000000) throw Error("Candidate exceeds bounds.");
      await safePath(this.directory);
      await mkdir(this.directory, { recursive: true });
      await safePath(this.directory);
      const destination = join(this.directory, "latest.json");
      await safePath(destination, true);
      temp = join(this.directory, `${job.id}.tmp`);
      const h = await open(temp, "wx");
      try {
        await h.writeFile(bytes);
        await h.sync();
      } finally {
        await h.close();
      }
      const current = await this.read();
      if (current.digest !== before.digest)
        throw Error("Candidate changed during collection.");
      if (hash(await readBounded(temp)) !== hash(bytes))
        throw Error("Draft bytes changed.");
      controller.signal.throwIfAborted();
      if (
        installedBinding &&
        hash(await readBounded(installedBinding.file)) !==
          installedBinding.digest
      )
        throw Error("Installed source changed; review again.");
      await safePath(destination, true);
      await rename(temp, destination);
      temp = null;
      job.state = !success ? "failed" : partial ? "partial" : "complete";
      job.message = !success
        ? "No section passed collection. Previous data retained."
        : partial
          ? "Some scopes unavailable or partial; previous complete data retained."
          : "Capture ready for explicit review.";
    } catch {
      if (job.state !== "cancelled") {
        job.state = "failed";
        job.message = controller.signal.aborted
          ? "Check timed out; previous data retained."
          : "Capture or storage validation failed; previous data retained.";
      }
    } finally {
      clearTimeout(timer);
      if (temp) await unlink(temp).catch(() => {});
      job.finishedAt = new Date(this.now()).toISOString();
      const release = () => {
        if (this.job === job) {
          this.controller = null;
          this.busy = false;
        }
      };
      if (settled || !collecting) release();
      else void collecting.then(release, release);
    }
  }
  cancel(jobId) {
    if (!this.enabled) throw Error("Owner-local source updates are disabled.");
    if (this.job?.id !== jobId || this.job.state !== "running")
      throw Error("Active job changed; no job cancelled.");
    this.job.state = "cancelled";
    this.job.message = "Cancelled; previous data retained.";
    this.controller?.abort();
    return { ...this.job };
  }
  dispose() {
    this.controller?.abort();
  }
}
export function dmzhubPlugin(options = {}) {
  const jobs = options.service ?? new DMZHubJobs(options),
    token = randomBytes(32).toString("hex");
  return {
    name: "owner-local-dmzhub",
    apply: "serve",
    configureServer(server) {
      server.httpServer?.once("close", () => jobs.dispose());
      server.middlewares.use("/__dmzhub", async (req, res) => {
        res.setHeader("Content-Type", "application/json");
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("X-Content-Type-Options", "nosniff");
        const send = (code, v) => {
          res.statusCode = code;
          res.end(JSON.stringify(v));
        };
        try {
          if (!localRequest(req))
            return send(403, { error: "Local same-origin requests only." });
          if (req.method === "GET" && req.url === "/status")
            return send(200, { ...(await jobs.status()), token });
          if (req.method === "GET" && req.url === "/draft")
            return send(200, await jobs.draft());
          if (req.method !== "POST")
            return send(404, { error: "Unknown DMZHub action." });
          const supplied = Buffer.from(
            String(req.headers["x-dmzhub-token"] ?? ""),
          );
          if (
            req.headers.origin !== `http://${req.headers.host}` ||
            req.headers["content-type"] !== "application/json" ||
            supplied.length !== token.length ||
            !timingSafeEqual(supplied, Buffer.from(token))
          )
            return send(403, {
              error: "Same-origin JSON and local token required.",
            });
          let body = "";
          for await (const chunk of req) {
            body += chunk;
            if (Buffer.byteLength(body) > 4096)
              return send(413, { error: "Request too large." });
          }
          const v = JSON.parse(body);
          if (!v || Array.isArray(v) || Object.keys(v).length !== 1)
            throw Error("Invalid action body.");
          if (req.url === "/check" && Object.keys(v)[0] === "scope")
            return send(200, await jobs.start(v.scope));
          if (
            req.url === "/cancel" &&
            Object.keys(v)[0] === "jobId" &&
            /^[a-f0-9-]{36}$/.test(v.jobId)
          )
            return send(200, jobs.cancel(v.jobId));
          return send(400, { error: "Unknown action body." });
        } catch {
          send(409, {
            error:
              "Action unavailable, invalid or busy. Previous data retained.",
          });
        }
      });
    },
  };
}
