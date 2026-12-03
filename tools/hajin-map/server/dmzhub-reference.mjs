// Inert public Flight decoding. Never evaluates downloaded JavaScript.
export const sections = Object.freeze([
  "items",
  "recipes",
  "upgrades",
  "orders",
  "orders-x01",
  "missions",
  "weapons",
  "manuals",
  "traits",
  "operators",
  "vehicles",
  "locations",
  "bosses",
]);
export const routes = Object.freeze({
  items: "/items",
  recipes: "/3d-printer",
  upgrades: "/upgrades",
  orders: "/orders",
  "orders-x01": "/orders/x01",
  missions: "/missions",
  weapons: "/weapons",
  manuals: "/weapons/manuals",
  traits: "/traits",
  operators: "/operators",
  vehicles: "/vehicles",
  locations: "/locations",
  bosses: "/bosses",
});
export function boundedTree(value) {
  let count = 0;
  function visit(v, depth) {
    if (++count > 200000 || depth > 80)
      throw Error("Source structure exceeds limits.");
    if (typeof v === "number" && !Number.isFinite(v))
      throw Error("Nonfinite source value.");
    if (typeof v === "string" && v.length > 2000000)
      throw Error("Source string too large.");
    if (v && typeof v === "object")
      for (const x of Object.values(v)) visit(x, depth + 1);
  }
  visit(value, 0);
  return value;
}
function jsonSpans(text) {
  const found = [];
  for (let i = 0; i < text.length; i++) {
    if (text[i] !== "[" && text[i] !== "{") continue;
    let depth = 0,
      quote = false,
      escape = false,
      end = i;
    for (; end < text.length; end++) {
      const c = text[end];
      if (quote) {
        if (escape) escape = false;
        else if (c === "\\") escape = true;
        else if (c === '"') quote = false;
      } else if (c === '"') quote = true;
      else if (c === "[" || c === "{") {
        if (++depth > 80) throw Error("Flight nesting exceeds limits.");
      } else if (c === "]" || c === "}") {
        if (--depth === 0) break;
      }
    }
    if (depth !== 0) continue;
    try {
      found.push(boundedTree(JSON.parse(text.slice(i, end + 1))));
      i = end;
    } catch (e) {
      if (e.message.includes("limits")) throw e;
    }
  }
  return found;
}
export function flightProps(html) {
  if (Buffer.byteLength(html) > 2000000) throw Error("Page exceeds 2MB.");
  const chunks = [];
  for (const match of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) {
    const body = match[1].trim();
    const push = /^self\.__next_f\.push\((\[[\s\S]*\])\);?$/.exec(body);
    if (!push) continue;
    const parsed = boundedTree(JSON.parse(push[1]));
    if (parsed[0] === 1 && typeof parsed[1] === "string")
      chunks.push(parsed[1]);
  }
  const props = [];
  function walk(v) {
    if (!v || typeof v !== "object") return;
    if (!Array.isArray(v)) props.push(v);
    for (const x of Object.values(v)) if (x && typeof x === "object") walk(x);
  }
  for (const span of jsonSpans(chunks.join(""))) walk(span);
  return props;
}
const label = (v, max = 500) => {
  if (
    typeof v !== "string" ||
    !v.trim() ||
    v.length > max ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f<>]/.test(v)
  )
    throw Error("Invalid source label.");
  return v;
};
const slug = (v) => {
  if (typeof v !== "string" || !/^[-a-z0-9]{1,160}$/.test(v))
    throw Error("Invalid source slug.");
  return v;
};
export function decodeSection(
  section,
  html,
  capturedAt = new Date().toISOString(),
  directory = [],
) {
  if (!sections.includes(section)) throw Error("Unknown section.");
  const props = flightProps(html);
  let rows,
    declaredPages = 1;
  if (section === "items") {
    const p = props.find(
      (p) =>
        Array.isArray(p.initial) &&
        Number.isInteger(p.lastPage) &&
        p.endpoint === "/items?sort=newest&per_page=50",
    );
    if (p) {
      rows = p.initial;
      declaredPages = p.lastPage;
      if (declaredPages < 1 || declaredPages > 100)
        throw Error("Invalid pagination.");
    }
  }
  if (section === "recipes")
    rows = props.find((p) => Array.isArray(p.recipes))?.recipes;
  if (section === "manuals")
    rows = props.find((p) => Array.isArray(p.manuals))?.manuals;
  if (
    [
      "orders",
      "orders-x01",
      "missions",
      "weapons",
      "traits",
      "operators",
      "vehicles",
      "locations",
      "bosses",
    ].includes(section) &&
    directory.length
  ) {
    if (directory.length > 2000) throw Error("Directory exceeds bounds.");
    const seen = new Set();
    const records = directory.map((row) => {
      const url = new URL(row.url, "https://dmzhub.gg");
      if (
        url.origin !== "https://dmzhub.gg" ||
        url.username ||
        url.password ||
        /(?:^|\/)\.\.(?:\/|$)|%2e|%2f|%5c/i.test(row.url) ||
        !new RegExp(`^${routes[section]}/[a-z0-9/-]+$`).test(url.pathname) ||
        url.search ||
        url.hash ||
        seen.has(url.href)
      )
        throw Error("Invalid directory identity.");
      seen.add(url.href);
      const pageNumber = Number(url.pathname.split("/").at(-1)),
        pageProps = section.startsWith("orders")
          ? props.find(
              (p) =>
                p.number === pageNumber &&
                p.route === (section === "orders-x01" ? "x01" : null) &&
                Array.isArray(p.order_summaries),
            )
          : null;
      if (
        pageProps &&
        (pageProps.order_summaries.length > 100 ||
          pageProps.order_summaries.some(
            (r) =>
              typeof r.name !== "string" ||
              typeof r.slug !== "string" ||
              !Number.isInteger(r.tasks_count),
          ))
      )
        throw Error("Invalid Order summary.");
      return {
        id: url.pathname,
        name: label(row.name),
        slug: url.pathname.split("/").at(-1),
        url: url.href,
        type: section,
        capturedAt,
        parserVersion: 1,
        reviewedAt: null,
        facts: boundedTree({
          ...row.facts,
          ...(pageProps
            ? { pageNumber, orderSummaries: pageProps.order_summaries }
            : {}),
        }),
      };
    });
    return {
      status: "partial",
      observed: records.length,
      capturedAt,
      records,
      diagnostic:
        "Public directory identities only. Detailed objectives, stats and unlock challenges require separate verification.",
    };
  }
  if (section === "upgrades") {
    const groups = props.find((p) => Array.isArray(p.groups))?.groups;
    if (groups)
      rows = groups.flatMap((g) => {
        if (!Array.isArray(g.levels) || g.levels.length > 100)
          throw Error("Invalid levels.");
        return g.levels.map((l) => ({
          ...l,
          slug: `${slug(g.slug)}-${l.level_number}`,
          name: l.title,
          groupName: g.name,
          groupSlug: g.slug,
        }));
      });
  }
  if (!rows)
    return {
      status: "unsupported",
      records: [],
      observed: 0,
      diagnostic: "Public contract unavailable; previous data retained.",
    };
  if (rows.length < 1 || rows.length > 2000)
    throw Error("Invalid section capacity.");
  const ids = new Set();
  for (const row of rows) {
    if (section === "recipes") {
      if (
        !row.item ||
        !Array.isArray(row.items) ||
        row.items.length > 100 ||
        !Array.isArray(row.costs) ||
        row.costs.length > 100
      )
        throw Error("Invalid recipe contract.");
      for (const ingredient of row.items)
        if (
          !Number.isFinite(ingredient.quantity) ||
          ingredient.quantity <= 0 ||
          ingredient.quantity > 7000000000
        )
          throw Error("Invalid ingredient quantity.");
      for (const cost of row.costs)
        if (
          typeof cost.resource !== "string" ||
          !Number.isFinite(cost.amount) ||
          cost.amount < 0 ||
          cost.amount > 7000000000
        )
          throw Error("Invalid recipe cost.");
    }
    if (section === "upgrades") {
      if (
        !Number.isInteger(row.level_number) ||
        row.level_number < 1 ||
        row.level_number > 100 ||
        !Array.isArray(row.requirements) ||
        row.requirements.length > 100
      )
        throw Error("Invalid upgrade requirements.");
      for (const r of row.requirements)
        if (
          !["cash", "item", "resource"].includes(r.type) ||
          !Number.isFinite(r.amount) ||
          r.amount < 0 ||
          r.amount > 7000000000
        )
          throw Error("Invalid upgrade amount.");
    }
  }
  const records = rows.map((row) => {
    if (!Number.isSafeInteger(row.id) || row.id < 1 || ids.has(row.id))
      throw Error("Duplicate or invalid provider ID.");
    ids.add(row.id);
    const name = label(row.name ?? row.item?.name ?? row.title),
      s = slug(row.slug);
    return {
      id: String(row.id),
      name,
      slug: s,
      url: `https://dmzhub.gg${section === "manuals" ? "/items" : routes[section]}/${section === "upgrades" ? slug(row.groupSlug) : s}`,
      type: section,
      capturedAt,
      parserVersion: 1,
      reviewedAt: null,
      facts: boundedTree(row),
    };
  });
  return {
    status: declaredPages > 1 ? "partial" : "complete",
    observed: records.length,
    declaredPages,
    capturedPages: 1,
    capturedAt,
    records,
    diagnostic:
      declaredPages > 1
        ? "Only the initial page is verified; remaining pagination requires a public contract."
        : "Source-reported listing; not gameplay verification.",
  };
}
export { compareIdentity } from "../src/x01/dmzhub-comparison.mjs";
