import assert from "node:assert/strict";
import { selectFeatureEngines } from "./engine-selection.mjs";
import { chromium, firefox, webkit } from "playwright";
import { startBrowserServer } from "./server.mjs";
const server = await startBrowserServer();
let failure;
try {
  for (const [name, engine] of Object.entries({
    chromium,
    firefox,
    webkit,
  }).filter(([name]) => selectFeatureEngines().includes(name))) {
    const browser = await engine.launch();
    try {
      const context = await browser.newContext(),
        page = await context.newPage();
      await page.goto(
        server.base + "/settings/?pack=official%3Amw4-dmz-starter",
      );
      await page.locator("main[aria-busy=false]").waitFor();
      await page.waitForFunction(
        () => document.querySelector("#restore-preview").children.length === 0,
      );
      const profile = await page.evaluate(async () => {
        const { readDashboardProfile } = await import(
          "/assets/src/storage/dashboard-context.mjs"
        );
        const saved = await readDashboardProfile("official:mw4-dmz-starter");
        if (saved) return saved;
        const { newProfile } = await import("/assets/src/domain/profile.mjs");
        return newProfile(
          await (
            await fetch("/assets/content/packs/official-starter.json")
          ).json(),
        );
      });
      await page.locator("#import-profile").setInputFiles({
        name: "synthetic-profile.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify(profile)),
      });
      await page.locator("#apply-restore").waitFor({ state: "visible" });
      assert.equal(await page.locator("#apply-restore").isEnabled(), true);
      await page.locator("#cancel-restore").click();
      assert.equal(await page.locator("#restore-preview").isVisible(), false);
      const result = await page.evaluate(async () => {
        const { deferHiddenPanel } = await import(
          "/assets/src/client/deferred-panel.mjs"
        );
        const root = document.createElement("section"),
          button = document.createElement("button");
        root.hidden = true;
        let clicks = 0;
        button.onclick = () => clicks++;
        root.append(button);
        document.body.append(root);
        const panel = deferHiddenPanel(root),
          initial = root.children.length;
        panel.ensure();
        button.click();
        panel.dispose();
        const same = root.firstChild === button && root.children.length === 1;
        root.remove();
        return { initial, clicks, same };
      });
      assert.deepEqual(result, { initial: 0, clicks: 1, same: true });
      const large = await page.evaluate(async () => {
        const { renderCollectionContributors } = await import(
            "/assets/src/ui/collection-contributors.mjs"
          ),
          { mountCollectionContributors } = await import(
            "/assets/src/client/collection-contributors.mjs"
          );
        const root = document.createElement("div");
        document.body.append(root);
        root.innerHTML = renderCollectionContributors(
          {
            contributorRefs: Array.from({ length: 513 }, (_, i) => ({
              id: String(i),
              kind: "objective",
              name: "Synthetic" + i,
              href: "/local/?pack=synthetic&id=o" + i,
            })),
          },
          { defer: true },
        );
        const dispose = mountCollectionContributors(root),
          details = root.querySelector("details");
        details.open = true;
        details.dispatchEvent(new Event("toggle"));
        const ids = [];
        while (true) {
          ids.push(
            ...[...root.querySelectorAll("[data-collection-contributor]")].map(
              (n) => n.dataset.collectionContributor,
            ),
          );
          const next = root.querySelector("[data-ref-next]");
          if (next.disabled) break;
          next.click();
        }
        dispose.reset();
        const cleared = root.querySelectorAll("ul,nav").length === 0;
        dispose();
        details.dispatchEvent(new Event("toggle"));
        const noRebuild = root.querySelectorAll("ul,nav").length === 0;
        root.remove();
        return { ids, cleared, noRebuild };
      });
      assert.equal(new Set(large.ids).size, 513);
      assert.deepEqual(
        large.ids,
        Array.from({ length: 513 }, (_, i) => "objective:" + i),
      );
      assert(large.cleared && large.noRebuild);
      await page.goto(
        server.base + "/quick-collect/?pack=official%3Amw4-dmz-starter",
      );
      await page.locator("main[aria-busy=false]").waitFor();
      const candidate = page
        .locator("#collect-list details[data-collection-lazy]")
        .first();
      await candidate.waitFor();
      const id = await candidate.evaluate(
        (n) => n.closest("[data-collect-row]").dataset.collectRow,
      );
      const details = page.locator(
        `#collect-list [data-collect-row="${id}"] details.collection-contributors`,
      );
      await details.waitFor();
      assert.equal(await details.locator("a").count(), 0);
      await details.locator("summary").press("Enter");
      await details.locator("a[data-collection-contributor]").first().waitFor();
      const count = await details.locator("a").count();
      assert(count > 0);
      await details.locator("summary").press("Enter");
      await details.locator("summary").press("Enter");
      assert.equal(
        await details.locator("a").count(),
        count,
        "reopening cannot duplicate references",
      );
      assert.match(
        await details.locator("a").first().getAttribute("href"),
        /^\/local\//,
      );
      await page.goto(server.base + "/traits/?pack=official%3Amw4-dmz-starter");
      await page.locator("main[aria-busy=false]").waitFor();
      await page.locator("#reference-query").fill("Equipment Professional");
      await page.waitForFunction(
        () =>
          JSON.parse(
            sessionStorage.getItem("dmz-list-context:/traits/") || "null",
          )?.fields?.["reference-query"] === "Equipment Professional",
      );
      // Controlled browser/lifecycle fixture: a disabled display field can be
      // cleared during departure; its last scoped user choice must survive.
      await page.locator("#reference-query").evaluate((input) => {
        input.disabled = true;
        input.value = "";
      });
      await page
        .locator("#reference-rows a")
        .filter({ hasText: "Equipment Professional" })
        .click();
      await page
        .getByRole("link", { name: "← Back to results", exact: true })
        .click();
      await page.waitForFunction(
        () =>
          document.getElementById("reference-query")?.value ===
          "Equipment Professional",
      );
      assert.equal(
        await page.locator("[data-reference-card]:visible").count(),
        1,
      );
      console.log(
        name +
          ": Settings exact-node restore preview/cancel, contributor identity/paging and disabled-filter return context passed",
      );
      await context.close();
    } finally {
      await browser.close();
    }
  }
} catch (e) {
  failure = e;
  throw e;
} finally {
  await server.stop(failure);
}
