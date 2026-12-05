import {
  verificationReturn,
  updateVerificationReturn,
} from "./verification-return.mjs";
import {
  verificationHash,
  verificationCase,
} from "../domain/verification-cases.mjs";
import { routeVerificationSubjects } from "../domain/verification-adapters.mjs";
export function mapVerificationReturnURL() {
  const value = verificationReturn();
  return (
    "/quality/verify/" +
    (value
      ? "?" +
        new URLSearchParams({ subject: value.subjectKey, field: value.field })
      : "")
  );
}
function selected(state, ref, targetId) {
  if (ref.owner === "map-workspace")
    return (
      state?.fieldGuide?.roadGraph?.edges?.find((r) => r.id === ref.recordId) ||
      null
    );
  if (ref.mapId === "x01")
    return (
      state?.points?.find(
        (r) =>
          r.id === targetId &&
          r.sourceOrigin?.provider === ref.packId &&
          r.sourceOrigin?.recordId === ref.recordId,
      ) || null
    );
  return (
    state?.annotations?.find(
      (r) =>
        r.origin?.sourceId === ref.packId &&
        r.origin?.recordId === ref.recordId,
    ) || null
  );
}
export async function recordMapVerificationSave(
  owner,
  before,
  after,
  revision,
  targetId = "",
) {
  const value = verificationReturn();
  if (
    !value ||
    !["map-source", "map-workspace"].includes(value.ref.owner) ||
    (value.ref.mapId === "x01" ? "x01" : "hajin") !== owner
  )
    return;
  const previous = selected(before, value.ref, targetId),
    current = selected(after, value.ref, targetId);
  if (
    !current ||
    (await verificationHash(previous)) === (await verificationHash(current))
  )
    return;
  let afterBinding = value.binding;
  if (value.ref.owner === "map-workspace") {
    const route = routeVerificationSubjects(after.fieldGuide.roadGraph).find(
      (s) => s.key === value.subjectKey,
    );
    if (!route) return;
    afterBinding = (await verificationCase(route, "route")).binding;
  }
  value.mapReceipt = {
    version: 1,
    owner,
    revision,
    targetId: current.id,
    subjectKey: value.subjectKey,
    field: value.field,
    binding: value.binding,
    afterBinding,
    recordHash: await verificationHash(current),
    state: "private-owner-saved",
    savedAt: new Date().toISOString(),
  };
  updateVerificationReturn(value);
}
function readOwner(owner) {
  // Never upgrade/create a workspace merely to inspect a receipt.
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(
      owner === "x01" ? "dmz-x01-workbench-v1" : "dmz-map-workspace",
    );
    request.onupgradeneeded = () => {
      request.transaction.abort();
    };
    request.onerror = () =>
      reject(
        Error("Map workspace unavailable; retain the receipt for review."),
      );
    request.onsuccess = () => {
      const db = request.result,
        store = owner === "x01" ? "workspace" : "state";
      try {
        const tx = db.transaction(store, "readonly"),
          r = tx.objectStore(store).get("current");
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
        tx.oncomplete = () => db.close();
        tx.onabort = () => {
          db.close();
          reject(tx.error || Error("Map receipt read aborted."));
        };
      } catch (e) {
        db.close();
        reject(e);
      }
    };
  });
}
export async function readVerificationMapGraph() {
  const saved = await readOwner("hajin");
  return saved?.data?.fieldGuide?.roadGraph || null;
}
export async function validateMapVerificationReturn(subject, field, binding) {
  const value = verificationReturn(),
    receipt = value?.mapReceipt;
  if (!receipt || receipt.subjectKey !== subject.key || receipt.field !== field)
    return null;
  if ((receipt.afterBinding || receipt.binding) !== binding)
    throw Error(
      "Map source dependencies changed after this correction; compare them again.",
    );
  const saved = await readOwner(receipt.owner),
    state = receipt.owner === "x01" ? saved?.state || saved : saved?.data;
  const revision = receipt.owner === "x01" ? state?.revision : saved?.revision;
  if (!Number.isSafeInteger(revision) || revision < receipt.revision)
    throw Error("Map receipt revision is not present in this browser.");
  const row = selected(state, subject.ref, receipt.targetId);
  if (!row || (await verificationHash(row)) !== receipt.recordHash)
    throw Error(
      "The corrected map record changed or was removed after saving.",
    );
  return { ...receipt, currentRevision: revision };
}
