import {
  readStorageHealth,
  requestStoragePersistence,
} from "../storage/storage-health.mjs";
const root = document.querySelector("[data-storage-health]");
if (root) {
  const status = root.querySelector('[role="status"]'),
    check = root.querySelector("[data-storage-check]"),
    request = root.querySelector("[data-storage-request]");
  let pending = false;
  const show = async (prefix = "") => {
    const health = await readStorageHealth();
    const mb = (n) =>
      n === null ? "unknown" : `${(n / 1048576).toFixed(1)} MiB`;
    status.textContent = `${prefix}${health.available ? `Browser storage: ${mb(health.usage)} used / ${mb(health.quota)} estimated quota. Persistence: ${health.persisted === null ? "unknown" : health.persisted ? "granted" : "not granted"}.` : "Storage information unavailable."} This is browser-wide information, not a backup or a guarantee against deletion.`;
  };
  const run = async (fn) => {
    if (pending) return;
    pending = true;
    check.disabled = request.disabled = true;
    try {
      await fn();
    } finally {
      pending = false;
      check.disabled = request.disabled = false;
    }
  };
  check.onclick = () => run(() => show());
  request.onclick = () =>
    run(async () => {
      const result = await requestStoragePersistence();
      await show(
        result.granted === true
          ? "Persistence request granted. "
          : result.granted === false
            ? "Persistence request declined. "
            : "Persistence request unavailable or inconclusive. ",
      );
    });
}
