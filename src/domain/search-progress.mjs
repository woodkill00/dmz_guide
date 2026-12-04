import { personalGoal } from "./workflow-goals.mjs";
import { isObjectiveCompleted } from "./upgrade-progress.mjs";
export function searchProgress(row, { pack, context, needs }) {
  if (!context || !pack)
    return { status: "unknown", label: "Local progress unavailable" };
  if (row.type === "weapon") {
    const id =
      row.recordId || (row.id.startsWith("weapon:") ? row.id.slice(7) : "");
    const p = personalGoal({ type: "weapon-extraction", id }, context),
      manual = personalGoal({ type: "weapon-manual", id }, context);
    return {
      status:
        p.status === "completed"
          ? "completed"
          : p.status === "remaining"
            ? "manual-needed"
            : "unknown",
      owned: manual.complete,
      label:
        p.remaining === null
          ? "Manual progress unknown"
          : `${p.remaining}/3 manuals still needed · manual ${manual.complete === true ? "owned" : manual.complete === false ? "not marked owned" : "ownership unknown"}`,
    };
  }
  if (row.type === "trait") {
    const p = personalGoal({ type: "trait", id: row.recordId }, context);
    return { status: p.status, label: p.status };
  }
  if (
    row.packId !== pack.id ||
    !context.profile ||
    context.profile.contentVersion !== pack.contentVersion
  )
    return {
      status: "unknown",
      label: "Different catalog or saved progress unavailable",
    };
  const profile = context.profile;
  if (["mission", "upgrade", "progression"].includes(row.type)) {
    const known = pack.objectives.some(
      (o) => o.id === row.recordId && !o.spoiler,
    );
    const completed =
      known &&
      (row.type === "upgrade"
        ? isObjectiveCompleted(pack, profile, row.recordId)
        : profile.completion[row.recordId] === "completed");
    return {
      status: known ? (completed ? "completed" : "remaining") : "unknown",
      label: known
        ? completed
          ? "Completed"
          : "Unfinished"
        : "Unavailable objective",
    };
  }
  if (["item", "key"].includes(row.type)) {
    const item = pack.items.find((i) => i.id === row.recordId && !i.spoiler);
    if (!item) return { status: "unknown", label: "Unavailable item" };
    const demand = needs?.get(row.recordId);
    if (demand && demand.missing > 0)
      return {
        status: "needed",
        label: `${demand.partial ? "At least " : ""}${demand.missing} missing for shared collection goals`,
      };
    const owned = profile.inventory[row.recordId];
    return {
      status:
        owned > 0
          ? "owned"
          : Number.isSafeInteger(owned)
            ? "remaining"
            : "unknown",
      label:
        owned > 0
          ? `${owned} in saved inventory`
          : Number.isSafeInteger(owned)
            ? "None saved"
            : "Quantity not entered",
    };
  }
  return { status: "unknown", label: "No local progress for this type" };
}
export const matchesProgress = (result, filter) =>
  !filter ||
  filter === "all" ||
  (filter === "needed"
    ? ["needed", "manual-needed"].includes(result.status)
    : filter === "owned"
      ? result.owned === true || result.status === "owned"
      : result.status === filter);
