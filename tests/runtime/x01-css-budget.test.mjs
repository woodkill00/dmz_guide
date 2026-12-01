import test from "node:test";
import assert from "node:assert/strict";
import { assertStylesheetBudgets } from "../../scripts/ui-layout-policy.mjs";

test("119 CSS admission keeps the historical cap and bounds only its exact new sheet", () => {
  const additions = { "src/ui/x01-run-planner.css": 7000 };
  const sheets = [
    { file: "src/ui/dashboard.css", bytes: 423763 },
    { file: "src/ui/x01-run-planner.css", bytes: 7000 },
  ];
  assert.deepEqual(assertStylesheetBudgets(sheets, 423763, additions), {
    historicalBytes: 423763,
    addedBytes: 7000,
    totalBytes: 430763,
  });
  assert.throws(
    () =>
      assertStylesheetBudgets(
        [{ ...sheets[0], bytes: 423764 }, sheets[1]],
        423763,
        additions,
      ),
    /historical/,
  );
  assert.throws(
    () =>
      assertStylesheetBudgets(
        [sheets[0], { ...sheets[1], bytes: 7001 }],
        423763,
        additions,
      ),
    /feature budget/,
  );
  assert.throws(
    () =>
      assertStylesheetBudgets(
        [sheets[0], { file: "src/ui/another-new.css", bytes: 1 }],
        423763,
        additions,
      ),
    /historical/,
  );
});
