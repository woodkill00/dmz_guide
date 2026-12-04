import assert from "node:assert/strict";

export async function runCancelledCatalogTests({ browser, base }) {
  for (const directory of [false, true]) {
    const context = await browser.newContext();
    try {
      await context.addInitScript(
        ({ directory }) => {
          const original = window.fetch;
          let schemaSignal, resolveManifest;
          const manifestDecoded = new Promise(
            (resolve) => (resolveManifest = resolve),
          );
          window.__lateCatalogReads = [];
          window.fetch = async (url, options) => {
            const path = new URL(url, location.href).pathname;
            if (window.__schemaDeparted && options?.signal === schemaSignal)
              window.__lateCatalogReads.push(path);
            const response = await original(url, options);
            if (path === "/assets/schemas/pack.schema.json") {
              schemaSignal = options?.signal;
              const decode = response.json.bind(response);
              response.json = async () => {
                const value = await decode();
                if (directory) await manifestDecoded;
                window.__schemaDeparted = true;
                window.dispatchEvent(
                  new PageTransitionEvent("pagehide", { persisted: true }),
                );
                return value;
              };
            } else if (directory && path === "/assets/content/manifest.json") {
              const decode = response.text.bind(response);
              response.text = async () => {
                const value = await decode();
                resolveManifest();
                return value;
              };
            }
            return response;
          };
        },
        { directory },
      );
      const page = await context.newPage();
      await page.goto(
        base +
          (directory ? "/track/items/" : "/inventory/") +
          "?pack=official%3Amw4-dmz-starter",
      );
      await page.waitForFunction(() => window.__schemaDeparted === true);
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      assert.deepEqual(
        await page.evaluate(() => window.__lateCatalogReads),
        [],
        "schema completion after departure cannot start another owned catalog fetch",
      );
    } finally {
      await context.close();
    }
  }
}
