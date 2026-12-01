import { chromium, firefox, webkit } from "playwright";
import { startBrowserServer } from "./server.mjs";
import { runX01RunTests } from "./x01-run-planner.mjs";
const server = await startBrowserServer();
let failure;
try {
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
    const browser = await engine.launch();
    try {
      await runX01RunTests({ browser, base: server.base, name });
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
