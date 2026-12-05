import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium, firefox, webkit } from "playwright";
import AxeBuilder from "../../tools/hajin-map/node_modules/@axe-core/playwright/dist/index.mjs";
import { pageEditorFixture } from "../helpers/page-editor.mjs";
import { newProfile, validateProfile } from "../../src/domain/profile.mjs";

await mkdir("test-results/verification", { recursive: true });
const results = [];
for (const [name, engine] of Object.entries({ chromium, firefox, webkit })) {
  if (
    process.env.VERIFICATION_ENGINE &&
    process.env.VERIFICATION_ENGINE !== name
  )
    continue;
  const fixture = await pageEditorFixture(),
    browser = await engine.launch();
  try {
    const context = await browser.newContext({
        viewport: { width: 1440, height: 1000 },
      }),
      page = await context.newPage(),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(fixture.app.url + "/?verification=1");
    await page.locator("[data-verification-ready=true]").waitFor();
    assert.ok((await page.locator("#v-list button").count()) > 0);
    await page.locator("#v-query").fill("Synthetic material");
    await page.locator("#v-list button").first().click();
    await page.locator("#v-field-label").waitFor();
    await page.locator("#v-field").selectOption("rarity");
    await page.locator('[data-v-step="3"]').click();
    await page
      .locator("#v-method")
      .fill("Synthetic test evidence; no game fact asserted");
    await page.locator("#v-url").fill("https://example.invalid/synthetic");
    await page.locator("#v-conclusion").selectOption("source-reported");
    await page
      .locator("#v-reason")
      .fill("Synthetic source checked in isolated browser context");
    const seededProfile = newProfile(fixture.pack);
    seededProfile.inventory["test:material"] = 17;
    seededProfile.completion["test:order"] = "completed";
    validateProfile(seededProfile);
    const profileBytes = JSON.stringify(seededProfile);
    await page.evaluate(
      (profile) =>
        new Promise((resolve, reject) => {
          const r = indexedDB.open("dmz-guide-local", 1);
          r.onupgradeneeded = () => {
            r.result.createObjectStore("profiles");
            r.result.createObjectStore("content");
          };
          r.onsuccess = () => {
            const db = r.result,
              tx = db.transaction("profiles", "readwrite");
            tx.objectStore("profiles").put({ value: profile }, profile.id);
            tx.oncomplete = () => {
              db.close();
              resolve();
            };
            tx.onabort = () => reject(tx.error);
          };
          r.onerror = () => reject(r.error);
        }),
      seededProfile,
    );
    const baseline = await page.evaluate(() =>
      JSON.stringify(
        Object.entries(localStorage).filter(([k]) =>
          /profile|inventory|progress/i.test(k),
        ),
      ),
    );
    await page.locator("#v-save").click();
    await page
      .getByText(
        "Review saved privately. Canonical facts and player inventory/progression unchanged.",
        { exact: true },
      )
      .waitFor();
    await page.reload();
    await page.locator("[data-verification-ready=true]").waitFor();
    await page.locator('[data-v-step="3"]').click();
    assert.match(
      await page.locator("#v-reason").inputValue(),
      /Synthetic source checked/,
    );
    assert.equal(
      await page.evaluate(() =>
        JSON.stringify(
          Object.entries(localStorage).filter(([k]) =>
            /profile|inventory|progress/i.test(k),
          ),
        ),
      ),
      baseline,
    );
    await page.locator("#v-saved-evidence > summary").click();
    await page
      .getByText("Synthetic test evidence; no game fact asserted", {
        exact: true,
      })
      .waitFor();
    await page.locator("#v-review-filter").selectOption("pending");
    assert.equal(
      await page.locator("#v-list [data-v-key]").count(),
      1,
      "Reviewing rarity must not hide the other unchecked fields.",
    );
    await page.locator("#v-review-filter").selectOption("");
    for (const width of [320, 360, 390, 768, 900, 1440, 1920]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.screenshot({
        path: `test-results/verification/${name}-${width}.png`,
        fullPage: true,
      });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        `${name}: overflow at${width}: ${JSON.stringify(
          await page.evaluate(() => ({
            width: innerWidth,
            root: document.documentElement.scrollWidth,
            body: document.body.scrollWidth,
            nodes: [...document.querySelectorAll("body *")]
              .filter(
                (n) =>
                  n.getClientRects().length &&
                  (n.scrollWidth > n.clientWidth + 1 ||
                    n.getBoundingClientRect().right > innerWidth + 1),
              )
              .slice(-20)
              .map((n) => ({
                tag: n.tagName,
                id: n.id,
                class: n.className,
                scroll: n.scrollWidth,
                client: n.clientWidth,
                right: n.getBoundingClientRect().right,
              })),
          })),
        )}`,
      );
    }
    await page.evaluate(
      () => (document.documentElement.style.fontSize = "200%"),
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "200% text zoom must reflow",
    );
    await page.evaluate(() => (document.documentElement.style.fontSize = ""));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.evaluate(
      () => (document.documentElement.dataset.theme = "light"),
    );
    await page.screenshot({
      path: `test-results/verification/${name}-light-reduced-motion.png`,
      fullPage: true,
    });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await page.evaluate(
      () => (document.documentElement.dataset.theme = "dark"),
    );
    await page.setViewportSize({ width: 1440, height: 1000 });
    // Source-only status remains distinct, and repository no-change save works.
    await page.locator("#v-repo").click();
    await page.locator("#v-repo-confirm").click();
    await page.getByText(/Repository review saved · revision 1/).waitFor();
    await page.locator('[data-v-step="3"]').click();
    await page
      .getByText("Pictures · private evidence", { exact: true })
      .click();
    await page.locator("#v-caption").fill("Synthetic picture, not game art");
    const png = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 4;
      canvas.height = 4;
      return canvas.toDataURL("image/png").split(",")[1];
    });
    await page.locator("#v-images").setInputFiles({
      name: "synthetic.png",
      mimeType: "image/png",
      buffer: Buffer.from(png, "base64"),
    });
    await page.locator("#v-image-list img").waitFor();
    await page
      .locator("#v-method")
      .fill(
        "Synthetic screenshot evidence persisted before repository-only save",
      );
    await page.locator("#v-repo").click();
    await page.locator("#v-repo-confirm").click();
    await page.getByText(/Repository review saved · revision 2/).waitFor();
    await page.reload();
    await page.locator("[data-verification-ready=true]").waitFor();
    await page.locator("#v-saved-evidence > summary").click();
    await page.locator("#v-saved-report").selectOption({ index: 1 });
    await page.locator("#v-saved-report-body img").waitFor();
    assert.equal(
      await page.locator("#v-saved-report-body img").getAttribute("alt"),
      "Synthetic picture, not game art",
    );
    await page.locator('[data-v-step="3"]').click();
    await page
      .getByText("Pictures · private evidence", { exact: true })
      .click();
    await page.locator("#v-caption").fill("Synthetic draft picture");
    const draftPNG = await page.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = 5;
      c.height = 5;
      return c.toDataURL("image/png").split(",")[1];
    });
    await page.locator("#v-images").setInputFiles({
      name: "draft.png",
      mimeType: "image/png",
      buffer: Buffer.from(draftPNG, "base64"),
    });
    await page.locator("#v-image-list img").waitFor();
    await page.locator("#v-draft").click();
    await page.waitForFunction(
      () =>
        !document.getElementById("v-error").hidden ||
        document
          .getElementById("v-status")
          .textContent.includes("Draft saved privately"),
    );
    assert.ok(
      await page.locator("#v-error").isHidden(),
      await page.locator("#v-error").textContent(),
    );
    await page.locator(".v-transfer > summary").click();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.locator("#v-export").click(),
    ]);
    const notes = JSON.parse(await readFile(await download.path(), "utf8"));
    assert.equal(notes.format, "dmz-verification-notes");
    assert.equal(notes.value.drafts[0].values.images.length, 1);
    assert.ok(!JSON.stringify(notes).includes("inventory"));
    const originalURL = page.url(),
      draftHash = notes.value.drafts[0].values.images[0].hash;
    const sourceIndex = await (
        await fetch(fixture.app.url + "/api/verification/index", {
          headers: fixture.headers,
        })
      ).json(),
      recipeMeta = sourceIndex.subjects.find((s) => s.kind === "recipe");
    await page.locator("#v-query").fill(recipeMeta.name);
    await page
      .locator(`[data-v-key=${JSON.stringify(recipeMeta.key)}]`)
      .click();
    await page.waitForFunction(
      () =>
        document.getElementById("v-form").getAttribute("aria-busy") === "false",
    );
    const [media] = await Promise.all([
      page.waitForEvent("download", {
        predicate: (d) => d.suggestedFilename() === draftHash + ".png",
      }),
      page.locator("#v-download-images").click(),
    ]);
    const mediaBytes = await readFile(await media.path());
    const transfer = await browser.newContext({
        viewport: { width: 768, height: 1000 },
      }),
      other = await transfer.newPage();
    await other.goto(originalURL);
    await other.locator("[data-verification-ready=true]").waitFor();
    assert.match(
      await other.locator("#v-context").textContent(),
      /Source checked/,
      "Fresh contexts must see the saved repository review.",
    );
    await other.locator(".v-transfer > summary").click();
    await other.locator("#v-import").setInputFiles({
      name: "notes.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(notes)),
    });
    await other.locator("#v-import-apply").waitFor();
    await other.locator("#v-import-apply").click();
    await other
      .getByText("Pictures · private evidence", { exact: true })
      .click();
    await other
      .locator("#v-image-list")
      .getByText(/Image missing/)
      .waitFor();
    await other.locator("#v-relink").setInputFiles({
      name: draftHash + ".png",
      mimeType: "image/png",
      buffer: mediaBytes,
    });
    await other.locator("#v-image-list img").waitFor();
    await transfer.close();
    await page.goto(originalURL);
    await page.locator("[data-verification-ready=true]").waitFor();
    // A second writer makes this tab stale. The failed save retains its form.
    await page
      .locator("#v-reason")
      .fill("Unsaved note must survive stale write");
    await page.evaluate(async (partition) => {
      const s = await import("/assets/src/storage/verification-store.mjs");
      const current = await s.readVerificationPartition(partition);
      await s.saveVerificationPartition(
        partition,
        current.value,
        current.revision,
      );
    }, notes.partition);
    await page.locator("#v-draft").click();
    await page.locator("#v-error").filter({ hasText: "Another tab" }).waitFor();
    assert.equal(
      await page.locator("#v-reason").inputValue(),
      "Unsaved note must survive stale write",
    );
    await page.locator("#v-discard").click();
    await page.waitForFunction(
      () =>
        document.getElementById("v-form").getAttribute("aria-busy") ===
          "false" &&
        document
          .getElementById("v-status")
          .textContent.includes("admitted subjects"),
    );
    // Validate keyboard reachability and basic WCAG rules against the actual desk.
    await page.locator("#v-query").focus();
    await page.keyboard.press("Tab");
    assert.equal(
      await page.evaluate(() => document.activeElement.id),
      "v-kind",
    );
    const axe = await new AxeBuilder({ page })
      .include("main")
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      axe.violations,
      [],
      JSON.stringify(
        axe.violations.map((v) => ({
          id: v.id,
          nodes: v.nodes.map((n) => n.target),
        })),
      ),
    );
    assert.deepEqual(errors, []);
    const archive = await page.evaluate(async (partition) => {
      const s = await import("/assets/src/storage/verification-store.mjs");
      const c = await s.readVerificationPartition(partition),
        clone = structuredClone(c.value),
        other = "synthetic-archive-shared";
      for (const row of [...clone.decisions, ...clone.drafts]) {
        const parts = row.subjectKey.split("|");
        parts[1] = encodeURIComponent(other);
        row.subjectKey = parts.join("|");
        row.caseId = row.subjectKey + "#" + row.field;
      }
      await s.saveVerificationPartition(other, clone, 0);
      const backup = {
        format: "dmz-verification-notes",
        version: 1,
        partition,
        value: c.value,
      };
      let stale = false,
        incomplete = false;
      try {
        await s.archiveVerificationPartition(
          partition,
          backup,
          c.revision - 1,
          true,
        );
      } catch {
        stale = true;
      }
      try {
        await s.archiveVerificationPartition(
          partition,
          { ...backup, value: { version: 1, decisions: [], drafts: [] } },
          c.revision,
          true,
        );
      } catch {
        incomplete = true;
      }
      const before = JSON.stringify(localStorage),
        r = await s.archiveVerificationPartition(
          partition,
          backup,
          c.revision,
          true,
        );
      const d = await import("/assets/src/domain/verification-decisions.mjs");
      const hashes = d.verificationImageHashes(clone),
        available = await Promise.all(
          hashes.map((h) => s.readVerificationImage(h)),
        );
      return {
        stale,
        incomplete,
        empty: r.value.decisions.length === 0 && r.value.drafts.length === 0,
        shared: available.every(Boolean),
        hashes: hashes.length,
        profileUnchanged: JSON.stringify(localStorage) === before,
        retained:
          (await s.readVerificationPartition(other)).value.decisions.length ===
          clone.decisions.length,
      };
    }, notes.partition);
    assert.deepEqual(archive, {
      stale: true,
      incomplete: true,
      empty: true,
      shared: true,
      hashes: archive.hashes,
      profileUnchanged: true,
      retained: true,
    });
    assert.ok(archive.hashes > 0);
    const storageFailure = await page.evaluate(async () => {
      const s = await import("/assets/src/storage/verification-store.mjs"),
        partition = "synthetic-archive-shared",
        current = await s.readVerificationPartition(partition);
      const original = IDBObjectStore.prototype.put;
      let rejected = false;
      try {
        IDBObjectStore.prototype.put = function (...args) {
          if (this.name === "partitions")
            throw new DOMException(
              "Synthetic quota failure",
              "QuotaExceededError",
            );
          return original.apply(this, args);
        };
        await s.saveVerificationPartition(
          partition,
          current.value,
          current.revision,
        );
      } catch {
        rejected = true;
      } finally {
        IDBObjectStore.prototype.put = original;
      }
      const preserved =
        (await s.readVerificationPartition(partition)).revision ===
        current.revision;
      await new Promise((resolve, reject) => {
        const r = indexedDB.open("dmz-verification-private-v1");
        r.onsuccess = () => {
          const db = r.result,
            tx = db.transaction("partitions", "readwrite");
          tx.objectStore("partitions").put(
            {
              revision: 1,
              value: { version: 99, synthetic: "unreadable fixture" },
            },
            "synthetic-corrupt",
          );
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onabort = () => reject(tx.error);
        };
        r.onerror = () => reject(r.error);
      });
      let unreadable = false;
      try {
        await s.readVerificationPartition("synthetic-corrupt");
      } catch {
        unreadable = true;
      }
      const raw = JSON.parse(
        await s.exportRawVerificationPartition("synthetic-corrupt"),
      );
      return {
        rejected,
        preserved,
        unreadable,
        rawRetained: raw.record.value.version === 99,
      };
    });
    assert.deepEqual(storageFailure, {
      rejected: true,
      preserved: true,
      unreadable: true,
      rawRetained: true,
    });
    const mapChecks = await page.evaluate(async () => {
      const bridge = await import(
          "/assets/src/client/verification-map-owner.mjs"
        ),
        handoff = await import("/assets/src/client/verification-return.mjs");
      const cases = await import("/assets/src/domain/verification-cases.mjs"),
        adapters = await import("/assets/src/domain/verification-adapters.mjs");
      const put = (name, store, value) =>
        new Promise((resolve, reject) => {
          const r = indexedDB.open(name);
          r.onupgradeneeded = () => r.result.createObjectStore(store);
          r.onerror = () => reject(r.error);
          r.onsuccess = () => {
            const db = r.result,
              tx = db.transaction(store, "readwrite");
            tx.objectStore(store).put(value, "current");
            tx.oncomplete = () => {
              db.close();
              resolve();
            };
            tx.onabort = () => {
              db.close();
              reject(tx.error);
            };
          };
        });
      const ref = {
          owner: "map-source",
          packId: "dmzhub-x01",
          collection: "markers",
          recordId: "synthetic-source-A",
          mapId: "x01",
          floorId: "1",
        },
        subject = { ref, key: cases.subjectKey(ref) };
      handoff.beginVerificationEdit(subject, "position", "a".repeat(64), {});
      const point = { id: "mine_synthetic", x: 0.2, y: 0.3, floor: 1 },
        before = { points: [], revision: 0 },
        after = { points: [point], revision: 1 };
      await bridge.recordMapVerificationSave("x01", before, after, 1, point.id);
      const unrelatedRejected = !handoff.verificationReturn().mapReceipt;
      point.sourceOrigin = { provider: ref.packId, recordId: ref.recordId };
      await bridge.recordMapVerificationSave("x01", before, after, 1, point.id);
      await put("dmz-x01-workbench-v1", "workspace", after);
      const linked = await bridge.validateMapVerificationReturn(
        subject,
        "position",
        "a".repeat(64),
      );
      point.x = 0.4;
      await put("dmz-x01-workbench-v1", "workspace", after);
      let changedRejected = false;
      try {
        await bridge.validateMapVerificationReturn(
          subject,
          "position",
          "a".repeat(64),
        );
      } catch {
        changedRejected = true;
      }
      const graph = {
        mapId: "hajin",
        coordinateSpaceVersion: "hajin-official-v1-4096",
        nodes: [
          { id: "a", x: 1, y: 1 },
          { id: "b", x: 2, y: 2 },
        ],
        edges: [
          {
            id: "synthetic-edge",
            from: "a",
            to: "b",
            direction: "both",
            blocked: false,
            points: [
              [1, 1],
              [2, 2],
            ],
          },
        ],
      };
      const old = adapters.routeVerificationSubjects(graph)[0],
        binding = (await cases.verificationCase(old, "route")).binding;
      handoff.beginVerificationEdit(old, "route", binding, {});
      const previous = { fieldGuide: { roadGraph: structuredClone(graph) } };
      graph.edges[0].blocked = true;
      const next = { fieldGuide: { roadGraph: graph } };
      await bridge.recordMapVerificationSave("hajin", previous, next, 1);
      await put("dmz-map-workspace", "state", { revision: 1, data: next });
      const active = (
        await cases.verificationCase(
          adapters.routeVerificationSubjects(graph)[0],
          "route",
        )
      ).binding;
      const road = await bridge.validateMapVerificationReturn(
        old,
        "route",
        active,
      );
      return {
        unrelatedRejected,
        linked: linked.targetId === point.id,
        changedRejected,
        road: road.afterBinding === active && active !== binding,
      };
    });
    assert.deepEqual(mapChecks, {
      unrelatedRejected: true,
      linked: true,
      changedRejected: true,
      road: true,
    });
    assert.equal(
      await page.evaluate(
        (id) =>
          new Promise((resolve, reject) => {
            const r = indexedDB.open("dmz-guide-local", 1);
            r.onsuccess = () => {
              const db = r.result,
                tx = db.transaction("profiles", "readonly"),
                q = tx.objectStore("profiles").get(id);
              q.onsuccess = () => resolve(JSON.stringify(q.result.value));
              q.onerror = () => reject(q.error);
              tx.oncomplete = () => db.close();
            };
            r.onerror = () => reject(r.error);
          }),
        seededProfile.id,
      ),
      profileBytes,
      "Inventory and completion bytes remain unchanged across the entire workflow.",
    );
    const fieldContext = await browser.newContext(),
      fieldPage = await fieldContext.newPage();
    try {
      await fieldPage.goto(fixture.app.url + "/?verification=1");
      await fieldPage.locator("[data-verification-ready=true]").waitFor();
      await fieldPage.locator("#v-kind").selectOption("item");
      await fieldPage.locator("#v-case-filter").selectOption("picture");
      await fieldPage.locator("#v-review-filter").selectOption("pending");
      await fieldPage.locator("#v-list [data-v-key]").first().click();
      await fieldPage.locator("#v-field-label").waitFor();
      assert.equal(await fieldPage.locator("#v-field").inputValue(), "picture");
      await fieldPage.locator('[data-v-step="3"]').click();
      await fieldPage
        .locator("#v-reason")
        .fill("Synthetic picture review; not a game claim.");
      await fieldPage.locator("#v-save-next").click();
      await fieldPage
        .locator("#v-heading")
        .filter({ hasText: "Synthetic product" })
        .waitFor();
      assert.equal(await fieldPage.locator("#v-field").inputValue(), "picture");
      await fieldPage.reload();
      await fieldPage.locator("[data-verification-ready=true]").waitFor();
      assert.equal(
        await fieldPage.locator("#v-case-filter").inputValue(),
        "picture",
      );
      assert.equal(await fieldPage.locator("#v-field").inputValue(), "picture");
      await fieldPage.locator('[data-v-step="3"]').click();
      await fieldPage
        .locator("#v-reason")
        .fill("Second synthetic picture review; not a game claim.");
      await fieldPage.locator("#v-save-next").click();
      await fieldPage
        .getByText(/No unchecked fields remain in this filtered scope/)
        .waitFor();
      const retired = new URL(fieldPage.url()),
        parts = retired.searchParams.get("subject").split("|");
      parts[3] = encodeURIComponent("test:retired");
      retired.searchParams.set("subject", parts.join("|"));
      await fieldPage.goto(retired.href);
      await fieldPage.locator("[data-verification-ready=true]").waitFor();
      await fieldPage
        .getByRole("heading", { name: "Record unavailable", exact: true })
        .waitFor();
      assert.equal(await fieldPage.locator("#v-form").isHidden(), true);
      await fieldPage.locator(".v-transfer > summary").click();
      const [download] = await Promise.all([
        fieldPage.waitForEvent("download"),
        fieldPage.locator("#v-export").click(),
      ]);
      const saved = JSON.parse(await readFile(await download.path(), "utf8"));
      assert.equal(
        saved.value.decisions.length,
        2,
        "Retired references retain exportable private history.",
      );
    } finally {
      await fieldContext.close();
    }
    results.push({
      engine: name,
      widths: [320, 360, 390, 768, 900, 1440, 1920],
      checks: [
        "source review",
        "private persistence",
        "repository receipt",
        "image normalization",
        "draft export",
        "repository-only image save",
        "saved evidence inspection",
        "fresh-context repository review",
        "inactive draft media export",
        "notes import and hash-validated image relink",
        "200% text reflow",
        "stale-tab guard",
        "keyboard",
        "axe",
        "archive coverage and CAS",
        "shared private image retention",
        "source-bound private map receipts",
        "changed route before/after binding",
        "quota preservation and unreadable notes export",
        "light theme and reduced motion",
        "field-focused session and next unchecked field",
        "retired reference private-history export",
        "seeded native inventory and completion unchanged",
      ],
      status: "passed",
    });
    await context.close();
  } finally {
    await browser.close();
    await fixture.close();
  }
}
await writeFile(
  "test-results/verification/results.json",
  JSON.stringify(
    {
      scope: "Synthetic isolated contexts; not gameplay verification",
      results,
    },
    null,
    2,
  ),
);
console.log(JSON.stringify(results, null, 2));
