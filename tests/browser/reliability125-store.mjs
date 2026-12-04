import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, sep } from "node:path";
import { chromium, firefox, webkit } from "playwright";
// Isolated synthetic origins and contexts only: no connection to the owner's service.
const root = resolve("src");
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    if (path === "/") {
      res.setHeader("Content-Type", "text/html");
      res.end(
        "<!doctype html><title>Synthetic editorial recovery test</title>",
      );
      return;
    }
    if (!path.startsWith("/assets/src/")) throw Error();
    const file = resolve(
      root,
      decodeURIComponent(path.slice("/assets/src/".length)),
    );
    if (!file.startsWith(root + sep) || !file.endsWith(".mjs")) throw Error();
    res.setHeader("Content-Type", "text/javascript");
    res.end(await readFile(file));
  } catch {
    res.statusCode = 404;
    res.end("Not found");
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;
try {
  for (const [name, engine] of Object.entries({
    chromium,
    firefox,
    webkit,
  }).filter(
    ([n]) => !process.env.DMZ_TEST_ENGINE || process.env.DMZ_TEST_ENGINE === n,
  )) {
    const browser = await engine.launch();
    try {
      const context = await browser.newContext(),
        page = await context.newPage();
      await page.goto(base);
      const result = await page.evaluate(async () => {
        const api = await import(
          "/assets/src/storage/quality-review-store.mjs"
        );
        const { qualityReviewKey } = await import(
          "/assets/src/domain/site-quality.mjs"
        );
        const candidate = { version: 1, entries: [] };
        const check = (yes, msg) => {
          if (!yes) throw Error(msg);
        };
        const rejected = async (fn, pattern) => {
          try {
            await fn();
          } catch (e) {
            check(pattern.test(e.message), e.message);
            return;
          }
          throw Error("Expected rejection");
        };
        const open = () =>
          new Promise((ok, no) => {
            const r = indexedDB.open("dmz-editorial-local", 1);
            r.onupgradeneeded = () => r.result.createObjectStore("reviews");
            r.onsuccess = () => ok(r.result);
            r.onerror = () => no(r.error);
          });
        const write = async (value) => {
          const db = await open();
          await new Promise((ok, no) => {
            const t = db.transaction("reviews", "readwrite");
            t.objectStore("reviews").put(value, "site-quality");
            t.oncomplete = ok;
            t.onabort = () => no(t.error);
          });
          db.close();
        };
        const read = async (key) => {
          const db = await open();
          const value = await new Promise((ok, no) => {
            const t = db.transaction("reviews"),
              r = t.objectStore("reviews").get(key);
            r.onsuccess = () => ok(r.result);
            r.onerror = () => no(r.error);
          });
          db.close();
          return value;
        };
        check(
          (await api.inspectQualityRecovery()).state === "absent",
          "fresh read absent",
        );
        await rejected(
          () => api.saveQualityReviews(candidate, Number.MAX_SAFE_INTEGER - 1),
          /Invalid editorial revision/,
        );
        // Legacy string is retained byte-for-byte, including non-JSON whitespace/text.
        localStorage.setItem(qualityReviewKey, "");
        check(
          (await api.inspectQualityRecovery()).state === "invalid",
          "empty legacy retained as invalid",
        );
        const legacy = "  not JSON <script>inert</script>\n";
        localStorage.setItem(qualityReviewKey, legacy);
        let inspection = await api.inspectQualityRecovery();
        check(inspection.state === "invalid", "legacy detected");
        await rejected(
          () => api.recoverQualityReviews(candidate, inspection.snapshot, null),
          /export/i,
        );
        await api.recoverQualityReviews(
          candidate,
          inspection.snapshot,
          inspection.snapshot,
        );
        check(
          localStorage.getItem(qualityReviewKey) === legacy,
          "legacy retained",
        );
        check(
          (await api.readQualityReviews()).revision === 1,
          "legacy canonical replacement",
        );
        const damaged = {
          revision: "bad",
          value: {
            version: 99,
            entries: [],
            retained: undefined,
            negativeZero: -0,
          },
        };
        await write(damaged);
        inspection = await api.inspectQualityRecovery();
        check(inspection.state === "invalid", "invalid envelope captured");
        const before = await read("site-quality-recovery-history");
        const put = IDBObjectStore.prototype.put;
        IDBObjectStore.prototype.put = function (v, k) {
          if (k === "site-quality")
            throw new DOMException(
              "Synthetic quota refusal",
              "QuotaExceededError",
            );
          return put.call(this, v, k);
        };
        try {
          await rejected(
            () =>
              api.recoverQualityReviews(
                candidate,
                inspection.snapshot,
                inspection.snapshot,
              ),
            /quota/i,
          );
        } finally {
          IDBObjectStore.prototype.put = put;
        }
        check(
          (await read("site-quality")).revision === "bad",
          "failed write original preserved",
        );
        check(
          JSON.stringify(await read("site-quality-recovery-history")) ===
            JSON.stringify(before),
          "failed write quarantine rollback",
        );
        await write({ ...damaged, revision: "new bad" });
        await rejected(
          () =>
            api.recoverQualityReviews(
              candidate,
              inspection.snapshot,
              inspection.snapshot,
            ),
          /stale/i,
        );
        inspection = await api.inspectQualityRecovery();
        await api.recoverQualityReviews(
          candidate,
          inspection.snapshot,
          inspection.snapshot,
        );
        check(
          (await api.readQualityReviews()).revision === 1,
          "replacement valid",
        );
        const history = await read("site-quality-recovery-history");
        check(
          history.at(-1).snapshot === inspection.snapshot,
          "original quarantined",
        );
        await write({ revision: "bad", value: new Map([["unsupported", 1]]) });
        check(
          (await api.inspectQualityRecovery()).state === "unsupported",
          "unsupported exact snapshot is read only",
        );
        await rejected(
          () => api.saveQualityReviews(candidate, 0),
          /Invalid saved/,
        );
        return {
          legacyPreserved: true,
          quotaAtomic: true,
          staleRejected: true,
          quarantine: true,
          unsupportedReadOnly: true,
        };
      });
      assert.equal(result.quotaAtomic, true);
      console.log(`${name}: synthetic editorial recovery passed`, result);
      await context.close();
    } finally {
      await browser.close();
    }
  }
} finally {
  await new Promise((r) => server.close(r));
}
