import { spawn } from "node:child_process";
import { startBrowserServer } from "./server.mjs";
const server = await startBrowserServer();
try {
  const code = await new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      ["tests/browser/reloaded-weapons.mjs", ...process.argv.slice(2)],
      {
        stdio: "inherit",
        windowsHide: true,
        env: { ...process.env, DMZ_SITE_URL: server.base },
      },
    );
    child.once("error", reject);
    child.once("exit", (code) => resolve(code ?? 1));
  });
  if (code) process.exitCode = code;
} finally {
  await server.stop();
}
