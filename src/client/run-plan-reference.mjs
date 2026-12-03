import { loadReferenceState } from "../storage/field-reference-store.mjs";
import { resolveBuildReference } from "../domain/field-reference-state.mjs";
import { parseFieldReference } from "../content/field-reference.mjs";
let generation = 0,
  lastRequest = null;
window.addEventListener("pagehide", () => {
  generation++;
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted && lastRequest)
    void decorateReferencePlans(
      lastRequest.plans,
      lastRequest.pack,
      lastRequest.root,
    );
});
export async function decorateReferencePlans(plans, pack, root) {
  lastRequest = { plans, pack, root };
  const token = ++generation;
  try {
    const saved = await loadReferenceState({
      catalogId: "dmz:field-reference",
      packId: pack.id,
    });
    if (token !== generation || !root.isConnected) return;
    root
      .querySelectorAll(".run-plan-reference")
      .forEach((node) => node.remove());
    if (!saved) return;
    const payload = document.getElementById("run-plan-reference-data");
    if (!payload) return;
    const catalog = parseFieldReference(payload.textContent);
    for (const card of root.querySelectorAll("[data-plan-id]")) {
      if (token !== generation) return;
      const attachment = saved.planAttachments.find(
        (a) =>
          a.planId === card.dataset.planId &&
          a.packId === pack.id &&
          a.contentVersion === plans.contentVersion,
      );
      const section = document.createElement("section");
      section.className = "run-plan-reference";
      const h = document.createElement("h3");
      h.textContent = "Build and crafting";
      section.append(h);
      if (attachment?.buildRef) {
        const result = await resolveBuildReference(saved, attachment.buildRef, {
          catalog,
        });
        if (token !== generation) return;
        const p = document.createElement("p");
        p.textContent = `${result.build?.name || "Trait build"} · ${result.status} · ${plans.contentVersion !== pack.contentVersion ? "Parent catalog changed; review required" : result.ready ? "Ready under documented rules" : "Draft / readiness unconfirmed"}`;
        section.append(p);
      }
      for (const [label, path] of [
        [
          "Trait build",
          `/traits/builds/?pack=${encodeURIComponent(pack.id)}${attachment?.buildRef ? `&build=${encodeURIComponent(attachment.buildRef.buildId)}` : ""}`,
        ],
        [
          "Crafting targets",
          `/crafting/available/?pack=${encodeURIComponent(pack.id)}&plan=${encodeURIComponent(card.dataset.planId)}`,
        ],
      ]) {
        const a = document.createElement("a");
        a.className = "button";
        a.href = path;
        a.textContent = label;
        section.append(a);
      }
      card.append(section);
    }
  } catch {
    if (token === generation) {
      const p = document.createElement("p");
      p.textContent =
        "Reference build links unavailable. Saved plans are unchanged.";
      root.append(p);
    }
  }
}
