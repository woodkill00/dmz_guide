const key = "dmz-verification-editor-return-v1";
function read() {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw || raw.length > 32768) return null;
    const value = JSON.parse(raw);
    if (
      value.version !== 1 ||
      typeof value.subjectKey !== "string" ||
      value.subjectKey.length > 1800 ||
      typeof value.field !== "string" ||
      value.field.length > 60 ||
      !value.ref
    )
      return null;
    return value;
  } catch {
    return null;
  }
}
export function beginVerificationEdit(subject, field, binding, beforeValue) {
  updateVerificationReturn({
    version: 1,
    subjectKey: subject.key,
    field,
    binding,
    ref: subject.ref,
    beforeValue: subject.ref.owner.startsWith("map-") ? {} : beforeValue,
    operationId: null,
  });
}
export function verificationReturn() {
  return read();
}
export function updateVerificationReturn(value) {
  const text = JSON.stringify(value);
  if (text.length > 32768)
    throw Error("Verification return metadata exceeds its limit.");
  sessionStorage.setItem(key, text);
}
export function mountVerificationReturn() {
  const value = read();
  if (!value) return;
  const link = document.createElement("a");
  link.className = "button";
  link.textContent = "Return to verification";
  link.href =
    "/?" +
    new URLSearchParams({
      verification: "1",
      subject: value.subjectKey,
      field: value.field,
    });
  document.querySelector("main header")?.append(link);
}
export function recordVerificationCorrection(receipt, target) {
  const value = read();
  if (
    !value ||
    receipt.state !== "committed" ||
    !/^[a-f0-9]{32}$/.test(receipt.operationId)
  )
    return;
  const ref = value.ref;
  const expected =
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
  if (
    target.adapter !== expected ||
    (ref.owner === "catalog" &&
      ref.collection !== "order-pages" &&
      (target.recordId !== ref.recordId || target.scope.packId !== ref.packId))
  )
    return;
  value.operationId = receipt.operationId;
  value.target = target;
  try {
    updateVerificationReturn(value);
    return true;
  } catch {
    return false;
  }
}
