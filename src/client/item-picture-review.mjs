import { parseBounded } from "../content/limits.mjs";
import { verificationHref } from "../domain/verification-cases.mjs";
const available = (p) =>
  ["downloaded", "verified-existing"].includes(p.outcome);
const node = (tag, text) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  return n;
};
function sourceLink(url, label) {
  const a = node("a", label),
    u = new URL(url);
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
      "img.game8.co",
      "img.wzstats.gg",
    ].includes(u.hostname)
  )
    throw Error("Unsupported source link");
  a.href = u.href;
  a.rel = "noreferrer";
  return a;
}
function picture(p) {
  const li = node("li"),
    a = p.entry;
  if (available(p)) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.(png|jpg|webp)$/.test(a.file))
      throw Error("Invalid local picture");
    const link = node("a"),
      img = node("img");
    link.href = "/local-item-icons/" + a.file;
    link.setAttribute("aria-label", "Open " + a.name + " picture");
    img.width = 64;
    img.height = 64;
    img.loading = "lazy";
    img.alt = a.name + " · " + p.role;
    img.addEventListener(
      "error",
      () =>
        link.replaceWith(
          node("small", "Local picture unavailable on this machine."),
        ),
      { once: true },
    );
    img.src = link.href;
    link.append(img);
    li.append(link);
  }
  li.append(
    node("span", p.role + " · " + p.outcome + " · unreviewed"),
    " ",
    sourceLink(a.sourcePage, a.provider),
  );
  if (p.reason || p.roleNote) li.append(node("small", p.reason || p.roleNote));
  return li;
}
function renderItem(block, data) {
  if (block.dataset.loaded) return;
  const pack = block.dataset.picturePack,
    id = block.dataset.pictureItem;
  const item = data.items.find((i) => i.packId === pack && i.itemId === id);
  if (!item) throw Error("Missing review identity");
  const list = data.pictures.filter((p) =>
    p.targets.some((t) => t.packId === pack && t.itemId === id),
  );
  const fragment = document.createDocumentFragment();
  if (list.length) {
    const ul = node("ul");
    for (const p of list) ul.append(picture(p));
    fragment.append(ul);
  } else
    fragment.append(
      node("p", "No matching picture found in this source pass."),
    );
  const facts = data.details.filter(
    (d) => item.sourcePages.includes(d.page) && d.outcome === "retrieved",
  );
  if (facts.length) {
    const detail = node("details");
    detail.append(node("summary", "Reported source facts"));
    for (const row of facts) {
      detail.append(sourceLink(row.page, row.provider));
      const dl = node("dl");
      for (const f of row.facts) {
        dl.append(node("dt", f.label), node("dd", f.value));
      }
      detail.append(dl);
    }
    fragment.append(detail);
  }
  const title = block
      .closest("[data-audit-card]")
      .querySelector("[data-picture-title]"),
    url = block.dataset.readerUrl;
  if (url?.startsWith("/") && !url.startsWith("//")) {
    const heading = node("h2"),
      link = node("a", title.textContent);
    link.href = url;
    heading.append(link);
    title.replaceWith(heading);
  }
  const editor = block
      .closest("[data-audit-card]")
      .querySelector("[data-picture-editor]"),
    editURL = editor?.dataset.editUrl;
  if (editURL?.startsWith("/") && !editURL.startsWith("//")) {
    const link = node("a", "Edit item");
    link.href = editURL;
    link.className = "button";
    editor.replaceWith(link);
    const reader = new URL(url || "/", location.origin),
      packId = reader.searchParams.get("pack"),
      recordId = reader.searchParams.get("id");
    if (packId && recordId) {
      const verify = node("a", "Verify picture");
      verify.className = "button";
      verify.href = verificationHref(
        { owner: "catalog", packId, collection: "items", recordId },
        "picture",
      );
      link.after(verify);
    }
  }
  block.replaceChildren(fragment);
  block.dataset.loaded = "true";
}
export function installPictureReview(root = document) {
  if (!root.querySelector("[data-picture-content]")) return;
  let request;
  const load = () =>
    (request ||= (async () => {
      const response = await fetch("/assets/content/item-picture-review.json");
      if (!response.ok || !response.body)
        throw Error("Picture review data unavailable");
      const parts = [];
      let length = 0;
      const reader = response.body.getReader();
      try {
        while (true) {
          const { done, value: part } = await reader.read();
          if (done) break;
          length += part.length;
          if (length > 2_000_000) {
            await reader.cancel();
            throw Error("Picture review data limit");
          }
          parts.push(part);
        }
      } finally {
        reader.releaseLock();
      }
      const bytes = new Uint8Array(length);
      let offset = 0;
      for (const part of parts) {
        bytes.set(part, offset);
        offset += part.length;
      }
      const data = parseBounded(new TextDecoder().decode(bytes), 2_000_000);
      if (
        data.version !== 1 ||
        !Array.isArray(data.pictures) ||
        data.pictures.length > 2000 ||
        !Array.isArray(data.items) ||
        data.items.length > 1000 ||
        !Array.isArray(data.details) ||
        data.details.length > 1000
      )
        throw Error("Invalid picture review data");
      return data;
    })().catch((error) => {
      request = null;
      throw error;
    }));
  for (const category of root.querySelectorAll("[data-audit-category]")) {
    const open = async () => {
      if (!category.open) return;
      try {
        const data = await load();
        for (const block of category.querySelectorAll(
          "[data-picture-content]",
        )) {
          try {
            renderItem(block, data);
          } catch (error) {
            request = null;
            block.replaceChildren(
              node("p", error.message + "; close and reopen to retry."),
            );
          }
        }
      } catch (error) {
        for (const block of category.querySelectorAll("[data-picture-content]"))
          if (!block.dataset.loaded)
            block.replaceChildren(
              node("p", error.message + "; close and reopen to retry."),
            );
      }
    };
    category.addEventListener("toggle", open);
    if (category.open) void open();
  }
  const extra = root.querySelector("[data-picture-extra]");
  extra?.addEventListener("toggle", async () => {
    if (!extra.open || extra.dataset.loaded) return;
    const host = extra.querySelector("[data-picture-extra-content]");
    try {
      const data = await load();
      const fragment = document.createDocumentFragment();
      for (const p of data.pictures.filter((p) => !p.targets.length)) {
        const card = node("article");
        card.className = "record-card";
        card.append(node("h2", p.entry.name));
        const ul = node("ul");
        ul.append(picture(p));
        card.append(ul);
        fragment.append(card);
      }
      host.replaceChildren(fragment);
      extra.dataset.loaded = "true";
    } catch (error) {
      request = null;
      host.replaceChildren(
        node("p", error.message + "; close and reopen to retry."),
      );
    }
  });
}
installPictureReview();
