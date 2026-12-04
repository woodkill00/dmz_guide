import { readExistingRecord } from "./summary-read.mjs";
import {
  validateQualityLog,
  qualityReviewKey,
} from "../domain/site-quality.mjs";
import {
  snapshotQualityRecord,
  qualityRecoveryCandidate,
  QUALITY_RECOVERY_LIMIT,
} from "../domain/quality-recovery.mjs";
const databaseName = "dmz-editorial-local",
  storeName = "reviews",
  recordKey = "site-quality";
function validateRecord(record) {
  if (
    !record ||
    Array.isArray(record) ||
    Object.keys(record).sort().join() !== "revision,value" ||
    !Number.isSafeInteger(record.revision) ||
    record.revision < 1 ||
    record.revision >= Number.MAX_SAFE_INTEGER
  )
    throw Error(
      "Invalid saved editorial record; export/recover before replacing it",
    );
  validateQualityLog(record.value);
  return record;
}
export async function readQualityReviews() {
  const record = await readExistingRecord(databaseName, storeName, recordKey, {
    preserveUndefined: true,
  });
  return record === undefined || record.length === 0
    ? null
    : validateRecord(record[0]);
}
export async function saveQualityReviews(candidate, expectedRevision) {
  validateQualityLog(candidate);
  if (
    !Number.isSafeInteger(expectedRevision) ||
    expectedRevision < 0 ||
    expectedRevision >= Number.MAX_SAFE_INTEGER - 1
  )
    throw Error("Invalid editorial revision");
  const db = await new Promise((resolve, reject) => {
    if (!globalThis.indexedDB)
      return reject(Error("Editorial storage unavailable; export your notes"));
    let rejected = false;
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      rejected = true;
      reject(Error("Editorial database blocked; close other review tabs"));
    };
    request.onsuccess = () => {
      if (rejected) {
        request.result.close();
        return;
      }
      resolve(request.result);
    };
  });
  return new Promise((resolve, reject) => {
    let tx, error, result;
    const finish = (reason) => {
      db.close();
      reason ? reject(reason) : resolve(result);
    };
    try {
      tx = db.transaction(storeName, "readwrite");
      const store = tx.objectStore(storeName),
        request = store.getAll(recordKey, 1);
      request.onsuccess = () => {
        try {
          const current =
            request.result.length === 0
              ? null
              : validateRecord(request.result[0]);
          if ((current?.revision || 0) !== expectedRevision)
            throw Error(
              "Another tab changed editorial reviews. Export your notes, then Reload reviews.",
            );
          result = {
            value: structuredClone(candidate),
            revision: expectedRevision + 1,
          };
          store.put(result, recordKey);
        } catch (reason) {
          error = reason;
          tx.abort();
        }
      };
      tx.oncomplete = () => finish();
      tx.onabort = () =>
        finish(error || tx.error || Error("Editorial save aborted"));
      tx.onerror = () =>
        finish(error || tx.error || Error("Editorial save failed"));
    } catch (reason) {
      finish(reason);
    }
  });
}

