import { chromium, firefox, webkit } from "playwright";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";
import { runWeaponsDirectoryTests } from "./weapons-directory.mjs";
import { runUnifiedWeaponsTests } from "./unified-weapons.mjs";
import { runArmoryTests } from "./armory.mjs";
const server = await startOwnedServer({});
let failure;
try {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await engine.launch();
    try {
      await runWeaponsDirectoryTests({ browser, base: server.base, name });
      if (name === "chromium") {
        await runUnifiedWeaponsTests({ browser, base: server.base, name });
        await runArmoryTests({ browser, base: server.base });
      }
      server.assertAlive();
    } finally {
      await browser.close();
    }
  }
} catch (error) {
  failure = error;
  throw error;
} finally {
  await server.stop(failure);
}
