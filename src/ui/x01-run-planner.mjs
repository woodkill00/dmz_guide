import {
  plannerReference,
  plannerItems,
  defaultRunSettings,
  planPrinterRun,
} from "../domain/x01-run-planner.mjs";
import { renderItemIdentity, itemCardURL } from "./item-card.mjs";
import { features, featureURL } from "./feature-registry.mjs";
const e = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const item = (id) => plannerItems.find((i) => i.id === id);
const itemLink = (id, name) =>
  `<a href="${e(itemCardURL(plannerReference.packId, id))}">${e(name)}</a>`;
export function x01RunURL(id) {
  const path = featureURL(features.find((f) => f.id === "x01-printer-run"));
  return path + (id ? `?item=${encodeURIComponent(id)}` : "");
}
export function renderRunCards(settings, { compact = false } = {}) {
  return `<div class="x01-run-cards">${plannerReference.recipes
    .map((r) => {
      const p = planPrinterRun(r, settings),
        status = p.ownerReported
          ? "Player-reported limits"
          : p.estimated
            ? "Estimate · check limits"
            : "Your confirmed settings";
      return `<article class="x01-run-card" data-x01-card="${e(r.itemId)}"><a class="item-card x01-run-identity" href="${e(compact ? x01RunURL(r.itemId) : itemCardURL(plannerReference.packId, r.itemId))}">${renderItemIdentity(item(r.itemId), { packId: plannerReference.packId, size: "compact", reveal: true })}<span class="x01-run-count"><strong data-x01-max="${e(r.itemId)}">${p.quantity}</strong><span>secured return</span></span></a><p class="x01-run-meta">${p.crafts} print${p.crafts === 1 ? "" : "s"} · ${e(status)}</p>${p.crafts ? `<ul class="x01-card-materials" data-x01-card-materials aria-label="Bring for this run">${p.materials.map((m) => `<li><a href="${e(itemCardURL(plannerReference.packId, m.itemId))}">${renderItemIdentity(item(m.itemId), { packId: plannerReference.packId, size: "inline", reveal: true })}</a><strong data-x01-card-needed="${e(m.itemId)}">${m.quantity}</strong></li>`).join("")}</ul>` : `<p class="x01-run-meta">No loadout fits these bag settings.</p>`}${compact ? "" : `<button type="button" data-x01-select="${e(r.itemId)}">Plan run<span class="sr-only"> for ${e(r.name)}</span></button>`}</article>`;
    })
    .join("")}</div>`;
}
function slots(rows, settings) {
  const content = rows.map(
    (s, i) =>
      `<li><span class="x01-slot-number">${i + 1}</span><span>${e(s.name)}</span><strong>×${s.quantity}</strong></li>`,
  );
  for (
    let i = rows.length;
    i < settings.secureSlots - settings.reservedSlots;
    i++
  )
    content.push(
      `<li class="muted"><span class="x01-slot-number">${i + 1}</span>Empty</li>`,
    );
  for (let i = 0; i < settings.reservedSlots; i++)
    content.push('<li class="muted">Reserved · not available</li>');
  return `<ol class="x01-run-slots">${content.join("")}</ol>`;
}
export function renderRunDetailOutput(recipe, settings) {
  const p = planPrinterRun(recipe, settings);
  return `<header class="x01-run-detail-heading"><h2>${itemLink(recipe.itemId, recipe.name)}</h2><strong class="x01-run-total" data-x01-selected-max>${p.quantity} secured</strong></header><p data-x01-reason>${e(p.reason)}${p.endpointQuantity > p.quantity ? ` Entry/exit alone would allow ${p.endpointQuantity}; intermediate space reduces it.` : ""}</p><p class="muted">${p.estimated ? "Estimate: unconfirmed stack limits or output yield. Check the settings below." : p.ownerReported ? "Uses the player-reported vest limits. Recipe costs remain source-reported." : "Uses your confirmed settings; not independent gameplay verification."}</p><div class="x01-run-stats"><span>Prints <strong>${p.crafts}</strong></span><span>Entry <strong>${p.entry.length}/${p.freeSecureSlots}</strong> secure slots</span><span>Return <strong>${p.exit.length}/${p.freeSecureSlots}</strong> secure slots</span><span>Peak <strong>${p.peakSlots}</strong> occupied slots</span><span>Extra working space <strong>${p.temporarySlots}</strong></span></div><h3>Bring exactly</h3><ul class="x01-run-materials">${p.materials.map((m) => `<li>${renderItemIdentity(item(m.itemId), { packId: plannerReference.packId, name: m.name, size: "compact", reveal: true })}<strong data-x01-needed="${e(m.itemId)}">${m.quantity}</strong>${itemLink(m.itemId, "Item details")}</li>`).join("")}</ul>${
    p.quantity
      ? `<div class="x01-run-layouts"><section><h3>Secure slots · entering</h3>${slots(p.entry, settings)}</section><section><h3>Secure slots · returning</h3>${slots(p.exit, settings)}</section></div><details data-x01-steps><summary>Printing steps and working space</summary><p>Ingredients are consumed before each output is added. Move stacks through ordinary slots as needed; this model does not verify whether the printer reads secure slots directly.</p><ol class="x01-run-steps">${p.steps
          .map(
            (s) =>
              `<li><strong>${s.printed === 0 ? "Enter" : `After print ${s.printed}`}</strong><span>${
                s.remaining
                  .filter((m) => m.quantity)
                  .map((m) => `${e(m.name)} ×${m.quantity}`)
                  .join(" · ") || "All ingredients consumed"
              }</span><span>${s.outputQuantity} finished · ${s.totalSlots} occupied bag slots</span></li>`,
          )
          .join("")}</ol></details>`
      : ""
  }`;
}
export function renderStackControls(recipe, settings) {
  const limits = [
    ...recipe.materials.map((m) => ({ id: m.itemId, name: m.name })),
  ];
  return `<details class="x01-run-advanced"><summary>Stack limits and output assumptions</summary><p>Stack limits apply to incoming ingredients only; returned items always use one secure slot each. Editing a reported value clears its confirmation. Confirm only values you know; custom settings are not source verification.</p><div class="x01-run-limit-list">${limits.map((i) => `<div><label>${e(i.name)} · per slot<input type="number" min="1" max="10" step="1" inputmode="numeric" data-x01-stack="${e(i.id)}" value="${settings.stackLimits[i.id]}" aria-label="Stack limit for ${e(i.name)}"></label><label class="x01-run-check"><input type="checkbox" data-x01-confirm-stack="${e(i.id)}"${settings.confirmedStacks.includes(i.id) ? " checked" : ""}>I confirm this stack limit<span class="sr-only"> for ${e(i.name)}</span></label></div>`).join("")}<div><label>Items produced per print<input type="number" min="1" max="10" step="1" inputmode="numeric" data-x01-yield="${e(recipe.itemId)}" value="${settings.yields[recipe.itemId]}"></label><label class="x01-run-check"><input type="checkbox" data-x01-confirm-yield="${e(recipe.itemId)}"${settings.confirmedYields.includes(recipe.itemId) ? " checked" : ""}>I confirm the output yield</label></div></div></details>`;
}
export function runPlannerShell({ compact = false } = {}) {
  const d = defaultRunSettings(),
    mode = compact ? "compact" : "full";
  return `<section class="x01-run-planner" data-x01-planner="${mode}" aria-label="X01 printer run planner"><fieldset class="x01-run-bag"><legend>Bag capacity</legend><label>Secure slots<select data-x01-setting="secureSlots">${[2, 3, 4].map((n) => `<option value="${n}"${n === d.secureSlots ? " selected" : ""}>${n}</option>`).join("")}</select></label><label>Reserved secure<input type="number" min="0" max="4" step="1" inputmode="numeric" data-x01-setting="reservedSlots" value="0"></label><label>Free ordinary slots<input type="number" min="0" max="12" step="1" inputmode="numeric" data-x01-setting="workingSlots" value="2"></label><button type="button" data-x01-reset>Reset plan settings</button></fieldset><p class="x01-run-meta">Ingredients enter stacked. Each returned item uses one secure slot: maximum four. Ordinary slots are temporary workspace. Each item is a separate run.</p><p data-x01-notice role="status" aria-live="polite"></p><p data-x01-error role="alert" hidden></p>${compact ? "" : `<label class="x01-run-picker">Plan an item<select data-x01-picker>${plannerReference.recipes.map((r) => `<option value="${e(r.itemId)}">${e(r.name)}</option>`).join("")}</select></label><section class="x01-run-detail" data-x01-detail><div data-x01-detail-output></div><div data-x01-limits></div></section><h2>Maximum secured return · all ${plannerReference.recipes.length} recipes</h2>`}<div data-x01-cards>${renderRunCards(d, { compact })}</div><p class="x01-run-meta">Bag capacity only; no stash quantities are deducted. Excludes equipped extras, loot found en route and printer access requirements. Unconfirmed limits/yields are estimates.</p>${compact ? `<a href="${e(x01RunURL())}">Open packing plans and edit stack limits</a>` : `<p><a href="${e(featureURL(features.find((f) => f.id === "x01-printer")))}">X01 recipe and location reference</a> · <a href="${e(plannerReference.source.url)}" target="_blank" rel="noopener noreferrer">Recipe source ↗</a> · reported ${e(plannerReference.source.reviewedAt)}</p>`}</section>`;
}
