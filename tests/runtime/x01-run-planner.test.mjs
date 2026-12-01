import test from "node:test";
import assert from "node:assert/strict";
import {
  defaultRunSettings,
  validateRunSettings,
  planPrinterRun,
  plannerReference,
  editRunSetting,
} from "../../src/domain/x01-run-planner.mjs";
import {
  dashboardPreferences,
  dashboardSections,
} from "../../src/domain/dashboard.mjs";
import {
  renderRunCards,
  renderStackControls,
  runPlannerShell,
  x01RunURL,
} from "../../src/ui/x01-run-planner.mjs";
import { featureHub } from "../../src/ui/workspace-shell.mjs";

const vest = plannerReference.recipes.find(
  (r) => r.name === "3.5-Plate Armor Vest",
);
test("119 confirmed four-vest loadout accounts for entry, every craft and secured return", () => {
  const settings = defaultRunSettings(),
    before = structuredClone(settings);
  const plan = planPrinterRun(vest, settings);
  assert.equal(plan.quantity, 4);
  assert.equal(plan.crafts, 4);
  assert.deepEqual(
    plan.materials.map((m) => m.quantity),
    [4, 8, 20],
  );
  assert.deepEqual(
    plan.entry.map((s) => s.quantity),
    [4, 8, 10, 10],
  );
  assert.deepEqual(
    plan.exit.map((s) => s.quantity),
    [1, 1, 1, 1],
  );
  assert.deepEqual(
    plan.steps.map((s) => s.totalSlots),
    [4, 5, 5, 6, 4],
  );
  assert.equal(plan.temporarySlots, 2);
  assert.equal(plan.estimated, false);
  assert.deepEqual(settings, before);
});
test("119 secure entry is separate from working capacity and reserved slots", () => {
  for (const [secureSlots, workingSlots, reservedSlots, expected] of [
    [2, 12, 0, 0],
    [3, 1, 0, 2],
    [3, 0, 0, 1],
    [4, 0, 0, 2],
    [4, 2, 1, 2],
    [4, 12, 4, 0],
  ]) {
    const plan = planPrinterRun(vest, {
      ...defaultRunSettings(),
      secureSlots,
      workingSlots,
      reservedSlots,
    });
    assert.equal(
      plan.quantity,
      expected,
      JSON.stringify({ secureSlots, workingSlots, reservedSlots }),
    );
    assert(plan.entry.length <= secureSlots - reservedSlots);
    assert(plan.exit.length <= secureSlots - reservedSlots);
    assert(
      plan.steps.every(
        (s) => s.totalSlots <= secureSlots - reservedSlots + workingSlots,
      ),
    );
  }
});
test("119 per-item limits and assumptions apply independently to each recipe", () => {
  const settings = defaultRunSettings();
  settings.stackLimits[vest.materials[0].itemId] = 1;
  assert.equal(planPrinterRun(vest, settings).quantity, 2);
  const material = plannerReference.recipes.find(
    (r) => r.name === "Military Composites",
  );
  const plan = planPrinterRun(material, defaultRunSettings());
  assert.equal(plan.crafts, 4);
  assert.equal(plan.quantity, 4);
  assert.equal(plan.exit.length, 4);
  assert.equal(plan.estimated, true);
  settings.yields[material.itemId] = 10;
  const batch = planPrinterRun(material, settings);
  assert.equal(batch.crafts, 0);
  assert.equal(batch.quantity, 0);
  assert.equal(batch.exit.length, 0);
  assert.equal(plannerReference.recipes.length, 9);
});
test("119 settings reject bad numeric and identity data instead of pretending capacity", () => {
  const defaults = defaultRunSettings();
  for (const mutate of [
    (v) => (v.secureSlots = 5),
    (v) => (v.workingSlots = -1),
    (v) => (v.reservedSlots = 5),
    (v) => (v.secureSlots = NaN),
    (v) => (v.extra = true),
    (v) => (v.stackLimits[vest.itemId] = 0),
    (v) => (v.stackLimits[vest.itemId] = 1.5),
    (v) => (v.yields[vest.itemId] = Infinity),
    (v) => (v.stackLimits["unknown"] = 10),
    (v) => v.confirmedStacks.push(vest.itemId),
  ]) {
    const value = structuredClone(defaults);
    mutate(value);
    assert.throws(() => validateRunSettings(value));
  }
  assert.throws(() =>
    planPrinterRun(
      { ...vest, materials: [{ ...vest.materials[0], quantity: 0 }] },
      defaults,
    ),
  );
  assert.throws(() => planPrinterRun({ ...vest, itemId: "unknown" }, defaults));
});
test("119 changing confirmed values clears evidence and reset restores the reported example", () => {
  const edited = editRunSetting(
    defaultRunSettings(),
    "stack",
    vest.materials[0].itemId,
    1,
  );
  assert(!edited.confirmedStacks.includes(vest.materials[0].itemId));
  assert.equal(planPrinterRun(vest, edited).estimated, true);
  edited.confirmedStacks.push(vest.materials[0].itemId);
  assert.equal(planPrinterRun(vest, edited).ownerReported, false);
  assert.equal(planPrinterRun(vest, edited).estimated, false);
  const output = editRunSetting(defaultRunSettings(), "yield", vest.itemId, 2);
  assert(!output.confirmedYields.includes(vest.itemId));
  assert.equal(planPrinterRun(vest, defaultRunSettings()).ownerReported, true);
});
test("119 migrates old dashboard order/collapse without changing the supplied object", () => {
  const order = [
    "recipes",
    "weapons",
    "orders",
    "upgrades",
    "needed",
    "builds",
  ];
  const legacy = {
    version: 1,
    catalogId: "official:mw4-dmz-starter",
    order,
    collapsed: { weapons: true, builds: true },
  };
  const before = structuredClone(legacy),
    next = dashboardPreferences(legacy);
  assert.deepEqual(next.order, [...order, "x01"]);
  assert.deepEqual(next.collapsed, legacy.collapsed);
  assert.deepEqual(legacy, before);
  assert.equal(dashboardSections.length, 7);
  assert.deepEqual(dashboardPreferences(next), next);
});
test("119 shared cards cover all recipes and link to the registered dedicated page", () => {
  assert.equal(featureHub("x01-printer-run"), "DMZ FOB");
  const html = renderRunCards(defaultRunSettings(), { compact: true });
  assert.equal((html.match(/data-x01-card=/g) || []).length, 9);
  assert(html.includes(x01RunURL(vest.itemId)));
  assert.match(html, /Estimate/);
  assert.match(html, /Player-reported limits/);
  assert.match(runPlannerShell(), /data-x01-setting="workingSlots"/);
});

