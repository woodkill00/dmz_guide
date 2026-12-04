import test from "node:test";
import assert from "node:assert/strict";
import {
  readStorageHealth,
  requestStoragePersistence,
} from "../../src/storage/storage-health.mjs";
test("health reads never request persistence and denied reads remain unknown", async () => {
  let requests = 0;
  const storage = {
    estimate: async () => ({ usage: 123, quota: 456 }),
    persisted: async () => false,
    persist: async () => {
      requests++;
      return true;
    },
  };
  assert.deepEqual(await readStorageHealth(storage), {
    available: true,
    usage: 123,
    quota: 456,
    persisted: false,
  });
  assert.equal(requests, 0);
  assert.deepEqual(await requestStoragePersistence(storage), {
    requested: true,
    granted: true,
  });
  assert.equal(requests, 1);
  assert.deepEqual(
    await readStorageHealth({
      estimate: async () => {
        throw Error("denied");
      },
      persisted: async () => {
        throw Error("denied");
      },
    }),
    { available: true, usage: null, quota: null, persisted: null },
  );
  assert.deepEqual(
    await requestStoragePersistence({ persist: async () => false }),
    { requested: true, granted: false },
  );
  assert.deepEqual(await requestStoragePersistence({}), {
    requested: false,
    granted: null,
  });
  assert.deepEqual(await readStorageHealth(null), {
    available: false,
    usage: null,
    quota: null,
    persisted: null,
  });
  assert.equal(
    (
      await readStorageHealth({
        estimate: async () => ({ usage: Infinity, quota: -1 }),
      })
    ).quota,
    null,
  );
});
