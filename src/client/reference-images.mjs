import registry from "../content/field-reference-images.json" with { type: "json" };
import {
  validateReferenceImages,
  referenceImagePath,
} from "../content/reference-images.mjs";
let localMaps;
async function enabled() {
  if (!["127.0.0.1", "localhost", "[::1]"].includes(location.hostname))
    return false;
  localMaps ||= fetch("/local-site/status.json", {
    signal: AbortSignal.timeout(3000),
    redirect: "error",
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((r) => r?.kind === "dmz-unified-local-site" && r.maps === true)
    .catch(() => false);
  return localMaps;
}
export async function hydrateReferenceImages(root = document) {
  validateReferenceImages(registry);
  const nodes = [...root.querySelectorAll("span[data-reference-image]")].filter(
    (n) => registry.records[n.dataset.referenceImage]?.assetIds.length,
  );
  if (!nodes.length || !(await enabled())) return;
  let cursor = 0;
  await Promise.all(
    Array.from({ length: Math.min(4, nodes.length) }, async () => {
      while (cursor < nodes.length) {
        const node = nodes[cursor++],
          record = registry.records[node.dataset.referenceImage],
          asset = registry.assets[record.assetIds[0]];
        if (!node.isConnected) continue;
        await new Promise((resolve) => {
          const img = new Image(),
            timer = setTimeout(() => {
              img.onload = img.onerror = null;
              img.removeAttribute("src");
              resolve();
            }, 5000);
          const finish = () => {
            clearTimeout(timer);
            img.onload = img.onerror = null;
            resolve();
          };
          img.alt =
            "DMZHub artwork: " +
            (node.dataset.referenceImageName || "reference image");
          img.title = "DMZHub source artwork (local copy)";
          img.width = node.classList.contains("reference-artwork")
            ? asset.width
            : 40;
          img.height = node.classList.contains("reference-artwork")
            ? asset.height
            : 40;
          img.className = node.classList.contains("reference-artwork")
            ? "reference-artwork"
            : "reference-image-local";
          img.dataset.referenceImage = node.dataset.referenceImage;
          img.onload = () => {
            if (
              node.isConnected &&
              img.naturalWidth === asset.width &&
              img.naturalHeight === asset.height
            )
              node.replaceWith(img);
            finish();
          };
          img.onerror = finish;
          img.src = referenceImagePath(asset);
        });
      }
    }),
  );
}
