import test from "node:test";
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
test("125 new shared CSS stays inside its declared feature budget", async () => {
  const budget = JSON.parse(
    await readFile("specs/125-sitewide-reliability/css-budget.json", "utf8"),
  );
  for (const row of budget.files) {
    assert.match(row.path, /^src\/ui\/[a-z0-9-]+\.css$/);
    assert.ok(
      (await stat(row.path)).size <= row.maxBytes,
      `${row.path} exceeds feature budget`,
    );
  }
});
