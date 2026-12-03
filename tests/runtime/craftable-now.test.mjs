import test from "node:test";
import assert from "node:assert/strict";
import { loadFixturePack } from "../helpers/catalog.mjs";
import { newProfile } from "../../src/domain/profile.mjs";
import { stockLimit } from "../../src/domain/profile.mjs";
import {
  craftableNow,
  jointCraftTrial,
} from "../../src/domain/craftable-now.mjs";
test("craftability distinguishes material stock from executable proof and never mutates the profile", () => {
  const p = loadFixturePack("demo-training"),
    profile = newProfile(p);
  profile.spoilers = true;
  for (const i of p.items) profile.inventory[i.id] = 100;
  const before = JSON.stringify(profile),
    rows = craftableNow(p, profile);
  assert(rows.length > 0);
  assert(
    rows.every(
      (r) => r.materialCount === null || Number.isSafeInteger(r.materialCount),
    ),
  );
  assert.equal(JSON.stringify(profile), before);
  const recipe = p.recipes.find((r) => r.output.quantity > 0),
    goals = [
      {
        intentId: crypto.randomUUID(),
        itemId: recipe.output.itemId,
        additionalQuantity: 1,
        selectedRecipeId: recipe.id,
        printerScope: "fob",
        priority: 0,
      },
    ];
  const trial = jointCraftTrial(p, profile, goals);
  assert.equal(trial.rows.length, 1);
  assert.equal(JSON.stringify(profile), before);
  assert.throws(
    () => jointCraftTrial(p, profile, Array(101).fill(goals[0])),
    /100/,
  );
  const x = jointCraftTrial(p, profile, [{ ...goals[0], printerScope: "x01" }]);
  assert.equal(x.rows[0].status, "blocked");
});
test("ordered joint trial cannot promise the same scarce ingredients twice", () => {
  const p = structuredClone(loadFixturePack("demo-training")),
    profile = newProfile(p);
  profile.spoilers = true;
  for (const i of p.items) profile.inventory[i.id] = 0;
  const recipe = p.recipes.find((r) =>
    r.inputs.some((i) => i.consumed === true),
  );
  assert(recipe);
  for (const input of recipe.inputs)
    profile.inventory[input.itemId] = input.quantity;
  const goals = [0, 1].map((priority) => ({
    intentId: crypto.randomUUID(),
    itemId: recipe.output.itemId,
    additionalQuantity: recipe.output.quantity,
    selectedRecipeId: recipe.id,
    printerScope: "fob",
    priority,
  }));
  const rows = jointCraftTrial(p, profile, goals).rows;
  assert.equal(rows.length, 2);
  assert(rows[1].missing.some((r) => r.quantity > 0));
});
test("confirmed quantities and repeated outputs obey the existing output stock cap", () => {
  const p = loadFixturePack("demo-training"),
    profile = newProfile(p);
  profile.spoilers = true;
  for (const i of p.items) profile.inventory[i.id] = 100;
  const recipe = p.recipes.find((r) => r.id === "demo:board-batch"),
    output = p.items.find((i) => i.id === recipe.output.itemId),
    limit = stockLimit(profile, output);
  profile.inventory[output.id] = limit - 2;
  profile.itemBlueprints = { [output.id]: true };
  const row = craftableNow(p, profile).find((r) => r.id === recipe.id);
  assert(row.materialCount > 2);
  assert.equal(row.executableCount, 2);
  const goals = [0, 1].map((priority) => ({
    intentId: crypto.randomUUID(),
    itemId: output.id,
    additionalQuantity: 2,
    selectedRecipeId: recipe.id,
    printerScope: "fob",
    priority,
  }));
  const result = jointCraftTrial(p, profile, goals);
  assert(result.rows[1].reasons.some((r) => r.includes("storage capacity")));
});

test("self-consuming recipes never become ready in the joint trial", () => {
  const p = structuredClone(loadFixturePack("demo-training")),
    profile = newProfile(p);
  profile.spoilers = true;
  for (const i of p.items) profile.inventory[i.id] = 100;
  const r = p.recipes.find((r) => r.id === "demo:board-batch");
  r.inputs = [{ itemId: r.output.itemId, quantity: 1, consumed: true }];
  profile.itemBlueprints = { [r.output.itemId]: true };
  const row = jointCraftTrial(p, profile, [
    {
      intentId: crypto.randomUUID(),
      itemId: r.output.itemId,
      additionalQuantity: 1,
      selectedRecipeId: r.id,
      printerScope: "fob",
      priority: 0,
    },
  ]).rows[0];
  assert.equal(row.status, "blocked");
  assert(row.reasons.some((x) => /cycle/i.test(x)));
});

test("retained-only, unknown quantities and invalid yield never invent a finite maximum", () => {
  const pack = structuredClone(loadFixturePack("demo-training")),
    profile = newProfile(pack);
  profile.spoilers = true;
  for (const item of pack.items) profile.inventory[item.id] = 100;
  const recipe = pack.recipes.find((r) => r.id === "demo:board-batch");
  recipe.inputs = recipe.inputs.map((input) => ({ ...input, consumed: false }));
  let row = craftableNow(pack, profile).find((r) => r.id === recipe.id);
  assert.equal(row.materialCount, null);
  assert.equal(row.executableCount, null);
  assert.equal(row.status, "unbounded");
  recipe.inputs[0].quantity = null;
  recipe.ingredientsKnown = false;
  row = craftableNow(pack, profile).find((r) => r.id === recipe.id);
  assert.equal(row.materialCount, null);
  assert.equal(row.executableCount, null);
  recipe.output.quantity = 0;
  row = craftableNow(pack, profile).find((r) => r.id === recipe.id);
  assert.equal(row.materialCount, null);
  assert(row.reasons.some((r) => /yield/i.test(r)));
  assert(!JSON.stringify(row).includes("Infinity"));
});
