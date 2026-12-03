import { readExistingRecord } from "./summary-read.mjs";
import {
  validateReferenceState,
  REFERENCE_STATE_BYTES,
} from "../domain/field-reference-state.mjs";
import { boundedWalk } from "../content/limits.mjs";
import { publishSaveReceipt } from "./save-events.mjs";
const database = "dmz-field-reference-local",
  storeName = "workspaces";
const keyOf = (scope) => `${scope.catalogId}|${scope.packId}`;
function rawText(value) {
  boundedWalk(value, {
    depth: 24,
    nodes: 30000,
    string: REFERENCE_STATE_BYTES,
  });
  const text = JSON.stringify({ present: true, value });
  if (new TextEncoder().encode(text).length > REFERENCE_STATE_BYTES)
    throw Error(
      "Damaged record exceeds recovery preview limit; keep the browser data intact",
    );
  return text;
}
export async function inspectReferenceRecovery(scope) {
  const rows = await readExistingRecord(database, storeName, keyOf(scope), {
    preserveUndefined: true,
  });
  if (!rows?.length) throw Error("No existing reference record to recover");
  let previous = null;
  try {
    previous = await loadReferenceState(scope, { previous: true });
  } catch {}
  return { rawText: rawText(rows[0]), previous };
}
export async function recoverReferenceState(scope, candidate, expectedRawText) {
  validateReferenceState(candidate);
  if (
    candidate.catalogId !== scope.catalogId ||
    candidate.packId !== scope.packId ||
    typeof expectedRawText !== "string" ||
    new TextEncoder().encode(expectedRawText).length > REFERENCE_STATE_BYTES
  )
    throw Error("Invalid reference recovery scope");
  const db = await new Promise((resolve, reject) => {
    const r = indexedDB.open(database, 1);
    r.onupgradeneeded = () => {
      r.transaction.abort();
      reject(Error("Original workspace disappeared; preview again"));
    };
    r.onerror = () => reject(r.error);
    r.onblocked = () => reject(Error("Reference recovery blocked"));
    r.onsuccess = () => resolve(r.result);
  });
  const result = await new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, "readwrite"),
      store = tx.objectStore(storeName),
      key = keyOf(scope),
      r = store.getAll(key, 1);
    let result, error;
    r.onsuccess = () => {
      try {
        if (!r.result.length || rawText(r.result[0]) !== expectedRawText)
          throw Error("Saved reference data changed since recovery preview");
        const raw = r.result[0],
          revision =
            Number.isSafeInteger(raw?.revision) && raw.revision >= 0
              ? raw.revision
              : Math.max(0, candidate.revision);
        if (revision >= Number.MAX_SAFE_INTEGER)
          throw Error(
            "Reference revision limit reached; preserve original export",
          );
        result = structuredClone(candidate);
        result.revision = revision + 1;
        validateReferenceState(result);
        store.put(raw, key + "|quarantine");
        store.put(result, key);
      } catch (reason) {
        error = reason;
        tx.abort();
      }
    };
    tx.oncomplete = () => {
      db.close();
      resolve(result);
    };
    tx.onabort = () => {
      db.close();
      reject(error || tx.error || Error("Recovery aborted"));
    };
    tx.onerror = () => {
      db.close();
      reject(error || tx.error || Error("Recovery failed"));
    };
  });
  publishSaveReceipt("reference", result.packId, result.revision);
  return result;
}
function saved(value) {
  validateReferenceState(value);
  if (value.revision < 1)
    throw Error(
      "Invalid saved reference revision; preserve and recover this record",
    );
  return value;
}
export async function loadReferenceState(scope, { previous = false } = {}) {
  const result = await readExistingRecord(
    database,
    storeName,
    keyOf(scope) + (previous ? "|previous" : ""),
    { preserveUndefined: true },
  );
  if (result === undefined || result.length === 0) return null;
  const value = saved(result[0]);
  if (value.catalogId !== scope.catalogId || value.packId !== scope.packId)
    throw Error("Reference catalog changed; original data preserved");
  return value;
}
export async function saveReferenceState(candidate, expectedRevision) {
  validateReferenceState(candidate);
  if (
    !Number.isSafeInteger(expectedRevision) ||
    expectedRevision < 0 ||
    expectedRevision >= Number.MAX_SAFE_INTEGER
  )
    throw Error("Invalid expected reference revision");
  const db = await new Promise((resolve, reject) => {
    if (!globalThis.indexedDB)
      return reject(Error("Reference storage unavailable; export your draft"));
    let blocked = false;
    const r = indexedDB.open(database, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(storeName);
    r.onerror = () => reject(r.error);
    r.onblocked = () => {
      blocked = true;
      reject(Error("Reference storage blocked; close other editing tabs"));
    };
    r.onsuccess = () => {
      if (blocked) {
        r.result.close();
        return;
      }
      resolve(r.result);
    };
  });
  const result = await new Promise((resolve, reject) => {
    let tx, result, error;
    const finish = (err) => {
      db.close();
      err ? reject(err) : resolve(result);
    };
    try {
      tx = db.transaction(storeName, "readwrite");
      const store = tx.objectStore(storeName),
        key = keyOf(candidate),
        r = store.getAll(key, 1);
      r.onsuccess = () => {
        try {
          const current = r.result.length ? saved(r.result[0]) : null;
          if ((current?.revision || 0) !== expectedRevision)
            throw Error(
              "Another tab changed this reference workspace. Export your draft and reload before saving.",
            );
          result = structuredClone(candidate);
          result.revision = expectedRevision + 1;
          validateReferenceState(result);
          if (current) store.put(current, key + "|previous");
          store.put(result, key);
        } catch (e) {
          error = e;
          tx.abort();
        }
      };
      tx.oncomplete = () => finish();
      tx.onabort = () =>
        finish(error || tx.error || Error("Reference save aborted"));
      tx.onerror = () =>
        finish(error || tx.error || Error("Reference save failed"));
    } catch (e) {
      finish(e);
    }
  });
  publishSaveReceipt("reference", result.packId, result.revision);
  return result;
}
