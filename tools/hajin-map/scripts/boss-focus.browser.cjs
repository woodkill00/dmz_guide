const assert = require("node:assert/strict");

exports.runBossFocusBrowser = async function (parent, base, fixture) {
  const t = await require("./upgrades.browser.cjs").isolated(
    parent,
    base,
    fixture,
  );
  const { page, ready } = t;
  const holdFocusFrame = () =>
    page.evaluate(() => {
      const request = window.requestAnimationFrame,
        cancel = window.cancelAnimationFrame;
      const frames = new Map();
      let next = 1000000000;
      window.requestAnimationFrame = (callback) => {
        const id = next++;
        frames.set(id, callback);
        return id;
      };
      window.cancelAnimationFrame = (id) => {
        if (!frames.delete(id)) cancel.call(window, id);
      };
      window.__releaseBossFocusFrames = () => {
        window.requestAnimationFrame = request;
        window.cancelAnimationFrame = cancel;
        const pending = [...frames.values()];
        frames.clear();
        pending.forEach((callback) => callback(performance.now()));
      };
    });
  const releaseFocusFrame = () =>
    page.evaluate(() => window.__releaseBossFocusFrames());
  try {
    await ready("map");
    await page.evaluate(async () => {
      const { openWorkspace } = await import("/src/workspace/store.ts");
      const { emptyWorkspace } = await import("/src/workspace/model.ts");
      const { emptyFieldGuide } = await import("/src/workspace/field-guide.ts");
      const { emptyChecklists } = await import("/src/workspace/checklist.ts");
      const db = await openWorkspace();
      try {
        const old = await db.read(),
          workspace = emptyWorkspace();
        workspace.fieldGuide = emptyFieldGuide();
        workspace.fieldGuide.checklists = emptyChecklists();
        workspace.fieldGuide.checklists.entries = [
          {
            id: "focus-boss",
            name: "SYNTHETIC focus boss",
            type: "commander",
            goal: 1,
            starting: 0,
            notes: "",
            pinned: false,
            waypoint: null,
            source: null,
          },
        ];
        await db.commit(workspace, old.current?.revision ?? 0);
      } finally {
        db.close();
      }
    });
    await ready("planner");
    await page.locator("[data-planner-section=boss-checklist]").click();
    const open = () =>
      page
        .getByRole("link", { name: "SYNTHETIC focus boss", exact: true })
        .click();
    await holdFocusFrame();
    await open();
    await releaseFocusFrame();
    await page.waitForFunction(
      () => document.activeElement?.id === "boss-detail-heading",
    );
    await page
      .getByRole("link", { name: "Back to boss list", exact: true })
      .click();
    await holdFocusFrame();
    await open();
    const notes = page.getByLabel("Kill notes (optional)", { exact: true });
    const detailURL = page.url();
    await notes.click();
    await releaseFocusFrame();
    await page.keyboard.insertText("SYNTHETIC early typed note");
    assert.equal(
      await notes.inputValue(),
      "SYNTHETIC early typed note",
      "late heading focus cannot divert early editor input",
    );
    assert.equal(
      await notes.evaluate((node) => node === document.activeElement),
      true,
    );
    const original = await notes.elementHandle();
    await page
      .getByRole("link", { name: "Back to boss list", exact: true })
      .click();
    assert.equal(
      page.url(),
      detailURL,
      "dirty Back remains blocked after early typing",
    );
    assert.equal(await original.evaluate((node) => node.isConnected), true);
    assert.equal(await notes.inputValue(), "SYNTHETIC early typed note");
    t.verify();
    return [
      "Deferred boss heading focus preserves early typed notes and dirty Back protection while default autofocus remains",
    ];
  } finally {
    await t.context.close();
  }
};
