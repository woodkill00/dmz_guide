// Canonical owner registry: catalog facts/page editor; map markers/workspace;
// key-access and weapon-intel specialized tools. Editorial documents never
// replace these records or invoke player-state writers.
import { createHash } from "node:crypto";
import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { semanticFingerprint } from "../src/domain/page-document.mjs";
import { fieldKeys } from "../src/domain/verification-protocols.mjs";
import { newProfile } from "../src/domain/profile.mjs";
import { upgradeNeeds } from "../src/domain/upgrade-needs.mjs";
import {
  readCatalogFile,
  readCatalog,
  catalogJSON,
  assertSafePath,
} from "./catalog.mjs";
import { optionalBytes } from "./page-documents.mjs";
import { applyFilePlan, withRepositorySnapshot } from "./author-store.mjs";
import { spoilerGuard } from "../src/domain/progression.mjs";
import { ordersPageCoverage } from "../src/domain/progression.mjs";
import { hajinOrderSequence } from "../src/content/hajin-order-sequence.mjs";
import { hajinPageIntel, x01PageIntel } from "../src/content/mission-intel.mjs";
import { chapterReaderPath } from "../src/domain/mission-chapter.mjs";
import {
  subjectKey,
  subjectSummary,
  verificationCase,
  verificationHash,
} from "../src/domain/verification-cases.mjs";
import { verificationRelated } from "../src/domain/verification-impact.mjs";
import {
  mapVerificationSubjects,
  routeVerificationSubjects,
} from "../src/domain/verification-adapters.mjs";
import {
  boundedVerification,
  validateVerificationDecision,
  verificationAssert as check,
  safeEvidenceURL,
} from "../src/domain/verification-decisions.mjs";
import { servicePath } from "../src/domain/local-services.mjs";
import { authorPath } from "../src/content/author-target.mjs";
const hash = (v) => createHash("sha256").update(v).digest("hex");
function accessDependencies(uses, root) {
  const byId = new Map(uses.map((u) => [u.id, u])),
    visited = new Set([root.id]),
    result = [],
    queue = [root];
  while (queue.length) {
    const row = queue.shift();
    for (const id of [
      ...(row.requiredUses || []),
      ...(row.possibleUses || []),
      ...(row.alternativeUses || []).flat(),
    ]) {
      if (visited.has(id)) continue;
      visited.add(id);
      check(
        visited.size <= 10000,
        "Access dependency scope exceeds its limit.",
      );
      const target = byId.get(id);
      result.push(target || { missingUseId: id });
      if (target) queue.push(target);
    }
  }
  return result;
}
const optionalJSON = async (root, path, max = 8388608) => {
  const bytes = await optionalBytes(root, path, max);
  return bytes ? JSON.parse(bytes) : null;
};
function readerURL(pack, kind, id) {
  const type =
    kind === "order" || kind === "upgrade"
      ? "objective"
      : kind === "weapon"
        ? "item"
        : kind;
  return (
    "/" +
    ({
      item: "items",
      recipe: "recipes",
      objective: "objectives",
      guide: "guides",
      location: "locations",
      map: "maps",
    }[type] || "local") +
    "/" +
    encodeURIComponent(id).replace(/%3A/gi, "--") +
    "/"
  );
}
export async function projectVerificationSubjects({
  root,
  catalog,
  localMaps = false,
}) {
  const subjects = [],
    excluded = [];
  const sourceWarnings = [];
  const iconRegistry = await optionalJSON(root, "src/content/item-icons.json");
  for (const entry of catalog.entries) {
    const pack = entry.pack,
      guard = spoilerGuard(pack);
    const visible = (value) =>
      value && !value.spoiler && !guard.contains(JSON.stringify(value));
    if (
      pack.id.startsWith("fixture:") ||
      pack.sources?.some((s) => s.type === "original-fixture") ||
      guard.limited
    ) {
      excluded.push(pack.id);
      continue;
    }
    for (const collection of [
      "items",
      "recipes",
      "objectives",
      "locations",
      "guides",
      "maps",
    ])
      for (const record of pack[collection] || []) {
        if (record.spoiler || guard.contains(JSON.stringify(record))) continue;
        const kind =
          collection === "objectives"
            ? ["dmz-order", "dmz-story"].includes(record.track)
              ? "order"
              : record.track === "dmz-upgrade"
                ? "upgrade"
                : "guide"
            : collection === "items"
              ? record.kind === "weapon"
                ? "weapon"
                : "item"
              : collection.slice(0, -1);
        const ref = {
          owner: "catalog",
          packId: pack.id,
          collection,
          recordId: record.id,
        };
        const related = verificationRelated(pack, record).filter(visible);
        subjects.push({
          ref,
          key: subjectKey(ref),
          name: record.name || record.title || record.id,
          kind,
          category: record.category || record.track || collection,
          mapId: record.orderSet || record.mapId || "",
          floorId: String(record.floor || ""),
          packId: pack.id,
          aliases: record.aliases || [],
          record,
          sources: (record.sourceIds || [])
            .map((id) => pack.sources.find((s) => s.id === id))
            .filter(visible),
          context: { mode: "dmz", build: pack.gameVersion || "unknown" },
          dependencies: {
            recipe: related,
            requirements: related,
            position: [
              (pack.maps || []).find(
                (m) => m.id === record.mapId && visible(m),
              ) || null,
              ...(pack.assets || []).filter(
                (a) =>
                  visible(a) &&
                  a.id ===
                    (pack.maps || []).find((m) => m.id === record.mapId)
                      ?.assetId,
              ),
            ],
            picture: [
              ...(pack.assets || []).filter(
                (a) =>
                  visible(a) &&
                  [record.assetId, ...(record.assetIds || [])].includes(a.id),
              ),
              [
                iconRegistry?.assets?.[
                  iconRegistry?.items?.[pack.id]?.[record.id]
                ],
              ].filter(visible)[0] || null,
            ],
          },
          related,
          readerURL: readerURL(pack.id, kind, record.id),
          editorURL: servicePath(
            "author",
            authorPath({
              packKey: entry.key,
              packId: pack.id,
              id: record.id,
              intent: "compose",
            }),
          ),
        });
      }
  }
  const orderPack = catalog.entries.find(
    (e) => e.pack.id === "official:mw4-dmz-starter",
  )?.pack;
  if (orderPack) {
    const overrides = await optionalJSON(
      root,
      "content/mission-chapter-overrides.json",
    );
    const guard = spoilerGuard(orderPack);
    if (!guard.limited)
      for (const [mapId, pages, intel] of [
        ["hajin", hajinOrderSequence.pages, hajinPageIntel],
        ["x01", ordersPageCoverage(orderPack, 5, "x01"), x01PageIntel],
      ])
        for (const page of pages) {
          const recordId = mapId + "-" + page.page,
            ref = {
              owner: "catalog",
              packId: orderPack.id,
              collection: "order-pages",
              recordId,
            };
          const objectives = page.objectiveIds
            .map((id) => orderPack.objectives.find((o) => o.id === id))
            .filter(
              (o) => o && !o.spoiler && !guard.contains(JSON.stringify(o)),
            );
          const base = intel[page.page - 1],
            override = overrides?.chapters?.find((c) => c.id === recordId);
          const canonicalRecord = {
            ...(override || {
              id: recordId,
              rewards: [...(base?.rewards || [])],
              reviewedAt: base?.reviewedAt || "unknown",
            }),
            notes: override?.notes ?? base?.notes ?? "",
          };
          if (guard.contains(JSON.stringify(canonicalRecord))) continue;
          const record = {
            id: recordId,
            name:
              (mapId === "x01" ? "X01 " : "Hajin ") +
              "Orders page " +
              page.page,
            navigationPage: page.page,
            pageAssignment:
              page.placement === "fixed" || mapId === "x01"
                ? "source-assigned"
                : "reported navigation sequence; fixed in-game placement unverified",
            orderSet: mapId,
            steps: objectives.map((o) => ({
              id: o.id,
              name: o.name,
              description: o.description,
              steps: o.steps,
            })),
            requirements: objectives.flatMap((o) => o.requirements || []),
            rewards: canonicalRecord.rewards,
            notes: canonicalRecord.notes,
            relatedIds: objectives.map((o) => o.id),
          };
          const sources = [
            ...new Set(objectives.flatMap((o) => o.sourceIds || [])),
          ]
            .map((id) => orderPack.sources.find((s) => s.id === id))
            .filter((s) => s && !guard.contains(JSON.stringify(s)));
          subjects.push({
            ref,
            key: subjectKey(ref),
            name: record.name,
            kind: "order",
            category: "Order page rosters",
            mapId,
            floorId: "",
            packId: orderPack.id,
            aliases: page.label ? [page.label] : [],
            record,
            canonicalRecord,
            sources,
            context: {
              mode: "dmz",
              build: "unknown",
              warning:
                "Composite page: edit individual objective instructions, placement and costs through their links; the chapter editor changes chapter notes/rewards.",
            },
            dependencies: {
              page: [
                page.objectiveIds.filter((id) =>
                  objectives.some((o) => o.id === id),
                ),
                page.placement || "source-assigned",
              ],
              steps: objectives,
              requirements: objectives,
            },
            readerURL: chapterReaderPath(recordId),
            editorURL: servicePath(
              "author",
              "/?" +
                new URLSearchParams({
                  adapter: "mission-chapter",
                  catalogId: "mission-chapters",
                  id: recordId,
                  intent: "compose",
                }),
            ),
          });
        }
  }
  const intel = await optionalJSON(root, "content/weapon-intel.json");
  if (intel)
    for (const collection of ["weapons", "attachments"])
      for (const row of intel[collection] || []) {
        const ref = { owner: "weapon-intel", collection, recordId: row.id };
        const report = intel.communityStats?.[row.id] || null,
          patches = (intel.patches || []).filter((p) => p.weapon === row.id);
        subjects.push({
          ref,
          key: subjectKey(ref),
          name: row.name,
          kind: collection === "weapons" ? "weapon" : "attachment",
          category: row.category || row.slot || "Weapon reference",
          mapId: "",
          floorId: "",
          packId: "weapon-intel",
          aliases: [],
          record: { ...row, report, patches },
          canonicalRecord: row,
          sources: Object.entries(intel.sources || {})
            .map(([id, s]) => ({ id, ...s }))
            .filter((s) => (row.sources || ["community-stats"]).includes(s.id)),
          context: {
            mode: report?.mode || "source mode not confirmed",
            build: "unknown",
            warning:
              "Provider report; not a DMZ gameplay measurement. Preserve historical *WZ and provider disclaimers.",
          },
          dependencies: { stats: [row.official || null, report, patches] },
          readerURL:
            "/armory/workbench/?" +
            new URLSearchParams({
              weapon:
                collection === "attachments" ? row.weapons?.[0] || "" : row.id,
            }) +
            (collection === "attachments" ? "#attachments" : ""),
          editorURL: servicePath(
            "author",
            "/?" +
              new URLSearchParams({
                adapter:
                  collection === "attachments"
                    ? "weapon-attachments"
                    : "weapon-intel",
                catalogId:
                  collection === "attachments"
                    ? "weapon-attachments"
                    : "weapon-intel",
                id: row.id,
                intent: "compose",
              }),
          ),
        });
      }
  const keys = await optionalJSON(root, "src/ui/keys.json");
  const extra = await optionalJSON(root, "src/ui/key-supplemental.json");
  const access = await optionalJSON(root, "src/ui/key-access.json");
  const keyPictures = await optionalJSON(root, "src/ui/key-images.json"),
    keyIcons = await optionalJSON(root, "src/ui/key-icons.json");
  for (const row of [...(keys?.keys || []), ...(extra?.keys || [])]) {
    const ref = { owner: "key-access", collection: "keys", recordId: row.id };
    if (subjects.some((s) => s.key === subjectKey(ref))) continue;
    subjects.push({
      ref,
      key: subjectKey(ref),
      name: row.name,
      kind: "key",
      category: row.category || "Keys",
      mapId: row.mapId || "hajin",
      floorId: "",
      packId: "keys",
      aliases: row.aliases || [],
      record: row,
      sources: [
        { url: keys?.sourceURL, name: "Key reference", date: keys?.sourceDate },
      ],
      context: { mode: "dmz", build: "unknown" },
      dependencies: {
        access: (access?.uses || []).filter((x) => x.keyId === row.id),
        picture: [keyPictures?.[row.id] || null, keyIcons?.[row.id] || null],
      },
      readerURL: "/keys/" + encodeURIComponent(row.id) + "/",
      editorURL: servicePath(
        "author",
        "/?" +
          new URLSearchParams({
            adapter: "key-reference",
            catalogId: "keys",
            id: row.id,
            intent: "compose",
          }),
      ),
    });
  }
  for (const row of access?.uses || []) {
    const ref = { owner: "key-access", collection: "uses", recordId: row.id };
    subjects.push({
      ref,
      key: subjectKey(ref),
      name: row.locationName + " · " + row.keyId,
      kind: "key",
      category: "Room access dependencies",
      mapId: row.groupId.startsWith("x01") ? "x01" : "hajin",
      floorId: "",
      packId: "keys",
      aliases: [row.keyId],
      record: {
        ...row,
        access: {
          requiredUses: row.requiredUses,
          possibleUses: row.possibleUses,
          alternativeUses: row.alternativeUses || [],
          status: row.status,
        },
      },
      sources: row.sources || [],
      context: { mode: "dmz", build: "unknown" },
      dependencies: {
        access: [row, ...accessDependencies(access.uses || [], row)],
      },
      readerURL: "/keys/" + encodeURIComponent(row.keyId) + "/",
      editorURL: servicePath(
        "author",
        "/?" +
          new URLSearchParams({
            adapter: "key-access",
            catalogId: "key-access",
            id: "use-" + hash(Buffer.from(row.id)),
            intent: "compose",
          }),
      ),
    });
  }
  for (const [file, id] of [
    ["dmzhub-snapshot.json", "dmzhub-x01"],
    ["codcentral-snapshot.json", "codcentral-x01"],
  ]) {
    const snapshot = await optionalJSON(
      root,
      "tools/hajin-map/src/x01/" + file,
    );
    if (snapshot) {
      for (const floor of snapshot.floors || []) {
        const paths =
          id === "dmzhub-x01" && /^[a-z0-9-]{1,100}$/.test(floor.slug || "")
            ? Array.from(
                { length: 16 },
                (_, i) =>
                  `tools/hajin-map/public/maps/x01/dmzhub/tiles/${floor.slug}/2/${i % 4}/${Math.floor(i / 4)}.webp`,
              )
            : id === "codcentral-x01" && [1, 2].includes(floor.id)
              ? [
                  `tools/hajin-map/public/maps/x01/codcentral/floor-${floor.id}.webp`,
                ]
              : [];
        floor.localImageBindings = await Promise.all(
          paths.map(async (path) => {
            const bytes = await optionalBytes(root, path, 2097152);
            return {
              path: path.split("/public/")[1],
              sha256: bytes ? hash(bytes) : null,
            };
          }),
        );
      }
      subjects.push(...mapVerificationSubjects(snapshot, id));
    }
  }
  if (localMaps) {
    const base = "tools/hajin-map/public";
    const captures = await optionalJSON(
      root,
      base + "/maps/hajin/current-captures.local.json",
    );
    const configured = captures?.sources || [
      { id: "official", snapshot: "/maps/hajin/official/markers.json" },
    ];
    const registrations = await optionalJSON(
      root,
      base + "/maps/hajin/providers.local.json",
    );
    for (const source of configured) {
      if (
        !/^[a-z][a-z0-9-]{0,40}$/.test(source.id) ||
        !/^\/maps\/hajin\/(?:official\/|captures\/[a-f0-9-]{36}\/[a-z-]+\/)markers\.json$/.test(
          source.snapshot,
        )
      ) {
        sourceWarnings.push(
          "Unsupported map capture registration; retained outside this index.",
        );
        continue;
      }
      const bytes = await optionalBytes(root, base + source.snapshot, 2097152);
      if (!bytes) {
        sourceWarnings.push(source.id + ": capture unavailable.");
        continue;
      }
      if (source.snapshotDigest && hash(bytes) !== source.snapshotDigest) {
        sourceWarnings.push(
          source.id + ": capture hash changed. Review update registration.",
        );
        continue;
      }
      subjects.push(
        ...mapVerificationSubjects(JSON.parse(bytes), source.id, "/map/", {
          canonicalDigest: captures?.canonicalDigest || null,
          registrationDigest:
            registrations?.sources?.find((s) => s.id === source.id)
              ?.registrationDigest || null,
        }),
      );
    }
    const graph = await optionalJSON(
      root,
      base + "/maps/hajin/roads.local.json",
      2097152,
    );
    if (graph) subjects.push(...routeVerificationSubjects(graph));
  }
  const saved = await readVerificationDocuments(root);
  for (const subject of subjects) {
    subject.repositoryReviews = saved
      .filter((d) => d.decision.subjectKey === subject.key)
      .map((d) => d.decision);
    subject.repositoryHistory = saved
      .filter((d) => d.decision.subjectKey === subject.key)
      .flatMap((d) => (d.events || [d.decision]).slice(-20));
    subject.repositoryReviewStates = [];
    for (const decision of subject.repositoryReviews) {
      let stale = true;
      try {
        stale =
          (await verificationCase(subject, decision.field)).binding !==
          decision.binding;
      } catch {}
      subject.repositoryReviewStates.push({
        field: decision.field,
        workflow: decision.workflow,
        conclusion: decision.conclusion,
        stale,
      });
    }
  }
  check(
    new Set(subjects.map((s) => s.key)).size === subjects.length,
    "Duplicate verification subject identity.",
  );
  return { subjects, excluded, sourceWarnings };
}
export async function verificationIndex({ root, catalog, localMaps = false }) {
  const data = await projectVerificationSubjects({ root, catalog, localMaps });
  return {
    version: 1,
    generatedAt: new Date().toISOString(),
    scope:
      "Admitted reference only; not complete-game or current-build verification.",
    excluded: data.excluded,
    warnings: data.sourceWarnings,
    subjects: data.subjects.map(subjectSummary),
    records: data.subjects,
  };
}
export async function writeVerificationAssets({
  root,
  dist,
  catalog,
  emit,
  mkdir,
}) {
  const data = await verificationIndex({ root, catalog });
  const directory = join(dist, "assets/verification");
  await mkdir(directory, { recursive: true });
  const subjects = [];
  for (let offset = 0; offset < data.records.length; offset += 50) {
    const rows = data.records.slice(offset, offset + 50),
      bytes = JSON.stringify(rows);
    check(
      Buffer.byteLength(bytes) <= 2097152,
      "Verification shard exceeds2MiB; narrow its source projection.",
    );
    const name = hash(Buffer.from(bytes)) + ".json";
    await emit(join(directory, name), bytes);
    subjects.push(
      ...rows.map((s) => ({
        ...subjectSummary(s),
        shard: "/assets/verification/" + name,
      })),
    );
  }
  const index = { ...data, records: undefined, subjects };
  check(
    Buffer.byteLength(JSON.stringify(index)) <= 2097152,
    "Verification index exceeds2MiB; paginate its metadata.",
  );
  await emit(join(directory, "index.json"), JSON.stringify(index));
  return index;
}
const documentPath = (key) =>
  "content/verification/" + hash(Buffer.from(key)) + ".json";
