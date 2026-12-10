import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { inlineItemFixture } from "../helpers/inline-item-fixture.mjs";
import { createAuthorStore } from "../../scripts/author-store.mjs";
import { createPageEditorStore } from "../../scripts/page-editor-store.mjs";

test("inline item API saves only its exact item and rejects stale, invalid and cross-origin writes", async (t) => {
  const f = await inlineItemFixture();
  t.after(() => f.close());
  const load = () =>
    fetch(f.base + "/local-item-editor/item?" + f.target).then((r) => r.json());
  const save = (state, record, extra = {}) =>
    fetch(f.base + "/local-item-editor/save", {
      method: "POST",
      headers: {
        Origin: f.base,
        "Content-Type": "application/json",
        "X-Item-Edit-Token": state.editToken,
        ...extra,
      },
      body: JSON.stringify({ record }),
    });
  const a = await load(),
    stale = await load();
  assert.equal(a.record.id, "test:material");
  const wrong = await save(a, { ...a.record, id: "test:other" });
  assert(wrong.status >= 400);
  const denied = await save(a, a.record, { Origin: "https://example.com" });
  assert(denied.status >= 400);
  const invalid = await save(a, { ...a.record, name: "" });
  assert(invalid.status >= 400);
  const changed = {
    ...a.record,
    name: "Edited synthetic material",
    description: "Saved synthetic note",
    lootSources: ["Synthetic cabinet"],
  };
  const response = await save(a, changed);
  const saved = await response.json();
  assert.equal(response.status, 200, JSON.stringify(saved));
  assert.equal(saved.saved, true);
  assert.equal(saved.record.description, changed.description);
  assert(saved.html.includes("Synthetic cabinet"));
  const conflict = await save(stale, {
    ...stale.record,
    description: "Stale overwrite",
  });
  assert(conflict.status >= 400);
  const restarted = await createAuthorStore({ root: f.root });
  assert.equal(
    (await restarted.read()).entries[0].pack.items[0].name,
    changed.name,
  );
  const reloaded = await load();
  assert.equal(reloaded.record.description, changed.description);
  assert.equal(
    reloaded.document.revision,
    1,
    "Existing page transaction tracks the save",
  );
  assert.equal(
    (
      await readFile(
        new URL("../../content/catalog/manifest.json", import.meta.url),
        "utf8",
      )
    ).includes("test:inline"),
    false,
    "Synthetic changes never enter the real catalog",
  );
});

test("inline item writer is explicitly opt-in", async (t) => {
  const f = await inlineItemFixture({ enabled: false });
  t.after(() => f.close());
  assert.equal(
    (await fetch(f.base + "/local-item-editor/item?" + f.target)).status,
    503,
  );
});

test("inline retry cannot claim a changed draft was saved after a committed read failure", async (t) => {
  let failRead = false;
  const f = await inlineItemFixture({
    toolsFactory: async (root) => {
      const store = await createAuthorStore({ root });
      const real = createPageEditorStore({ root, store });
      return {
        store,
        pages: {
          ...real,
          commit: async (input) => {
            const result = await real.commit(input);
            failRead = true;
            return result;
          },
          read: async (target) => {
            if (failRead) {
              failRead = false;
              throw Error("Synthetic post-commit read failure");
            }
            return real.read(target);
          },
        },
      };
    },
  });
  t.after(() => f.close());
  const state = await fetch(
    f.base + "/local-item-editor/item?" + f.target,
  ).then((r) => r.json());
  const save = (record) =>
    fetch(f.base + "/local-item-editor/save", {
      method: "POST",
      headers: {
        Origin: f.base,
        "Content-Type": "application/json",
        "X-Item-Edit-Token": state.editToken,
      },
      body: JSON.stringify({ record }),
    });
  const original = { ...state.record, description: "First synthetic save" };
  assert(
    (await save(original)).status >= 400,
    "Read failure is reported honestly",
  );
  const changed = await save({
    ...original,
    description: "Newer unsaved draft",
  });
  assert(changed.status >= 400);
  assert.match((await changed.json()).message, /earlier draft/);
  const replay = await save(original);
  assert.equal(replay.status, 200);
  assert.equal(
    (await replay.json()).record.description,
    "First synthetic save",
  );
});

test("canceling releases bounded edit sessions without writing records", async (t) => {
  const f = await inlineItemFixture();
  t.after(() => f.close());
  for (let i = 0; i < 66; i++) {
    const read = await fetch(f.base + "/local-item-editor/item?" + f.target);
    assert.equal(read.status, 200);
    const state = await read.json();
    const close = await fetch(f.base + "/local-item-editor/close", {
      method: "POST",
      headers: {
        Origin: f.base,
        "Content-Type": "application/json",
        "X-Item-Edit-Token": state.editToken,
      },
    });
    assert.equal(close.status, 200);
  }
  const store = await createAuthorStore({ root: f.root });
  assert.equal(
    (await store.read()).entries[0].pack.items[0].description,
    "Original synthetic description",
  );
});
