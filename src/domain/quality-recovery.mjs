import { validateQualityLog } from "./site-quality.mjs";
export const QUALITY_RECOVERY_LIMIT = 1024 * 1024;
// This is an inert forensic export, not an importable replacement review log.
export function snapshotQualityRecord(record) {
  const seen = new WeakSet();
  let nodes = 0;
  function encode(value, depth = 0) {
    if (++nodes > 16000 || depth > 20)
      throw Error("Recovery structure limit exceeded");
    if (value === null) return ["null"];
    if (value === undefined) return ["undefined"];
    if (typeof value === "string") {
      if (value.length > QUALITY_RECOVERY_LIMIT)
        throw Error("Recovery text limit exceeded");
      return ["string", value];
    }
    if (typeof value === "boolean") return ["boolean", value];
    if (typeof value === "number")
      return ["number", Object.is(value, -0) ? "-0" : String(value)];
    if (typeof value !== "object" || seen.has(value))
      throw Error(
        "Unsupported recovery value or repeated/cyclic reference; saved data retained",
      );
    seen.add(value);
    const descriptors = Object.getOwnPropertyDescriptors(value);
    if (Object.values(descriptors).some((d) => !Object.hasOwn(d, "value")))
      throw Error("Unsupported recovery accessor; saved data retained");
    if (Array.isArray(value)) {
      if (
        value.length > 16000 ||
        Object.keys(value).some((k) => !/^(0|[1-9][0-9]*)$/.test(k))
      )
        throw Error("Unsupported recovery array");
      return [
        "array",
        Array.from({ length: value.length }, (_, i) =>
          Object.hasOwn(value, i) ? encode(value[i], depth + 1) : ["hole"],
        ),
      ];
    }
    if (
      ![Object.prototype, null].includes(Object.getPrototypeOf(value)) ||
      Object.getOwnPropertySymbols(value).length
    )
      throw Error("Unsupported recovery object; keep saved data unchanged");
    return [
      "object",
      Object.getPrototypeOf(value) === null,
      Object.keys(descriptors)
        .sort()
        .map((key) => {
          if (key.length > 65536 || !descriptors[key].enumerable)
            throw Error("Unsupported recovery property");
          return [key, encode(descriptors[key].value, depth + 1)];
        }),
    ];
  }
  const text = JSON.stringify({
    kind: "dmz-quality-recovery",
    version: 1,
    encoding: "tagged-json",
    record: encode(record),
  });
  if (new TextEncoder().encode(text).length > QUALITY_RECOVERY_LIMIT)
    throw Error("Recovery export exceeds1MiB limit; saved data retained");
  return text;
}
export function qualityRecoveryCandidate(
  candidate,
  snapshot,
  exportedSnapshot,
) {
  validateQualityLog(candidate);
  if (
    typeof snapshot !== "string" ||
    !snapshot ||
    new TextEncoder().encode(snapshot).length > QUALITY_RECOVERY_LIMIT ||
    snapshot !== exportedSnapshot
  )
    throw Error(
      "Save a complete matching recovery export before replacing editorial notes",
    );
  return structuredClone(candidate);
}
