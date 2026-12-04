import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
test("fresh checkout shared rules exclude private local files without machine exclusions", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "dmz-private-ignore-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const git = (...args) =>
    execFileSync("git", args, {
      cwd: root,
      windowsHide: true,
      encoding: "utf8",
    });
  git("init", "--quiet");
  await writeFile(join(root, ".gitignore"), await readFile(".gitignore"));
  await mkdir(join(root, ".local", "private-backups"), { recursive: true });
  await writeFile(
    join(root, ".local", "private-backups", "synthetic.json"),
    '{"fixture":true}',
  );
  await writeFile(join(root, "public.txt"), "synthetic public source");
  git("add", ".");
  assert.deepEqual(
    git("diff", "--cached", "--name-only").trim().split(/\r?\n/).sort(),
    [".gitignore", "public.txt"],
  );
  assert.match(
    git("check-ignore", "-v", ".local/private-backups/synthetic.json"),
    /\.gitignore:/,
  );
});
