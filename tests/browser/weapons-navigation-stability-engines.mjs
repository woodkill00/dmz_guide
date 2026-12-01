import { spawnSync } from "node:child_process";
for (const engine of ["chromium", "firefox", "webkit"]) {
  for (const width of [1440, 390]) {
    const result = spawnSync(
      process.execPath,
      [
        "tests/browser/weapons-navigation-stability-run.mjs",
        `--engine=${engine}`,
        `--width=${width}`,
      ],
      { stdio: "inherit", windowsHide: true },
    );
    if (result.error) throw result.error;
    if (result.status !== 0) {
      process.exitCode = result.status || 1;
      process.exit();
    }
  }
}
