import { loadReferenceState } from "../storage/field-reference-store.mjs";
import { subscribeSaveReceipts } from "../storage/save-events.mjs";
import { features, featureURL } from "../ui/feature-registry.mjs";
const root = document.getElementById("dashboard");
if (root) {
  const section = document.createElement("section");
  section.className = "panel";
  section.setAttribute("aria-label", "Field reference and builds");
  root.after(section);
  let generation = 0;
  async function refresh() {
    const token = ++generation,
      packId =
        (/^[a-z0-9_-]+:[a-z0-9_-]+$/i.test(
          document.getElementById("hub-pack")?.value || "",
        )
          ? document.getElementById("hub-pack").value
          : null) || "official:mw4-dmz-starter";
    try {
      const saved = await loadReferenceState({
        catalogId: "dmz:field-reference",
        packId,
      });
      if (token !== generation) return;
      section.replaceChildren();
      const h = document.createElement("h2");
      h.textContent = "Field reference";
      section.append(h);
      const p = document.createElement("p");
      p.textContent = saved
        ? `${saved.builds.length} saved trait builds · ${saved.skinOwnership.length} skin entries · ${saved.planAttachments.length} linked plans`
        : "Browse reference records or start a trait build.";
      section.append(p);
      for (const id of [
        "locations",
        "story-missions",
        "traits",
        "operators",
        "vehicles",
        "craftable-now",
        "reference-changes",
      ]) {
        const f = features.find((f) => f.id === id),
          a = document.createElement("a");
        a.className = "button";
        a.href = featureURL(f) + `?pack=${encodeURIComponent(packId)}`;
        a.textContent = f.label;
        section.append(a);
      }
    } catch {
      section.textContent =
        "Reference workspace unavailable. Your saved data has not been changed.";
    }
  }
  document.getElementById("hub-pack")?.addEventListener("change", refresh);
  subscribeSaveReceipts((receipt) => {
    if (receipt.owner === "reference") void refresh();
  });
  document.addEventListener("hub-resume", refresh);
  void refresh();
}
