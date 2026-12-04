export async function readStorageHealth(
  storage = globalThis.navigator?.storage,
) {
  if (!storage)
    return { available: false, persisted: null, usage: null, quota: null };
  const [estimate, persisted] = await Promise.allSettled([
    Promise.resolve().then(() => {
      if (typeof storage.estimate !== "function") throw Error("unavailable");
      return storage.estimate();
    }),
    Promise.resolve().then(() => {
      if (typeof storage.persisted !== "function") throw Error("unavailable");
      return storage.persisted();
    }),
  ]);
  const bytes = (v) => (Number.isSafeInteger(v) && v >= 0 ? v : null);
  return {
    available: true,
    persisted:
      persisted.status === "fulfilled" && typeof persisted.value === "boolean"
        ? persisted.value
        : null,
    usage:
      estimate.status === "fulfilled" ? bytes(estimate.value?.usage) : null,
    quota:
      estimate.status === "fulfilled" ? bytes(estimate.value?.quota) : null,
  };
}
// Call only from the owner's explicit persistence-request action.
export async function requestStoragePersistence(
  storage = globalThis.navigator?.storage,
) {
  if (typeof storage?.persist !== "function")
    return { requested: false, granted: null };
  try {
    const granted = await storage.persist();
    return {
      requested: true,
      granted: typeof granted === "boolean" ? granted : null,
    };
  } catch {
    return { requested: true, granted: null };
  }
}
