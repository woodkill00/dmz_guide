// Anonymous synthetic fixtures only; never reads owner browser profiles or provider data.
import { createServer } from "vite";
import { chromium, firefox, webkit } from "playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
const server = await createServer({
  define: {
    "import.meta.env.VITE_LOCAL_PROVIDER_SNAPSHOTS": JSON.stringify("0"),
  },
  server: { host: "127.0.0.1", port: 0, hmr: false },
});
await server.listen();
await mkdir("../../test-results/reliability125", { recursive: true });
const origin = server.resolvedUrls.local[0];
try {
  if(process.env.DMZ_TEST_ENGINE&&!['chromium','firefox','webkit'].includes(process.env.DMZ_TEST_ENGINE))throw Error('Invalid feature125 engine');
  for (const [name, engine] of Object.entries({ chromium, firefox, webkit }).filter(([name])=>!process.env.DMZ_TEST_ENGINE||process.env.DMZ_TEST_ENGINE===name)) {
    const browser = await engine.launch();
    try {
      const context = await browser.newContext({
          viewport: { width: 1440, height: 1000 },
        }),
        page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(origin + "help.html");
      const png = Buffer.from(
        await page.evaluate(() => {
          const c = document.createElement("canvas");
          c.width = c.height = 2;
          c.getContext("2d").fillRect(0, 0, 2, 2);
          return c.toDataURL().split(",")[1];
        }),
        "base64",
      );
      const fixture = {
        schemaVersion: 1,
        sourcePage:
          "https://www.callofduty.com/guides/modernwarfare4/dmz-maps/hajin",
        capturedAt: "2026-11-04T00:00:00Z",
        categories: [
          {
            id: "safe",
            name: "Safes",
            group: "Synthetic loot",
            icon: "/maps/hajin/official/icons/safe.png",
          },
          {
            id: "spawn",
            name: "Spawn Point",
            group: "Synthetic starts",
            icon: "/maps/hajin/official/icons/spawn.png",
          },
        ],
        records: Array.from({ length: 141 }, (_, i) => ({
          id: "s" + i,
          name: "Synthetic safe " + String(i).padStart(3, "0"),
          category: "safe",
          mapId: "hajin",
          coordinateSpaceVersion: "hajin-official-v1-4096",
          x: (100 + (i % 12) * 300) / 4096,
          y: (100 + Math.floor(i / 12) * 300) / 4096,
          notes: "Synthetic fixture, not a game location.",
        })),
      };
      fixture.records.push({
        id: "start",
        name: "Synthetic spawn",
        category: "spawn",
        mapId: "hajin",
        coordinateSpaceVersion: "hajin-official-v1-4096",
        x: 0.5,
        y: 0.5,
        notes: "Synthetic fixture.",
      });
      await context.route("**/maps/hajin/**", (route) => {
        const path = new URL(route.request().url()).pathname;
        if (path.endsWith("/official/markers.json"))
          return route.fulfill({ json: fixture });
        if (/\.(png|webp)$/.test(path))
          return route.fulfill({ body: png, contentType: "image/png" });
        return route.fulfill({
          status: 404,
          body: "Synthetic missing optional data",
        });
      });
      await page.goto(origin + "safes.html");
      await page.waitForFunction(
        () => document.querySelector("#safe-choices")?.disabled === false,
      );
      const rows = page.locator("#safe-list [data-candidate-key]"),
        range = page.locator("[data-candidate-range]");
      assert.equal(await rows.count(), 40);
      assert.match(await range.innerText(), /1–40 of 141/);
      // An unrelated selection repaint must retain the focused row, checkbox and handlers.
      const first = rows.first().locator("input[type=checkbox]");
      await first.uncheck();
      await first.check();
      await first.evaluate((node) => {
        window.__candidateCheckbox = node;
      });
      await first.uncheck();
      assert.equal(
        await first.evaluate((node) => node === window.__candidateCheckbox),
        true,
      );
      await page.locator("[data-candidate-page=next]").click();
      assert.match(await range.innerText(), /41–80 of 141/);
      await page.locator("[data-candidate-page=next]").click();
      await page.locator("[data-candidate-page=next]").click();
      assert.equal(await rows.count(), 21);
      assert.match(await range.innerText(), /121–141 of 141/);
      assert.equal(
        await range.evaluate((node) => document.activeElement === node),
        true,
        "disabled Next returns focus to range",
      );
      await page.locator("#safe-search").fill("Synthetic safe 140");
      assert.equal(await rows.count(), 1);
      assert.match(await range.innerText(), /1–1 of 1/);
      await page.locator("#safe-search").fill("");
      assert.equal(await rows.count(), 40);
      assert.match(await range.innerText(), /1–40 of 141/);
      await page.locator("[data-candidate-page=next]").click();
      assert.match(await range.innerText(), /41–80 of 141/);
      // Exercise explicit controller disposal without application or storage side effects.
      const lifecycle = await page.evaluate(async () => {
        const { mountCandidateList } = await import(
          "/src/safe-run/candidate-list.ts"
        );
        const host = document.createElement("div");
        document.body.append(host);
        let builds = 0;
        const list = mountCandidateList(host, {
          size: 2,
          buildRow: (r) => {
            builds++;
            const row = document.createElement("div");
            row.textContent = r.key;
            return row;
          },
          updateRow: () => {},
        });
        const records = Array.from({ length: 5 }, (_, i) => ({
          key: String(i),
        }));
        list.show(records, "");
        const next = host.querySelector("[data-candidate-page=next]");
        next.click();
        const before = host.textContent;
        list.dispose();
        list.dispose();
        next.click();
        list.show(records, "");
        const result = { before, children: host.children.length, builds };
        host.remove();
        return result;
      });
      assert.match(lifecycle.before, /3–4 of 5/);
      assert.equal(lifecycle.children, 0);
      assert.equal(lifecycle.builds, 4);
      const display = await page.evaluate(async () => {
        const L = (await import("/node_modules/.vite/deps/leaflet.js")).default;
        const { mountMarkerDisplay } = await import(
          "/src/map/marker-display.ts"
        );
        const host = document.createElement("div");
        host.style.cssText =
          "position:fixed;width:600px;height:400px;left:0;top:0";
        host.tabIndex = 0;
        document.body.append(host);
        const map = L.map(host, {
            crs: L.CRS.Simple,
            zoomAnimation: false,
          }).setView([1000, 1000], 1),
          groups = L.layerGroup().addTo(map),
          raw = L.layerGroup().addTo(map);
        const entries = [
          ["a", 1000, 1000, "lower"],
          ["b", 1001, 1001, "lower"],
          ["upper", 1000, 1000, "upper"],
          ["route", 3000, 3000, "lower"],
        ].map(([id, y, x, floor]) => ({
          id,
          marker: L.marker([y, x]).bindPopup(id, { autoPan: false }),
          layer: raw,
          floor,
        }));
        const controller = mountMarkerDisplay(map, groups);
        controller.show(entries, new Set(["route"]));
        const grouped = {
          groups: groups.getLayers().length,
          raw: raw.getLayers().length,
          route: raw.hasLayer(entries[3].marker),
        };
        groups.getLayers()[0].fire("click");
        const revealed =
          raw.hasLayer(entries[0].marker) && raw.hasLayer(entries[1].marker);
        entries[0].marker.openPopup();
        map.setView([1000, 1000], 1, { animate: false });
        controller.show(entries, new Set(["route"]));
        const selected =
          entries[0].marker.isPopupOpen() && raw.hasLayer(entries[0].marker);
        localStorage.setItem("hajin-marker-display-v1", "individual");
        document.dispatchEvent(new Event("map-display-mode-change"));
        const individual =
          groups.getLayers().length === 0 && raw.hasLayer(entries[1].marker);
        localStorage.removeItem("hajin-marker-display-v1");
        controller.show(
          entries.filter((entry) => entry.id !== "b" && entry.id !== "route"),
          new Set(["route"]),
        );
        const masked =
          !raw.hasLayer(entries[1].marker) && !raw.hasLayer(entries[3].marker);
        controller.show([], new Set());
        controller.show(entries, new Set(["route"]));
        const resetSelection = groups.getLayers().length === 1;
        controller.dispose();
        controller.dispose();
        map.setZoom(2);
        document.dispatchEvent(new Event("map-display-mode-change"));
        const disposed =
          raw.getLayers().length === 0 && groups.getLayers().length === 0;
        map.remove();
        host.remove();
        return {
          grouped,
          revealed,
          selected,
          individual,
          masked,
          resetSelection,
          disposed,
        };
      });
      assert.deepEqual(display, {
        grouped: { groups: 1, raw: 2, route: true },
        revealed: true,
        selected: true,
        individual: true,
        masked: true,
        resetSelection: true,
        disposed: true,
      });
      await page.goto(origin);
      await page.locator("[data-display-group]").first().waitFor();
      await page.locator("[data-display-group]").first().press("Enter");
      assert(
        await page.evaluate(async () => {
          const { viewer } = await import("/src/main.ts");
          return viewer.map.getZoom() >= 3;
        }),
        "keyboard group activation reveals detail zoom",
      );
      await page.evaluate(async () => {
        const { viewer } = await import("/src/main.ts");
        viewer.map.setView([2000, 2000], 2, { animate: false });
      });
      const rawSummary = await page.locator("#key-summary").innerText();
      const grouping = page.locator("#group-nearby-markers");
      await grouping.uncheck();
      await page.waitForFunction(
        () => document.querySelectorAll("[data-display-group]").length === 0,
      );
      assert.equal(
        await page.locator("#key-summary").innerText(),
        rawSummary,
        "view grouping cannot change raw source counts",
      );
      const marker = page.locator("[data-source-marker-id=s80]");
      await marker.waitFor();
      await marker.click({ force: true });
      await page
        .locator(".readable-marker-popup")
        .waitFor({ state: "visible" });
      assert.match(
        await page.locator(".readable-marker-popup").innerText(),
        /Synthetic safe 080/,
      );
      // Mode changes and camera updates must not detach the selected popup owner.
      await grouping.check();
      await page.waitForFunction(
        () => document.querySelectorAll("[data-display-group]").length > 0,
      );
      assert.equal(await marker.count(), 1);
      assert.equal(
        await page.locator(".readable-marker-popup").isVisible(),
        true,
      );
      await page.evaluate(async () => {
        const { viewer } = await import("/src/main.ts");
        viewer.map.setZoom(1, { animate: false });
      });
      assert.equal(
        await page.locator(".readable-marker-popup").isVisible(),
        true,
      );
      if(name!=='webkit')await page.screenshot({
        path: `../../test-results/reliability125/map-selected-${name}.png`,
      });
      assert.deepEqual(errors, []);
      console.log(
        name +
          ": 141-candidate paging/search/focus/disposal and marker grouping/floors/pins/popup/masks/disposal passed",
      );
      await context.close();
      const native = await browser.newContext({ javaScriptEnabled: false }),
        fallback = await native.newPage();
      await fallback.goto(origin);
      const link = await fallback.locator("noscript a").getAttribute("href");
      const redirect = await native.request.get(new URL(link, origin).href, {
        maxRedirects: 0,
      });
      assert.equal(
        redirect.status(),
        302,
        "standalone no-JS catalog link uses the configured service redirect",
      );
      const destination = new URL(redirect.headers().location);
      assert.equal(destination.pathname, "/catalog/");
      assert.equal(destination.searchParams.get("type"), "location");
      await native.close();
    } finally {
      await browser.close();
    }
  }
} finally {
  await server.close();
}
