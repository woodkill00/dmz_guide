import test from "node:test";
import assert from "node:assert/strict";
import {
  searchProgress,
  matchesProgress,
} from "../../src/domain/search-progress.mjs";
import { sourceHealth } from "../../src/domain/source-health.mjs";
test("125 private search qualifies local status without mutating a public record", () => {
  const row = { id: "weapon:rifle", recordId: "", type: "weapon" },
    snapshot = JSON.stringify(row),
    context = {
      packId: "p",
      catalogPackId: "p",
      acquisition: { weapons: [{ id: "rifle", name: "Synthetic rifle" }] },
      armory: { acquisition: { rifle: { manualExtractions: 2 } } },
    };
  const result = searchProgress(row, { pack: { id: "p" }, context });
  assert.equal(result.status, "manual-needed");
  assert(matchesProgress(result, "needed"));
  assert(!matchesProgress(result, "completed"));
  assert.equal(JSON.stringify(row), snapshot);
  const missionContext = {
    ...context,
    profile: { contentVersion: "1", completion: { mission: "unlocked" } },
  };
  assert.equal(
    searchProgress(
      { type: "mission", packId: "p", recordId: "mission" },
      {
        pack: { id: "p", contentVersion: "1", objectives: [{ id: "mission" }] },
        context: missionContext,
      },
    ).status,
    "remaining",
    "unlocked is not mission completion",
  );
  assert.equal(searchProgress(row, {}).status, "unknown");
  assert(matchesProgress(searchProgress(row, {}), "unknown"));
  context.armory.acquisition.rifle = { manual: false, manualExtractions: 3 };
  const complete = searchProgress(row, { pack: { id: "p" }, context });
  assert.equal(complete.status, "completed");
  assert(matchesProgress(complete, "completed"));
  assert(
    !matchesProgress(complete, "owned"),
    "extraction completion is not ownership",
  );
  const item = { type: "item", packId: "p", recordId: "bandage" },
    pack = { id: "p", contentVersion: "1", items: [{ id: "bandage" }] };
  context.profile = { contentVersion: "1", inventory: { bandage: 3 } };
  assert.equal(
    searchProgress(item, {
      pack,
      context,
      needs: new Map([["bandage", { missing: 2, partial: false }]]),
    }).status,
    "needed",
  );
  context.profile.contentVersion = "old";
  assert.equal(searchProgress(item, { pack, context }).status, "unknown");
});
test("125 source health distinguishes capture/review from unknown live checks and partial queues", () => {
  const report = sourceHealth(
    {
      id: "p",
      sources: [
        {
          id: "s",
          title: "Synthetic",
          reviewedAt: "2026-12-01",
          provenance: { captureDate: "2026-11-20" },
        },
      ],
    },
    { packId: "p", entries: [{}] },
    { queued: 500, complete: false },
  );
  assert.equal(report.complete, false);
  assert.equal(report.reviews, "1 recorded decisions");
  assert.equal(report.sources[0].capturedAt, "2026-11-20");
  assert.match(report.liveCheck, /No current/);
  assert.equal(sourceHealth({ id: "p" }, null).reviews, "unknown");
  assert.equal(
    sourceHealth({ id: "p" }, null, { error: true }).reviews,
    "unavailable",
  );
});
