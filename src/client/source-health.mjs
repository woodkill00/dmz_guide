import { sourceHealth } from "../domain/source-health.mjs";
import { features, featureURL } from "../ui/feature-registry.mjs";
export function renderSourceHealth(pack, log, options) {
  let root = document.querySelector("#source-health125");
  if (!root) {
    root = document.createElement("details");
    root.id = "source-health125";
    root.className = "panel";
    document
      .querySelector("#content-health-rows")
      .closest("section")
      .after(root);
  }
  const data = sourceHealth(pack, log, options);
  const e = (tag, text) => {
    const n = document.createElement(tag);
    n.textContent = text;
    return n;
  };
  const wasOpen = root.open;
  root.replaceChildren(
    e("summary", "Source health & review status"),
    e(
      "p",
      `${data.total} catalog sources · ${data.queued} staged claim changes · ${data.complete === false ? "partial proposal queue" : data.complete === true ? "complete for this proposal" : "no candidate scope checked"} · ${data.reviews}. ${data.liveCheck}.`,
    ),
  );
  for (const source of data.sources)
    root.append(
      e(
        "p",
        `${source.title} · capture ${source.capturedAt ?? "unknown"} · catalog review ${source.reviewedAt ?? "unknown"}`,
      ),
    );
  if (data.total > data.sources.length)
    root.append(
      e(
        "p",
        `Showing${data.sources.length} of${data.total} source references. Open catalog records for their full attribution.`,
      ),
    );
  for (const [text, href] of [
    [
      "Reference changes",
      featureURL(features.find((f) => f.id === "reference-changes")),
    ],
    ["Map source checks", "/map/?tool=updates"],
    ["Item audit", "/items/audit/"],
    ["Editorial quality", "/quality/"],
  ]) {
    const link = e("a", text);
    link.href = href;
    root.append(link, document.createTextNode(" · "));
  }
  root.open = wasOpen;
}