export async function readVerificationDocuments(root) {
  if (
    !(await assertSafePath(root, "content/verification", {
      optional: true,
      directory: true,
    }))
  )
    return [];
  let names;
  try {
    names = await readdir(join(root, "content/verification"));
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  check(
    names.length <= 10000,
    "Repository verification document count exceeds10,000.",
  );
  const result = [];
  let total = 0;
  for (const name of names) {
    check(
      /^[a-f0-9]{64}\.json$/.test(name),
      "Unexpected verification document path.",
    );
    const bytes = await readCatalogFile(
      root,
      "content/verification/" + name,
      2097152,
    );
    total += bytes.length;
    check(
      total <= 33554432,
      "Repository review projection exceeds32MiB. Archive reviewed history before rebuilding.",
    );
    const value = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes),
    );
    validateVerificationDecision(value.decision);
    check(
      value.caseId === value.decision.caseId &&
        documentPath(value.caseId) === "content/verification/" + name,
      "Verification document identity mismatch.",
    );
    result.push(value);
  }
  return result;
}
export function createVerificationDocuments({ root, store, pageStore }) {
  async function current(input, snapshot = null) {
    const catalog = snapshot || (await store.read());
    const projection = await projectVerificationSubjects({
      root,
      catalog,
      localMaps: true,
    });
    const subject = projection.subjects.find((s) => s.key === input.subjectKey);
    check(
      subject,
      "Subject missing, retired or protected; keep your draft for reconciliation.",
    );
    const active = await verificationCase(subject, input.field);
    check(
      active.binding === input.binding,
      "Facts or source dependencies changed. Compare the current case before saving.",
    );
    if (
      input.conclusion === "gameplay-observed" &&
      ["position", "route"].includes(input.field)
    )
      check(
        subject.registered !== false,
        "Unknown registration blocks precise placement or route approval.",
      );
    return { subject, active, catalog };
  }
  async function read(key) {
    const bytes = await optionalBytes(root, documentPath(key), 2097152);
    return bytes ? JSON.parse(bytes) : null;
  }
  async function save(input) {
    boundedVerification(input, 2097152);
    check(
      input &&
        [
          "decision,expectedRevision,operationId",
          "correctionOperation,decision,expectedRevision,operationId",
        ].includes(Object.keys(input).sort().join()),
    );
    check(
      /^[a-f0-9]{32}$/.test(input.operationId) &&
        Number.isSafeInteger(input.expectedRevision) &&
        input.expectedRevision >= 0,
    );
    const decision = validateVerificationDecision(input.decision);
    const path = documentPath(decision.caseId),
      priorBytes = await optionalBytes(root, path, 2097152),
      prior = priorBytes ? JSON.parse(priorBytes) : null;
    const digest = await verificationHash(input);
    const same = prior?.operations?.find((o) => o.id === input.operationId);
    if (same) {
      check(
        same.digest === digest,
        "Operation ID reused with different content.",
      );
      return {
        state: "saved",
        revision: same.revision,
        operationId: input.operationId,
        canonicalChange: prior.canonicalChange,
        readerRefresh: "not-requested",
      };
    }
    check(
      (prior?.revision || 0) === input.expectedRevision,
      "Repository review changed. Reload its revision before saving.",
    );
    const initial = await current(decision);
    let correctionReceipt = null,
      receiptBytes = null;
    if (input.correctionOperation) {
      check(
        pageStore && /^[a-f0-9]{32}$/.test(input.correctionOperation),
        "Invalid correction operation.",
      );
      correctionReceipt = await pageStore.status(input.correctionOperation);
      check(
        correctionReceipt.state === "committed",
        "Correction has not been confirmed by its owning writer.",
      );
      const ref = initial.subject.ref,
        target = correctionReceipt.target;
      const adapter =
        ref.owner === "catalog"
          ? ref.collection === "order-pages"
            ? "mission-chapter"
            : "catalog"
          : ref.owner === "weapon-intel"
            ? ref.collection === "attachments"
              ? "weapon-attachments"
              : "weapon-intel"
            : ref.owner === "key-access"
              ? ref.collection === "uses"
                ? "key-access"
                : "key-reference"
              : null;
      check(
        target.adapter === adapter &&
          target.recordId ===
            (ref.owner === "key-access" && ref.collection === "uses"
              ? "use-" + hash(Buffer.from(ref.recordId))
              : ref.recordId) &&
          (ref.owner !== "catalog" ||
            ref.collection === "order-pages" ||
            target.scope.packId === ref.packId),
        "Correction receipt belongs to a different subject.",
      );
      const fresh = await pageStore.read(target);
      check(
        fresh.fingerprint === correctionReceipt.canonicalFingerprint,
        "Canonical data changed after this correction; compare before attaching its receipt.",
      );
      receiptBytes = await optionalBytes(
        root,
        ".author-state/page-operations/" + input.correctionOperation + ".json",
        1048576,
      );
    }
    const document = {
      version: 1,
      revision: input.expectedRevision + 1,
      caseId: decision.caseId,
      canonicalChange: correctionReceipt?.canonicalChangedFields?.some((k) =>
        (fieldKeys[decision.field] || []).includes(k),
      )
        ? "applied"
        : "none",
      ...(correctionReceipt ? { correctionReceipt } : {}),
      decision,
      events: [...(prior?.events || []), decision],
      privateEvidence:
        "Images remain private and may be unavailable on another device.",
      operations: [
        ...(prior?.operations || []),
        { id: input.operationId, digest, revision: input.expectedRevision + 1 },
      ],
    };
    boundedVerification(document, 2097152);
    check(
      document.operations.length <= 2000,
      "Repository review history limit reached. Archive before adding more.",
    );
    const before = new Map([[path, priorBytes]]),
      after = new Map([[path, catalogJSON(document)]]);
    if (receiptBytes) {
      const receiptPath =
        ".author-state/page-operations/" + input.correctionOperation + ".json";
      before.set(receiptPath, receiptBytes);
      after.set(receiptPath, receiptBytes);
    }
    await applyFilePlan({
      root,
      before,
      after,
      preflight: async () => {
        const fresh = await current(
          decision,
          await readCatalog({ root, schema: store.schema }),
        );
        if (correctionReceipt) {
          let record = fresh.subject.canonicalRecord || fresh.subject.record;
          if (
            fresh.subject.ref.owner === "key-access" &&
            fresh.subject.ref.collection === "uses"
          ) {
            const { access, ...raw } = record;
            record = raw;
          }
          check(
            (await semanticFingerprint(record)) ===
              correctionReceipt.canonicalFingerprint,
            "Correction no longer matches the current canonical record.",
          );
        }
      },
    });
    return {
      state: "saved",
      revision: document.revision,
      operationId: input.operationId,
      canonicalChange: document.canonicalChange,
      readerRefresh: "not-requested",
    };
  }
  async function impact(input) {
    boundedVerification(input, 131072);
    const { subject, catalog } = await current(input);
    check(
      subject.ref.owner === "catalog",
      "Detailed calculator comparison is available for catalog records; map and weapon edits use their owning previews.",
    );
    const pack = catalog.entries.find((e) => e.pack.id === subject.packId).pack,
      before = structuredClone(pack),
      row = before[subject.ref.collection]?.find(
        (r) => r.id === subject.ref.recordId,
      );
    if (!row)
      return {
        scope:
          "Composite page: open its linked objectives to compare individual requirement costs.",
        rows: [],
        note: "No player state was read or changed.",
      };
    check(
      input.beforeValue &&
        typeof input.beforeValue === "object" &&
        !Array.isArray(input.beforeValue),
      "Comparison needs the recorded before-value.",
    );
    for (const key of fieldKeys[input.field] || []) {
      if (Object.hasOwn(input.beforeValue, key))
        row[key] = structuredClone(input.beforeValue[key]);
      else delete row[key];
    }
    const profile = newProfile(pack);
    const describe = (p) => {
      const result = upgradeNeeds(p, structuredClone(profile));
      return [...result.listedCollection].map(([id, v]) => ({
        id,
        required: v.required ?? null,
        missing: v.missing ?? null,
      }));
    };
    const old = new Map(describe(before).map((r) => [r.id, r])),
      next = describe(pack);
    return {
      scope:
        "Read-only reference comparison with empty synthetic stock and no completed upgrades. Not your personal Needed totals.",
      rows: next
        .filter((r) => JSON.stringify(r) !== JSON.stringify(old.get(r.id)))
        .map((r) => ({ id: r.id, before: old.get(r.id) || null, after: r })),
      note: "Unknown requirements remain unknown. Refresh the reader and explicitly rebind a changed pack before using revised personal forecasts.",
    };
  }
  return { read, save, current, impact };
}
