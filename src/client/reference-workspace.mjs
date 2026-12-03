import {
  updateTraitProgress,
  readTraitProgress,
} from "../domain/trait-progress.mjs";
import { describeTraitComparison } from "../domain/trait-comparison.mjs";
import {
  newReferenceState,
  parseReferenceState,
  validateReferenceState,
  buildReference,
  resolveBuildReference,
  effectiveRulesVersion,
} from "../domain/field-reference-state.mjs";
import {
  loadReferenceState,
  saveReferenceState,
  inspectReferenceRecovery,
  recoverReferenceState,
} from "../storage/field-reference-store.mjs";
import {
  validateTraitBuild,
  compareTraitBuilds,
} from "../domain/trait-builds.mjs";
import {
  validateFieldReference,
  referenceURL,
} from "../content/field-reference.mjs";
import { escapeHTML as e } from "../ui/render.mjs";
import { subscribeSaveReceipts } from "../storage/save-events.mjs";
import { loadRunPlans } from "../domain/run-plans.mjs";
import { init, state, error, download, registerDraftGuard } from "./common.mjs";
const $ = (id) => document.getElementById(id);
export async function installReferenceWorkspace(
  catalog,
  { builder = false } = {},
) {
  validateFieldReference(catalog);
  const rulesVersion = await effectiveRulesVersion(
    catalog,
    catalog.rulesets[0]?.id,
  );
  const scope = {
    catalogId: catalog.catalogId,
    packId: catalog.packId,
    rulesetVersion: rulesVersion,
  };
  let saved = null,
    workspace = null,
    selected = null,
    dirty = false,
    preview = null,
    previewRevision = null,
    generation = 0,
    saving = false,
    unavailableSelections = [],
    recovery = null,
    personalDraft = null,
    personalFailure = "";
  registerDraftGuard({
    isDirty: () => dirty,
    save: async () => (builder ? saveCurrentBuild() : false),
  });
  const notice = (text) => {
    $("save-status").textContent = text;
  };
  const notifyProgress = () =>
    document
      .querySelector("[data-trait-tree]")
      ?.dispatchEvent(new Event("trait-progress-sync"));
  const bridge = {
    getWorkspace: () => workspace,
    getProgress: () => readTraitProgress(workspace),
    hasPersonalDraft: () => !!personalDraft,
    personalError: () => personalFailure,
    isSaving: () => saving,
    canEdit: () =>
      !!workspace &&
      !recovery &&
      !saving &&
      !personalFailure &&
      state.pack?.id === catalog.packId,
    updatePersonal: async (change) => {
      if (!bridge.canEdit())
        throw Error(
          "Personal trait data is not ready; review the saved workspace first",
        );
      personalDraft = updateTraitProgress(workspace, catalog, change);
      personalFailure = "";
      try {
        const result = await save(personalDraft, { preserveDraft: true });
        personalDraft = null;
        hydrate();
        notifyProgress();
        return result;
      } catch (reason) {
        personalFailure = reason.message;
        notifyProgress();
        throw reason;
      }
    },
    exportPersonalDraft: () => {
      if (!personalDraft) throw Error("No unsaved personal trait draft");
      download(
        "dmz-trait-progress-draft.json",
        JSON.stringify(personalDraft, null, 2),
      );
    },
    reloadPersonal: async () => {
      if (
        dirty &&
        !confirm(
          "Discard unsaved build selections and reload saved reference data?",
        )
      )
        return;
      await reload();
      personalDraft = null;
      personalFailure = "";
      notifyProgress();
    },
  };
  const currentRules = () => catalog.rulesets[0];
  const selections = () => [
    ...unavailableSelections,
    ...[...document.querySelectorAll("[data-build-trait]:checked")].map(
      (n) => n.dataset.buildTrait,
    ),
  ];
  const validate = () => {
    const v = validateTraitBuild(catalog, selections(), currentRules()?.id);
    $("reference-build-validation").textContent =
      `${v.status} · ${v.points} points · ${v.prestige} Prestige · ${v.reasons.join("; ") || "Documented constraints satisfied"}`;
    return v;
  };
  async function save(
    candidate,
    { recover = false, preserveDraft = false } = {},
  ) {
    if (saving) throw Error("Wait for the current save");
    if (state.pack.id !== catalog.packId)
      throw Error("Choose this reference catalog before saving");
    if (recovery && !recover)
      throw Error(
        "Recover the unreadable saved workspace through the backup preview before saving changes",
      );
    saving = true;
    const controls = [
      ...document.querySelectorAll(
        "main input,main button,main select,main textarea",
      ),
    ]
      .filter(
        (n) =>
          !n.matches(
            "[data-tree-close],[data-tree-node],[data-tree-branch],[data-tree-zoom]",
          ),
      )
      .map((n) => [n, n.disabled]);
    controls.forEach(([n]) => (n.disabled = true));
    try {
      const result = recovery
        ? await recoverReferenceState(scope, candidate, recovery.rawText)
        : await saveReferenceState(candidate, saved?.revision || 0);
      recovery = null;
      workspace = result;
      saved = structuredClone(result);
      if (!preserveDraft) dirty = false;
      preview = null;
      notice("Reference workspace saved locally");
      return result;
    } finally {
      saving = false;
      controls.forEach(([n, disabled]) => {
        if (n.isConnected) n.disabled = disabled;
      });
    }
  }
  async function plans() {
    if (!builder) return;
    const doc = await loadRunPlans(state.pack);
    $("reference-plan-select").innerHTML =
      '<option value="">Choose a plan</option>' +
      doc.plans
        .map((p) => `<option value="${e(p.id)}">${e(p.name)}</option>`)
        .join("");
    $("reference-plan-links").replaceChildren();
    for (const a of workspace.planAttachments) {
      const p = doc.plans.find(
          (p) =>
            p.id === a.planId &&
            a.packId === doc.packId &&
            a.contentVersion === doc.contentVersion &&
            doc.contentVersion === state.pack.contentVersion,
        ),
        resolution = a.buildRef
          ? await resolveBuildReference(workspace, a.buildRef, { catalog })
          : null;
      const row = document.createElement("p");
      row.textContent = `${p?.name || "Missing or changed plan"}: ${resolution?.status || "No trait build"}${resolution ? ` · ${p && resolution.ready ? "Ready under documented rules" : !p ? "Unresolved parent plan" : "Draft / readiness unconfirmed"}` : ""}`;
      if (a.buildRef) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Unlink build";
        button.addEventListener("click", async () => {
          try {
            const candidate = structuredClone(workspace);
            candidate.planAttachments.find(
              (r) =>
                r.planId === a.planId && r.contentVersion === a.contentVersion,
            ).buildRef = null;
            await save(candidate, { preserveDraft: true });
            await plans();
          } catch (reason) {
            error(reason);
          }
        });
        row.append(button);
      }
      $("reference-plan-links").append(row);
    }
  }
  function hydrate() {
    document.querySelectorAll("[data-skin-owned]").forEach((n) => {
      n.checked = workspace.skinOwnership.includes(n.dataset.skinOwned);
      n.disabled = state.pack.id !== catalog.packId || !!recovery;
    });
    notifyProgress();
    if (!builder) return;
    $("reference-build-list").innerHTML =
      workspace.builds
        .map(
          (b) =>
            `<button type="button" data-open-build="${e(b.id)}">${e(b.name)} · ${b.selections.length} traits · ${e(validateTraitBuild(catalog, b.selections, b.rulesetId, b.rulesetVersion, { currentVersion: rulesVersion }).status)}</button>`,
        )
        .join("") || "<p>No saved builds</p>";
    $("reference-preset-select").innerHTML =
      '<option value="">Choose a saved preset</option>' +
      workspace.builds
        .filter((b) => b.preset)
        .map(
          (b) =>
            `<option value="${e(b.id)}">${e(b.name)} · ${e(b.purpose || "Custom")}</option>`,
        )
        .join("");
    const priorComparison = $("reference-build-compare").value;
    $("reference-build-compare").innerHTML =
      '<option value="">Choose another build</option>' +
      workspace.builds
        .map((b) => `<option value="${e(b.id)}">${e(b.name)}</option>`)
        .join("");
    $("reference-build-compare").value = priorComparison;
    renderComparison();
  }
  function open(build = null) {
    unavailableSelections = (build?.selections || []).filter(
      (id) => !catalog.records.some((r) => r.id === id && r.type === "trait"),
    );
    if ($("reference-unresolved"))
      $("reference-unresolved").textContent = unavailableSelections.length
        ? `${unavailableSelections.length} unavailable saved selections are retained.`
        : "";
    if ($("reference-remove-unresolved"))
      $("reference-remove-unresolved").hidden = !unavailableSelections.length;
    selected = build?.id || null;
    $("reference-build-name").value = build?.name || "";
    $("reference-build-preset").checked = !!build?.preset;
    $("reference-build-purpose").value = build?.purpose || "Custom";
    document
      .querySelectorAll("[data-build-trait]")
      .forEach(
        (n) =>
          (n.checked =
            build?.selections.includes(n.dataset.buildTrait) || false),
      );
    $("reference-build-delete").disabled = !selected;
    dirty = false;
    validate();
    renderComparison();
    document
      .querySelector("[data-trait-tree]")
      ?.dispatchEvent(new Event("trait-build-sync"));
  }
  async function reload() {
    const token = ++generation;
    preview = null;
    if ($("reference-restore")) $("reference-restore").hidden = true;
    const value = await loadReferenceState(scope);
    if (token !== generation) return;
    recovery = null;
    saved = value;
    workspace = value ? structuredClone(value) : newReferenceState(scope);
    dirty = false;
    hydrate();
    if (builder) {
      open();
      await plans();
    }
    notice(
      value
        ? "Saved reference workspace loaded"
        : "No saved reference workspace yet",
    );
  }
  await init(async () => {
    // The loader restores its captured nodes; subsequent saves retain live focus.
    document
      .querySelectorAll("[data-skin-owned]")
      .forEach((node) => node.replaceWith(node.cloneNode(true)));
    if (state.pack.id !== catalog.packId) {
      notice(
        "This reference belongs to another catalog. Select its catalog to edit.",
      );
      document
        .querySelectorAll("[data-skin-owned]")
        .forEach((n) => (n.disabled = true));
      return;
    }
    try {
      await reload();
    } catch (reason) {
      try {
        recovery = await inspectReferenceRecovery(scope);
      } catch (inspectionError) {
        recovery = {
          rawText: null,
          previous: null,
          error: inspectionError.message,
        };
      }
      workspace = newReferenceState(scope);
      saved = null;
      hydrate();
      notice(
        "Saved reference data is unreadable. It has been preserved. Export the raw record or preview a valid previous snapshot/import below.",
      );
    }
  });
  subscribeSaveReceipts((receipt, remote) => {
    if (remote && receipt.owner === "reference" && receipt.key === scope.packId)
      notice(
        "Another tab saved reference data. Reload before editing; unsaved work is retained.",
      );
  });
  document.addEventListener("change", async (event) => {
    const input = event.target.closest("[data-skin-owned]");
    if (!input) return;
    try {
      if (!workspace) throw Error("Reference workspace not loaded");
      if (
        !catalog.records.some(
          (r) => r.id === input.dataset.skinOwned && r.type === "skin",
        )
      )
        throw Error("Skin unavailable");
      const c = structuredClone(workspace);
      c.skinOwnership = c.skinOwnership.filter(
        (id) => id !== input.dataset.skinOwned,
      );
      if (input.checked) c.skinOwnership.push(input.dataset.skinOwned);
      await save(c);
    } catch (reason) {
      error(reason);
    }
    hydrate();
  });
  if (!builder) return bridge;
  const groups = new Map();
  for (const r of catalog.records.filter((r) => r.type === "trait")) {
    const key = r.trait?.tree || "Unknown";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }
  $("reference-trait-options").innerHTML = [...groups]
    .map(
      ([name, rows]) =>
        `<details open><summary>${e(name)} · ${rows.length}</summary><div class="reference-grid">${rows.map((r) => `<label class="field-reference-card"><span class="reference-image-fallback" role="img" aria-label="Image not yet available" data-reference-image="${e(r.id)}" data-reference-image-name="${e(r.name)}">◇</span><input type="checkbox" data-build-trait="${e(r.id)}"> <a href="${e(referenceURL(r))}">${e(r.name)}</a><small> · ${r.trait?.cost ?? "?"} points</small></label>`).join("")}</div></details>`,
    )
    .join("");
  $("reference-build-form").addEventListener("input", (event) => {
    if (event.target.id === "reference-preset-select") return;
    dirty = true;
    validate();
    renderComparison();
  });
  $("reference-build-list").addEventListener("click", (event) => {
    const n = event.target.closest("[data-open-build]");
    if (n) {
      if (dirty && !confirm("Discard the unsaved selection?")) return;
      open(workspace.builds.find((b) => b.id === n.dataset.openBuild));
    }
  });
  $("reference-build-new").addEventListener("click", () => {
    if (dirty && !confirm("Discard the unsaved selection?")) return;
    open();
  });
  async function saveCurrentBuild() {
    try {
      const c = structuredClone(workspace),
        old = c.builds.find((b) => b.id === selected),
        picked = selections(),
        rules = currentRules();
      if (!rules) throw Error("No documented ruleset available");
      const changed =
        !old ||
        JSON.stringify([...old.selections].sort()) !==
          JSON.stringify([...picked].sort()) ||
        old.rulesetVersion !== rulesVersion;
      const b = {
        id: old?.id || crypto.randomUUID(),
        name: $("reference-build-name").value.trim(),
        buildRevision: old ? old.buildRevision + (changed ? 1 : 0) : 1,
        rulesetId: rules.id,
        rulesetVersion: rulesVersion,
        selections: picked,
        preset: $("reference-build-preset").checked,
        purpose: $("reference-build-purpose").value,
      };
      c.builds = c.builds.filter((r) => r.id !== b.id);
      c.builds.push(b);
      c.rulesetVersion = rulesVersion;
      validateReferenceState(c);
      await save(c);
      hydrate();
      open(b);
      await plans();
      return !dirty;
    } catch (reason) {
      error(reason);
      return false;
    }
  }
  $("reference-build-form").addEventListener("submit", (event) => {
    event.preventDefault();
    void saveCurrentBuild();
  });
  $("reference-remove-unresolved")?.addEventListener("click", () => {
    if (
      !confirm(
        "Remove the unavailable traits from this draft? Saved data changes only when you save.",
      )
    )
      return;
    unavailableSelections = [];
    dirty = true;
    $("reference-unresolved").textContent =
      "Unavailable selections removed from this draft";
    $("reference-remove-unresolved").hidden = true;
    validate();
  });
  $("reference-build-delete").addEventListener("click", async () => {
    if (
      !selected ||
      !confirm(
        "Delete this build? Existing plan links will remain visibly unresolved.",
      )
    )
      return;
    try {
      const c = structuredClone(workspace);
      c.builds = c.builds.filter((b) => b.id !== selected);
      if (c.activeBuildRef === selected) c.activeBuildRef = null;
      await save(c);
      hydrate();
      open();
      await plans();
    } catch (reason) {
      error(reason);
    }
  });
  function renderComparison() {
    const other = workspace.builds.find(
      (b) => b.id === $("reference-build-compare").value,
    );
    if (!other) {
      $("reference-build-difference").textContent = "";
      return;
    }
    const comparison = describeTraitComparison(
      catalog,
      {
        name: $("reference-build-name").value,
        selections: selections(),
        rulesetId: currentRules()?.id,
        rulesetVersion: rulesVersion,
      },
      other,
      rulesVersion,
    );
    const total = (side) =>
      `${side.knownPoints} known points · ${side.unknownCosts} unknown costs · ${side.validation.status}`;
    $("reference-build-difference").innerHTML =
      `<p>Current: ${e(total(comparison.left))}</p><p>${e(comparison.right.name)}: ${e(total(comparison.right))}</p><p>${e([...comparison.left.validation.reasons, ...comparison.right.validation.reasons].filter((v, i, a) => a.indexOf(v) === i).join(" · "))}</p><div class="trait-comparison"><table><thead><tr><th>Trait</th><th>Tree</th><th>Reported effect</th><th>Current</th><th>Comparison</th></tr></thead><tbody>${comparison.rows.map((r) => `<tr><td>${e(r.name)}<small> · ${e(r.kind)}</small></td><td>${e(r.tree)}</td><td>${e(r.effect)}</td><td>${r.left ? "Selected" : "—"}</td><td>${r.right ? "Selected" : "—"}</td></tr>`).join("")}</tbody></table></div>`;
  }
  $("reference-build-compare").addEventListener("change", renderComparison);
  $("reference-preset-use").addEventListener("click", () => {
    const preset = workspace.builds.find(
      (b) => b.id === $("reference-preset-select").value && b.preset,
    );
    if (!preset) return notice("Choose a saved preset first");
    if (dirty && !confirm("Discard this unsaved draft and use the preset?"))
      return;
    open({
      ...preset,
      name: preset.name.slice(0, 68) + " copy",
      preset: false,
    });
    selected = null;
    $("reference-build-delete").disabled = true;
    dirty = true;
    notice("Preset copied into an unsaved build. Save to create a new build.");
  });
  $("reference-attach-build").addEventListener("click", async () => {
    try {
      if (dirty) throw Error("Save the build before accepting it for a plan");
      const b = workspace.builds.find((b) => b.id === selected);
      if (!b) throw Error("Select a saved build first");
      const result = validateTraitBuild(
        catalog,
        b.selections,
        b.rulesetId,
        b.rulesetVersion,
        { currentVersion: rulesVersion },
      );
      if (
        result.status !== "valid" &&
        !confirm(
          `This build is ${result.status} under available rules. Attach as a draft? It will not be marked ready.`,
        )
      )
        return;
      const doc = await loadRunPlans(state.pack),
        plan = doc.plans.find((p) => p.id === $("reference-plan-select").value);
      if (dirty || selected !== b.id)
        throw Error(
          "Build selection changed; save and review again before linking",
        );
      if (!plan) throw Error("Choose an existing named plan");
      const c = structuredClone(workspace);
      let a = c.planAttachments.find(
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
        c.planAttachments.push(a);
      }
      const workspaceAtHash = workspace,
        planChoice = $("reference-plan-select").value;
      a.buildRef = await buildReference(c, b);
      if (
        dirty ||
        selected !== b.id ||
        workspace !== workspaceAtHash ||
        $("reference-plan-select").value !== planChoice
      )
        throw Error(
          "Build or plan changed during review; save and review again before linking",
        );
      await save(c);
      await plans();
    } catch (reason) {
      error(reason);
    }
  });
  $("reference-export").addEventListener("click", () => {
    if (!saved) {
      notice("Save a build or skin choice before exporting saved data");
      return;
    }
    download("dmz-field-reference.json", JSON.stringify(saved));
  });
  $("reference-export-draft").addEventListener("click", () => {
    const c = structuredClone(workspace);
    const picked = selections(),
      old = c.builds.find((b) => b.id === selected);
    if ($("reference-build-name").value.trim()) {
      c.builds = c.builds.filter((b) => b.id !== selected);
      c.builds.push({
        id: old?.id || crypto.randomUUID(),
        name: $("reference-build-name").value.trim(),
        buildRevision: (old?.buildRevision || 0) + 1,
        rulesetId: currentRules().id,
        rulesetVersion: rulesVersion,
        selections: picked,
      });
    }
    try {
      validateReferenceState(c);
      download("dmz-field-reference-draft.json", JSON.stringify(c));
    } catch (reason) {
      error(reason);
    }
  });
  $("reference-reload").addEventListener("click", () => {
    if (!dirty || confirm("Discard the unsaved selection and reload?"))
      reload().catch(error);
  });
  const cancel = () => {
    generation++;
    preview = null;
    $("reference-restore").hidden = true;
    $("reference-import-preview").textContent = "No restore pending";
  };
  $("reference-import-cancel").addEventListener("click", cancel);
  $("reference-export-raw").addEventListener("click", async () => {
    try {
      const receipt = await inspectReferenceRecovery(scope);
      download("dmz-field-reference-raw.json", receipt.rawText);
    } catch (reason) {
      error(reason);
    }
  });
  $("reference-load-previous").addEventListener("click", async () => {
    cancel();
    const token = generation;
    try {
      const previous = await loadReferenceState(scope, { previous: true });
      if (token !== generation) return;
      if (!previous) throw Error("No valid previous snapshot is available");
      preview = previous;
      previewRevision = saved?.revision || 0;
      $("reference-import-preview").textContent =
        `Previous saved snapshot: ${previous.builds.length} builds, ${previous.skinOwnership.length} skin entries, ${readTraitProgress(previous).revealed.length} personal slot observations and ${readTraitProgress(previous).unlocked.length} personal unlocks. Nothing restored. Current unreadable bytes, if any, will be quarantined.`;
      $("reference-restore").hidden = false;
    } catch (reason) {
      error(reason);
    }
  });
  $("reference-import").addEventListener("change", async () => {
    cancel();
    const token = generation,
      file = $("reference-import").files[0];
    if (!file) return;
    try {
      if (file.size > 1048576) throw Error("Reference export exceeds 1 MiB");
      const value = parseReferenceState(await file.text());
      if (token !== generation) return;
      if (
        value.catalogId !== catalog.catalogId ||
        value.packId !== catalog.packId
      )
        throw Error("Reference export belongs to another catalog");
      preview = value;
      previewRevision = saved?.revision || 0;
      const known = new Set(catalog.records.map((r) => r.id)),
        unknownTraits = value.builds
          .flatMap((b) => b.selections)
          .filter((id) => !known.has(id)).length,
        unknownSkins = value.skinOwnership.filter(
          (id) => !known.has(id),
        ).length;
      $("reference-import-preview").textContent =
        `${value.builds.length} builds, ${value.skinOwnership.length} skin entries, ${value.planAttachments.length} plan links, ${readTraitProgress(value).revealed.length} personal slot observations and ${readTraitProgress(value).unlocked.length} personal unlocks; ${unknownTraits} unresolved trait selections and ${unknownSkins} unresolved skins will be retained. Restore replaces only this reference module; missing plans/traits remain unresolved.`;
      $("reference-restore").hidden = false;
    } catch (reason) {
      error(reason);
    }
  });
  $("reference-restore").addEventListener("click", async () => {
    if (!preview) return;
    if (
      dirty &&
      !confirm(
        "Discard the unsaved trait draft and restore the previewed workspace?",
      )
    )
      return;
    try {
      if ((saved?.revision || 0) !== previewRevision)
        throw Error("Workspace changed; preview the import again");
      const candidate = structuredClone(preview);
      if (
        recovery &&
        !confirm(
          "Replace the unreadable reference workspace with this preview? The original record is retained in quarantine.",
        )
      )
        return;
      await save(candidate, { recover: !!recovery });
      cancel();
      hydrate();
      open();
      await plans();
    } catch (reason) {
      error(reason);
    }
  });
  const requestedBuild = new URL(location.href).searchParams.get("build");
  if (requestedBuild) {
    const found = workspace?.builds.find((b) => b.id === requestedBuild);
    if (found) open(found);
    else
      $("save-status").textContent =
        "Requested build is unavailable in this workspace. No replacement was selected.";
  }
  validate();
  return bridge;
}
