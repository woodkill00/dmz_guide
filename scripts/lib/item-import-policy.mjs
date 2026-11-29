import { readCatalog, readCatalogFile } from "../catalog.mjs";
import { readPageDocuments } from "../page-documents.mjs";
import {
  pageKey,
  semanticFingerprint,
} from "../../src/domain/page-document.mjs";
import { protectItemFields } from "../../src/domain/item-update-policy.mjs";
export async function policyItem(root, rel, before, after) {
  const m = /^content\/catalog\/([a-z0-9-]+)\/items\/[^/]+\.json$/.exec(rel);
  if (!m || !before) return after;
  const schema = JSON.parse(
    new TextDecoder().decode(
      await readCatalogFile(root, "schemas/pack.schema.json", 2_000_000),
    ),
  );
  const catalog = await readCatalog({ root, schema });
  const entry = catalog.entries.find((e) => e.key === m[1]);
  if (!entry) throw Error("Missing policy catalog");
  const target = {
    adapter: "catalog",
    scope: { packKey: m[1], packId: entry.pack.id },
    recordId: before.id,
  };
  const pages = await readPageDocuments(root, catalog);
  const doc = pages.documents.get(await pageKey(target))?.document;
  const next = protectItemFields(before, after, doc?.fieldPolicies);
  if (doc && (await semanticFingerprint(next)) !== doc.baseFingerprint)
    throw Error(
      `Source changes for ${before.id} require review in the item editor before import`,
    );
  return next;
}