test("119 returned items never exceed free secure slots despite saved stack/yield overrides", () => {
  for (const recipe of plannerReference.recipes)
    for (const secureSlots of [2, 3, 4])
      for (let reservedSlots = 0; reservedSlots <= secureSlots; reservedSlots++)
        for (const yieldCount of [1, 2, 3, 4, 5, 10]) {
          const settings = defaultRunSettings();
          Object.assign(settings, {
            secureSlots,
            reservedSlots,
            workingSlots: 12,
          });
          settings.stackLimits[recipe.itemId] = 10;
          settings.yields[recipe.itemId] = yieldCount;
          const plan = planPrinterRun(recipe, settings);
          assert(plan.quantity <= secureSlots - reservedSlots, recipe.name);
          assert(plan.endpointQuantity <= secureSlots - reservedSlots);
          assert.equal(plan.exit.length, plan.quantity);
          assert(plan.exit.every((slot) => slot.quantity === 1));
        }
});

test("119 output stack overrides remain compatible but have no control or evidence requirement", () => {
  const recipe = plannerReference.recipes.find(
    (r) => r.name === "Military Composites",
  );
  const settings = defaultRunSettings();
  settings.stackLimits[recipe.itemId] = 10;
  settings.confirmedStacks = recipe.materials.map((m) => m.itemId);
  settings.confirmedYields = [recipe.itemId];
  assert.equal(planPrinterRun(recipe, settings).estimated, false);
  assert.equal(planPrinterRun(recipe, settings).quantity, 4);
  const html = renderStackControls(recipe, settings);
  assert(!html.includes('data-x01-stack="' + recipe.itemId + '"'));
  assert(!html.includes('data-x01-confirm-stack="' + recipe.itemId + '"'));
  assert(html.includes('data-x01-yield="' + recipe.itemId + '"'));
});

test("119 both card variants expose incoming ingredients without opening a plan", () => {
  for (const compact of [true, false]) {
    const settings = defaultRunSettings();
    const card = (s) =>
      renderRunCards(s, { compact })
        .split('data-x01-card="' + vest.itemId + '"')[1]
        .split("</article>")[0];
    assert(card(settings).includes("data-x01-card-materials"));
    for (const [m, qty] of vest.materials.map((m, i) => [m, [4, 8, 20][i]])) {
      assert(card(settings).includes(m.name));
      assert(
        card(settings).includes(
          'data-x01-card-needed="' + m.itemId + '">' + qty + "</strong>",
        ),
      );
      assert(card(settings).includes('data-inventory-icon="' + m.itemId + '"'));
    }
    settings.secureSlots = 3;
    for (const [m, qty] of vest.materials.map((m, i) => [m, [2, 4, 10][i]]))
      assert(
        card(settings).includes(
          'data-x01-card-needed="' + m.itemId + '">' + qty + "</strong>",
        ),
      );
    settings.reservedSlots = 3;
    assert(card(settings).includes("No loadout fits"));
    assert(!card(settings).includes("data-x01-card-needed"));
  }
});
