import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("125 Windows runtime isolation retains every test and strict existing job budget", async () => {
  const quality = await readFile(".github/workflows/quality.yml", "utf8");
  const core = quality
    .split("  runtime-core:")[1]
    .split("  field-reference-acceptance:")[0];
  assert.match(core, /if: runner.os != 'Windows'\n        run: npm test/);
  assert.match(
    core,
    /if: runner.os == 'Windows'\n        run: node --test --test-concurrency=1 tests\/runtime\/\*\.test\.mjs/,
  );
  assert.match(core, /timeout-minutes: 45/);
  assert.match(core, /node-version: "22.x"/);
  assert(!core.includes("continue-on-error"));
});
test("125 engine shards keep all suites, fail-closed aggregate and immutable actions", async () => {
  const quality = await readFile(".github/workflows/quality.yml", "utf8");
  const shard = quality.slice(quality.indexOf("  browser-engine-shards:"));
  assert.match(shard, /engine: \[firefox, webkit\]/);
  assert.match(shard, /fail-fast: false/);
  for (const cmd of [
    "measured-scale-runner.mjs",
    "contributor-workflows.mjs",
    "npm run test:engines",
    "npm run test:studio",
  ])
    assert(
      shard
        .split("\n")
        .some(
          (line) =>
            line.includes(cmd) &&
            line.includes("--engine=${{ matrix.engine }}"),
        ),
      cmd + " retains shard invocation",
    );
  assert.match(
    quality,
    /browser-engines:[\s\S]*?needs: \[browser-engine-shards\][\s\S]*?if: always\(\)/,
  );
  assert.match(quality, /ENGINE_RESULT !== 'success'/);
  for (const name of ["quality", "local-map", "focus-diagnostics"]) {
    const yaml = await readFile(`.github/workflows/${name}.yml`, "utf8");
    assert.match(
      yaml,
      /concurrency:[\s\S]*?github.workflow[\s\S]*?github.ref[\s\S]*?cancel-in-progress: true/,
    );
    assert.match(yaml, /cache: npm/);
    assert.match(yaml, /tools\/hajin-map\/package-lock.json/);
    for (const match of yaml.matchAll(/uses: ([^\s]+)/g))
      assert.match(match[1], /@[a-f0-9]{40}$/);
  }
  assert(!/continue-on-error: true/.test(quality));
  assert.match(quality, /npm run test:reliability125/);
  assert.match(quality, /node tests\/browser\/dom125-run.mjs/);
  const pkg = JSON.parse(await readFile("package.json", "utf8"));
  for (const script of [
    "reliability125-store",
    "reliability125-source",
    "reliability125-run",
  ])
    assert(pkg.scripts["test:reliability125"].includes(script + ".mjs"));
});