export async function inspectQualityRecovery() {
  const rows = await readExistingRecord(databaseName, storeName, recordKey, {
    preserveUndefined: true,
  });
  const exists = rows !== undefined && rows.length > 0;
  if (exists) {
    try {
      return { state: "valid", record: validateRecord(rows[0]) };
    } catch (reason) {
      try {
        return {
          state: "invalid",
          backend: "indexeddb",
          reason: reason.message,
          snapshot: snapshotQualityRecord({
            backend: "indexeddb",
            value: rows[0],
          }),
        };
      } catch (unsupported) {
        return {
          state: "unsupported",
          reason: unsupported.message,
          snapshot: null,
        };
      }
    }
  }
  const legacy = globalThis.localStorage?.getItem(qualityReviewKey) ?? null;
  if (legacy === null) return { state: "absent" };
  try {
    validateQualityLog(JSON.parse(legacy));
    return { state: "legacy-valid" };
  } catch (reason) {
    try {
      return {
        state: "invalid",
        backend: "legacy",
        reason: reason.message,
        snapshot: snapshotQualityRecord({ backend: "legacy", raw: legacy }),
      };
    } catch (unsupported) {
      return {
        state: "unsupported",
        reason: unsupported.message,
        snapshot: null,
      };
    }
  }
}
function recoveryDatabase() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB)
      return reject(
        Error("Editorial storage unavailable; original data retained"),
      );
    let finished = false;
    const timer = setTimeout(() => {
      finished = true;
      reject(
        Error("Editorial recovery storage timed out; original data retained"),
      );
    }, 3000);
    const request = indexedDB.open(databaseName, 1);
    const fail = (reason) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      reject(reason);
    };
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onerror = () => fail(request.error);
    request.onblocked = () =>
      fail(Error("Close other editorial tabs before recovery"));
    request.onsuccess = () => {
      if (finished) {
        request.result.close();
        return;
      }
      finished = true;
      clearTimeout(timer);
      resolve(request.result);
    };
  });
}
export async function recoverQualityReviews(
  candidate,
  expectedSnapshot,
  exportedSnapshot,
) {
  const replacement = qualityRecoveryCandidate(
    candidate,
    expectedSnapshot,
    exportedSnapshot,
  );
  const inspection = await inspectQualityRecovery();
  if (
    inspection.state !== "invalid" ||
    inspection.snapshot !== expectedSnapshot
  )
    throw Error(
      "Editorial recovery preview is stale; reload and export the current record",
    );
  const db = await recoveryDatabase();
  return new Promise((resolve, reject) => {
    let tx,
      error,
      result,
      finished = false;
    const finish = (reason) => {
      if (finished) return;
      finished = true;
      db.close();
      reason ? reject(reason) : resolve(result);
    };
    try {
      tx = db.transaction(storeName, "readwrite");
      const store = tx.objectStore(storeName),
        current = store.getAll(recordKey, 1),
        history = store.get("site-quality-recovery-history");
      let loaded = 0,
        records,
        previous;
      const apply = () => {
        if (++loaded !== 2) return;
        try {
          const exists = records.length > 0;
          const original = exists
            ? { backend: "indexeddb", value: records[0] }
            : {
                backend: "legacy",
                raw: globalThis.localStorage?.getItem(qualityReviewKey) ?? null,
              };
          if (snapshotQualityRecord(original) !== expectedSnapshot)
            throw Error(
              "Editorial recovery preview is stale; saved data retained",
            );
          if (
            previous !== undefined &&
            (!Array.isArray(previous) ||
              previous.length > 3 ||
              previous.some(
                (row) =>
                  !row ||
                  typeof row.snapshot !== "string" ||
                  new TextEncoder().encode(row.snapshot).length >
                    QUALITY_RECOVERY_LIMIT ||
                  typeof row.at !== "string",
              ))
          )
            throw Error("Recovery history needs review; saved data retained");
          const revision =
            exists &&
            Number.isSafeInteger(records[0]?.revision) &&
            records[0].revision >= 1 &&
            records[0].revision < Number.MAX_SAFE_INTEGER - 1
              ? records[0].revision + 1
              : 1;
          result = { value: replacement, revision };
          store.put(
            [
              ...(previous || []),
              { snapshot: expectedSnapshot, at: new Date().toISOString() },
            ].slice(-3),
            "site-quality-recovery-history",
          );
          store.put(result, recordKey);
          // A legacy string is intentionally left untouched as additional recovery evidence.
        } catch (reason) {
          error = reason;
          tx.abort();
        }
      };
      current.onsuccess = () => {
        records = current.result;
        apply();
      };
      history.onsuccess = () => {
        previous = history.result;
        apply();
      };
      tx.oncomplete = () => finish();
      tx.onabort = () =>
        finish(
          error ||
            tx.error ||
            Error("Editorial recovery aborted; original record retained"),
        );
      tx.onerror = () =>
        finish(
          error ||
            tx.error ||
            Error("Editorial recovery failed; original record retained"),
        );
    } catch (reason) {
      finish(reason);
    }
  });
}
