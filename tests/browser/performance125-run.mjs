import { startOwnedServer } from "../../scripts/server-readiness.mjs";
import { spawn } from "node:child_process";
const server = await startOwnedServer({ entrypoint: "scripts/serve-ui.mjs" });
try {
  for (const script of [
    "tests/browser/usability109-sweep.mjs",
    "tests/browser/usability109-performance.mjs",
  ]) {
    await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [script], {
        stdio: "inherit",
        windowsHide: true,
        env: {
          ...process.env,
          DMZ_SITE_URL: server.base,
          DMZ_FIXED_MAP_FIXTURE: "1",
          UI_SWEEP_TAG: "verified",
        },
      });
      child.once("error", reject);
      child.once("exit", (code) =>
        code === 0 ? resolve() : reject(Error(script + " failed: " + code)),
      );
    });
  }
} finally {
  await server.stop();
}
