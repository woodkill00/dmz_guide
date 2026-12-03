import { init, state, error, download, registerDraftGuard } from "./common.mjs";
import { craftableNow, jointCraftTrial } from "../domain/craftable-now.mjs";
import {
  newReferenceState,
  validateReferenceState,
} from "../domain/field-reference-state.mjs";
import {
  loadReferenceState,
  saveReferenceState,
} from "../storage/field-reference-store.mjs";
import { loadRunPlans } from "../domain/run-plans.mjs";
import { renderItemIcon } from "../ui/item-card.mjs";
import { hydrateInventoryIcons } from "./inventory-icons.mjs";
import { escapeHTML as e } from "../ui/render.mjs";
import { parseBounded } from "../content/limits.mjs";
const $ = (id) => document.getElementById(id),
  catalog = JSON.parse($("field-reference-data").textContent);
let goals = [],
  doc = null,
  workspace = null,
  preview = null,
  dirty = false,
  saving = false,
  importGeneration = 0;
const scope = {
  catalogId: catalog.catalogId,
  packId: catalog.packId,
  rulesetVersion: catalog.rulesets[0]?.version || "unknown",
};
registerDraftGuard({
  isDirty: () => dirty,
  save: async () => {
    error(Error("Save targets to a named plan before leaving"));
    return false;
  },
});
const name = (id) =>
  state.pack.items.find((i) => i.id === id)?.name || "Unavailable item";
const href = (id) =>
  `/local/?pack=${encodeURIComponent(state.pack.id)}&id=${encodeURIComponent(id)}`;
