// Bounded Chromium paint evidence from disposable test pages, never a user browser.
export async function paintCapture(page) {
  const session = await page.context().newCDPSession(page),
    frames = [],
    acks = [];
  let dropped = 0;
  const listener = (event) => {
    acks.push(
      session.send("Page.screencastFrameAck", { sessionId: event.sessionId }),
    );
    if (frames.length < 32) frames.push(event.data);
    else dropped++;
  };
  session.on("Page.screencastFrame", listener);
  await session.send("Page.startScreencast", {
    format: "png",
    maxWidth: 1440,
    maxHeight: 900,
    everyNthFrame: 1,
  });
  return async () => {
    await session.send("Page.stopScreencast");
    session.off("Page.screencastFrame", listener);
    await Promise.all(acks);
    await session.detach();
    return { frames, dropped };
  };
}
export async function paintMetrics(page, png) {
  return page.evaluate(async (data) => {
    const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
    const image = await createImageBitmap(
      new Blob([bytes], { type: "image/png" }),
    );
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 40;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(image, 0, 0, 64, 40);
    image.close();
    const pixels = ctx.getImageData(0, 0, 64, 40).data;
    let bright = 0,
      dark = 0;
    const distance = (i, palette) =>
      Math.min(
        ...palette.map((c) =>
          c.reduce((n, v, k) => n + (pixels[i + k] - v) ** 2, 0),
        ),
      );
    for (let i = 0; i < pixels.length; i += 4) {
      const lightDistance = distance(i, [
        [245, 243, 235],
        [238, 242, 239],
        [255, 255, 255],
      ]);
      const darkDistance = distance(i, [
        [17, 21, 19],
        [17, 23, 25],
        [24, 32, 27],
        [25, 33, 36],
      ]);
      if (lightDistance <= 900 && lightDistance < darkDistance) bright++;
      if (darkDistance <= 900 && darkDistance < lightDistance) dark++;
    }
    return { bright: bright / 2560, dark: dark / 2560 };
  }, png);
}
export function paintIssues(metrics, theme) {
  if (!metrics.length) return ["no-painted-frames"];
  return metrics.some((m) =>
    theme === "dark"
      ? m.bright >= 0.6 && m.bright > m.dark + 0.25
      : m.dark >= 0.6 && m.dark > m.bright + 0.25,
  )
    ? ["opposite-theme-frame"]
    : [];
}
