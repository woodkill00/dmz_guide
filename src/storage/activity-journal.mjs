import {
  startActivity,
  appendActivity,
  validateActivity,
} from "../domain/activity-journal.mjs";
export const ACTIVITY_KEY = "dmz-recorded-activity-v1";
export function readActivity() {
  const raw = localStorage.getItem(ACTIVITY_KEY);
  if (raw === null) return null;
  if (raw.length > 131072)
    throw Error(
      "Recorded activity exceeds limit; export browser storage before recovery.",
    );
  return validateActivity(JSON.parse(raw));
}
export function enableActivity() {
  const current = readActivity();
  if (current) return current;
  const next = startActivity();
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(next));
  return next;
}
export function clearActivity() {
  localStorage.removeItem(ACTIVITY_KEY);
}
/** Advisory metadata cannot reject or replay a committed canonical transaction. */
export function recordActivity(receipt) {
  try {
    const doc = readActivity();
    if (doc)
      localStorage.setItem(
        ACTIVITY_KEY,
        JSON.stringify(appendActivity(doc, receipt)),
      );
  } catch {
    /* Failure leaves canonical progress untouched. */
  }
}
