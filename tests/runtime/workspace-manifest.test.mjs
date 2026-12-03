import test from "node:test";
import assert from "node:assert/strict";
import {
  createWorkspaceManifest,
  inspectWorkspaceManifest,
} from "../../src/domain/workspace-manifest.mjs";
import { newProfile } from "../../src/domain/profile.mjs";
import { loadFixturePack } from "../helpers/catalog.mjs";
import { newReferenceState } from "../../src/domain/field-reference-state.mjs";

const profile = () => newProfile(loadFixturePack("official-starter"));

test("explicit profile export round-trips with digest and named omissions", async () => {
  const bundle = await createWorkspaceManifest([
    { name: "profile.json", text: JSON.stringify(profile()) },
  ]);
  const preview = await inspectWorkspaceManifest(bundle);
  assert.equal(preview.modules[0].id, "profile");
  assert.equal(preview.modules[0].restore, "/settings/");
  assert(preview.omitted.includes("map"));
  assert(preview.omitted.includes("armory"));
  const changed = structuredClone(bundle);
  changed.modules[0].text = changed.modules[0].text.replace(
    "official:mw4-dmz-starter",
    "other:pack",
  );
  await assert.rejects(inspectWorkspaceManifest(changed), /digest or type/);
  await assert.rejects(
    createWorkspaceManifest([{ name: "bad.json", text: "{}" }]),
    /Unsupported/,
  );
  await assert.rejects(
    createWorkspaceManifest([
      { name: "first.json", text: JSON.stringify(profile()) },
      { name: "second.json", text: JSON.stringify(profile()) },
    ]),
    /only one/,
  );
  await assert.rejects(
    inspectWorkspaceManifest({ ...bundle, version: 0 }),
    /Unsupported/,
  );
  await assert.rejects(
    inspectWorkspaceManifest({ ...bundle, omitted: [] }),
    /omission/,
  );
});

test("named run-plan backup points to its guarded restore page", async () => {
  const bundle = await createWorkspaceManifest([
    {
      name: "run-plans.json",
      text: JSON.stringify({ kind: "dmz-run-plans", version: 1 }),
    },
  ]);
  const preview = await inspectWorkspaceManifest(bundle);
  assert.equal(preview.modules[0].restore, "/run-plan/");
});
test("eighth reference module is bounded and old omission lists remain readable", async () => {
  const reference = newReferenceState({
    catalogId: "dmz:field-reference",
    packId: "official:mw4-dmz-starter",
    rulesetVersion: "unknown",
  });
  const values = [
    profile(),
    { kind: "dmz-field-backup", version: 1 },
    { version: 1, pageSet: "hajin-launch", entries: [] },
    { kind: "dmz-run-plans", version: 1 },
    { kind: "dmz-private-map-workspace", schemaVersion: 1 },
    { version: 1, entries: [] },
    { format: "dmz-armory-backup", version: 1 },
    reference,
  ];
  const files = values.map((v, i) => ({
      name: `synthetic-${i}.json`,
      text: JSON.stringify(v),
    })),
    bundle = await createWorkspaceManifest(files),
    preview = await inspectWorkspaceManifest(bundle);
  assert.equal(preview.modules.length, 8);
  assert.equal(
    preview.modules.find((r) => r.id === "reference").restore,
    "/traits/builds/#reference-backups",
  );
  await assert.rejects(createWorkspaceManifest([...files, files[0]]), /eight/);
  const old = await createWorkspaceManifest(files.slice(0, 1));
  old.omitted = old.omitted.filter((id) => id !== "reference");
  assert((await inspectWorkspaceManifest(old)).omitted.includes("reference"));
  const invalid = { ...reference, inventory: {} };
  await assert.rejects(
    createWorkspaceManifest([
      { name: "invalid.json", text: JSON.stringify(invalid) },
    ]),
    /fields/,
  );
});
