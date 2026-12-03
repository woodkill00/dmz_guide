import { referenceURL } from "../content/field-reference.mjs";
import { installInformationDialog } from "./information-dialog.mjs";
import { resolvedTraitBranches } from "../domain/trait-progress.mjs";
import { hydrateReferenceImages } from "./reference-images.mjs";

export function installTraitTree(root, catalog, workspaceBridge = null) {
  const records = new Map(
    catalog.records.filter((r) => r.type === "trait").map((r) => [r.id, r]),
  );
  const nodes = [...root.querySelectorAll("[data-tree-node]")];
  const get = (name) => root.querySelector(`[data-tree-${name}]`);
  const builder = root.dataset.treeBuilder === "true";
  const dialog = get("dialog");
  let zoom = 1,
    current = null,
    inspection = 0;
  let observations = "";
  const modal = installInformationDialog(dialog, {
    closeButton: get("close"),
    getTrigger: () => current,
    onClose: () => {
      inspection++;
    },
  });
  function refreshNodes() {
    const progress = workspaceBridge?.getWorkspace();
    const stamp = JSON.stringify(progress?.traitProgress || null);
    if (stamp === observations) return;
    observations = stamp;
    const resolved = new Map(
      resolvedTraitBranches(catalog, progress)
        .flatMap((b) => b.nodes)
        .map((n) => [n.key, n]),
    );
    for (const node of nodes) {
      const view = resolved.get(node.dataset.treeNode);
      node.dataset.treeCanReveal = String(view.canReveal);
      node.dataset.unlocked = String(view.unlocked);
      node.dataset.treeObserved = String(view.observed);
      const previousUnresolved = node.dataset.treeUnresolved;
      node.dataset.treeUnresolved = view.unresolvedId || "";
      if (
        node.dataset.treeRecord === (view.recordId || "") &&
        previousUnresolved === node.dataset.treeUnresolved
      )
        continue;
      node.dataset.treeRecord = view.recordId || "";
      const name =
        view.record?.name ||
        (view.unresolvedId
          ? "Unavailable observed trait"
          : "Unidentified trait slot");
      node.dataset.treeName = name;
      node.setAttribute("aria-label", name);
      node.title = name;
      node.querySelector("img, .reference-image-fallback")?.remove();
      let tooltip = node.querySelector(".trait-tree-tooltip");
      if (!tooltip) {
        tooltip = document.createElement("span");
        tooltip.className = "trait-tree-tooltip";
        tooltip.setAttribute("aria-hidden", "true");
        node.append(tooltip);
      }
      tooltip.textContent = view.observed ? name + " · observed" : name;
      if (view.record) {
        const image = document.createElement("span");
        image.className = "reference-image-fallback";
        image.dataset.referenceImage = view.record.id;
        image.dataset.referenceImageName = view.record.name;
        image.textContent = "◇";
        image.setAttribute("role", "img");
        image.setAttribute("aria-label", "Image not yet available");
        node.querySelector("span:not([class])")?.remove();
        node.append(image);
      } else if (!node.querySelector("span:not([class])")) {
        const symbol = document.createElement("span");
        symbol.setAttribute("aria-hidden", "true");
        symbol.textContent = "?";
        node.append(symbol);
      }
    }
    void hydrateReferenceImages(root).catch(() => {});
  }
  function inputFor(id) {
    return [...document.querySelectorAll("[data-build-trait]")].find(
      (n) => n.dataset.buildTrait === id,
    );
  }
  function sync() {
    refreshNodes();
    for (const node of nodes)
      node.setAttribute(
        "aria-pressed",
        String(builder && !!inputFor(node.dataset.treeRecord)?.checked),
      );
    for (const edge of root.querySelectorAll("[data-tree-edge]")) {
      const [from, to] = edge.dataset.treeEdge.split("|");
      edge.dataset.selected = String(
        [from, to].every(
          (key) =>
            nodes
              .find((n) => n.dataset.treeNode === key)
              ?.getAttribute("aria-pressed") === "true",
        ),
      );
    }
    const toggle = get("toggle"),
      input = current && inputFor(current.dataset.treeRecord);
    if (toggle) {
      toggle.hidden = !input;
      toggle.disabled =
        !input ||
        input.disabled ||
        document.getElementById("pack-select")?.value !== catalog.packId;
      toggle.textContent = input?.checked
        ? "Remove from build"
        : "Add to build";
    }
    if (builder)
      get("summary").textContent =
        `${document.querySelectorAll("[data-build-trait]:checked").length} selected · costs partial`;
  }
  function inspect(node, { passive = false } = {}) {
    if (!passive) inspection++;
    current = node;
    const record = records.get(node.dataset.treeRecord);
    get("title").textContent = record?.name || node.dataset.treeName;
    get("description").textContent =
      record?.description ||
      "This slot is revealed in game. No fixed trait assignment is recorded.";
    get("meta").textContent = record
      ? `${record.trait.tree} · ${record.trait.cost === null ? "Point cost unknown" : `${record.trait.cost} points`} · Source-reported`
      : "Unidentified slot · not a selectable catalog trait";
    if (node.dataset.treeObserved === "true")
      get("meta").textContent += " · Player-observed slot placement";
    const link = get("link");
    link.hidden = !record;
    if (record) link.href = referenceURL(record);
    else link.removeAttribute("href");
    const source = get("source");
    source.hidden = !record;
    if (record) source.href = record.sourceUrl;
    else source.removeAttribute("href");
    sync();
    const canEdit = !!workspaceBridge?.canEdit();
    get("unlock-label").hidden = !record;
    get("unlocked").disabled = !canEdit;
    get("unlocked").checked =
      !!record && workspaceBridge?.getProgress().unlocked.includes(record.id);
    const revealable = node.dataset.treeCanReveal === "true";
    get("reveal-label").hidden = !revealable;
    get("save-reveal").hidden = !revealable;
    get("clear-reveal").hidden =
      !revealable || node.dataset.treeObserved !== "true";
    for (const name of ["reveal", "save-reveal", "clear-reveal"])
      get(name).disabled = !canEdit;
    const options = catalog.records
      .filter(
        (r) =>
          r.type === "trait" &&
          r.trait?.tree ===
            (node.dataset.treeNode.startsWith("prestige-")
              ? "Prestige"
              : "Random Skills"),
      )
      .sort((a, b) => a.name.localeCompare(b.name));
    get("reveal").replaceChildren(
      new Option("Choose observed trait", ""),
      ...options.map((r) => new Option(r.name, r.id)),
    );
    get("reveal").value = revealable ? node.dataset.treeRecord : "";
    get("personal-status").textContent = node.dataset.treeUnresolved
      ? "Your observation is retained, but its source trait is unavailable."
      : node.dataset.treeObserved === "true"
        ? "Player observation · not verified source placement"
        : canEdit
          ? "Unlocked status is separate from selected-for-build status."
          : "Personal trait tracking is unavailable; review saved data in Trait builds.";
    const pending =
      !!workspaceBridge?.hasPersonalDraft() &&
      !!workspaceBridge?.personalError();
    get("export-personal").hidden = !pending;
    get("reload-personal").hidden = !pending;
    if (pending)
      get("personal-status").textContent =
        "Not saved: " +
        workspaceBridge.personalError() +
        ". Your proposed change is retained; export it or reload saved data before editing again.";
    if (workspaceBridge?.isSaving())
      get("personal-status").textContent =
        "Saving personal trait data… You can close these details while it finishes.";
    if (!passive) modal.open();
  }
  async function personal(change) {
    if (!workspaceBridge || !current) return;
    const target = current,
      ticket = inspection;
    try {
      get("personal-status").textContent = "Saving personal trait observation…";
      await workspaceBridge.updatePersonal(change);
      refreshNodes();
      if (!dialog.open || current !== target || ticket !== inspection) return;
      inspect(target);
      get("personal-status").textContent =
        "Personal trait progress saved locally";
      get("export-personal").hidden = true;
      get("reload-personal").hidden = true;
    } catch (reason) {
      if (!dialog.open || current !== target || ticket !== inspection) return;
      get("personal-status").textContent =
        "Not saved: " +
        reason.message +
        (workspaceBridge.hasPersonalDraft()
          ? ". Your proposed change is retained for export; reload before retrying a stale save."
          : ". Correct the selection and try again.");
      get("export-personal").hidden = !workspaceBridge.hasPersonalDraft();
      get("reload-personal").hidden = !workspaceBridge.hasPersonalDraft();
    }
  }
  get("unlocked").addEventListener("change", () =>
    personal({
      type: "unlock",
      traitId: current.dataset.treeRecord,
      value: get("unlocked").checked,
    }),
  );
  get("save-reveal").addEventListener("click", () =>
    personal({
      type: "reveal",
      slotId: current.dataset.treeNode,
      traitId: get("reveal").value,
    }),
  );
  get("clear-reveal").addEventListener("click", () =>
    personal({ type: "clear", slotId: current.dataset.treeNode }),
  );
  get("export-personal").addEventListener("click", () => {
    try {
      workspaceBridge.exportPersonalDraft();
    } catch (reason) {
      get("personal-status").textContent = reason.message;
    }
  });
  get("reload-personal").addEventListener("click", async () => {
    const target = current,
      ticket = inspection;
    try {
      await workspaceBridge.reloadPersonal();
      observations = "";
      refreshNodes();
      if (dialog.open && current === target && ticket === inspection)
        inspect(target);
    } catch (reason) {
      get("personal-status").textContent = reason.message;
    }
  });
  root.addEventListener("keydown", (event) => {
    const node = event.target.closest("[data-tree-node]");
    if (node && ["Enter", " "].includes(event.key)) {
      event.preventDefault();
      inspect(node);
      const action = builder ? get("toggle") : get("link");
      if (action && !action.hidden && !action.disabled) action.focus();
      else root.querySelector(".trait-tree-inspector").focus();
    }
  });
  root.addEventListener("click", (event) => {
    const node = event.target.closest("[data-tree-node]");
    if (node) inspect(node);
    const branch = event.target.closest("[data-tree-branch]");
    if (branch) {
      root
        .querySelectorAll("[data-tree-branch]")
        .forEach((b) => b.setAttribute("aria-pressed", String(b === branch)));
      root.querySelectorAll("[data-tree-panel]").forEach((p) => {
        p.hidden =
          branch.dataset.treeBranch !== "all" &&
          p.dataset.treePanel !== branch.dataset.treeBranch;
      });
    }
    const control = event.target.closest("[data-tree-zoom]");
    if (control) {
      const delta = Number(control.dataset.treeZoom);
      zoom =
        delta === 0
          ? 1
          : Math.min(
              1.5,
              Math.max(0.75, Math.round((zoom + delta * 0.1) * 100) / 100),
            );
      root.style.setProperty("--tree-zoom", zoom);
      root.querySelector('[data-tree-zoom="-1"]').disabled = zoom <= 0.75;
      root.querySelector('[data-tree-zoom="1"]').disabled = zoom >= 1.5;
    }
    if (event.target.closest("[data-tree-toggle]") && current) {
      const input = inputFor(current.dataset.treeRecord);
      if (input && !get("toggle").disabled) {
        input.checked = !input.checked;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        sync();
      }
    }
  });
  document
    .getElementById("reference-build-form")
    ?.addEventListener("input", sync);
  document.getElementById("pack-select")?.addEventListener("change", sync);
  root.addEventListener("trait-build-sync", sync);
  root.addEventListener("trait-progress-sync", () => {
    sync();
    if (dialog.open && current) inspect(current, { passive: true });
  });
  sync();
  root
    .querySelectorAll("[data-tree-node],[data-tree-branch],[data-tree-zoom]")
    .forEach((node) => {
      node.disabled = false;
      node.removeAttribute("data-tree-startup-disabled");
    });
  return sync;
}
