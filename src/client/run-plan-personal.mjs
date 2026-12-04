import { personalContext } from "./personal-context.mjs";
import {
  personalGoal,
  personalTypes,
  goalKey,
  collectionAreas,
} from "../domain/workflow-goals.mjs";
import { subscribeSaveReceipts } from "../storage/save-events.mjs";
const node = (tag, text) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  return n;
};
const option = (id, name) => {
  const o = node("option", name);
  o.value = id;
  return o;
};
let epoch = 0,
  last,
  departed = false;
window.addEventListener("pagehide", () => {
  epoch++;
  departed = true;
});
window.addEventListener("pageshow", (e) => {
  departed = false;
  if (e.persisted && last) void decoratePersonalPlans(...last);
});
subscribeSaveReceipts((receipt) => {
  if (
    last &&
    !departed &&
    ["armory", "reference", "profile"].includes(receipt.owner)
  )
    void decoratePersonalPlans(...last);
});
export async function decoratePersonalPlans(
  doc,
  pack,
  root,
  add,
  remove,
  accessData = {},
) {
  last = [doc, pack, root, add, remove, accessData];
  const token = ++epoch;
  let context;
  try {
    context = await personalContext(pack);
  } catch {
    context = null;
  }
  if (token !== epoch || !root.isConnected || departed) return;
  root
    .querySelectorAll("[data-personal-goals],[data-collection-areas]")
    .forEach((n) => n.remove());
  for (const plan of doc.plans) {
    const card = [...root.querySelectorAll("[data-plan-id]")].find(
      (n) => n.dataset.planId === plan.id,
    );
    if (!card) continue;
    const section = node("section");
    section.dataset.personalGoals = "";
    section.append(node("h3", "Personal goals"));
    for (const ref of plan.objectives.filter((ref) =>
      personalTypes.includes(ref.type),
    )) {
      const result = context
        ? personalGoal(ref, {
            ...context,
            stale: doc.contentVersion !== pack.contentVersion,
          })
        : { label: ref.id, status: "unknown", href: null };
      const row = node("p");
      row.dataset.personalGoal = goalKey(ref);
      const title = node(result.href ? "a" : "span", result.label);
      if (result.href) title.href = result.href;
      row.append(
        title,
        node(
          "span",
          ` · ${result.status}${result.remaining !== null && result.remaining !== undefined ? ` · ${result.remaining}/3 manuals still needed` : ""} `,
        ),
      );
      const button = node("button", "Remove goal");
      button.type = "button";
      button.onclick = () => remove(plan.id, ref);
      row.append(button);
      section.append(row);
    }
    section.append(
      node(
        "p",
        "Progress is read from the linked tracker. Complete it there; plans never change tracker data. Missing saved data is unknown.",
      ),
    );
    if (doc.contentVersion !== pack.contentVersion)
      section.append(
        node(
          "p",
          "Plan catalog version changed. Tracker status is unknown for these retained references; review in the original catalog.",
        ),
      );
    if (
      context &&
      context.packId === context.catalogPackId &&
      doc.contentVersion === pack.contentVersion
    ) {
      const form = node("form");
      form.dataset.personalGoalForm = "";
      const type = node("select"),
        weapon = node("select"),
        trait = node("select"),
        camo = node("select");
      for (const [id, label] of [
        ["weapon-manual", "Own a weapon manual"],
        ["weapon-extraction", "Extract3 manuals"],
        ["camo", "Complete a camo"],
        ["trait", "Unlock a trait"],
      ])
        type.append(option(id, label));
      for (const row of [...context.acquisition.weapons].sort((a, b) =>
        a.name.localeCompare(b.name),
      ))
        weapon.append(option(row.id, row.name));
      for (const row of context.traits.records
        .filter((r) => r.type === "trait" && !r.spoiler)
        .sort((a, b) => a.name.localeCompare(b.name)))
        trait.append(option(row.id, row.name));
      const field = (text, input) => {
        const label = node("label", text);
        input.setAttribute("aria-label", text);
        label.append(input);
        form.append(label);
        return label;
      };
      field("Goal type", type);
      const weaponField = field("Weapon", weapon),
        traitField = field("Trait", trait),
        camoField = field("Camo", camo);
      const refresh = () => {
        weaponField.hidden = type.value === "trait";
        traitField.hidden = type.value !== "trait";
        camoField.hidden = type.value !== "camo";
        camo.replaceChildren(
          ...(
            context.camos.weapons.find((w) => w.id === weapon.value)?.rows ?? []
          ).map((r) => option(r.id, r.name)),
        );
      };
      type.onchange = weapon.onchange = refresh;
      refresh();
      const save = node("button", "Add personal goal");
      save.type = "submit";
      form.append(save);
      form.onsubmit = (e) => {
        e.preventDefault();
        const ref = {
          type: type.value,
          id:
            type.value === "trait"
              ? trait.value
              : type.value === "camo"
                ? camo.value
                : weapon.value,
        };
        if (ref.type === "camo") ref.ownerId = weapon.value;
        add(plan.id, ref);
      };
      section.append(form);
    } else
      section.append(
        node(
          "p",
          "Personal goal catalog unavailable for this selection. Existing references are retained.",
        ),
      );
    card.append(section);
    const itemIds = new Set([
      ...Object.keys(plan.reservations),
      ...plan.objectives.filter((r) => r.type === "item").map((r) => r.id),
    ]);
    const areas = collectionAreas(
        pack,
        pack.items.filter((i) => itemIds.has(i.id)),
        accessData,
      ),
      details = node("details");
    details.dataset.collectionAreas = "";
    details.append(node("summary", "Possible collection areas"));
    details.append(
      node(
        "p",
        "Recorded associations only; no guaranteed loot or optimal route. Floors, placement and key access need checking on the map.",
      ),
    );
    for (const area of areas.rows) {
      const row = node("p"),
        a = node("a", area.name);
      a.href = area.href;
      const map = node("a", "Open map");
      map.href = area.mapHref;
      row.append(
        a,
        node(
          "span",
          ` · ${area.items.length} selected item(s) · floor ${area.floor ?? "unknown"} · ${area.access} `,
        ),
        map,
      );
      details.append(row);
    }
    details.append(
      node(
        "p",
        `${areas.unknown} selected items without a recorded area${areas.truncated ? ` · showing${areas.rows.length} of${areas.total} areas` : ""}.`,
      ),
    );
    card.append(details);
  }
}
