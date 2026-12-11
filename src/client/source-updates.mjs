const message = document.querySelector("#source-status-message");
const button = document.querySelector("#source-status-refresh");
const date = (value) => value || "Not recorded";
const text = (tag, value) => {
  const n = document.createElement(tag);
  n.textContent = value;
  return n;
};

async function refresh() {
  const hadFocus = document.activeElement === button;
  button.disabled = true;
  message.textContent = "Reading saved source results…";
  try {
    const response = await fetch("/__source-status", {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (
      !response.ok ||
      !response.headers.get("content-type")?.includes("application/json")
    )
      throw Error("unavailable");
    const raw = await response.text();
    if (raw.length > 65536) throw Error("limit");
    const result = JSON.parse(raw);
    if (
      result.version !== 1 ||
      !Array.isArray(result.domains) ||
      result.domains.length !== 4 ||
      new Set(result.domains.map((d) => d.id)).size !== 4
    )
      throw Error("format");
    for (const id of ["maps", "weapons", "items", "upgrades"]) {
      const d = result.domains.find((d) => d.id === id);
      if (!d || !Array.isArray(d.observations) || d.observations.length > 32)
        throw Error("format");
    }
    for (const d of result.domains) {
      const target = document.querySelector(
        `[data-source-domain="${d.id}"] [data-source-results]`,
      );
      const fragment = document.createDocumentFragment();
      fragment.append(
        text(
          "p",
          d.state === "available"
            ? "Saved evidence available"
            : "No readable saved results",
        ),
      );
      const dl = document.createElement("dl");
      for (const [name, value] of [
        ["Attempt", date(d.attemptAt)],
        ["Saved success", date(d.lastSuccessAt)],
        ["Review / application", "Not recorded here"],
      ])
        dl.append(text("dt", name), text("dd", value));
      fragment.append(dl);
      if (d.partial)
        fragment.append(
          text(
            "p",
            "Partial retained sample; this may not include the latest check.",
          ),
        );
      const details = document.createElement("details");
      details.append(
        text("summary", `${d.observations.length} saved observations`),
      );
      for (const o of d.observations) {
        const card = text("article", "");
        card.append(
          text("strong", `${o.provider} · ${o.stage} · ${o.outcome}`),
          text("p", date(o.at)),
        );
        const counts = text("p", "");
        counts.className = "source-update-counts";
        for (const key of ["added", "changed", "unchanged", "missing"])
          counts.append(
            text("span", `${key}: ${o.counts?.[key] ?? "Unknown"}`),
          );
        card.append(counts);
        details.append(card);
      }
      fragment.append(details);
      if (Array.isArray(d.records) && d.records.length <= 6) {
        const links = document.createElement("nav");
        links.setAttribute("aria-label", "Known affected records");
        for (const record of d.records) {
          if (
            typeof record?.href !== "string" ||
            !/^\/items\/mw4--[a-z0-9-]+\/$/.test(record.href) ||
            typeof record.label !== "string" ||
            record.label.length > 200
          )
            continue;
          const link = text("a", record.label);
          link.href = record.href;
          links.append(link);
        }
        if (links.childElementCount)
          fragment.append(text("p", "Known affected weapons (up to 6)"), links);
      }
      target.replaceChildren(fragment);
    }
    message.textContent = `Saved results read · ${result.generatedAt}. Source dates and stages are shown separately.`;
  } catch {
    message.textContent =
      "Owner-local results unavailable. Use the tool links below; no update has been run.";
  } finally {
    button.disabled = false;
    if (hadFocus && document.activeElement === document.body)
      button.focus({ preventScroll: true });
  }
}
button?.addEventListener("click", refresh);
if (button) void refresh();
