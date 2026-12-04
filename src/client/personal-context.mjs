import { readPublicJSON } from "./public-data.mjs";
import { validateCamoCatalog } from "../domain/weapon-camos.mjs";
import { validateFieldReference } from "../content/field-reference.mjs";
import {
  readDashboardArmory,
  readDashboardProfile,
  readDashboardOverlay,
} from "../storage/dashboard-context.mjs";
import { loadReferenceState } from "../storage/field-reference-store.mjs";
import {
  parseCatalogManifest,
  createCatalogLoader,
} from "../content/catalog-loader.mjs";
import { validatePack } from "../content/validate.mjs";
let catalogs;
async function publicCatalogs(signal) {
  if (!catalogs) {
    const work = Promise.all([
      readPublicJSON("/assets/content/dashboard-weapons.json", 2097152, signal),
      readPublicJSON("/assets/src/ui/weapon-camos.json", 2097152, signal),
      readPublicJSON("/assets/content/field-reference.json", 8388608, signal),
    ]).then(([weapons, camos, traits]) => {
      if (
        !Array.isArray(weapons) ||
        weapons.length > 256 ||
        weapons.some(
          (w) =>
            typeof w.id !== "string" ||
            !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(w.id) ||
            typeof w.name !== "string" ||
            w.name.length > 120,
        )
      )
        throw Error("Invalid weapon summary roster");
      const acquisition = { weapons };
      validateCamoCatalog(camos, acquisition.weapons);
      validateFieldReference(traits);
      return { acquisition, camos, traits };
    });
    catalogs = work;
    work.catch(() => {
      if (catalogs === work) catalogs = null;
    });
  }
  return catalogs;
}
export async function personalContext(pack, signal) {
  const publicData = await publicCatalogs(signal);
  const [armory, reference, profile] = await Promise.allSettled([
    readDashboardArmory({ signal }),
    loadReferenceState({
      catalogId: publicData.traits.catalogId,
      packId: pack.id,
    }),
    readDashboardProfile(pack.id, { signal }),
  ]);
  if (signal?.aborted) throw Error("Personal summary cancelled");
  return {
    ...publicData,
    packId: pack.id,
    catalogPackId: publicData.traits.packId,
    armory: armory.status === "fulfilled" ? armory.value : null,
    reference: reference.status === "fulfilled" ? reference.value : null,
    profile: profile.status === "fulfilled" ? profile.value : null,
    failures: [armory, reference, profile].filter(
      (r) => r.status === "rejected",
    ).length,
  };
}
export async function searchPack(id, signal) {
  const raw = await readPublicJSON(
      "/assets/content/manifest.json",
      65536,
      signal,
    ),
    manifest = parseCatalogManifest(JSON.stringify(raw));
  const schema = await readPublicJSON(
    "/assets/schemas/pack.schema.json",
    2097152,
    signal,
  );
  const loader = createCatalogLoader({
    manifest,
    schema,
    fetcher: (path) => fetch(path, { signal }),
  });
  const pack = await loader.getPublished(id),
    overlay = await readDashboardOverlay(id, { signal });
  if (overlay.pack) {
    validatePack(overlay.pack, schema);
    if (overlay.pack.id !== id) throw Error("Saved catalog identity differs");
    return overlay.pack;
  }
  return pack;
}
