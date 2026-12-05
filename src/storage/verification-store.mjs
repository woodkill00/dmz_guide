import {
  validateVerificationLog,
  emptyVerificationLog,
  verificationAssert as check,
  validVerificationHash,
  verificationImageHashes,
  verifyArchiveCoverage,
} from "../domain/verification-decisions.mjs";
import { VERIFICATION_LIMITS as L } from "../domain/verification-protocols.mjs";
import { imageInfo, hashBytes } from "../content/portable.mjs";
import { verificationPartitionForKey } from "../domain/verification-cases.mjs";
const databaseName = "dmz-verification-private-v1";
const partitionValid = (p) =>
  typeof p === "string" &&
  p.length > 0 &&
  p.length <= 200 &&
  !/[\u0000-\u001f]/.test(p);
function openDB() {
  return new Promise((resolve, reject) => {
    if (!globalThis.indexedDB)
      return reject(
        Error(
          "Verification storage unavailable. Export your draft before leaving.",
        ),
      );
    const request = indexedDB.open(databaseName, 1);
    let blocked = false;
    request.onupgradeneeded = () => {
      request.result.createObjectStore("partitions");
      request.result.createObjectStore("images");
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => {
      blocked = true;
      reject(
        Error("Verification storage blocked. Close other verification tabs."),
      );
    };
    request.onsuccess = () => {
      if (blocked) request.result.close();
      else resolve(request.result);
    };
  });
}
function transaction(db, stores, mode, action) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(stores, mode);
    let result, error;
    const fail = (e) => {
      error = e;
      tx.abort();
    };
    tx.oncomplete = () => {
      db.close();
      resolve(result);
    };
    tx.onerror = (event) => {
      error ||= event.target?.error || tx.error;
    };
    tx.onabort = () => {
      db.close();
      reject(
        error ||
          tx.error ||
          Error("Verification save aborted; previous record retained."),
      );
    };
    try {
      action(
        tx,
        (value) => {
          result = value;
        },
        fail,
      );
    } catch (e) {
      fail(e);
    }
  });
}
function record(v, partition = null) {
  check(
    v && Number.isSafeInteger(v.revision) && v.revision > 0,
    "Invalid saved verification partition; export before replacing.",
  );
  validateVerificationLog(v.value);
  if (partition !== null)
    check(
      [...v.value.decisions, ...v.value.drafts].every(
        (row) => verificationPartitionForKey(row.subjectKey) === partition,
      ),
      "Saved review subjects belong to another partition; export the raw record for repair.",
    );
  return v;
}
export async function readVerificationPartition(partition) {
  check(partitionValid(partition));
  const db = await openDB();
  return transaction(db, ["partitions"], "readonly", (tx, done, fail) => {
    const r = tx.objectStore("partitions").get(partition);
    r.onsuccess = () => {
      try {
        done(
          r.result
            ? record(r.result, partition)
            : { revision: 0, value: emptyVerificationLog() },
        );
      } catch (e) {
        fail(e);
      }
    };
  });
}
export async function exportRawVerificationPartition(partition) {
  check(partitionValid(partition));
  const db = await openDB();
  return transaction(db, ["partitions"], "readonly", (tx, done, fail) => {
    const r = tx.objectStore("partitions").get(partition);
    r.onsuccess = () => {
      try {
        check(
          r.result,
          "No saved verification record exists for this partition.",
        );
        const text = JSON.stringify({
          format: "dmz-verification-forensic-notes",
          version: 1,
          partition,
          record: r.result,
        });
        check(
          new TextEncoder().encode(text).length <= L.exportBytes,
          "Raw notes exceed the4MiB recovery export limit. Original storage retained.",
        );
        done(text);
      } catch (error) {
        fail(error);
      }
    };
  });
}
export async function saveVerificationPartition(
  partition,
  value,
  expectedRevision,
  images = [],
) {
  check(partitionValid(partition));
  validateVerificationLog(value);
  check(
    [...value.decisions, ...value.drafts].every(
      (row) => verificationPartitionForKey(row.subjectKey) === partition,
    ),
    "Review subjects belong to another catalog; partitions cannot be merged by name.",
  );
  check(
    Number.isSafeInteger(expectedRevision) &&
      expectedRevision >= 0 &&
      expectedRevision < Number.MAX_SAFE_INTEGER - 1,
  );
  check(Array.isArray(images) && images.length <= L.images);
  const prepared = [];
  for (const entry of images) {
    check(
      validVerificationHash(entry.hash) &&
        entry.blob instanceof Blob &&
        entry.blob.size <= L.imageBytes,
    );
    const bytes = new Uint8Array(await entry.blob.arrayBuffer());
    const info = imageInfo(bytes, { dimension: L.dimension, pixels: L.pixels });
    check(
      (await hashBytes(bytes)) === entry.hash,
      "Evidence image hash mismatch.",
    );
    prepared.push({ hash: entry.hash, bytes, mime: info.mime });
  }
  const db = await openDB();
  return transaction(
    db,
    ["partitions", "images"],
    "readwrite",
    (tx, done, fail) => {
      const store = tx.objectStore("partitions"),
        media = tx.objectStore("images");
      const current = store.get(partition);
      current.onsuccess = () => {
        try {
          if (current.result) record(current.result, partition);
          check(
            (current.result?.revision || 0) === expectedRevision,
            "Another tab changed verification work. Export this draft, then Reload saved reviews.",
          );
          const cursor = media.openCursor();
          let total = 0;
          const existing = new Set();
          cursor.onsuccess = () => {
            try {
              const row = cursor.result;
              if (row) {
                check(
                  row.value instanceof Blob ||
                    row.value?.bytes instanceof Uint8Array,
                  "Invalid saved evidence file.",
                );
                total +=
                  row.value instanceof Blob
                    ? row.value.size
                    : row.value.bytes.byteLength;
                existing.add(row.key);
                row.continue();
                return;
              }
              for (const entry of prepared)
                if (!existing.has(entry.hash)) {
                  total += entry.bytes.byteLength;
                  existing.add(entry.hash);
                }
              check(
                total <= L.binaryBytes,
                "Private evidence reached100MiB. Export and archive selected evidence before adding more.",
              );
              const next = {
                revision: expectedRevision + 1,
                value: structuredClone(value),
              };
              store.put(next, partition);
              // Serialize normalized bytes explicitly across browser engines;
              // do not depend on canvas/upload Blob-handle persistence.
              for (const entry of prepared)
                media.put({ bytes: entry.bytes, mime: entry.mime }, entry.hash);
              done(next);
            } catch (e) {
              fail(e);
            }
          };
        } catch (e) {
          fail(e);
        }
      };
    },
  );
}
export async function readVerificationImage(hash) {
  check(validVerificationHash(hash));
  const db = await openDB();
  return transaction(db, ["images"], "readonly", (tx, done) => {
    const r = tx.objectStore("images").get(hash);
    r.onsuccess = () =>
      done(
        r.result instanceof Blob
          ? r.result
          : r.result?.bytes
            ? new Blob([r.result.bytes], { type: r.result.mime })
            : null,
      );
  });
}
export async function archiveVerificationPartition(
  partition,
  backup,
  expectedRevision,
  removeImages = false,
) {
  check(
    partitionValid(partition) &&
      Number.isSafeInteger(expectedRevision) &&
      expectedRevision >= 0 &&
      expectedRevision < Number.MAX_SAFE_INTEGER - 1 &&
      typeof removeImages === "boolean",
  );
  verifyArchiveCoverage(backup.value, backup, partition);
  const db = await openDB();
  return transaction(
    db,
    ["partitions", "images"],
    "readwrite",
    (tx, done, fail) => {
      const store = tx.objectStore("partitions"),
        media = tx.objectStore("images"),
        request = store.get(partition);
      request.onsuccess = () => {
        try {
          const current = record(request.result, partition);
          check(
            current.revision === expectedRevision,
            "Another tab changed verification work. Export again before archiving.",
          );
          verifyArchiveCoverage(current.value, backup, partition);
          const next = {
            revision: expectedRevision + 1,
            value: emptyVerificationLog(),
          };
          if (!removeImages) {
            store.put(next, partition);
            done({ ...next, imagesRemoved: 0 });
            return;
          }
          const retained = new Set();
          let checked = 0,
            bytes = 0;
          const cursor = store.openCursor();
          cursor.onsuccess = () => {
            try {
              const row = cursor.result;
              if (row) {
                if (
                  ++checked > 256 ||
                  (bytes += new TextEncoder().encode(
                    JSON.stringify(row.value),
                  ).length) > 33554432
                ) {
                  store.put(next, partition);
                  done({
                    ...next,
                    imagesRemoved: 0,
                    imagesRetained:
                      "Reference scan limit reached; all image bytes retained.",
                  });
                  return;
                }
                if (row.key !== partition) {
                  record(row.value, row.key);
                  verificationImageHashes(row.value.value).forEach((h) =>
                    retained.add(h),
                  );
                }
                row.continue();
                return;
              }
              let removed = 0;
              const photos = media.openCursor();
              photos.onsuccess = () => {
                try {
                  const image = photos.result;
                  if (image) {
                    if (!retained.has(image.key)) {
                      image.delete();
                      removed++;
                    }
                    image.continue();
                    return;
                  }
                  store.put(next, partition);
                  done({ ...next, imagesRemoved: removed });
                } catch (e) {
                  fail(e);
                }
              };
            } catch (e) {
              fail(e);
            }
          };
        } catch (e) {
          fail(e);
        }
      };
    },
  );
}
export async function normalizeVerificationImage(file) {
  check(
    file instanceof Blob && file.size > 0 && file.size <= L.imageBytes,
    "Choose a raster image up to2MiB (PNG, JPEG or WebP).",
  );
  const bytes = new Uint8Array(await file.arrayBuffer());
  imageInfo(bytes, { dimension: L.dimension, pixels: L.pixels });
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext("2d").drawImage(image, 0, 0);
    const blob = await new Promise((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(Error("Image normalization failed."))),
        "image/png",
      ),
    );
    check(
      blob.size <= L.imageBytes,
      "Normalized image exceeds2MiB. Choose a smaller crop.",
    );
    return {
      blob,
      hash: await hashBytes(new Uint8Array(await blob.arrayBuffer())),
    };
  } finally {
    image.close();
  }
}
