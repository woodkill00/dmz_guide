import test from "node:test";
import assert from "node:assert/strict";
import {
  selectBrowserEngines,
  selectFeatureEngines,
} from "../browser/engine-selection.mjs";
test("125 engine shards preserve old defaults/aggregate and reject empty or conflicting selectors", () => {
  assert.deepEqual(selectFeatureEngines("chromium"), ["chromium"]);
  assert.deepEqual(selectFeatureEngines("firefox"), ["firefox"]);
  assert.throws(() => selectFeatureEngines(""));
  assert.throws(() => selectFeatureEngines("invalid"));
  assert.deepEqual(selectBrowserEngines([], ["chrome"]), ["chrome"]);
  assert.deepEqual(selectBrowserEngines([], ["firefox", "webkit"]), [
    "firefox",
    "webkit",
  ]);
  assert.deepEqual(selectBrowserEngines(["--engines"]), ["firefox", "webkit"]);
  assert.deepEqual(selectBrowserEngines(["--engine=webkit"]), ["webkit"]);
  for (const args of [
    ["--engine=nope"],
    ["--engine="],
    ["--engines", "--engine=firefox"],
    ["--bad"],
    ["--engine=firefox", "--engine=webkit"],
  ])
    assert.throws(() => selectBrowserEngines(args), /Usage/);
});