function icon(id) {
  return renderItemIcon(
    { id },
    { packId: state.pack.id, size: "compact", reveal: state.profile.spoilers },
  );
}
function trial() {
  const model = jointCraftTrial(state.pack, state.profile, goals);
  $("craft-trial-goals").innerHTML =
    model.rows
      .map(
        (r, i) =>
          `<article class="reference-trial-row" data-trial-goal="${e(r.intentId)}">${icon(r.itemId)}<a href="${e(href(r.itemId))}">${e(name(r.itemId))}</a><strong>${r.additionalQuantity} more</strong><span>${e(r.status)}</span><button type="button" data-trial-up="${i}" ${i === 0 ? "disabled" : ""} aria-label="Move ${e(name(r.itemId))} up">↑</button><button type="button" data-trial-down="${i}" ${i === goals.length - 1 ? "disabled" : ""} aria-label="Move ${e(name(r.itemId))} down">↓</button><button type="button" data-trial-remove="${i}">Remove</button><details><summary>Allocation details</summary><ul>${r.reasons.map((t) => `<li>${e(t)}</li>`).join("")}</ul>${r.missing.map((m) => `<p><a href="${e(href(m.id))}">${e(name(m.id))}</a> · ${m.quantity === null ? "Stock unknown" : `${m.quantity} missing`}</p>`).join("")}</details></article>`,
      )
      .join("") ||
    "<p>Add a recipe to compare its ingredients with other targets.</p>";
  $("craft-trial-notice").textContent = model.notice;
  $("craft-trial-needs").innerHTML = model.combined
    .map(
      (r) =>
        `<article class="field-reference-card">${icon(r.id)} <a href="${e(href(r.id))}">${e(name(r.id))}</a><p>Need ${r.required.toLocaleString()} · Missing ${r.missing === null ? "Unknown" : r.missing.toLocaleString()}</p></article>`,
    )
    .join("");
  hydrateInventoryIcons(state.pack, state.profile.spoilers);
}
function render() {
  const rows = craftableNow(state.pack, state.profile),
    filter = $("craftable-filter").value;
  const visible = rows.filter(
    (r) =>
      filter === "all" ||
      (filter === "materials" && r.materialCount > 0) ||
      (filter === "ready" && r.executableCount > 0),
  );
  $("reference-rows").innerHTML =
    visible
      .map(
        (r) =>
          `<article class="field-reference-card">${icon(r.itemId)}<h2><a href="${e(href(r.itemId))}">${e(name(r.itemId))}</a></h2><p>Materials: ${r.materialCount === null ? "Unknown" : r.materialCount.toLocaleString()} outputs</p><p>Confirmed executable: ${r.executableCount === null ? "Not confirmed" : r.executableCount.toLocaleString()}</p><button type="button" data-craft-add="${e(r.id)}">Add to trial</button><details><summary>Eligibility &amp; ingredients</summary><a href="/recipes/${encodeURIComponent(r.id).replace(/%3A/gi, "--")}/">Open recipe</a><ul>${r.reasons.map((t) => `<li>${e(t)}</li>`).join("")}</ul></details></article>`,
      )
      .join("") || "<p>No recipes match this view.</p>";
  $("reference-count").textContent = `${visible.length} recipes shown`;
  const old = $("craft-trial-recipe").value;
  $("craft-trial-recipe").innerHTML = rows
    .map(
      (r) =>
        `<option value="${e(r.id)}">${e(name(r.itemId))} · ${e(r.name)}</option>`,
    )
    .join("");
  if (rows.some((r) => r.id === old)) $("craft-trial-recipe").value = old;
  trial();
}
function add(recipeId, quantity) {
  const recipe = state.pack.recipes.find((r) => r.id === recipeId);
  if (!recipe) throw Error("Recipe unavailable");
  const target = {
    intentId: crypto.randomUUID(),
    itemId: recipe.output.itemId,
    additionalQuantity: quantity,
    selectedRecipeId: recipe.id,
    printerScope: "fob",
    priority: goals.length,
  };
  jointCraftTrial(state.pack, state.profile, [...goals, target]);
  goals.push(target);
  dirty = true;
  trial();
}
await init(async () => {
  importGeneration++;
  preview = null;
  $("craft-trial-apply-import").hidden = true;
  goals = [];
  dirty = false;
  doc = await loadRunPlans(state.pack);
  workspace =
    state.pack.id === catalog.packId ? await loadReferenceState(scope) : null;
  $("craft-trial-plan").innerHTML =
    '<option value="">Choose a plan</option>' +
    doc.plans
      .map((p) => `<option value="${e(p.id)}">${e(p.name)}</option>`)
      .join("");
  const requested = new URL(location.href).searchParams.get("plan");
  if (requested) {
    const parent = doc.plans.find((p) => p.id === requested);
    if (parent) {
      $("craft-trial-plan").value = parent.id;
      const attachment = workspace?.planAttachments.find(
        (a) =>
          a.planId === parent.id && a.contentVersion === doc.contentVersion,
      );
      goals = structuredClone(attachment?.craftTargets || []);
    } else
      $("save-status").textContent =
        "Requested plan is unavailable. No replacement was selected.";
  }
  render();
}).catch(error);
$("craftable-filter").addEventListener("change", render);
$("craft-trial-add").addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    add($("craft-trial-recipe").value, Number($("craft-trial-quantity").value));
  } catch (reason) {
    error(reason);
  }
});
$("reference-rows").addEventListener("click", (event) => {
  const b = event.target.closest("[data-craft-add]");
  if (b)
    try {
      add(b.dataset.craftAdd, 1);
    } catch (reason) {
      error(reason);
    }
});
$("craft-trial-goals").addEventListener("click", (event) => {
  const b = event.target.closest("button");
  if (!b) return;
  let i, other;
  if (b.hasAttribute("data-trial-remove")) {
    i = Number(b.dataset.trialRemove);
    goals.splice(i, 1);
  } else if (b.hasAttribute("data-trial-up")) {
    i = Number(b.dataset.trialUp);
    other = i - 1;
  } else if (b.hasAttribute("data-trial-down")) {
    i = Number(b.dataset.trialDown);
    other = i + 1;
  } else return;
  if (other !== undefined && goals[other])
    [goals[i], goals[other]] = [goals[other], goals[i]];
  goals.forEach((r, i) => (r.priority = i));
  dirty = true;
  trial();
});
$("craft-trial-clear").addEventListener("click", () => {
  if (
    goals.length &&
    !confirm(
      "Clear every trial target? Saved plan targets stay unchanged until you save.",
    )
  )
    return;
  goals = [];
  dirty = true;
  trial();
});
$("craft-trial-load").addEventListener("click", () => {
  if (
    dirty &&
    !confirm("Replace the unsaved trial with this plan's saved targets?")
  )
    return;
  const a = workspace?.planAttachments.find(
    (a) =>
      a.planId === $("craft-trial-plan").value &&
      a.contentVersion === doc.contentVersion,
  );
  goals = structuredClone(a?.craftTargets || []);
  dirty = false;
  trial();
});
$("craft-trial-save").addEventListener("click", async () => {
  if (saving) return;
  saving = true;
  const controls = [
    ...document.querySelectorAll(
      "main input,main button,main select,main textarea",
    ),
  ].map((n) => [n, n.disabled]);
  controls.forEach(([n]) => (n.disabled = true));
  try {
    if (state.pack.id !== catalog.packId)
      throw Error(
        "Reference target persistence is available for the reference catalog only",
      );
    const current = await loadRunPlans(state.pack);
    const plan = current.plans.find(
      (p) => p.id === $("craft-trial-plan").value,
    );
    if (!plan || current.revision !== doc.revision)
      throw Error("Named plans changed; reload before linking targets");
    const candidate = workspace
      ? structuredClone(workspace)
      : newReferenceState(scope);
    let a = candidate.planAttachments.find(
      (a) => a.planId === plan.id && a.contentVersion === doc.contentVersion,
    );
    if (!a) {
      a = {
        planId: plan.id,
        packId: doc.packId,
        contentVersion: doc.contentVersion,
        buildRef: null,
        craftTargets: [],
      };
      candidate.planAttachments.push(a);
    }
    a.craftTargets = structuredClone(goals);
    validateReferenceState(candidate);
    workspace = await saveReferenceState(candidate, workspace?.revision || 0);
    dirty = false;
    $("save-status").textContent =
      "Plan targets saved. Inventory unchanged; Quick collect can use these targets.";
  } catch (reason) {
    error(reason);
  } finally {
    saving = false;
    controls.forEach(([n, disabled]) => {
      if (n.isConnected) n.disabled = disabled;
    });
  }
});
$("craft-trial-export").addEventListener("click", () => {
  download("dmz-craft-targets.json", {
    kind: "dmz-craft-targets",
    version: 1,
    packId: state.pack.id,
    contentVersion: state.pack.contentVersion,
    targets: goals,
  });
});
const cancel = () => {
  importGeneration++;
  preview = null;
  $("craft-trial-apply-import").hidden = true;
  $("craft-trial-import-preview").textContent = "No import pending";
};
$("craft-trial-cancel-import").addEventListener("click", cancel);
$("craft-trial-import").addEventListener("change", async () => {
  cancel();
  const token = importGeneration,
    file = $("craft-trial-import").files[0];
  if (!file) return;
  try {
    if (file.size > 1048576) throw Error("Target list exceeds 1 MiB");
    const value = parseBounded(await file.text(), 1048576);
    if (token !== importGeneration) return;
    if (
      Object.keys(value).sort().join() !==
        "contentVersion,kind,packId,targets,version" ||
      value.kind !== "dmz-craft-targets" ||
      value.version !== 1 ||
      value.packId !== state.pack.id ||
      value.contentVersion !== state.pack.contentVersion
    )
      throw Error("Target list belongs to another catalog or version");
    jointCraftTrial(state.pack, state.profile, value.targets);
    preview = {
      targets: structuredClone(value.targets),
      packId: state.pack.id,
      contentVersion: state.pack.contentVersion,
    };
    $("craft-trial-import-preview").textContent =
      `${preview.targets.length} additional-output targets. No private build names, notes or ownership are included. Nothing saved.`;
    $("craft-trial-apply-import").hidden = false;
  } catch (reason) {
    error(reason);
  }
});
$("craft-trial-apply-import").addEventListener("click", () => {
  if (!preview) return;
  if (
    preview.packId !== state.pack.id ||
    preview.contentVersion !== state.pack.contentVersion
  ) {
    cancel();
    error(Error("Catalog changed; preview the import again"));
    return;
  }
  goals = preview.targets;
  dirty = true;
  cancel();
  trial();
});
