import test from "node:test";
import assert from "node:assert/strict";
import { renderAuthorActions } from "../../src/ui/author-actions.mjs";
import {
  authorPath,
  parseAuthorTarget,
} from "../../src/content/author-target.mjs";
import { repositoryEditTarget } from "../../src/domain/repository-edit-target.mjs";
import { loadFixturePack } from "../helpers/catalog.mjs";
import { renderDetail, allRecords } from "../../src/ui/render.mjs";
import { renderTcnoItemIntel } from "../../src/ui/tcno-item-intel.mjs";

test("127 item facts are the primary action, with composition and photos separate", () => {
  const pack = loadFixturePack("official-starter");
  const item = pack.items.find((row) => row.id === "mw4:ingredient-detonators");
  const target = repositoryEditTarget(
    [{ id: pack.id, path: "/assets/content/packs/official-starter.json" }],
    pack,
    { ...item, recordType: "item", pack },
  );
  assert(target);
  const edit = authorPath({ ...target, intent: "edit" });
  const html = renderAuthorActions(
    { ...item, recordType: "item" },
    {
      edit,
      compose: authorPath(target),
      images: authorPath({ ...target, intent: "images" }),
    },
  );
  assert.match(html, /class="button primary" data-edit-record/);
  assert(
    html.indexOf("data-edit-record") < html.indexOf("data-compose-record"),
  );
  assert.match(html, />Edit item<\/a>/);
  assert.match(html, />Edit page layout<\/a>/);
  assert.equal(
    parseAuthorTarget(new URL(edit, "http://localhost").searchParams).id,
    item.id,
  );
  assert.doesNotMatch(html, /quality\/verify|evidence form/);
  const record = allRecords([pack]).find((row) => row.id === item.id);
  const page = renderDetail(record, [pack], { authorActions: html });
  assert.match(page, /class="item-primary-edit"><a[^>]*data-edit-record/);
  assert.equal(
    repositoryEditTarget(
      [{ id: pack.id, path: "/assets/content/packs/official-starter.json" }],
      pack,
      { ...item, id: "private:only", recordType: "item", pack },
    ),
    null,
  );
});

test("127 other record types retain page composition as their primary action", () => {
  const html = renderAuthorActions(
    { id: "synthetic:guide", recordType: "guide" },
    {
      edit: "/edit",
      compose: "/compose",
      images: "/images",
    },
  );
  assert.match(html, /class="button primary" data-compose-record/);
  assert.match(html, />Edit this record<\/a>/);
});

test("inline edited loot hints stay distinct from captured provider claims", () => {
  const pack = loadFixturePack("official-starter");
  const item = pack.items.find(
    (row) => row.id === "mw4:ingredient-ballistic-fabric",
  );
  const original = renderTcnoItemIntel(item, pack, (id) => id);
  assert(!original.includes("Edited loot hints"));
  const edited = renderTcnoItemIntel(
    { ...item, lootSources: ["<Synthetic custom container>"] },
    pack,
    (id) => id,
  );
  assert(edited.includes("Edited loot hints"));
  assert(edited.includes("&lt;Synthetic custom container&gt;"));
  assert(!edited.includes("Reported container or loot types"));
  assert(!edited.includes("Duffel bags"));
  const empty = renderTcnoItemIntel(
    { ...item, lootSources: [] },
    pack,
    (id) => id,
  );
  assert(empty.includes("Edited loot hints"));
  assert(!empty.includes("Duffel bags"));
});

test("saved item verification status is visible independently of game-build scope", () => {
  const pack = loadFixturePack("official-starter");
  const record = allRecords([pack]).find(
    (row) => row.id === "mw4:ingredient-detonators",
  );
  const html = renderDetail({ ...record, status: "verified" }, [pack]);
  assert.match(html, /data-item-status="verified">Record status: Verified/);
  assert.match(html, /Game build:/);
});
