import {
  protocolFor,
  verificationSteps,
  VERIFICATION_LIMITS as L,
  requiredObservationConditions,
} from "../domain/verification-protocols.mjs";
import {
  verificationCase,
  verificationHash,
  filterVerificationSubjects,
  duplicateVerificationCandidates,
  verificationHref,
  resolveVerificationTarget,
  nextVerificationField,
  verificationPartitionForKey,
} from "../domain/verification-cases.mjs";
import {
  emptyVerificationLog,
  validateVerificationLog,
  appendVerificationDecision,
  latestVerificationDecision,
  decisionLabel,
  mergeVerificationLogs,
  boundedVerification,
  legacyVerificationPreview,
  verificationImageHashes,
  verifyArchiveCoverage,
  safeEvidenceURL,
} from "../domain/verification-decisions.mjs";
import {
  mapVerificationSubjects,
  routeVerificationSubjects,
} from "../domain/verification-adapters.mjs";
import {
  readVerificationPartition,
  saveVerificationPartition,
  normalizeVerificationImage,
  readVerificationImage,
  exportRawVerificationPartition,
  archiveVerificationPartition,
} from "../storage/verification-store.mjs";
import { hashBytes, imageInfo } from "../content/portable.mjs";
import {
  beginVerificationEdit,
  verificationReturn,
} from "./verification-return.mjs";
import {
  validateMapVerificationReturn,
  readVerificationMapGraph,
} from "./verification-map-owner.mjs";
import { servicePath } from "../domain/local-services.mjs";
const $ = (id) => document.getElementById(id),
  config = JSON.parse($("v-config").textContent);
const escape = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const uid = () => crypto.randomUUID().replaceAll("-", "");
let index,
  subject,
  active,
  partition,
  log = emptyVerificationLog(),
  revision = 0,
  offset = 0,
  step = 0,
  dirty = false,
  busy = false,
  epoch = 0,
  token = null,
  staged = null,
  repoStage = null;
let images = [],
  pendingImages = [],
  previousEvidence = [],
  objectURLs = [],
  filtered = [],
  imageEpoch = 0;
let actionPending = false;
let failedPartition = null,
  archivePreview = null;
const records = new Map(),
  shards = new Map();
