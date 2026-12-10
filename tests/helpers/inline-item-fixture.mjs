import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import { serializeCatalog } from "../../scripts/catalog.mjs";
import { createInlineItemHandler } from "../../scripts/inline-item-editor.mjs";
import {
  allRecords,
  renderDetail,
  renderLayout,
} from "../../src/ui/render.mjs";
import { renderAuthorActions } from "../../src/ui/record-author-actions.mjs";
import { servicePath } from "../../src/domain/local-services.mjs";
const source = fileURLToPath(new URL("../../", import.meta.url));
export async function inlineItemFixture({
  enabled = true,
  toolsFactory = null,
  statusContract = false,
} = {}) {
  const root = await mkdtemp(join(tmpdir(), "dmz-inline-item-"));
  const schema = JSON.parse(
    await readFile(join(source, "schemas/pack.schema.json"), "utf8"),
  );
  const pack = {
    schemaVersion: 1,
    id: "test:inline",
    contentVersion: "fixture-1",
    game: { id: "fictional-training", mode: "test", build: "test" },
    title: "Fictional inline editor fixture",
    description: "Synthetic test data only",
    coverage: { expectedTotal: null, note: "Synthetic fixture" },
    items: [
      {
        id: "test:material",
        name: "Synthetic material",
        kind: "item",
        category: "Synthetic materials",
        unit: "count",
        description: "Original synthetic description",
        rarity: "Common",
        aliases: [],
        stats: [],
        sourceIds: [],
        status: "fictional",
      },
    ],
    recipes: [],
    objectives: [],
    guides: [],
    maps: [],
    locations: [],
    claims: [],
    sources: [],
    assets: [],
  };
  if (statusContract) {
    pack.game.id = "synthetic-status-contract";
    pack.sources.push({
      id: "test:evidence",
      title: "Synthetic software evidence",
      type: "community",
      url: "https://example.com/synthetic-test",
      publishedAt: "Synthetic fixture",
      reviewedAt: "2026-12-05",
      supports: "Original software fixture, not game facts.",
    });
    pack.items[0].sourceIds = ["test:evidence"];
    pack.items[0].status = "observed";
  }
  const files = serializeCatalog({
    entries: [{ key: "synthetic", pack, assetSources: {} }],
    schema,
  });
  files.set("schemas/pack.schema.json", Buffer.from(JSON.stringify(schema)));
  for (const [path, bytes] of files) {
    await mkdir(dirname(join(root, path)), { recursive: true });
    await writeFile(join(root, path), bytes);
  }
  const handler = createInlineItemHandler({
    root,
    enabled,
    toolsFactory: toolsFactory ? () => toolsFactory(root) : null,
  });
  const target = new URLSearchParams({
    packKey: "synthetic",
    packId: pack.id,
    id: pack.items[0].id,
  });
  const editor = "/?" + new URLSearchParams([...target, ["intent", "edit"]]);
  const record = allRecords([pack])[0];
  const html = renderLayout({
    title: pack.title,
    body: renderDetail(record, [pack], {
      authorActions: renderAuthorActions(record, {
        edit: servicePath("author", editor),
        images: "/pictures",
      }),
    }),
  });
  const server = createServer(async (req, res) => {
    if (await handler(req, res)) return;
    if (req.url === "/") {
      res.setHeader("Content-Type", "text/html");
      res.end(html);
      return;
    }
    if (req.url?.startsWith("/assets/src/")) {
      const path = resolve(source, req.url.slice(8).split("?")[0]);
      if (path.startsWith(join(source, "src") + sep)) {
        try {
          const bytes = await readFile(path);
          res.setHeader(
            "Content-Type",
            path.endsWith(".json")
              ? "application/json"
              : path.endsWith(".css")
                ? "text/css"
                : path.endsWith(".svg")
                  ? "image/svg+xml"
                  : "text/javascript",
          );
          res.end(bytes);
          return;
        } catch {}
      }
    }
    res.writeHead(404);
    res.end("Not found");
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    root,
    base,
    pack,
    target,
    async close() {
      server.closeAllConnections();
      await new Promise((done) => server.close(done));
      if (!root.startsWith(resolve(tmpdir()) + sep))
        throw Error("Unsafe fixture cleanup");
      await rm(root, { recursive: true, force: true });
    },
  };
}
