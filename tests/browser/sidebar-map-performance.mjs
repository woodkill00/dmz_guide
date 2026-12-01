import assert from "node:assert/strict";
export async function measureMapSidebar(page) {
  const evidence = await page.evaluate(async () => {
    const nav = document.querySelector(".site-nav"),
      button = document.querySelector("[data-ui-navigation-toggle]");
    const frame = () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
    const camera = () =>
      [...document.querySelectorAll(".leaflet-container")].map((e) => ({
        rect: {
          x: e.getBoundingClientRect().x,
          y: e.getBoundingClientRect().y,
          width: e.clientWidth,
          height: e.clientHeight,
        },
        projection: [
          ...e.querySelectorAll(".leaflet-map-pane,.leaflet-image-layer"),
        ].map((n) => ({
          transform: n.style.transform,
          width: n.style.width,
          height: n.style.height,
        })),
      }));
    const reference = { collapse: [], expand: [] },
      candidate = { collapse: [], expand: [] },
      js = [];
    const oldPadding = document.body.style.paddingInlineStart,
      oldVisibility = nav.style.visibility;
    nav.style.visibility = "hidden";
    await frame();
    for (let i = 0; i < 3; i++)
      for (const direction of ["collapse", "expand"]) {
        const before = camera(),
          start = performance.now();
        document.body.style.paddingInlineStart =
          direction === "collapse" ? "var(--sidebar-rail)" : oldPadding;
        await frame();
        const elapsed = performance.now() - start;
        await frame();
        reference[direction].push({ elapsed, before, after: camera() });
      }
    nav.style.visibility = oldVisibility;
    await frame();
    for (let i = 0; i < 3; i++)
      for (const direction of ["collapse", "expand"]) {
        const before = camera(),
          start = performance.now();
        button.click();
        js.push(performance.now() - start);
        await frame();
        const elapsed = performance.now() - start;
        await frame();
        candidate[direction].push({ elapsed, before, after: camera() });
      }
    return {
      url: location.pathname,
      viewport: [innerWidth, innerHeight],
      sourceSlots: document.querySelectorAll("[data-source-slot]").length,
      reference,
      candidate,
      js,
    };
  });
  assert(
    evidence.js.every((t) => t < 466),
    "Synchronous menu work retains466ms ceiling",
  );
  for (const direction of ["collapse", "expand"]) {
    const reference = evidence.reference[direction],
      candidate = evidence.candidate[direction];
    assert(reference[0].before.length, "A real Leaflet canvas is required");
    for (let i = 0; i < 3; i++) {
      assert.deepEqual(
        candidate[i].before,
        reference[i].before,
        "Matched starting canvas/projection",
      );
      assert.deepEqual(
        candidate[i].after,
        reference[i].after,
        "Matched resized canvas/projection",
      );
    }
    const maximum = Math.min(
      2000,
      1.2 * Math.max(...reference.map((r) => r.elapsed)),
    );
    // Fast maps already meet the unchanged historical466ms gate. The extra
    // matched repaint admission applies only to work beyond that ceiling.
    if (Math.max(...candidate.map((r) => r.elapsed)) <= 466) continue;
    assert(
      Math.max(...candidate.map((r) => r.elapsed)) <= maximum,
      `${evidence.url}/${direction}: candidate ${JSON.stringify(candidate.map((r) => r.elapsed))} reference ${JSON.stringify(reference.map((r) => r.elapsed))}, limit ${maximum}ms`,
    );
  }
  return evidence;
}