const caseBindings = new Map();
const savedValues = [
  "observed",
  "evidence-type",
  "mode",
  "build",
  "url",
  "origin",
  "method",
  "notes",
  "workflow",
  "conclusion",
  "reason",
  "caption",
  "image-role",
];
function fail(error) {
  $("v-error").textContent = error.message || String(error);
  $("v-error").hidden = false;
  if (failedPartition)
    $("v-error").textContent +=
      " Use Transfer → Export unreadable notes. Original stored data is retained.";
}
function status(message) {
  $("v-status").textContent = message;
}
async function jsonFetch(url, options = {}) {
  const r = await fetch(url, {
    cache: "no-store",
    ...options,
    headers: {
      ...(token ? { "x-author-token": token } : {}),
      ...options.headers,
    },
  });
  const text = await r.text();
  if (!r.ok) {
    let message;
    try {
      message = JSON.parse(text).message;
    } catch {}
    throw Error(
      message || `Request failed (${r.status}); last valid reference retained.`,
    );
  }
  if (new TextEncoder().encode(text).length > 8388608)
    throw Error("Verification response exceeds8MiB.");
  return JSON.parse(text);
}
function pane(name) {
  document.querySelector(".v-layout").dataset.pane = name;
  document
    .querySelectorAll("[data-v-pane]")
    .forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.vPane === name)),
    );
}
function setBusy(value) {
  busy = value;
  for (const id of [
    "v-save",
    "v-save-next",
    "v-draft",
    "v-repo",
    "v-reload",
    "v-import-apply",
  ])
    if ($(id)) $(id).disabled = value;
  $("v-form").setAttribute("aria-busy", String(value));
  document
    .querySelectorAll("#v-form fieldset")
    .forEach((n) => (n.disabled = value));
  $("v-field").disabled = value;
}
function values() {
  return {
    ...Object.fromEntries(savedValues.map((id) => [id, $("v-" + id).value])),
    conditions: Object.fromEntries(
      [...document.querySelectorAll("[data-v-condition]")].map((n) => [
        n.dataset.vCondition,
        n.value,
      ]),
    ),
    images,
    previousEvidence,
  };
}
function restoreValues(v) {
  for (const id of savedValues)
    if (typeof v[id] === "string") $("v-" + id).value = v[id];
  for (const n of document.querySelectorAll("[data-v-condition]"))
    n.value = v.conditions?.[n.dataset.vCondition] || "";
  images = v.images || [];
  previousEvidence = v.previousEvidence || [];
}
function download(name, data, type = "application/json") {
  const url = URL.createObjectURL(
    data instanceof Blob ? data : new Blob([data], { type }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function exportNotes() {
  if (failedPartition)
    throw Error(
      "The selected saved review is unreadable. Use Export unreadable notes; do not treat an empty new file as a backup.",
    );
  if (!partition)
    throw Error(
      "Choose a record before exporting this catalog’s verification work.",
    );
  const value = structuredClone(log);
  if (active) {
    const draft = {
      caseId: active.id,
      subjectKey: subject.key,
      field: active.field,
      binding: active.binding,
      step,
      values: values(),
    };
    value.drafts = value.drafts.filter((d) => d.caseId !== active.id);
    value.drafts.push(draft);
  }
  validateVerificationLog(value);
  download(
    "dmz-verification-notes.json",
    JSON.stringify(
      { format: "dmz-verification-notes", version: 1, partition, value },
      null,
      2,
    ),
  );
  status(
    "Exported notes and drafts. Download evidence images separately; no inventory or account data included.",
  );
}
function readable(v, depth = 0) {
  if (v === undefined || v === null || v === "")
    return '<span class="v-muted">Not recorded</span>';
  if (typeof v !== "object") {
    const linked =
      typeof v === "string" &&
      index?.subjects.find(
        (s) => s.recordId === v && (!subject || s.packId === subject.packId),
      );
    return linked
      ? `<a href="${escape(linked.readerURL)}">${escape(linked.name)}</a>`
      : escape(v);
  }
  if (depth > 5)
    return '<span class="v-muted">More detail available in the owning record.</span>';
  if (Array.isArray(v))
    return v.length
      ? "<ul>" +
          v.map((x) => "<li>" + readable(x, depth + 1) + "</li>").join("") +
          "</ul>"
      : '<span class="v-muted">None recorded</span>';
  return (
    '<dl class="v-facts">' +
    Object.entries(v)
      .map(
        ([k, x]) =>
          "<dt>" +
          escape(k.replace(/([a-z])([A-Z])/g, "$1 $2").replaceAll("_", " ")) +
          "</dt><dd>" +
          readable(x, depth + 1) +
          "</dd>",
      )
      .join("") +
    "</dl>"
  );
}
function queue() {
  if (!index) return;
  const latest = new Map();
  for (const s of index.subjects)
    if (s.repositoryReviewStates?.length)
      latest.set(
        s.key,
        new Map(s.repositoryReviewStates.map((d) => [d.field, d])),
      );
  for (const d of log.decisions) {
    if (!latest.has(d.subjectKey)) latest.set(d.subjectKey, new Map());
    latest.get(d.subjectKey).set(d.field, {
      ...d,
      stale: caseBindings.has(d.caseId)
        ? caseBindings.get(d.caseId) !== d.binding
        : null,
    });
  }
  filtered = filterVerificationSubjects(index.subjects, {
    query: $("v-query").value,
    kind: $("v-kind").value,
    category: $("v-category").value,
    mapId: $("v-map").value,
  }).filter((s) => {
    const filter = $("v-review-filter").value;
    const protocols = protocolFor(s).filter(
      (p) => !$("v-case-filter").value || p.id === $("v-case-filter").value,
    );
    if (!protocols.length) return false;
    const values = protocols.map((p) => latest.get(s.key)?.get(p.id));
    return (
      !filter ||
      (filter === "pending"
        ? values.some(
            (d) => !d || d.workflow !== "reviewed" || d.stale !== false,
          )
        : filter === "stale"
          ? values.some((d) => d?.stale === true)
          : values.some((d) => d?.workflow === filter))
    );
  });
  if (offset >= filtered.length)
    offset = Math.max(0, Math.floor((filtered.length - 1) / L.page) * L.page);
  if ($("v-sort").value === "priority")
    filtered.sort((a, b) => (a.priority ?? 2) - (b.priority ?? 2));
  $("v-range").textContent = filtered.length
    ? `${offset + 1}–${Math.min(offset + L.page, filtered.length)} of ${filtered.length} matching records · ${index.subjects.length} admitted subjects`
    : "No matching records. Clear filters to see the other subjects.";
  $("v-list").innerHTML = filtered
    .slice(offset, offset + L.page)
    .map(
      (s) =>
        `<button type="button" data-v-key="${escape(s.key)}" aria-current="${s.key === subject?.key}">${escape(s.name)}<small>${escape(s.kind)} · ${escape(s.category)}${s.mapId ? " · " + escape(s.mapId) : ""}${s.floorId ? " · floor " + escape(s.floorId) : ""}${latest.has(s.key) ? " · has editorial review" : ""}</small></button>`,
    )
    .join("");
  $("v-prev-page").disabled = offset === 0;
  $("v-next-page").disabled = offset + L.page >= filtered.length;
  if (partition) {
    const scope = index.subjects.filter(
        (s) => (s.packId || records.get(s.key)?.ref.owner) === partition,
      ),
      scopeKeys = new Set(scope.map((s) => s.key)),
      fields = [...latest]
        .filter(([key]) => scopeKeys.has(key))
        .flatMap(([, m]) => [...m.values()]);
    const expected = scope.reduce((n, s) => n + protocolFor(s).length, 0),
      reviewed = fields.filter((d) => d.workflow === "reviewed").length,
      stale = fields.filter((d) => d.stale).length,
      observed = fields.filter(
        (d) => d.conclusion === "gameplay-observed" && d.stale === false,
      ).length,
      source = fields.filter(
        (d) =>
          ["source-reported", "source-corroborated"].includes(d.conclusion) &&
          d.stale === false,
      ).length,
      unknown = fields.filter((d) => d.stale === null).length;
    $("v-progress-summary").textContent =
      `${partition}: ${reviewed} reviewed fields of ${expected} admitted checks · ${fields.filter((d) => d.workflow === "deferred").length} deferred · ${source} source checked · ${observed} gameplay observations · ${stale} stale · ${unknown} freshness checks pending. These are scoped review counts, not a game-completeness or accuracy score.`;
  }
}
async function resolveSubject(meta) {
  if (records.has(meta.key)) return records.get(meta.key);
  if (config.author) {
    const s = await jsonFetch(
      "/api/verification/subject?" + new URLSearchParams({ key: meta.key }),
    );
    records.set(s.key, s);
    return s;
  }
  if (!meta.shard)
    throw Error(
      "Subject data is unavailable; retain this review for reconciliation.",
    );
  if (!shards.has(meta.shard))
    shards.set(
      meta.shard,
      jsonFetch(meta.shard).then((rows) => {
        for (const s of rows) records.set(s.key, s);
      }),
    );
  await shards.get(meta.shard);
  return records.get(meta.key);
}
function conditionsFor(kind, field) {
  if (requiredObservationConditions(field).length)
    return requiredObservationConditions(field);
  if (field === "stats")
    return [
      "variant",
      "attachments",
      "rangeMeters",
      "hitRegion",
      "targetHealth",
      "targetArmor",
      "trials",
      "shotCounts",
      "timingMethod",
      "uncertainty",
    ];
  if (field === "position")
    return [
      "map",
      "floor",
      "landmarks",
      "coordinateSpace",
      "x",
      "y",
      "registration",
    ];
  if (field === "access")
    return [
      "entrance",
      "keyIds",
      "keyCondition",
      "keyConsumption",
      "alternativeEntrance",
      "innerContainer",
    ];
  if (field === "route")
    return [
      "segmentId",
      "startFloor",
      "endFloor",
      "direction",
      "movementMode",
      "doorState",
      "obstructions",
      "connector",
      "graphBinding",
    ];
  if (field === "recipe" || field === "requirements")
    return [
      "station",
      "outputCount",
      "inputCounts",
      "unlocks",
      "consumedOrRetained",
    ];
  if (field === "stack")
    return [
      "observedStack",
      "testedMaximum",
      "secureSlots",
      "entryOrExtraction",
    ];
  if (field === "acquisition")
    return ["map", "floor", "container", "conditions", "repeatability"];
  if (kind === "order")
    return [
      "map",
      "page",
      "chapter",
      "objectiveLine",
      "sourceAssignedOrObserved",
    ];
  return ["context", "independentOrigin"];
}
function showStep(next) {
  step = Math.max(0, Math.min(4, next));
  $("v-steps").innerHTML = verificationSteps
    .map(
      (name, i) =>
        `<button type="button" data-v-step="${i}" aria-current="${step === i ? "step" : "false"}">${i + 1}. ${name}</button>`,
    )
    .join("");
  renderCheck();
}
function renderCheck() {
  if (!active) return;
  const p = active.protocol;
  let body = "";
  if (step === 0)
    body = `<h3>Identify this ${escape(subject.kind)}</h3>${readable(active.value)}<details><summary>All recorded information</summary>${readable(subject.record)}</details>`;
  if (step === 1)
    body = `<h3>Compare dated reports</h3>${subject.sources.length ? subject.sources.map((s) => `<article class="v-source"><strong>${escape(s.name || s.id || "Source")}</strong><p>${escape(s.date || s.publishedAt || s.checkedAt || "Date not recorded")} · ${escape(s.status || "Provider report; unverified in gameplay")}</p>${safeEvidenceURL(s.url || s.sourceURL) ? `<a target="_blank" rel="noopener noreferrer" href="${escape(s.url || s.sourceURL)}">Open source</a>` : "<p>Source link unavailable.</p>"}${s.description ? "<p>" + escape(s.description) + "</p>" : ""}</article>`).join("") : "<p>No direct source recorded. Add evidence or defer; do not assume the missing fact.</p>"}<p>Check the original origin before treating two reports as independent.</p>`;
  if (step === 2)
    body = `<h3>${escape(p.title)}</h3><p>${escape(p.question)}</p><p class="notice">${escape(p.caution)}</p>${readable(active.value)}${subject.registered === false && ["position", "route"].includes(active.field) ? '<p class="notice">Registration unknown: collect observations, but do not approve a precise position or route.</p>' : ""}<p>Example evidence: a dated source capture, or an owner observation explaining exactly what was checked, in which mode/build, and its limits.</p>`;
  if (step === 3)
    body =
      "<h3>Record evidence</h3><p>Complete the evidence and outcome fields below. Unknown build stays unknown. A picture alone does not establish a recipe, room dependency or damage value.</p>";
  if (step === 4)
    body = `<h3>Review before saving</h3><p>${escape($("v-reason").value || "Add a decision or next action below.")}</p><p>Workflow: ${escape($("v-workflow").value)} · evidence conclusion: ${escape($("v-conclusion").selectedOptions[0]?.textContent)}.</p><p>Current fact remains unchanged by a review save. To correct it, use the owning editor below; inspect its difference and requirement impacts, save, then refresh the reader and explicitly rebind a changed content pack.</p><a href="${escape(subject.editorURL)}" data-v-owning-editor>Review / correct in the owning editor</a>${subject.related?.length ? "<details><summary>Linked recipes / requirements affected (" + subject.related.length + ")</summary>" + readable(subject.related) + "</details>" : ""}`;
  $("v-check").innerHTML = `<div class="v-check-card">${body}</div>`;
  $("v-form").hidden = step < 3;
}
async function imageList() {
  const imageToken = ++imageEpoch;
  objectURLs.forEach(URL.revokeObjectURL);
  objectURLs = [];
  const rows = [];
  for (const image of images) {
    const blob =
      pendingImages.find((p) => p.hash === image.hash)?.blob ||
      (await readVerificationImage(image.hash));
    if (imageToken !== imageEpoch) return;
    const url = blob ? URL.createObjectURL(blob) : null;
    if (url) objectURLs.push(url);
    rows.push(
      `<figure>${url ? `<img src="${url}" alt="${escape(image.caption)}" width="160" height="128">` : "<p>Image missing · choose exported evidence file to restore it.</p>"}<figcaption>${escape(image.role)} · ${escape(image.caption)}</figcaption><button type="button" data-v-remove-image="${image.hash}">Remove from this evidence</button>${blob ? `<button type="button" data-v-image-download="${image.hash}">Download image</button>` : ""}</figure>`,
    );
  }
  if (imageToken === imageEpoch) $("v-image-list").innerHTML = rows.join("");
}
function renderStoredEvidence(evidence) {
  const details = document.createElement("details");
  details.id = "v-saved-evidence";
  details.innerHTML =
    "<summary>Inspect saved evidence (" +
    evidence.length +
    ')</summary><label>Evidence report<select id="v-saved-report">' +
    evidence
      .map(
        (e, i) =>
          '<option value="' +
          i +
          '">' +
          escape(e.type) +
          " · " +
          escape(e.observedAt.slice(0, 10)) +
          " · " +
          escape(e.origin || e.method.slice(0, 50)) +
          "</option>",
      )
      .join("") +
    '</select></label><div id="v-saved-report-body"></div>';
  $("v-history").append(details);
  let inspectEpoch = 0;
  const show = async () => {
    const myEpoch = ++inspectEpoch,
      e = evidence[Number($("v-saved-report").value)],
      host = $("v-saved-report-body");
    if (!e) {
      host.textContent = "No saved evidence in this case yet.";
      return;
    }
    host.innerHTML =
      (safeEvidenceURL(e.url)
        ? '<a target="_blank" rel="noopener noreferrer" href="' +
          escape(e.url) +
          '">Open saved source</a>'
        : "") + readable({ ...e, images: undefined });
    for (const image of e.images) {
      const blob = await readVerificationImage(image.hash);
      if (myEpoch !== inspectEpoch || !host.isConnected) return;
      const figure = document.createElement("figure"),
        caption = document.createElement("figcaption");
      caption.textContent =
        image.caption +
        " · " +
        image.role +
        (blob
          ? ""
          : " · private image missing here; select exported file to restore");
      if (blob) {
        const url = URL.createObjectURL(blob);
        objectURLs.push(url);
        const img = document.createElement("img");
        img.src = url;
        img.alt = image.caption;
        img.width = 160;
        img.height = 128;
        img.className = "v-evidence-thumbnail";
        figure.append(img);
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Download this evidence image";
        button.onclick = () => download(image.hash + ".png", blob);
        figure.append(button);
      }
      figure.append(caption);
      host.append(figure);
    }
  };
  $("v-saved-report").addEventListener("change", () => show().catch(fail));
  details.addEventListener("toggle", () => {
    if (details.open) show().catch(fail);
  });
}
async function selectSubject(
  key,
  field,
  force = false,
  moveFocus = true,
  focusId = "v-save",
) {
  const previousScroll = { left: window.scrollX, top: window.scrollY };
  if (busy) return;
  if (dirty && !force) {
    status(
      "Unsaved changes retained. Save draft, or choose Discard unsaved changes before changing records.",
    );
    return;
  }
  const myEpoch = ++epoch;
  const meta = index.subjects.find((s) => s.key === key);
  if (!meta) {
    const scope = verificationPartitionForKey(key);
    failedPartition = scope;
    $("v-raw-export").hidden = false;
    const saved = await readVerificationPartition(scope);
    failedPartition = null;
    $("v-raw-export").hidden = true;
    $("v-steps").replaceChildren();
    partition = scope;
    log = saved.value;
    revision = saved.revision;
    subject = null;
    active = null;
    images = [];
    pendingImages = [];
    previousEvidence = [];
    $("v-form").hidden = true;
    $("v-field-label").hidden = true;
    $("v-heading").textContent = "Record unavailable";
    $("v-context").textContent =
      "This record is missing, retired or protected. Its private notes remain available for export; current facts cannot be approved here.";
    $("v-check").replaceChildren();
    $("v-history").replaceChildren();
    $("v-review-summary").replaceChildren();
    $("v-repo-preview").hidden = true;
    queue();
    pane("case");
    status(
      `Saved work retained for ${scope}: ${log.decisions.length} review events and ${log.drafts.length} drafts. Export notes and download evidence before reconciling a changed record identity.`,
    );
    return;
  }
  setBusy(true);
  status("Loading verification case…");
  try {
    const next = await resolveSubject(meta);
    if (myEpoch !== epoch) return;
    const nextPartition = next.packId || next.ref.owner;
    if (nextPartition === partition) {
      failedPartition = null;
      $("v-raw-export").hidden = true;
    }
    if (nextPartition !== partition) {
      failedPartition = nextPartition;
      $("v-raw-export").hidden = false;
      const saved = await readVerificationPartition(nextPartition);
      failedPartition = null;
      $("v-raw-export").hidden = true;
      if (myEpoch !== epoch) return;
      partition = nextPartition;
      log = saved.value;
      revision = saved.revision;
    }
    subject = next;
    if (
      config.author &&
      ["map-source", "map-workspace"].includes(subject.ref.owner)
    ) {
      subject = {
        ...subject,
        readerURL: servicePath("guide", subject.readerURL),
        editorURL: servicePath(
          "guide",
          verificationHref(subject.key, field || "position"),
        ),
      };
    }
    archivePreview = null;
    $("v-archive-confirm").hidden = true;
    $("v-archive-ack").checked = false;
    const protocols = protocolFor(subject);
    field = protocols.some((p) => p.id === field) ? field : protocols[0].id;
    active = await verificationCase(subject, field);
    for (const protocol of protocols) {
      const currentCase = await verificationCase(subject, protocol.id);
      caseBindings.set(currentCase.id, currentCase.binding);
    }
    images = [];
    pendingImages = [];
    previousEvidence = [];
    $("v-form").reset();
    const today = new Date();
    $("v-observed").value =
      `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    $("v-mode").value = ["dmz", "warzone", "multiplayer"].includes(
      subject.context?.mode,
    )
      ? subject.context.mode
      : "unknown";
    $("v-build").value = "unknown";
    const conditionKeys = [
      ...new Set([...conditionsFor(subject.kind, field), "independentOrigin"]),
    ];
    $("v-conditions").innerHTML =
      '<details open><summary>Conditions for this check</summary><div class="v-condition-grid">' +
      conditionKeys
        .map(
          (k) =>
            `<label>${k === "independentOrigin" ? "Independent original source (enter confirmed only after checking derivation)" : escape(k.replace(/([a-z])([A-Z])/g, "$1 $2"))}<input data-v-condition="${k}" maxlength="1000"></label>`,
        )
        .join("") +
      "</div></details>";
    const latest =
        latestVerificationDecision(log, active.id) ||
        (subject.repositoryReviews || []).find((d) => d.caseId === active.id),
      draft = log.drafts.find((d) => d.caseId === active.id);
    if (latest) {
      previousEvidence =
        latest.binding === active.binding ? latest.evidence : [];
      $("v-reason").value = latest.reason;
      $("v-workflow").value = latest.workflow;
      $("v-conclusion").value =
        latest.binding === active.binding ? latest.conclusion : "unassessed";
    }
    if (active.field === "route")
      for (const [key, value] of Object.entries({
        segmentId: subject.ref.recordId,
        graphBinding: active.binding,
      }))
        document.querySelector(`[data-v-condition="${key}"]`).value = value;
    const resume = JSON.parse(
      localStorage.getItem("dmz-verification-selection-v1") || "null",
    );
    step =
      resume?.key === subject.key &&
      resume.field === field &&
      Number.isInteger(resume.step) &&
      resume.step >= 0 &&
      resume.step < 5
        ? resume.step
        : 0;
    if (draft) {
      restoreValues(draft.values);
      step = draft.step;
    }
    $("v-heading").textContent = subject.name;
    $("v-field-label").hidden = false;
    $("v-field").innerHTML = protocols
      .map(
        (p) =>
          `<option value="${p.id}"${p.id === field ? " selected" : ""}>${escape(p.title)}</option>`,
      )
      .join("");
    const duplicates = duplicateVerificationCandidates(index.subjects, subject);
    const staleDraft = !!draft && draft.binding !== active.binding;
    const staleNotice = staleDraft
      ? '<label><input id="v-stale-ack" type="checkbox">I compared the changed facts before reusing this draft.</label>'
      : "";
    $("v-context").innerHTML =
      `<p class="v-muted">${escape(subject.kind)} · ${escape(subject.category)}${subject.mapId ? " · " + escape(subject.mapId) : ""}${subject.floorId ? " · floor " + escape(subject.floorId) : ""}</p><p>${escape(decisionLabel(latest, active))}${draft && draft.binding !== active.binding ? " · Draft is based on changed facts; compare before saving." : ""}</p><p><a href="${escape(subject.readerURL)}">Open record / map</a> · <a href="${escape(subject.editorURL)}">Edit canonical information</a></p>${subject.context?.warning ? '<p class="notice">' + escape(subject.context.warning) + "</p>" : ""}${
        duplicates.length
          ? `<details><summary>Similar names (${duplicates.length}) · compare before adding</summary><ul>${duplicates
              .slice(0, 20)
              .map(
                (d) =>
                  `<li><a href="${escape(verificationHref(d.subject.key))}">${escape(d.subject.name)}</a> · ${escape(d.subject.mapId || d.subject.kind)} · floor ${escape(d.subject.floorId || "unknown")} · no automatic merge</li>`,
              )
              .join("")}</ul></details>`
          : ""
      }`;
    $("v-context").insertAdjacentHTML("beforeend", staleNotice);
    if (subject.repositoryReviews?.length)
      $("v-context").insertAdjacentHTML(
        "beforeend",
        "<p>Repository review: " +
          escape(
            decisionLabel(
              subject.repositoryReviews.find((d) => d.caseId === active.id),
              active,
            ),
          ) +
          " · private evidence may need separate restoration.</p>",
      );
    $("v-history").innerHTML =
      "<details><summary>Decision history (" +
      log.decisions.filter((d) => d.caseId === active.id).length +
      ")</summary><ul>" +
      log.decisions
        .filter((d) => d.caseId === active.id)
        .slice(-20)
        .reverse()
        .map(
          (d) =>
            "<li>" +
            escape(new Date(d.recordedAt).toLocaleString()) +
            " · " +
            escape(decisionLabel(d, active)) +
            "<p>" +
            escape(d.reason) +
            "</p><small>" +
            d.evidence.length +
            " evidence record(s)</small></li>",
        )
        .join("") +
      "</ul></details>";
    const historical = [
      ...(subject.repositoryHistory || []).filter(
        (d) => d.caseId === active.id,
      ),
      ...log.decisions.filter((d) => d.caseId === active.id),
    ];
    renderStoredEvidence([
      ...new Map(
        historical.flatMap((d) => d.evidence).map((e) => [e.id, e]),
      ).values(),
    ]);
    const returned = verificationReturn();
    $("v-review-summary").innerHTML = "";
    if (
      !config.author &&
      returned?.mapReceipt &&
      returned.subjectKey === subject.key
    ) {
      const notice = document.createElement("p");
      try {
        const receipt = await validateMapVerificationReturn(
          subject,
          active.field,
          active.binding,
        );
        if (receipt)
          notice.textContent = `Private map correction confirmed · owner revision ${receipt.revision}, current revision ${receipt.currentRevision}. Provider snapshot and repository facts remain unchanged.`;
      } catch (error) {
        notice.textContent = "Map correction needs review: " + error.message;
      }
      $("v-review-summary").append(notice);
    }
    if (
      config.author &&
      returned?.subjectKey === subject.key &&
      returned.field === active.field &&
      returned.beforeValue
    ) {
      const box = document.createElement("section");
      box.innerHTML =
        "<h3>Correction handoff</h3><p>" +
        (returned.operationId
          ? "The owning editor reported a saved correction. The repository writer will validate its receipt against the current record."
          : "The owning editor has not reported a committed correction.") +
        '</p><button type="button" id="v-impact">Compare reference requirement totals</button><div id="v-impact-result"></div>';
      $("v-review-summary").append(box);
      $("v-impact").addEventListener(
        "click",
        guard(async () => {
          const result = await jsonFetch("/api/verification/impact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              subjectKey: subject.key,
              field: active.field,
              binding: active.binding,
              beforeValue: returned.beforeValue,
            }),
          });
          $("v-impact-result").innerHTML =
            "<p>" +
            escape(result.scope) +
            "</p>" +
            readable(result.rows) +
            "<p>" +
            escape(result.note) +
            "</p>";
        }),
      );
    }
    $("v-repo-preview").hidden = true;
    repoStage = null;
    dirty = false;
    showStep(step);
    await imageList();
    queue();
    pane("case");
    const url = new URL(location.href);
    url.searchParams.set("subject", key);
    url.searchParams.set("field", field);
    history.replaceState(null, "", url);
    localStorage.setItem(
      "dmz-verification-selection-v1",
      JSON.stringify({ key, field, step }),
    );
    status(
      `${index.subjects.length} admitted subjects · ${log.decisions.length} saved review events in this partition. Review progress is separate from gameplay verification.`,
    );
    if (moveFocus) $("v-heading").focus();
    else {
      window.scrollTo({ ...previousScroll, behavior: "instant" });
      $(focusId)?.focus({ preventScroll: true });
    }
  } finally {
    setBusy(false);
  }
}
async function saveDraft() {
  if (!active) throw Error("Choose a record first.");
  const draft = {
    caseId: active.id,
    subjectKey: subject.key,
    field: active.field,
    binding: active.binding,
    step,
    values: values(),
  };
  const next = {
    ...log,
    drafts: [...log.drafts.filter((d) => d.caseId !== active.id), draft],
  };
  setBusy(true);
  let saved;
  try {
    saved = await saveVerificationPartition(
      partition,
      next,
      revision,
      pendingImages,
    );
  } finally {
    setBusy(false);
  }
  log = saved.value;
  revision = saved.revision;
  pendingImages = [];
  dirty = false;
  status(
    "Draft saved privately. Resume this case without changing any game facts or player progress.",
  );
}
function candidateDecision() {
  const staleAck = $("v-stale-ack");
  if (staleAck && !staleAck.checked)
    throw Error(
      "Compare the changed facts and acknowledge the stale draft before saving a new decision.",
    );
  const evidence = [...previousEvidence];
  const method = $("v-method").value.trim();
  if (images.length && !method)
    throw Error(
      "Describe how the attached pictures support this check before saving a review, or save an unfinished draft.",
    );
  if (method) {
    const observed = $("v-observed").value;
    if (!observed) throw Error("Enter the observation or source date.");
    evidence.push({
      id: uid(),
      type: $("v-evidence-type").value,
      url: $("v-url").value.trim(),
      origin: $("v-origin").value.trim(),
      observedAt: observed,
      capturedAt: new Date().toISOString(),
      mode: $("v-mode").value,
      build: $("v-build").value.trim() || "unknown",
      method,
      notes: $("v-notes").value,
      images,
      conditions: Object.fromEntries(
        [...document.querySelectorAll("[data-v-condition]")].map((n) => [
          n.dataset.vCondition,
          n.value,
        ]),
      ),
    });
  }
  const workflow = $("v-workflow").value,
    conclusion =
      workflow === "reviewed" ? $("v-conclusion").value : "unassessed";
  if (
    subject.registered === false &&
    ["position", "route"].includes(active.field) &&
    conclusion === "gameplay-observed"
  )
    throw Error(
      "Registration is unknown. Save the observation as a draft or blocked review; precise placement approval needs registration.",
    );
  return {
    id: uid(),
    caseId: active.id,
    subjectKey: subject.key,
    field: active.field,
    binding: active.binding,
    protocolVersion: 1,
    previousEventId: latestVerificationDecision(log, active.id)?.id || null,
    recordedAt: new Date().toISOString(),
    workflow,
    conclusion,
    reason: $("v-reason").value.trim(),
    evidence,
  };
}
async function saveReview(next = false) {
  if (!active) throw Error("Choose a record first.");
  const decision = candidateDecision(),
    value = appendVerificationDecision(log, decision);
  setBusy(true);
  let saved;
  try {
    saved = await saveVerificationPartition(
      partition,
      value,
      revision,
      pendingImages,
    );
  } finally {
    setBusy(false);
  }
  log = saved.value;
  revision = saved.revision;
  pendingImages = [];
  dirty = false;
  await selectSubject(subject.key, active.field, true, false);
  status(
    "Review saved privately. Canonical facts and player inventory/progression unchanged.",
  );
  if (next) await nextRecord();
}
async function nextRecord() {
  if (dirty) {
    status("Save or discard this draft before moving to another case.");
    return;
  }
  queue();
  const at = filtered.findIndex((s) => s.key === subject?.key);
  const scopedLogs = new Map([[partition, log]]);
  for (let i = 1; i <= filtered.length; i++) {
    const meta = filtered[(Math.max(at, -1) + i) % filtered.length],
      row = await resolveSubject(meta),
      scope = row.packId || row.ref.owner;
    if (!scopedLogs.has(scope))
      scopedLogs.set(scope, (await readVerificationPartition(scope)).value);
    const field = await nextVerificationField(
      row,
      scopedLogs.get(scope),
      $("v-case-filter").value,
      active?.field || "",
    );
    if (field) {
      await selectSubject(row.key, field);
      return;
    }
  }
  status(
    "No unchecked fields remain in this filtered scope. Change filters to review other records; this is not a gameplay-verification score.",
  );
}
async function loadLocalMaps() {
  if (config.author) return;
  const base = "/map";
  try {
    const manifest = await jsonFetch(
      base + "/maps/hajin/current-captures.local.json",
    );
    const registrations = await jsonFetch(
      base + "/maps/hajin/providers.local.json",
    ).catch(() => null);
    for (const source of manifest.sources || []) {
      if (
        !/^[a-z][a-z0-9-]{0,40}$/.test(source.id) ||
        !/^\/maps\/hajin\/captures\/[a-f0-9-]{36}\/[a-z-]+\/markers\.json$/.test(
          source.snapshot,
        )
      )
        continue;
      try {
        const response = await fetch(base + source.snapshot, {
          cache: "no-store",
        });
        if (!response.ok) throw Error("Capture unavailable");
        const bytes = new Uint8Array(await response.arrayBuffer());
        if (
          bytes.length > 2097152 ||
          (await hashBytes(bytes)) !== source.snapshotDigest
        )
          throw Error("Capture changed; review registration");
        const rows = mapVerificationSubjects(
          JSON.parse(new TextDecoder().decode(bytes)),
          source.id,
          "/map/",
          {
            canonicalDigest: manifest.canonicalDigest || null,
            registrationDigest:
              registrations?.sources?.find((s) => s.id === source.id)
                ?.registrationDigest || null,
          },
        );
        for (const s of rows) {
          records.set(s.key, s);
          if (!index.subjects.some((x) => x.key === s.key))
            index.subjects.push(s);
        }
      } catch (error) {
        index.warnings.push(source.id + ": " + error.message);
      }
    }
    const roads =
      (await readVerificationMapGraph().catch(() => null)) ||
      (await jsonFetch(base + "/maps/hajin/roads.local.json").catch(
        () => null,
      ));
    if (roads)
      for (const s of routeVerificationSubjects(roads)) {
        records.set(s.key, s);
        if (!index.subjects.some((x) => x.key === s.key))
          index.subjects.push(s);
      }
  } catch {
    index.warnings.push(
      "Optional live Hajin capture index unavailable. Open the local map workspace to check its current captures.",
    );
  }
  // A private graph remains reviewable even if optional provider captures are absent.
  const graph = await readVerificationMapGraph().catch(() => null);
  if (graph)
    for (const row of routeVerificationSubjects(graph)) {
      records.set(row.key, row);
      const at = index.subjects.findIndex((s) => s.key === row.key);
      if (at < 0) index.subjects.push(row);
      else index.subjects[at] = row;
    }
}
function guard(fn) {
  return async (event) => {
    event?.preventDefault();
    if (busy || actionPending) return;
    actionPending = true;
    try {
      $("v-error").hidden = true;
      await fn(event);
    } catch (error) {
      fail(error);
    } finally {
      actionPending = false;
    }
  };
}
document.addEventListener("click", (event) => {
  if (
    subject &&
    active &&
    event.target.closest("a")?.getAttribute("href") === subject.editorURL
  )
    try {
      beginVerificationEdit(
        subject,
        active.field,
        active.binding,
        active.value,
      );
    } catch (error) {
      event.preventDefault();
      fail(error);
    }
});
function saveView() {
  try {
    localStorage.setItem(
      "dmz-verification-view-v1",
      JSON.stringify(
        Object.fromEntries(
          [
            "query",
            "kind",
            "category",
            "map",
            "review-filter",
            "case-filter",
            "sort",
          ].map((k) => [k, $("v-" + k).value]),
        ),
      ),
    );
  } catch (error) {
    fail(error);
  }
}
for (const id of [
  "v-query",
  "v-kind",
  "v-category",
  "v-map",
  "v-review-filter",
  "v-case-filter",
  "v-sort",
])
  $(id).addEventListener(id === "v-query" ? "input" : "change", () => {
    saveView();
    offset = 0;
    queue();
  });
$("v-filters").addEventListener("reset", () =>
  setTimeout(() => {
    saveView();
    offset = 0;
    queue();
  }, 0),
);
$("v-list").addEventListener(
  "click",
  guard((e) => {
    const b = e.target.closest("[data-v-key]");
    if (b)
      return selectSubject(
        b.dataset.vKey,
        $("v-case-filter").value || undefined,
      );
  }),
);
$("v-field").addEventListener(
  "change",
  guard(() => {
    const requested = $("v-field").value;
    if (dirty) {
      $("v-field").value = active.field;
      status("Save draft or discard unsaved changes before switching fields.");
      return;
    }
    return selectSubject(subject.key, requested);
  }),
);
$("v-steps").addEventListener("click", (e) => {
  const b = e.target.closest("[data-v-step]");
  if (b) {
    showStep(Number(b.dataset.vStep));
    if (subject) {
      try {
        localStorage.setItem(
          "dmz-verification-selection-v1",
          JSON.stringify({ key: subject.key, field: active.field, step }),
        );
      } catch (error) {
        fail(error);
      }
    }
  }
});
document
  .querySelectorAll("[data-v-pane]")
  .forEach((b) => b.addEventListener("click", () => pane(b.dataset.vPane)));
$("v-prev-page").addEventListener("click", () => {
  offset = Math.max(0, offset - L.page);
  queue();
});
$("v-next-page").addEventListener("click", () => {
  offset += L.page;
  queue();
});
$("v-next").addEventListener("click", guard(nextRecord));
$("v-continue").addEventListener(
  "click",
  guard(async () => {
    const saved = JSON.parse(
      localStorage.getItem("dmz-verification-selection-v1") || "null",
    );
    if (saved) await selectSubject(saved.key, saved.field);
    else if (index.subjects[0]) await selectSubject(index.subjects[0].key);
  }),
);
$("v-form").addEventListener("input", () => {
  dirty = true;
  repoStage = null;
  $("v-repo-preview").hidden = true;
});
$("v-form").addEventListener("change", () => {
  dirty = true;
  repoStage = null;
  $("v-repo-preview").hidden = true;
});
$("v-form").addEventListener(
  "submit",
  guard(() => saveReview()),
);
$("v-save-next").addEventListener(
  "click",
  guard(() => saveReview(true)),
);
$("v-draft").addEventListener("click", guard(saveDraft));
$("v-discard").addEventListener(
  "click",
  guard(async () => {
    dirty = false;
    await selectSubject(subject.key, active.field, true);
  }),
);
$("v-export").addEventListener("click", guard(exportNotes));
$("v-raw-export").addEventListener(
  "click",
  guard(async () => {
    if (!failedPartition)
      throw Error("No failed verification partition selected.");
    download(
      "private-verification-unreadable-notes.json",
      await exportRawVerificationPartition(failedPartition),
    );
    status(
      "Raw verification notes exported for repair; image bytes are excluded. Keep this browser’s private evidence store until the notes are repaired. Original data was not changed.",
    );
  }),
);
$("v-print").addEventListener("click", () => window.print());
$("v-reload").addEventListener(
  "click",
  guard(async () => {
    if (dirty) {
      status("Export or save your draft before reloading.");
      return;
    }
    const saved = await readVerificationPartition(partition);
    log = saved.value;
    revision = saved.revision;
    if (subject) await selectSubject(subject.key, active.field, true);
  }),
);
$("v-images").addEventListener(
  "change",
  guard(async () => {
    const files = [...$("v-images").files];
    if (images.length + files.length > L.images)
      throw Error("At most9 images per evidence record.");
    if (!$("v-caption").value.trim())
      throw Error("Add a caption before attaching images.");
    const stagedImages = [];
    for (const file of files)
      stagedImages.push(await normalizeVerificationImage(file));
    for (let i = 0; i < stagedImages.length; i++) {
      const entry = stagedImages[i];
      if (images.some((x) => x.hash === entry.hash)) continue;
      pendingImages.push(entry);
      images.push({
        hash: entry.hash,
        name: files[i].name.slice(0, 200),
        role: $("v-image-role").value,
        caption: $("v-caption").value.trim(),
        private: true,
        rights: "",
      });
    }
    dirty = true;
    $("v-images").value = "";
    await imageList();
  }),
);
$("v-image-list").addEventListener(
  "click",
  guard(async (e) => {
    const remove = e.target.closest("[data-v-remove-image]"),
      button = e.target.closest("[data-v-image-download]");
    if (remove) {
      images = images.filter((x) => x.hash !== remove.dataset.vRemoveImage);
      pendingImages = pendingImages.filter(
        (x) => x.hash !== remove.dataset.vRemoveImage,
      );
      dirty = true;
      await imageList();
    }
    if (button) {
      const hash = button.dataset.vImageDownload,
        blob =
          pendingImages.find((x) => x.hash === hash)?.blob ||
          (await readVerificationImage(hash));
      if (blob) download(hash + ".png", blob);
    }
  }),
);
$("v-download-images").addEventListener(
  "click",
  guard(async () => {
    const refs = verificationImageHashes(log, [
      ...images,
      ...previousEvidence.flatMap((e) => e.images),
    ]);
    for (const hash of refs) {
      const blob =
        pendingImages.find((x) => x.hash === hash)?.blob ||
        (await readVerificationImage(hash));
      if (blob) download(hash + ".png", blob);
    }
    status(
      "Downloaded available evidence images; use individual Download image if your browser blocks multiple downloads. Missing files are not recreated.",
    );
  }),
);
$("v-import").addEventListener(
  "change",
  guard(async () => {
    staged = null;
    $("v-import-apply").hidden = true;
    const file = $("v-import").files[0];
    if (!file) return;
    if (file.size > L.exportBytes) throw Error("Notes file exceeds4MiB.");
    const data = boundedVerification(JSON.parse(await file.text()));
    if (
      data.format !== "dmz-verification-notes" ||
      data.version !== 1 ||
      Object.keys(data).sort().join() !== "format,partition,value,version" ||
      typeof data.partition !== "string"
    )
      throw Error("Unsupported notes file.");
    validateVerificationLog(data.value);
    if (partition && data.partition !== partition)
      throw Error(
        "Choose a subject in this notes file’s catalog before importing; partitions are not merged by name.",
      );
    const current = await readVerificationPartition(data.partition);
    const merged = mergeVerificationLogs(current.value, data.value);
    if (merged.conflicts.length)
      throw Error(
        merged.conflicts.length +
          " conflicting decision histories. Previous reviews retained; keep both files for reconciliation.",
      );
    for (const draft of data.value.drafts)
      if (!merged.value.drafts.some((d) => d.caseId === draft.caseId))
        merged.value.drafts.push(draft);
    validateVerificationLog(merged.value);
    staged = {
      partition: data.partition,
      value: merged.value,
      expectedRevision: current.revision,
      incomingDrafts: data.value.drafts,
    };
    $("v-import-status").textContent =
      `Preview: ${merged.added} new review events, ${data.value.drafts.length} draft(s). Images require separate file selection; current facts will determine staleness.`;
    const conflicts = data.value.drafts.filter((d) =>
      current.value.drafts.some(
        (c) => c.caseId === d.caseId && JSON.stringify(c) !== JSON.stringify(d),
      ),
    ).length;
    if (conflicts) {
      const label = document.createElement("label");
      label.textContent =
        conflicts + " existing draft(s) differ. Choose which to keep: ";
      const choice = document.createElement("select");
      choice.id = "v-draft-merge-choice";
      for (const [value, text] of [
        ["current", "Keep existing drafts"],
        ["incoming", "Use incoming drafts for these cases"],
      ])
        choice.add(new Option(text, value));
      label.append(choice);
      $("v-import-status").append(label);
    }
    $("v-import-apply").hidden = false;
  }),
);
$("v-import-apply").addEventListener(
  "click",
  guard(async () => {
    if (dirty)
      throw Error("Save or export unsaved work before applying an import.");
    if (!staged) throw Error("Preview a notes file first.");
    if ($("v-draft-merge-choice")?.value === "incoming") {
      for (const draft of staged.incomingDrafts) {
        staged.value.drafts = staged.value.drafts.filter(
          (d) => d.caseId !== draft.caseId,
        );
        staged.value.drafts.push(draft);
      }
      validateVerificationLog(staged.value);
    }
    const saved = await saveVerificationPartition(
      staged.partition,
      staged.value,
      staged.expectedRevision,
    );
    partition = staged.partition;
    log = saved.value;
    revision = saved.revision;
    staged = null;
    $("v-import-apply").hidden = true;
    queue();
    status("Imported reviewed notes. Missing evidence images remain missing.");
    if (subject) await selectSubject(subject.key, active.field, true);
  }),
);
$("v-relink").addEventListener(
  "change",
  guard(async () => {
    if (!partition) throw Error("Choose a record and import its notes first.");
    const wanted = new Set(
      verificationImageHashes(log, [
        ...images,
        ...previousEvidence.flatMap((e) => e.images),
      ]),
    );
    const files = [...$("v-relink").files];
    if (files.length > L.images)
      throw Error("Restore up to9 image files at a time.");
    const restored = [];
    for (const file of files) {
      if (file.size > L.imageBytes) throw Error("Evidence image exceeds2MiB.");
      const bytes = new Uint8Array(await file.arrayBuffer());
      imageInfo(bytes, { dimension: L.dimension, pixels: L.pixels });
      const hash = await hashBytes(bytes);
      if (!wanted.has(hash))
        throw Error(
          "An image does not match this partition’s exported references; nothing imported.",
        );
      restored.push({ hash, blob: file });
    }
    const saved = await saveVerificationPartition(
      partition,
      log,
      revision,
      restored,
    );
    revision = saved.revision;
    await imageList();
    status(
      "Evidence files restored by exact hash. Other missing images remain missing.",
    );
  }),
);
$("v-archive-file").addEventListener(
  "change",
  guard(async () => {
    archivePreview = null;
    $("v-archive-confirm").hidden = true;
    $("v-archive-ack").checked = false;
    if (!partition || dirty)
      throw Error(
        "Choose a catalog and save drafts before previewing an archive.",
      );
    const file = $("v-archive-file").files[0];
    if (!file) return;
    if (file.size > L.exportBytes) throw Error("Notes file exceeds4MiB.");
    const backup = boundedVerification(JSON.parse(await file.text())),
      current = await readVerificationPartition(partition);
    verifyArchiveCoverage(current.value, backup, partition);
    archivePreview = { partition, backup, expectedRevision: current.revision };
    $("v-archive-status").textContent =
      `File verified: ${current.value.decisions.length} saved review events and ${current.value.drafts.length} drafts are included. Confirmation clears those private marks; it does not delete repository reviews or player progress.`;
    $("v-archive-confirm").hidden = false;
  }),
);
$("v-archive-confirm").addEventListener(
  "click",
  guard(async () => {
    if (
      !archivePreview ||
      archivePreview.partition !== partition ||
      !$("v-archive-ack").checked ||
      dirty
    )
      throw Error(
        "Preview a complete saved notes file and acknowledge the archive before continuing.",
      );
    setBusy(true);
    let result;
    try {
      result = await archiveVerificationPartition(
        partition,
        archivePreview.backup,
        archivePreview.expectedRevision,
        $("v-archive-media").checked,
      );
    } finally {
      setBusy(false);
    }
    log = result.value;
    revision = result.revision;
    dirty = false;
    images = [];
    pendingImages = [];
    previousEvidence = [];
    archivePreview = null;
    if (subject) await selectSubject(subject.key, active.field, true, false);
    status(
      "Verified private notes archived; original export file is your history. Repository records and player progress unchanged. " +
        result.imagesRemoved +
        " private image cache entries removed. " +
        (result.imagesRetained || ""),
    );
  }),
);
$("v-legacy").addEventListener(
  "click",
  guard(async () => {
    if (config.author) {
      $("v-legacy-preview").textContent =
        "Legacy marks belong to their original browser/address. Preview them in the reader desk, then export private verification notes for this repository desk. No marks were changed.";
      return;
    }
    const { readQualityReviews } = await import(
      "../storage/quality-review-store.mjs"
    );
    const saved = await readQualityReviews();
    const rawQuality = localStorage.getItem("dmz-quality-reviews-v1");
    let entries = saved?.value?.entries || [];
    if (!saved && rawQuality) {
      if (rawQuality.length > 524288)
        throw Error(
          "Legacy quality file exceeds512KiB; preserve it before reconciliation.",
        );
      const { validateQualityLog } = await import("../domain/site-quality.mjs");
      entries = validateQualityLog(JSON.parse(rawQuality)).entries;
    }
    if (partition) {
      const raw = localStorage.getItem("dmz:mission-audit:v1:" + partition);
      if (raw) {
        if (raw.length > 2000000)
          throw Error("Legacy mission audit exceeds2MiB; original retained.");
        const { validateMissionAudit } = await import(
          "../domain/mission-audit.mjs"
        );
        entries = [
          ...entries,
          ...validateMissionAudit(JSON.parse(raw), partition).entries,
        ];
      }
    }
    const aliases = {
      locations: "acquisition",
      "item-needs": "requirements",
      prerequisites: "requirements",
      walkthrough: "steps",
      images: "picture",
    };
    const resolve = (entry) => {
      try {
        if (entry.id.startsWith("mission:")) {
          const parts = entry.id.split(":");
          const pack = decodeURIComponent(parts[1]),
            recordId = decodeURIComponent(parts[2]),
            field = aliases[parts[3]] || parts[3];
          const candidate = index.subjects.find(
            (s) => s.packId === pack && s.recordId === recordId,
          );
          return candidate && protocolFor(candidate).some((p) => p.id === field)
            ? { key: candidate.key, field }
            : null;
        }
        if (entry.id.startsWith("page:")) {
          const parts = entry.id.split(":"),
            map = parts[2].startsWith("x01") ? "x01" : "hajin";
          const candidate = index.subjects.find(
            (s) =>
              s.packId === decodeURIComponent(parts[1]) &&
              s.recordId === map + "-" + parts[3],
          );
          return candidate ? { key: candidate.key, field: "page" } : null;
        }
        const [pack, recordId, oldField] = decodeURIComponent(entry.id).split(
            "~",
          ),
          field = aliases[oldField] || oldField;
        const candidate = index.subjects.find(
          (s) =>
            (s.packId === pack || (pack === "key" && s.kind === "key")) &&
            s.recordId === recordId,
        );
        return candidate && protocolFor(candidate).some((p) => p.id === field)
          ? { key: candidate.key, field }
          : null;
      } catch {
        return null;
      }
    };
    const rows = legacyVerificationPreview(entries, resolve);
    $("v-legacy-preview").innerHTML =
      "<p>" +
      rows.length +
      " legacy marks; first50 shown. Preview only. Checked means reviewed without evidence; old stores remain unchanged.</p><ul>" +
      rows
        .slice(0, 50)
        .map(
          (row) =>
            "<li>" +
            escape(row.workflow) +
            " · " +
            escape(row.reason) +
            " " +
            (row.target
              ? '<a href="' +
                escape(verificationHref(row.target.key, row.target.field)) +
                '">Open current verification case</a>'
              : "Unresolved reference; retain the original export.") +
            "</li>",
        )
        .join("") +
      "</ul>";
  }),
);
if ($("v-repo"))
  $("v-repo").addEventListener(
    "click",
    guard(async () => {
      const decision = candidateDecision();
      appendVerificationDecision(log, decision);
      const document = await jsonFetch(
        "/api/verification/document?" + new URLSearchParams({ key: active.id }),
      );
      repoStage = {
        decision,
        expectedRevision: document?.revision || 0,
        operationId: uid(),
      };
      const returned = verificationReturn();
      if (
        returned?.subjectKey === subject.key &&
        returned.field === active.field &&
        returned.operationId
      )
        repoStage.correctionOperation = returned.operationId;
      $("v-repo-preview").innerHTML =
        "<h3>Repository review preview</h3><p>" +
        escape(decision.reason) +
        "</p><p>" +
        escape(decision.conclusion) +
        " · " +
        escape(decision.workflow) +
        "</p><p>No canonical fact changes. Inventory/progression unchanged. Image bytes stay private; source/context notes below will enter the repository. Remove personal information first.</p>" +
        readable(decision.evidence) +
        '<button type="button" id="v-repo-confirm">Save reviewed decision to repository</button>';
      $("v-repo-preview").hidden = false;
      $("v-repo-confirm").addEventListener(
        "click",
        guard(async () => {
          if (!repoStage) throw Error("Preview the current review again.");
          setBusy(true);
          try {
            const localCandidate = appendVerificationDecision(
              log,
              repoStage.decision,
            );
            const localSaved = await saveVerificationPartition(
              partition,
              localCandidate,
              revision,
              pendingImages,
            );
            log = localSaved.value;
            revision = localSaved.revision;
            pendingImages = [];
            dirty = false;
            status(
              "Private review and evidence saved; repository save not yet confirmed. Retry this reviewed operation if the response is interrupted.",
            );
            const receipt = await jsonFetch("/api/verification/save", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(repoStage),
            });
            status(
              "Repository review saved · revision " +
                receipt.revision +
                ". Reader refresh not requested; canonical facts and player state unchanged.",
            );
            repoStage = null;
            $("v-repo-preview").hidden = true;
            dirty = false;
          } finally {
            setBusy(false);
          }
        }),
      );
    }),
  );
window.addEventListener("beforeunload", (e) => {
  if (dirty) {
    e.preventDefault();
    e.returnValue = "";
  }
});
async function init() {
  if (config.author) token = (await jsonFetch("/api/session")).token;
  index = await jsonFetch(config.indexURL);
  if (index.version !== 1 || !Array.isArray(index.subjects))
    throw Error("Unsupported verification index.");
  index.warnings ||= [];
  await loadLocalMaps();
  for (const kind of [...new Set(index.subjects.map((s) => s.kind))].sort())
    $("v-kind").add(new Option(kind, kind));
  const fieldOptions = new Map(
    index.subjects.flatMap((s) => protocolFor(s).map((p) => [p.id, p.title])),
  );
  for (const [id, title] of [...fieldOptions].sort((a, b) =>
    a[1].localeCompare(b[1]),
  ))
    $("v-case-filter").add(new Option(title, id));
  for (const category of [
    ...new Set(index.subjects.map((s) => s.category)),
  ].sort())
    $("v-category").add(new Option(category, category));
  try {
    const view = JSON.parse(
      localStorage.getItem("dmz-verification-view-v1") || "null",
    );
    if (view && typeof view === "object")
      for (const id of [
        "query",
        "kind",
        "category",
        "map",
        "review-filter",
        "case-filter",
        "sort",
      ])
        if (typeof view[id] === "string" && view[id].length <= 200)
          $("v-" + id).value = view[id];
  } catch (error) {
    fail(error);
  }
  queue();
  pane("queue");
  status(
    `${index.subjects.length} admitted subjects · ${index.excluded.length} excluded catalog(s). ${index.scope} ${index.warnings.join(" ")}`,
  );
  const url = new URL(location.href),
    key = resolveVerificationTarget(url.searchParams, index.subjects);
  if (key) await selectSubject(key, url.searchParams.get("field"));
  document
    .querySelector("main")
    .setAttribute("data-verification-ready", "true");
}
init().catch(fail);
