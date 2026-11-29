// Inert, deliberately narrow adapters for the approved English item directories.
export const itemProviders = Object.freeze({
  codex: "https://dmzcodex.com/items/",
  tracker: "https://www.dmztracker.gg/items/",
});
export const text = (s) =>
  s
    .replace(/<[^>]*>/g, " ")
    .replace(/&#(x[0-9a-f]+|[0-9]+);/gi, (_, n) => {
      const c =
        n[0].toLowerCase() === "x" ? parseInt(n.slice(1), 16) : Number(n);
      return c > 0 && c <= 0x10ffff ? String.fromCodePoint(c) : "";
    })
    .replace(
      /&(amp|quot|apos|lt|gt|nbsp|#39);/g,
      (_, n) =>
        ({
          amp: "&",
          quot: '"',
          apos: "'",
          lt: "<",
          gt: ">",
          nbsp: " ",
          "#39": "'",
        })[n],
    )
    .replace(/\s+/g, " ")
    .trim();
export const itemName = (s) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
function attr(s, name) {
  return text(new RegExp(`\\b${name}="([^"]*)"`).exec(s)?.[1] || "");
}
export function approvedURL(raw, base) {
  const u = new URL(raw, base);
  if (
    u.protocol !== "https:" ||
    u.username ||
    u.password ||
    u.port ||
    ![
      "dmzcodex.com",
      "www.dmztracker.gg",
      "dmztracker.gg",
      "tools.tcno.co",
      "codcentral.net",
      "game8.co",
      "gamerant.com",
      "static0.gamerantimages.com",
      "img.game8.co",
      "img.wzstats.gg",
    ].includes(u.hostname)
  )
    throw Error("Unapproved item source URL");
  u.hash = "";
  return u.href;
}
export function parseItemDirectory(provider, html) {
  if (!itemProviders[provider] || Buffer.byteLength(html) > 4 * 1024 * 1024)
    throw Error("Item directory limit/provider");
  html = html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  const blocks =
    html.match(
      provider === "codex"
        ? /<a\b[^>]*class="item-card"[\s\S]*?<\/a>/g
        : /<article\b[^>]*data-tile[\s\S]*?<\/article>/g,
    ) || [];
  if (blocks.length > 500) throw Error("Item directory record limit");
  const rows = blocks.map((block) => {
    const heading = /<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/.exec(block)?.[1] || "";
    const name = text(heading);
    const href = /href="(\/items\/[a-z0-9-]+\/)"/.exec(block)?.[1];
    if (!name || name.length > 200 || !href)
      throw Error("Unrecognized item directory row");
    const category =
      provider === "codex"
        ? attr(block, "data-item-type")
        : attr(block, "data-group");
    const rarityText =
      provider === "tracker"
        ? text(
            /<span\b[^>]*class="tile__accent"[^>]*>([\s\S]*?)<\/span>/.exec(
              block,
            )?.[1] || "",
          ).toLowerCase()
        : "";
    const rarity = /^(common|uncommon|rare|epic|legendary|ultra)$/.test(
      rarityText,
    )
      ? rarityText
      : undefined;
    const styleRarity =
      /var\(--r-(common|uncommon|rare|epic|legendary|ultra)(?:,|\))/.exec(
        block,
      )?.[1];
    if (rarity && styleRarity && rarity !== styleRarity)
      throw Error("Conflicting visible rarity label");
    const rawImage = /<img\b[^>]*src="([^"]+)"/.exec(block)?.[1];
    if (
      rawImage &&
      !(provider === "codex" ? /^\/images\// : /^\/img\/items\//).test(rawImage)
    )
      throw Error("Unexpected directory image path");
    return {
      provider,
      name,
      page: approvedURL(href, itemProviders[provider]),
      category,
      ...(rarity ? { rarity } : {}),
      ...(rawImage
        ? { image: approvedURL(text(rawImage), itemProviders[provider]) }
        : {}),
    };
  });
  if (!rows.length || new Set(rows.map((r) => r.page)).size !== rows.length)
    throw Error("Empty/duplicate item directory");
  return rows;
}
export function parseItemDetail(html, row) {
  const clean = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  const name = text(/<h1\b[^>]*>([\s\S]*?)<\/h1>/.exec(clean)?.[1] || "");
  if (itemName(name) !== itemName(row.name))
    throw Error("Detail identity differs from directory");
  const rarity = text(
    /<dt\b[^>]*>\s*Rarity\s*<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/i.exec(
      clean,
    )?.[1] || "",
  ).toLowerCase();
  if (rarity && row.rarity && rarity !== row.rarity)
    throw Error("Detail rarity conflicts with directory");
  const facts = [
    ...clean.matchAll(
      /<dt\b[^>]*>([^<]*)<\/dt>\s*<dd\b[^>]*>([\s\S]*?)<\/dd>/g,
    ),
  ]
    .map((m) => ({ label: text(m[1]), value: text(m[2]) }))
    .filter(
      (r) =>
        /^(rarity|value|stack|max stack|type|listed value|item type|game version|last verified)$/i.test(
          r.label,
        ) && r.value.length <= 100,
    );
  const images = [...clean.matchAll(/<img\b[^>]*src="([^"]+)"[^>]*>/g)]
    .map((m) => {
      const src = text(m[1]);
      if (
        !(
          row.provider === "codex" ? /^\/images\// : /^\/img\/(items|recipes)\//
        ).test(src)
      )
        return null;
      if (!/\.(?:png|jpe?g|webp)$/i.test(new URL(src, row.page).pathname))
        return null;
      return { url: approvedURL(src, row.page), alt: attr(m[0], "alt") };
    })
    .filter(Boolean);
  return { name, ...(rarity ? { rarity } : {}), facts, images };
}
export function matchSourceRows(item, rows) {
  const names = new Set([item.name, ...(item.aliases || [])].map(itemName));
  return rows.filter((r) => names.has(itemName(r.name)));
}
export function hasUnrecheckedConflict(prior, evidence) {
  return (
    (prior?.outcome === "conflicting" ||
      Array.isArray(prior?.conflictEvidence)) &&
    (prior.conflictEvidence || prior.evidence).some(
      (old) =>
        !evidence.some(
          (current) =>
            current.page === old.page && current.providerId === old.providerId,
        ),
    )
  );
}
