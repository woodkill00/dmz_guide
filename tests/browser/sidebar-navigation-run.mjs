import { chromium, firefox, webkit } from "playwright";
import { startOwnedServer } from "../../scripts/server-readiness.mjs";
import { runSidebarTests } from "./sidebar-navigation.mjs";
const server = await startOwnedServer({ entrypoint: "scripts/serve-ui.mjs" });
let failure;
try {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await engine.launch();
    try {
      await runSidebarTests({ browser, base: server.base, name });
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
