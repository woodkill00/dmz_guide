import { readFile, writeFile, mkdir, unlink } from "node:fs/promises";
import { resolve, relative, sep, isAbsolute } from "node:path";
import { withRepositorySnapshot } from "../author-store.mjs";
import { policyItem, readItemImportPolicy } from "./item-import-policy.mjs";
import { createHash } from "node:crypto";
import { assertSafePath, catalogJSON } from "../catalog.mjs";
export async function applyTcnoChanges(root, changes, options = {}) {
  return withRepositorySnapshot({ root }, () =>
    applyLocked(root, changes, options),
  );
}
async function applyLocked(root, changes, { writer = writeFile } = {}) {
  if (changes.length > 600) throw Error("Import change limit");
  const prepared = [];
  let policySnapshot;
  for (const change of changes) {
    const path = resolve(change.file),
      rel = relative(root, path);
    if (
      !rel ||
      isAbsolute(rel) ||
      rel.startsWith(".." + sep) ||
      rel === ".." ||
      resolve(root, rel) !== path
    )
      throw Error("Import path outside workspace");
    await assertSafePath(root, rel.replaceAll("\\", "/"), { optional: true });
    let before = null;
    try {
      before = await readFile(path);
    } catch (e) {
      if (e.code !== "ENOENT") throw e;
    }
    let after = Buffer.from(change.text);
    if (
      change.expectedBefore !== undefined &&
      change.expectedBefore !==
        (before ? createHash("sha256").update(before).digest("hex") : null)
    )
      throw Error("Import target fingerprint changed; review again");
    if (
      before &&
      /^content\/catalog\/[^/]+\/items\//.test(rel.replaceAll("\\", "/"))
    ) {
      if (
        change.expectedBefore !==
        createHash("sha256").update(before).digest("hex")
      )
        throw Error(
          "Item changed or missing expected fingerprint; review again",
        );
      const old = JSON.parse(before),
        next = JSON.parse(after);
      policySnapshot ||= await readItemImportPolicy(root);
      after = Buffer.from(
        JSON.stringify(
          await policyItem(
            root,
            rel.replaceAll("\\", "/"),
            old,
            next,
            policySnapshot,
          ),
          null,
          2,
        ) + "\n",
      );
    }
    if (
      rel.replaceAll("\\", "/").startsWith("content/catalog/") &&
      rel.endsWith(".json")
    )
      after = Buffer.from(catalogJSON(JSON.parse(after)));
    if (after.length > 2_000_000) throw Error("Import record limit");
    if (before?.equals(after)) continue;
    prepared.push({ file: path, relative: rel, before, after });
  }
  if (!prepared.length) return { changed: 0 };
  const backup = resolve(
    root,
    ".local/tcno-import-backups",
    Date.now() + "-" + Math.random().toString(16).slice(2),
  );
  await assertSafePath(root, relative(root, backup).replaceAll("\\", "/"), {
    optional: true,
    directory: true,
  });
  await mkdir(backup, { recursive: true });
  await writeFile(
    resolve(backup, "before.json"),
    JSON.stringify(
      prepared.map((p) => ({
        path: p.relative,
        before: p.before?.toString("base64") ?? null,
      })),
      null,
      2,
    ),
  );
  const attempted = [];
  try {
    for (const entry of prepared) {
      await assertSafePath(root, entry.relative.replaceAll("\\", "/"), {
        optional: true,
      });
      attempted.push(entry);
      await writer(entry.file, entry.after);
    }
    await writeFile(resolve(backup, "state.txt"), "complete\n");
  } catch (error) {
    const failed = [];
    for (const entry of attempted.reverse())
      try {
        if (entry.before === null)
          await unlink(entry.file).catch((e) => {
            if (e.code !== "ENOENT") throw e;
          });
        else await writeFile(entry.file, entry.before);
      } catch (e) {
        failed.push(e.message);
      }
    await writeFile(
      resolve(backup, "state.txt"),
      failed.length
        ? "recovery-required\n" + failed.join("\n")
        : "rolled-back\n",
    );
    throw new Error(
      `Import failed; ${failed.length ? "manual recovery required" : "previous files restored"}. Backup: ${backup}`,
      { cause: error },
    );
  }
  return { changed: prepared.length, backup };
}
