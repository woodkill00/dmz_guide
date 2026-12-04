import { validateSaveReceipt } from "./save-receipt.mjs";
const iso = (value) =>
  typeof value === "string" &&
  Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString() === value;
export function startActivity(startedAt = new Date().toISOString()) {
  if (!iso(startedAt)) throw Error("Invalid activity start");
  return { version: 1, startedAt, entries: [] };
}
export function validateActivity(doc) {
  if (
    !doc ||
    Object.keys(doc).sort().join() !== "entries,startedAt,version" ||
    doc.version !== 1 ||
    !iso(doc.startedAt) ||
    Date.parse(doc.startedAt) > Date.now() + 300000 ||
    !Array.isArray(doc.entries) ||
    doc.entries.length > 100
  )
    throw Error("Invalid recorded activity");
  for (const entry of doc.entries) {
    validateSaveReceipt(entry, Date.parse(entry.savedAt));
    if (
      Date.parse(entry.savedAt) < Date.parse(doc.startedAt) ||
      Date.parse(entry.savedAt) > Date.now() + 300000
    )
      throw Error("Receipt before opt-in or in future");
  }
  return doc;
}
export function appendActivity(doc, receipt) {
  validateActivity(doc);
  validateSaveReceipt(receipt);
  if (Date.parse(receipt.savedAt) < Date.parse(doc.startedAt))
    throw Error("Receipt before opt-in");
  if (
    doc.entries.some(
      (r) =>
        r.owner === receipt.owner &&
        r.key === receipt.key &&
        r.revision === receipt.revision,
    )
  )
    return doc;
  return { ...doc, entries: [...doc.entries, receipt].slice(-100) };
}
