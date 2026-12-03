import { escapeHTML as e } from "../ui/render.mjs";
import { storyDirectory } from "../domain/field-reference-navigation.mjs";
const root = document.querySelector("[data-reference-kind]");
const $ = (id) => document.getElementById(id);
const kind = root?.dataset.referenceKind;
const packSelect = $("pack-select"),
  query = $("reference-query"),
  category = $("reference-category");
function filter() {
  const cards = [...document.querySelectorAll("[data-reference-card]")],
    pack = packSelect?.value || "",
    q = query?.value.trim().toLowerCase() || "",
    cat = category?.value || "",
    map = $("reference-map")?.value || "",
    floor = $("reference-floor")?.value || "";
  document.querySelectorAll("[data-trait-tree]").forEach((tree) => {
    tree.hidden = tree.dataset.treePack !== pack;
  });
  let count = 0;
  for (const card of cards) {
    card.hidden =
      card.dataset.packId !== pack ||
      !card.dataset.search.includes(q) ||
      (cat && card.dataset.category !== cat) ||
      (map && card.dataset.map !== map) ||
      (floor && card.dataset.floor !== floor);
    if (!card.hidden) count++;
  }
  document.querySelectorAll("[data-trait-directory-group]").forEach((group) => {
    const shown = [...group.querySelectorAll("[data-reference-card]")].filter(
      (card) => !card.hidden,
    ).length;
    group.hidden = shown === 0;
    group.querySelector("[data-trait-group-count]").textContent = String(shown);
  });
  if (root) root.dataset.referenceReady = "true";
  if ($("reference-count"))
    $("reference-count").textContent = `${count} records shown`;
}
function categories() {
  if (!category) {
    filter();
    return;
  }
  const value = category.value;
  const values = [
    ...new Set(
      [...document.querySelectorAll("[data-reference-card]")]
        .filter((c) => c.dataset.packId === packSelect.value)
        .map((c) => c.dataset.category)
        .filter(Boolean),
    ),
  ].sort();
  category.innerHTML =
    '<option value="">All categories</option>' +
    values.map((v) => `<option value="${e(v)}">${e(v)}</option>`).join("");
  if (values.includes(value)) category.value = value;
  filter();
}
if (root) {
  const requested =
    new URL(location.href).searchParams.get("pack") ||
    "official:mw4-dmz-starter";
  if ([...packSelect.options].some((o) => o.value === requested))
    packSelect.value = requested;
  query?.addEventListener("input", filter);
  category?.addEventListener("change", filter);
  $("reference-map")?.addEventListener("change", filter);
  $("reference-floor")?.addEventListener("change", filter);
  if (kind !== "story")
    packSelect.addEventListener("change", () => {
      const u = new URL(location.href);
      u.searchParams.set("pack", packSelect.value);
      history.replaceState(history.state, "", u);
      categories();
    });
  categories();
}
if (kind === "story") {
  const { init, state, persist, error } = await import("./common.mjs");
  const { setCompletion } = await import("../domain/progression.mjs");
  const { renderMissionObjectives } = await import(
    "../ui/mission-objectives.mjs"
  );
  function render() {
    const rows = storyDirectory(state.pack, { reveal: state.profile.spoilers });
    $("reference-reveal").textContent = state.profile.spoilers
      ? "Hide story spoilers"
      : "Reveal story spoilers";
    $("reference-rows").innerHTML = rows
      .map(
        (r) =>
          `<article class="field-reference-card" data-reference-card data-pack-id="${e(state.pack.id)}" data-category="Story mission" data-search="${e([r.name, r.description].join(" ").toLowerCase())}"><h2><a href="${e(r.href)}">${e(r.name)}</a></h2><label><input type="checkbox" data-story-complete="${e(r.id)}" ${state.profile.completion[r.id] === "completed" ? "checked" : ""}> Completed</label><p>${e(r.description || "Description unrecorded")}</p><details><summary>Steps &amp; information</summary>${renderMissionObjectives(r)}<a class="button" href="${e(r.href)}">Open mission &amp; edit</a></details></article>`,
      )
      .join("");
    categories();
  }
  $("reference-reveal").addEventListener("click", async () => {
    const p = structuredClone(state.profile);
    p.spoilers = !p.spoilers;
    if (await persist(p)) render();
  });
  $("reference-rows").addEventListener("change", async (event) => {
    const input = event.target.closest("[data-story-complete]");
    if (!input) return;
    try {
      const p = setCompletion(
        state.pack,
        state.profile,
        input.dataset.storyComplete,
        input.checked ? "completed" : "unknown",
      );
      if (await persist(p)) render();
      else render();
    } catch (e) {
      error(e);
      render();
    }
  });
  await init(render).catch(error);
}
let viewActive = true;
window.addEventListener("pagehide", () => {
  viewActive = false;
});
window.addEventListener("pageshow", () => {
  viewActive = true;
});
async function installInteractiveReference() {
  let referenceWorkspace;
  if (
    kind === "builder" ||
    document.querySelector(
      "[data-skin-owned], [data-trait-tree], [data-trait-personal]",
    )
  ) {
    const catalog = JSON.parse($("field-reference-data").textContent);
    const { installReferenceWorkspace } = await import(
      "./reference-workspace.mjs"
    );
    if (!viewActive) return;
    referenceWorkspace = await installReferenceWorkspace(catalog, {
      builder: kind === "builder",
    }).catch((reason) => {
      $("error").hidden = false;
      $("error").textContent = reason.message;
    });
  }

  const tree = document.querySelector("[data-trait-tree]");
  if (tree && viewActive) {
    const { installTraitTree } = await import("./trait-tree.mjs");
    installTraitTree(
      tree,
      JSON.parse($("field-reference-data").textContent),
      referenceWorkspace,
    );
  }

  const { hydrateReferenceImages } = await import("./reference-images.mjs");
  void hydrateReferenceImages().catch(() => {});

  const personal = document.querySelector("[data-trait-personal]");
  if (personal && referenceWorkspace) {
    const input = personal.querySelector("input");
    const status = personal.querySelector('[role="status"]');
    input.disabled = !referenceWorkspace.canEdit();
    input.checked = referenceWorkspace
      .getProgress()
      .unlocked.includes(personal.dataset.traitPersonal);
    personal
      .querySelector("[data-trait-export]")
      .addEventListener("click", () => {
        try {
          referenceWorkspace.exportPersonalDraft();
        } catch (reason) {
          status.textContent = reason.message;
        }
      });
    personal
      .querySelector("[data-trait-reload]")
      .addEventListener("click", async () => {
        try {
          await referenceWorkspace.reloadPersonal();
          input.checked = referenceWorkspace
            .getProgress()
            .unlocked.includes(personal.dataset.traitPersonal);
          input.disabled = !referenceWorkspace.canEdit();
          status.textContent = "Saved personal trait data reloaded";
        } catch (reason) {
          status.textContent = reason.message;
        }
      });
    input.addEventListener("change", async () => {
      input.disabled = true;
      try {
        await referenceWorkspace.updatePersonal({
          type: "unlock",
          traitId: personal.dataset.traitPersonal,
          value: input.checked,
        });
        status.textContent = "Personal unlock saved locally";
      } catch (reason) {
        status.textContent = reason.message + ". Draft retained for export.";
        personal.querySelector("[data-trait-export]").hidden = false;
        personal.querySelector("[data-trait-reload]").hidden = false;
        input.disabled = !referenceWorkspace.canEdit();
        return;
      }
      input.checked = referenceWorkspace
        .getProgress()
        .unlocked.includes(personal.dataset.traitPersonal);
      input.disabled = !referenceWorkspace.canEdit();
    });
  }
}
void installInteractiveReference().catch((reason) => {
  if (viewActive && $("error")) {
    $("error").hidden = false;
    $("error").textContent = reason.message;
  }
});
