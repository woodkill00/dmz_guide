// Fixed owner-local registration and existing source-update transaction. No browser progress writes.
import { fileURLToPath } from "node:url";
import { resolve, join, dirname } from "node:path";
import { mkdir, open, rename, unlink } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { SourceUpdates } from "../server/source-update-service.mjs";
import { collectSource } from "../server/source-collectors.mjs";
import { readBounded, safePath } from "../server/dmzhub-plugin.mjs";
import { reviewedProofPath } from "../server/dmzhub-hajin.mjs";
import {
  reviewedDomain,
  domainVersion,
} from "../src/map/dmzhub-registration.mjs";
import { digest } from "../server/source-contract.mjs";
const root = fileURLToPath(new URL("../", import.meta.url));
async function optional(file, limit) {
  try {
    return await readBounded(file, limit);
  } catch (e) {
    if (e.code === "ENOENT") return null;
    throw e;
  }
}
async function replaceBound(file, bytes, expected) {
  await safePath(dirname(file));
  await mkdir(dirname(file), { recursive: true });
  await safePath(dirname(file));
  const temp = join(dirname(file), `.dmzhub-${randomUUID()}.tmp`);
  try {
    const h = await open(temp, "wx");
    try {
      await h.writeFile(bytes);
      await h.sync();
    } finally {
      await h.close();
    }
    const current = await optional(file, 4000000);
    if ((current ? digest(current) : null) !== expected)
      throw Error("Local configuration changed; no replacement made.");
    await safePath(file, true);
    await rename(temp, file);
  } finally {
    await unlink(temp).catch(() => {});
  }
}
export async function installDMZHub({
  mapRoot = root,
  activate = false,
  collect = collectSource,
} = {}) {
  const proof = await readBounded(reviewedProofPath, 600000),
    domain = reviewedDomain(proof.toString()),
    authFile = join(
      mapRoot,
      "public/maps/hajin/update-authorization.local.json",
    ),
    oldAuth = await readBounded(authFile, 256 * 1024),
    auth = JSON.parse(oldAuth),
    registrationFile = join(
      mapRoot,
      "public/maps/hajin/providers/dmzhub/registration.local.json",
    ),
    prior = await optional(registrationFile, 1024 * 1024);
  if (
    auth.version !== 1 ||
    !Array.isArray(auth.authorizedSources) ||
    auth.authorizedSources.some(
      (id) =>
        ![
          "official",
          "codmunity",
          "wzstats",
          "codcentral",
          "mapgenie",
          "dmzhub",
        ].includes(id),
    )
  )
    throw Error("Existing owner source authorization invalid.");
  const backup = join(
    resolve(mapRoot, "../.."),
    ".local/dmzhub117/activation-backups",
    randomUUID(),
  );
  await safePath(backup);
  await mkdir(backup, { recursive: true });
  await replaceBound(join(backup, "authorization.json"), oldAuth, null);
  const pointerFile = join(
      mapRoot,
      "public/maps/hajin/current-captures.local.json",
    ),
    pointer = await optional(pointerFile, 32768);
  if (pointer)
    await replaceBound(join(backup, "current-captures.json"), pointer, null);
  const registration =
    prior && JSON.parse(prior).proof === proof.toString()
      ? prior
      : Buffer.from(
          JSON.stringify({
            version: domainVersion,
            proof: proof.toString(),
            reviewedBy:
              "Feature117 independent domain review; owner-authorized local integration",
            reviewedAt: new Date().toISOString(),
          }),
        );
  if (!prior || digest(prior) !== digest(registration))
    await replaceBound(
      registrationFile,
      registration,
      prior ? digest(prior) : null,
    );
  const nextAuth = Buffer.from(
    JSON.stringify({
      ...auth,
      authorizedSources: [...new Set([...auth.authorizedSources, "dmzhub"])],
      dmzhub: { registrationDigest: digest(registration) },
    }),
  );
  await replaceBound(authFile, nextAuth, digest(oldAuth));
  const updates = new SourceUpdates(mapRoot, {
    enabled: true,
    collect: async (id, options) => {
      if (id !== "dmzhub")
        throw Error(
          "Outside this DMZHub-only check; existing provider retained.",
        );
      return collect(id, options);
    },
  });
  try {
    const job = await updates.prepare();
    await updates.jobs.get(job.id).work;
    const ready = await updates.get(job.id),
      outcome = ready.outcomes.find((o) => o.id === "dmzhub");
    if (!["updated", "unchanged"].includes(outcome?.status))
      throw Error(outcome?.message ?? "DMZHub capture was not ready.");
    if (activate) {
      await updates.reserve(job.id);
      await updates.activate(job.id);
    }
    return {
      jobId: job.id,
      activated: activate,
      status: outcome.status,
      diff: outcome.diff,
      backup,
      registration: {
        method: domainVersion,
        rms: domain.rms,
        maxError: domain.maxError,
      },
      descriptor: outcome.descriptor,
    };
  } finally {
    updates.dispose();
  }
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const args = process.argv.slice(2);
  if (args.some((a) => a !== "--activate") || args.length > 1)
    throw Error(
      "Use no argument for preview, or --activate for explicit owner-local activation.",
    );
  installDMZHub({ activate: args.includes("--activate") })
    .then((result) => console.log(JSON.stringify(result, null, 2)))
    .catch((error) => {
      console.error(
        `DMZHub integration stopped: ${error.message}. Existing capture heads and browser progress are retained.`,
      );
      process.exitCode = 1;
    });
}
