import { parseFieldReference } from "../content/field-reference.mjs";
import {
  referenceChanges,
  affectedReferencePlans,
} from "../domain/field-reference-changes.mjs";
import { loadReferenceState } from "../storage/field-reference-store.mjs";
import { readExistingRecord } from "../storage/summary-read.mjs";
import { validateRunPlans } from "../domain/run-plans.mjs";
import { escapeHTML as e } from "../ui/render.mjs";
const $ = (id) => document.getElementById(id),
  current = parseFieldReference($("field-reference-data").textContent);
$("pack-select").value = current.packId;
$("pack-select").disabled = true;
let generation = 0,
  report = null;
const cancel = () => {
  generation++;
  report = null;
  $("reference-proposal-export").hidden = true;
  $("reference-proposal-rows").replaceChildren();
  $("reference-proposal-private").replaceChildren();
  $("reference-proposal-status").textContent = "No changes pending";
};
$("reference-proposal-cancel").addEventListener("click", cancel);
$("reference-proposal").addEventListener("change", async () => {
  cancel();
  const token = generation,
    file = $("reference-proposal").files[0];
  if (!file) return;
  try {
    if (file.size > 8388608) throw Error("Reference proposal exceeds 8 MiB");
    const proposed = parseFieldReference(await file.text());
    if (token !== generation) return;
    report = referenceChanges(current, proposed);
    $("reference-proposal-status").textContent =
      `${report.rows.length} changed, added or missing records. ${report.notice}`;
    $("reference-proposal-rows").innerHTML = report.rows
      .map(
        (row) =>
          `<article class="field-reference-card"><h2><a href="${e(row.url)}">${e(row.name)}</a></h2><p>${e(row.kind)}</p>${row.fields.map((f) => `<details><summary>${e(f.key)} · ${f.locked ? "Manual lock retained" : "Review required"}</summary><p>Before: ${e(JSON.stringify(f.before))}</p><p>Proposed: ${e(JSON.stringify(f.after))}</p></details>`).join("")}<p>Open the current record's Edit action to review a correction. New identities require source admission.</p></article>`,
      )
      .join("");
    $("reference-proposal-export").hidden = false;
    const workspace = await loadReferenceState(current),
      savedPlans = await readExistingRecord(
        "dmz-guide-local",
        "content",
        `run-plans:${current.packId}`,
        { preserveUndefined: true },
      );
    if (token !== generation) return;
    if (workspace && savedPlans?.length) {
      const affected = affectedReferencePlans(
        report,
        workspace,
        validateRunPlans(savedPlans[0].value),
      );
      $("reference-proposal-private").innerHTML =
        `<h2>Affected saved plans · private</h2>${affected.map((p) => `<p><a href="${e(p.url)}">${e(p.name)}</a> · Review build</p>`).join("") || "<p>No exact linked plans were identified.</p>"}`;
    }
  } catch (reason) {
    if (token === generation) {
      $("error").hidden = false;
      $("error").textContent = reason.message;
    }
  }
});
$("reference-proposal-export").addEventListener("click", () => {
  if (!report) return;
  const url = URL.createObjectURL(
      new Blob([JSON.stringify(report)], { type: "application/json" }),
    ),
    a = document.createElement("a");
  a.href = url;
  a.download = "dmz-public-reference-changes.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

function filterQuality() {
  const value = $("reference-quality-filter").value,
    query = $("reference-quality-query").value.trim().toLowerCase();
  let count = 0;
  for (const row of document.querySelectorAll("[data-quality]")) {
    row.hidden =
      !(
        value === "all" ||
        (value === "missing"
          ? row.dataset.missing === "true"
          : row.dataset.quality === value)
      ) || !row.dataset.qualityName.includes(query);
    if (!row.hidden) count++;
  }
  $("reference-quality-count").textContent = `${count} records`;
}
$("reference-quality-filter").addEventListener("change", filterQuality);
$("reference-quality-query").addEventListener("input", filterQuality);
filterQuality();
