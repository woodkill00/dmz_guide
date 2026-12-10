import { randomBytes, createHash } from "node:crypto";
import { createAuthorStore } from "./author-store.mjs";
import { createPageEditorStore } from "./page-editor-store.mjs";
import { parseAuthorTarget } from "../src/content/author-target.mjs";
import { parseBounded, assert } from "../src/content/limits.mjs";
import { allRecords, renderDetail } from "../src/ui/render.mjs";
import { stableJSON } from "../src/domain/page-document.mjs";

const prefix = "/local-item-editor/";
const MAX = 1024 * 1024;
export function createInlineItemHandler({
  root,
  enabled = false,
  toolsFactory = null,
}) {
  let tools;
  const sessions = new Map();
  const send = (
    res,
    status,
    value,
    type = "application/json; charset=utf-8",
  ) => {
    res.writeHead(status, {
      "Content-Type": type,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(
      type.startsWith("application/json") ? JSON.stringify(value) : value,
    );
  };
  const openTools = () =>
    (tools ||= toolsFactory
      ? toolsFactory()
      : createAuthorStore({ root }).then((store) => ({
          store,
          pages: createPageEditorStore({ root, store }),
        })));
  const targetFrom = (params) => {
    const target = parseAuthorTarget(
      new URLSearchParams([...params, ["intent", "edit"]]),
    );
    return {
      adapter: "catalog",
      scope: { packKey: target.packKey, packId: target.packId },
      recordId: target.id,
    };
  };
  const html = (state) =>
    renderDetail(
      allRecords([state.pack]).find((r) => r.id === state.record.id),
      [state.pack],
      {
        pageDocument: state.document,
        imageURL: (_, assetId) =>
          prefix +
          "media?" +
          new URLSearchParams({ packKey: state.target.scope.packKey, assetId }),
      },
    );
  async function publicState(pages, target) {
    const state = await pages.read(target);
    assert(state.group === "items", "Only existing items can be edited here");
    return state;
  }
  return async (req, res) => {
    if (!req.url?.startsWith(prefix)) return false;
    try {
      if (!enabled) {
        send(res, 503, {
          message:
            "In-page repository editing is offline. Start npm run local in this checkout.",
        });
        return true;
      }
      const count = (name) =>
        req.rawHeaders.filter((v, i) => i % 2 === 0 && v.toLowerCase() === name)
          .length;
      const host = req.headers.host;
      assert(
        count("host") === 1 &&
          count("origin") <= 1 &&
          count("sec-fetch-site") <= 1,
        "Ambiguous request headers",
      );
      assert(
        /^(127\.0\.0\.1|localhost):\d+$/.test(host || "") &&
          ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
            req.socket.remoteAddress,
          ),
        "Local requests only",
      );
      assert(
        !req.headers.origin || req.headers.origin === `http://${host}`,
        "Same-origin requests only",
      );
      assert(
        !req.headers["sec-fetch-site"] ||
          ["same-origin", "none"].includes(req.headers["sec-fetch-site"]),
        "Same-origin requests only",
      );
      const url = new URL(req.url, `http://${host}`);
      const { store, pages } = await openTools();
      if (req.method === "GET" && url.pathname === prefix + "media") {
        assert(
          [...url.searchParams.keys()].sort().join() === "assetId,packKey",
          "Invalid picture target",
        );
        const media = await store.media(
          url.searchParams.get("packKey"),
          url.searchParams.get("assetId"),
        );
        send(res, 200, media.bytes, media.mime);
        return true;
      }
      if (req.method === "GET" && url.pathname === prefix + "item") {
        const target = targetFrom(url.searchParams);
        const state = await publicState(pages, target);
        for (const [key, session] of sessions)
          if (session.expires < Date.now()) sessions.delete(key);
        assert(
          sessions.size < 64,
          "Too many editing sessions; close old drafts and try later",
        );
        const token = randomBytes(32).toString("hex");
        sessions.set(token, {
          state,
          expires: Date.now() + 30 * 60 * 1000,
          origin: `http://${host}`,
          busy: false,
        });
        send(res, 200, { ...state, editToken: token, html: html(state) });
        return true;
      }
      if (
        req.method === "POST" &&
        [prefix + "save", prefix + "close"].includes(url.pathname) &&
        !url.search
      ) {
        assert(
          req.headers.origin === `http://${host}` &&
            req.headers["content-type"] === "application/json",
          "Same-origin JSON save required",
        );
        const rawToken = req.headers["x-item-edit-token"];
        assert(
          typeof rawToken === "string" && /^[a-f0-9]{64}$/.test(rawToken),
          "Current item editing session required",
        );
        const session = sessions.get(rawToken);
        assert(
          session &&
            session.expires > Date.now() &&
            session.origin === `http://${host}`,
          "Editing session expired; retain your draft before reloading",
        );
        assert(!session.busy, "A save is already in progress");
        if (url.pathname === prefix + "close") {
          assert(
            !session.operation,
            "Resolve the pending save before closing its session",
          );
          sessions.delete(rawToken);
          send(res, 200, { closed: true });
          return true;
        }
        session.busy = true;
        try {
          let size = 0;
          const chunks = [];
          for await (const chunk of req) {
            size += chunk.length;
            assert(size <= MAX, "Item draft exceeds1MiB");
            chunks.push(chunk);
          }
          const body = parseBounded(
            Buffer.concat(chunks).toString("utf8"),
            MAX,
          );
          assert(
            Object.keys(body).sort().join() === "record",
            "Only this item's fields may be saved",
          );
          assert(
            body.record?.id === session.state.record.id,
            "Item identity cannot change",
          );
          if (session.operation) {
            assert(
              session.operationInput ===
                createHash("sha256")
                  .update(stableJSON(body.record))
                  .digest("hex"),
              "The pending save belongs to an earlier draft. Your new changes have not been saved; retain them and resolve the previous save before retrying.",
            );
            const receipt = await pages.status(session.operation.operationId);
            assert(
              receipt.state === "committed",
              "Previous save outcome unresolved; retain your draft and check repository recovery before retrying",
            );
          } else {
            const state = session.state;
            const preview = await pages.preview({
              target: state.target,
              record: body.record,
              contentVersion: `local-${Date.now()}-${randomBytes(4).toString("hex")}`,
              document: state.document,
              uploads: [],
              repositoryRevision: state.repositoryRevision,
              pageRevision: state.pageRevision,
            });
            session.operationInput = createHash("sha256")
              .update(stableJSON(body.record))
              .digest("hex");
            session.operation = {
              operationId: randomBytes(16).toString("hex"),
              target: state.target,
              expectedRevision: preview.expectedRevision,
              expectedDocumentRevision: preview.expectedDocumentRevision,
              previewDigest: preview.previewDigest,
            };
            await pages.commit(session.operation);
          }
          const state = await publicState(pages, session.state.target);
          session.state = state;
          session.operation = null;
          send(res, 200, {
            ...state,
            editToken: rawToken,
            html: html(state),
            saved: true,
          });
        } finally {
          session.busy = false;
        }
        return true;
      }
      send(res, 405, { message: "Unsupported item editor request" });
    } catch (error) {
      send(res, error.status || 400, {
        message: error.message || "Item edit failed; draft retained",
      });
    }
    return true;
  };
}
