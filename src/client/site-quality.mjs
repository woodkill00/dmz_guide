import {
  readQualityReviews,
  saveQualityReviews,
  inspectQualityRecovery,
  recoverQualityReviews,
} from "../storage/quality-review-store.mjs";
import {
  validateQualityIndex,
  validateQualityLog,
  editQualityReview,
  qualityReviewKey,
  qualityState,
} from "../domain/site-quality.mjs";
import { qualityRow } from "../ui/site-quality-row.mjs";
const $ = (id) => document.getElementById(id),
  key = qualityReviewKey;
const index = validateQualityIndex(JSON.parse($("quality-data").textContent));
let log = { version: 1, entries: [] },
  raw = null,
  offset = 0,
  writable = true,
  staged = null,
  pending = false,
  revision = 0,
  loading = false;
let recovery = null,
  exportedSnapshot = null,
  importEpoch = 0;
function invalidateImport() {
  importEpoch++;
  staged = null;
  $("quality-import-apply").hidden = true;
}
function download(name, text) {
  const url = URL.createObjectURL(
    new Blob([text], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function fail(error) {
  $("quality-error").textContent = error.message || String(error);
  $("quality-error").hidden = false;
}
async function load() {
  if (pending || loading) return;
  loading = true;
  writable = false;
  invalidateImport();
  recovery = null;
  exportedSnapshot = null;
  $("quality-recovery-ack").checked = false;
  render();
  try {
    const record = await readQualityReviews();
    raw = null;
    if (record) {
      log = record.value;
      revision = record.revision;
    } else {
      revision = 0;
      raw = localStorage.getItem(key);
      log =
        raw !== null
          ? validateQualityLog(JSON.parse(raw))
          : { version: 1, entries: [] };
    }
    writable = true;
    $("quality-error").hidden = true;
  } catch (error) {
    writable = false;
    fail(error);
    try {
      recovery = await inspectQualityRecovery();
    } catch (inspectionError) {
      recovery = { state: "unsupported", reason: inspectionError.message };
    }
  } finally {
    loading = false;
    render();
  }
}
async function save(candidate) {
  validateQualityLog(candidate);
  if (!writable || pending)
    throw Error("Reviews unavailable or saving. Wait or reload reviews.");
  const expectedRevision = revision;
  pending = true;
  const controls = () =>
    document.querySelectorAll(
      "[data-quality-state],#quality-refresh,#quality-import,#quality-import-apply",
    );
  for (const control of controls()) control.disabled = true;
  try {
    const commit = () => saveQualityReviews(candidate, expectedRevision);
    const saved = navigator.locks?.request
      ? await navigator.locks.request(key, commit)
      : await commit();
    revision = saved.revision;
    log = saved.value;
    raw = null;
  } finally {
    pending = false;
    for (const control of controls()) control.disabled = !writable;
  }
}
function render() {
  $("quality-export").disabled = !writable || pending || loading;
  $("quality-refresh").disabled = pending || loading;
  $("quality-recovery").hidden = !recovery;
  $("quality-recovery-status").textContent =
    recovery?.state === "invalid"
      ? "Saved editorial notes could not be read. Download the complete recovery record first, then choose a valid replacement log. The last three recovery records are also retained locally. Player progress is separate."
      : recovery
        ? `Recovery is read-only: ${recovery.reason || "record changed; reload reviews"}. Original data retained.`
        : "";
  $("quality-recovery-export").disabled =
    recovery?.state !== "invalid" || pending || loading;
  $("quality-recovery-ack").disabled = !exportedSnapshot || pending || loading;
  $("quality-import").disabled =
    pending ||
    loading ||
    (!writable &&
      !(
        recovery?.state === "invalid" &&
        exportedSnapshot === recovery.snapshot &&
        $("quality-recovery-ack").checked
      ));
  const query = $("quality-query").value.trim().toLowerCase();
  const rows = index.entries.filter(
    (row) =>
      (!$("quality-type").value || row.kind === $("quality-type").value) &&
      (!$("quality-field").value || row.field === $("quality-field").value) &&
      (!$("quality-filter").value ||
        qualityState(log, row).state === $("quality-filter").value) &&
      (row.title + " " + row.message + " " + row.packId)
        .toLowerCase()
        .includes(query),
  );
  offset = Math.min(
    offset,
    Math.max(0, Math.ceil(rows.length / 100) - 1) * 100,
  );
  $("quality-rows").innerHTML = rows
    .slice(offset, offset + 100)
    .map(qualityRow)
    .join("");
  for (const row of rows.slice(offset, offset + 100)) {
    const tr = [...$("quality-rows").children].find(
        (n) => n.dataset.qualityId === row.id,
      ),
      review = qualityState(log, row);
    tr.querySelector("select").value = review.state;
    tr.querySelector("select").disabled = !writable || pending;
    tr.querySelector("[data-review-stale]").hidden = !review.stale;
  }
  $("quality-range").textContent =
    `${rows.length ? offset + 1 : 0}–${Math.min(offset + 100, rows.length)} of ${rows.length}`;
  $("quality-prev").disabled = offset === 0;
  $("quality-next").disabled = offset + 100 >= rows.length;
  $("quality-status").textContent =
    `${rows.length} matching gaps · ${index.entries.length} indexed${index.limited ? ` of ${index.eligibleCount} eligible; limited report` : ""}. Checks are editorial, not completed player goals.`;
}
$("quality-rows").addEventListener("change", async (event) => {
  const select = event.target.closest("[data-quality-state]");
  if (!select) return;
  const row = index.entries.find(
    (r) => r.id === select.closest("tr").dataset.qualityId,
  );
  try {
    await save(editQualityReview(log, row, select.value));
  } catch (error) {
    fail(error);
    select.value = qualityState(log, row).state;
  }
});
for (const event of ["input", "change"])
  $("quality-filters").addEventListener(event, () => {
    offset = 0;
    render();
  });
$("quality-filters").addEventListener("submit", (event) => {
  event.preventDefault();
  offset = 0;
  render();
});
$("quality-filters").addEventListener("reset", () =>
  setTimeout(() => {
    offset = 0;
    render();
  }, 0),
);
$("quality-prev").onclick = () => {
  offset = Math.max(0, offset - 100);
  render();
};
$("quality-next").onclick = () => {
  offset += 100;
  render();
};
$("quality-refresh").onclick = load;
$("quality-export").onclick = () => {
  if (!writable || pending || loading) return;
  download("editorial-reviews.json", JSON.stringify(log, null, 2));
};
$("quality-recovery-export").onclick = () => {
  if (recovery?.state !== "invalid" || pending || loading) return;
  download("editorial-recovery-record.json", recovery.snapshot);
  exportedSnapshot = recovery.snapshot;
  $("quality-import").closest("details").open = true;
  $("quality-recovery-ack").checked = false;
  invalidateImport();
  $("quality-import-status").textContent =
    "Download requested. Confirm the complete file exists in Downloads before selecting a replacement. This record is recovery evidence, not a review-log import.";
  render();
};
$("quality-recovery-ack").onchange = () => {
  invalidateImport();
  render();
};
$("quality-import").onchange = async (event) => {
  if (pending || loading || $("quality-import").disabled) return;
  const epoch = ++importEpoch;
  staged = null;
  $("quality-import-apply").hidden = true;
  try {
    const file = event.target.files[0];
    if (!file || file.size > 524288)
      throw Error("Choose a review log up to512KiB");
    const candidate = validateQualityLog(JSON.parse(await file.text()));
    if (epoch !== importEpoch || pending) return;
    let current = 0,
      stale = 0;
    for (const row of index.entries) {
      const s = qualityState(candidate, row);
      if (s.stale) stale++;
      else if (s.state !== "pending") current++;
    }
    staged = {
      candidate,
      raw,
      revision,
      recoverySnapshot: !writable ? recovery?.snapshot : null,
    };
    $("quality-import-status").textContent =
      `Preview: ${current} current checks, ${stale} stale checks; ${candidate.entries.length} notes total. Applying replaces editorial notes only.`;
    $("quality-import-apply").hidden = false;
    $("quality-import-apply").disabled = false;
  } catch (error) {
    if (epoch === importEpoch && !pending) fail(error);
  }
};
$("quality-import-apply").onclick = async () => {
  try {
    if (!staged || staged.raw !== raw || staged.revision !== revision)
      throw Error("Review state changed; preview again");
    const selected = staged;
    if (selected.recoverySnapshot) {
      if (
        pending ||
        loading ||
        !$("quality-recovery-ack").checked ||
        exportedSnapshot !== selected.recoverySnapshot ||
        recovery?.snapshot !== selected.recoverySnapshot
      )
        throw Error("Recovery export or preview changed; preview again");
      if (
        !confirm(
          "Replace unreadable editorial notes with this reviewed log? The complete original must already be downloaded. A recovery copy is retained locally; player progress is unchanged.",
        )
      )
        return;
      pending = true;
      $("quality-import-apply").disabled = true;
      render();
      try {
        const saved = await recoverQualityReviews(
          selected.candidate,
          selected.recoverySnapshot,
          exportedSnapshot,
        );
        log = saved.value;
        revision = saved.revision;
        raw = null;
        writable = true;
        recovery = null;
        exportedSnapshot = null;
        $("quality-error").hidden = true;
      } finally {
        pending = false;
        $("quality-import-apply").disabled = false;
        render();
      }
    } else await save(selected.candidate);
    if (staged !== selected) return;
    staged = null;
    $("quality-import-apply").hidden = true;
    render();
  } catch (error) {
    fail(error);
  }
};
load();
