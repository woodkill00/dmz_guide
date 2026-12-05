import {
  protocolFor,
  protocolVersion,
  fieldKeys,
} from "./verification-protocols.mjs";
export function canonicalVerification(value) {
  if (Array.isArray(value)) return value.map(canonicalVerification);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, canonicalVerification(value[k])]),
    );
  return value;
}
export async function verificationHash(value) {
  const bytes = new TextEncoder().encode(
    JSON.stringify(canonicalVerification(value)),
  );
  return [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))]
    .map((n) => n.toString(16).padStart(2, "0"))
    .join("");
}
export function subjectKey(ref) {
  return [
    ref.owner,
    ref.packId || "",
    ref.collection,
    ref.recordId,
    ref.mapId || "",
    ref.floorId ?? "",
    ref.variantId || "",
  ]
    .map((v) => encodeURIComponent(v))
    .join("|");
}
export function verificationPartitionForKey(key) {
  const parts = typeof key === "string" ? key.split("|") : [];
  if (parts.length !== 7) throw Error("Invalid verification subject identity.");
  const values = parts.map((v) => decodeURIComponent(v));
  if (
    ![
      "catalog",
      "map-source",
      "map-workspace",
      "key-access",
      "weapon-intel",
    ].includes(values[0]) ||
    !values[2] ||
    !values[3]
  )
    throw Error("Unsupported verification subject owner.");
  return values[1] || values[0];
}
export function verificationHref(subject, field = "") {
  const key = typeof subject === "string" ? subject : subjectKey(subject);
  // This is a navigation alias, never an authorization or storage identity.
  // Resolution fails closed on collisions. Full typed identities remain stored.
  const target = { ref: verificationAlias(key) };
  return (
    "/quality/verify/?" +
    new URLSearchParams({
      ...target,
      ...(field ? { field } : {}),
    })
  );
}
export function verificationAlias(key) {
  let hash = 0xcbf29ce484222325n;
  for (const byte of new TextEncoder().encode(key))
    hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * 0x100000001b3n);
  return hash.toString(16).padStart(16, "0");
}
export function resolveVerificationTarget(params, subjects) {
  if (params.has("subject")) return params.get("subject");
  if (params.has("ref")) {
    const matches = subjects.filter(
      (s) => verificationAlias(s.key) === params.get("ref"),
    );
    if (matches.length !== 1)
      throw Error("Verification record is missing or ambiguous.");
    return matches[0].key;
  }
  if (!params.has("pack") || !params.has("record")) return null;
  const matches = subjects.filter(
    (s) =>
      s.key.startsWith("catalog|") &&
      s.packId === params.get("pack") &&
      s.recordId === params.get("record"),
  );
  if (matches.length !== 1)
    throw Error("Verification record is missing or ambiguous.");
  return matches[0].key;
}
export function subjectSummary(subject) {
  const {
    key,
    name,
    kind,
    category,
    mapId,
    floorId,
    aliases,
    readerURL,
    editorURL,
    packId,
  } = subject;
  return {
    key,
    name,
    kind,
    category,
    mapId,
    floorId,
    aliases,
    readerURL,
    editorURL,
    packId,
    recordId: subject.ref.recordId,
    repositoryReviewStates: subject.repositoryReviewStates || [],
    priority:
      subject.record.status === "disputed"
        ? 0
        : subject.record.requirementsKnown === false ||
            subject.record.ingredientsKnown === false ||
            subject.registered === false ||
            (subject.kind === "item" && !subject.record.rarity)
          ? 1
          : 2,
  };
}
export function caseValue(subject, field) {
  const keys = fieldKeys[field] || [];
  return Object.fromEntries(
    keys
      .filter((k) => subject.record[k] !== undefined)
      .map((k) => [k, subject.record[k]]),
  );
}
export async function verificationCase(subject, field) {
  const protocol = protocolFor(subject).find((p) => p.id === field);
  if (!protocol)
    throw Error("This field is not in the subject verification protocol.");
  const value = caseValue(subject, field);
  const dependencies = {
    value,
    related: subject.dependencies?.[field] || [],
    sources:
      field === "sources"
        ? subject.sources
        : (subject.sources || []).map((s) => ({
            id: s.id || s.name || "",
            url: s.url || s.sourceURL || "",
            claim: s.fieldClaims?.[field] || null,
          })),
    context: subject.context,
    protocolVersion,
  };
  return {
    id: subject.key + "#" + field,
    subjectKey: subject.key,
    field,
    protocol,
    value,
    binding: await verificationHash(dependencies),
    dependencies,
  };
}
export async function nextVerificationField(
  subject,
  log,
  field = "",
  preferred = "",
) {
  const protocols = protocolFor(subject).filter(
    (p) => !field || p.id === field,
  );
  protocols.sort(
    (a, b) => Number(b.id === preferred) - Number(a.id === preferred),
  );
  for (const protocol of protocols) {
    const active = await verificationCase(subject, protocol.id);
    const decision =
      [...log.decisions].reverse().find((d) => d.caseId === active.id) ||
      subject.repositoryReviews?.find((d) => d.caseId === active.id);
    if (
      !decision ||
      decision.workflow !== "reviewed" ||
      decision.binding !== active.binding
    )
      return protocol.id;
  }
  return null;
}
export function filterVerificationSubjects(
  subjects,
  { query = "", kind = "", category = "", mapId = "" } = {},
) {
  const q = query.trim().toLocaleLowerCase();
  return subjects
    .filter(
      (s) =>
        (!kind || s.kind === kind) &&
        (!category || s.category === category) &&
        (!mapId || s.mapId === mapId) &&
        (!q ||
          [s.name, ...(s.aliases || []), s.key]
            .join(" ")
            .toLocaleLowerCase()
            .includes(q)),
    )
    .sort(
      (a, b) =>
        a.name.localeCompare(b.name, undefined, { numeric: true }) ||
        a.key.localeCompare(b.key),
    );
}
export function duplicateVerificationCandidates(subjects, candidate) {
  const normalize = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const names = new Set(
    [candidate.name, ...(candidate.aliases || [])]
      .filter(Boolean)
      .map(normalize),
  );
  return subjects
    .filter(
      (s) =>
        s.key !== candidate.key &&
        [s.name, ...(s.aliases || [])].some((n) => names.has(normalize(n))),
    )
    .map((s) => ({
      subject: s,
      sameFloor: s.mapId === candidate.mapId && s.floorId === candidate.floorId,
      automaticMerge: false,
    }));
}
