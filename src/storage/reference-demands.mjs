import { loadReferenceState } from "./field-reference-store.mjs";
import { readExistingRecord } from "./summary-read.mjs";
import { validateRunPlans } from "../domain/run-plans.mjs";
import { activeCraftTargets } from "../domain/field-reference-state.mjs";
export async function readReferenceTargets(pack) {
  const state = await loadReferenceState({
    catalogId: "dmz:field-reference",
    packId: pack.id,
  });
  if (!state) return [];
  const record = await readExistingRecord(
    "dmz-guide-local",
    "content",
    `run-plans:${pack.id}`,
    { preserveUndefined: true },
  );
  if (!record?.length) return [];
  return activeCraftTargets(state, validateRunPlans(record[0].value), pack);
}
