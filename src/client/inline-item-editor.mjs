import { createGuidedEditor } from "./guided-editor.mjs";
import intel from "../content/tcno-item-intel.json" with { type: "json" };

let editing = null;
const api = "/local-item-editor/";
const node = (tag, text) => {
  const result = document.createElement(tag);
  if (text !== undefined) result.textContent = text;
  return result;
};
async function request(path, options = {}) {
  const response = await fetch(api + path, { ...options, cache: "no-store" });
  const type = response.headers.get("content-type") || "";
  if (!type.includes("application/json"))
    throw Error(
      "In-page editing needs the local server. Run npm run local in this checkout, then try again.",
    );
  const data = await response.json();
  if (!response.ok)
    throw Error(data.message || "Item not saved; draft retained.");
  return data;
}
function targetFor(anchor) {
  const service = new URL(anchor.href, location.href);
  if (
    service.origin !== location.origin ||
    service.pathname !== "/local-services/author/"
  )
    throw Error("No repository target for this item");
  const target = new URL(
    service.searchParams.get("destination"),
    location.origin,
  );
  if (
    target.origin !== location.origin ||
    target.searchParams.get("intent") !== "edit"
  )
    throw Error("Invalid item editor target");
  const params = new URLSearchParams(target.search);
  params.delete("intent");
  return params;
}
function showSaved(workspace, data) {
  const source = new DOMParser().parseFromString(data.html, "text/html");
  const advice = workspace.querySelector("#item-upgrade-advice");
  for (const selector of [
    ".item-workspace-heading",
    "#item-overview",
    "#item-find",
    "#item-crafting",
    "#item-uses",
    "#item-sources",
    ".item-pictures",
  ]) {
    const old = workspace.querySelector(selector);
    const fresh = source.querySelector(selector);
    if (fresh && old) old.replaceWith(document.importNode(fresh, true));
    else if (fresh && selector === ".item-pictures")
      workspace
        .querySelector(".item-workspace-content")
        .append(document.importNode(fresh, true));
    else if (!fresh && old && selector === ".item-pictures") old.remove();
  }
  if (advice) workspace.querySelector("#item-uses")?.append(advice);
  // The running writer may predate a reader rebuild. Show the confirmed field,
  // independently of the writer's older presentation labels.
  const trust = workspace.querySelector(".item-trust");
  if (trust) {
    const value = String(data.record.status || "unknown");
    const badge = node(
      "span",
      "Record status: " + value.charAt(0).toUpperCase() + value.slice(1),
    );
    badge.dataset.itemStatus = value;
    trust.replaceChildren(
      badge,
      document.createTextNode(
        " · Game build: " +
          ((data.record.scope || data.pack.game)?.build || "not recorded"),
      ),
    );
  }
}
function releaseSession(token) {
  if (!token) return;
  void request("close", {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json", "X-Item-Edit-Token": token },
  }).catch(() => {});
}
function close() {
  if (!editing) return;
  const { panel, anchor } = editing;
  releaseSession(editing.editToken);
  editing = null;
  panel.remove();
  anchor.focus({ preventScroll: true });
}
function mayLeave() {
  return (
    !editing ||
    (!editing.busy &&
      (!editing.dirty || confirm("Discard unsaved item changes?")))
  );
}
window.addEventListener("beforeunload", (event) => {
  if (editing?.dirty || editing?.busy) {
    event.preventDefault();
    event.returnValue = "";
  }
});
document.addEventListener(
  "change",
  (event) => {
    if (event.target.id !== "pack-select" || !editing) return;
    if (!mayLeave()) {
      event.preventDefault();
      event.stopImmediatePropagation();
      event.target.value = editing.packId;
    } else close();
  },
  true,
);
document.addEventListener(
  "click",
  (event) => {
    const anchor = event.target.closest?.("a[href]");
    if (
      !anchor ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const workspace = anchor.closest("[data-item-workspace]");
    if (anchor.matches("[data-edit-record]") && workspace) {
      event.preventDefault();
      if (editing?.workspace === workspace) {
        editing.panel.scrollIntoView({ block: "nearest" });
        return;
      }
      if (!mayLeave()) return;
      close();
      void open(anchor, workspace);
    } else if (editing && !editing.panel.contains(anchor)) {
      const destination = new URL(anchor.href, location.href);
      if (
        anchor.hasAttribute("download") ||
        (anchor.target && anchor.target !== "_self") ||
        (destination.origin === location.origin &&
          destination.pathname === location.pathname &&
          destination.search === location.search &&
          destination.hash)
      )
        return;
      if (!mayLeave()) {
        event.preventDefault();
        event.stopImmediatePropagation();
      } else close();
    }
  },
  true,
);
async function open(anchor, workspace) {
  const panel = node("section");
  panel.className = "panel inline-item-editor";
  panel.id = "item-editor";
  panel.setAttribute("aria-label", "Edit item");
  const heading = node("h2", "Edit item");
  const status = node("p", "Loading item fields…");
  status.setAttribute("role", "status");
  const cancel = node("button", "Cancel");
  cancel.type = "button";
  const save = node("button", "Save item");
  save.type = "button";
  save.disabled = true;
  save.dataset.inlineItemSave = "";
  const actions = node("div");
  actions.className = "inline-item-actions";
  actions.append(save, cancel);
  panel.append(heading, status, actions);
  workspace.querySelector(".item-workspace-heading").after(panel);
  const owner = {
    workspace,
    panel,
    anchor,
    dirty: false,
    busy: false,
    packId: "",
  };
  editing = owner;
  cancel.onclick = () => {
    if (editing === owner && mayLeave()) close();
  };
  panel.scrollIntoView({ block: "nearest" });
  let state, draft, index;
  const report = (error) => {
    status.textContent = error.message || String(error);
    status.setAttribute("role", "alert");
  };
  try {
    const target = targetFor(anchor);
    owner.packId = target.get("packId");
    state = await request("item?" + target);
    owner.editToken = state.editToken;
    if (editing !== owner || !panel.isConnected) {
      releaseSession(state.editToken);
      return;
    }
    if (
      state.group !== "items" ||
      state.record.id !== workspace.dataset.itemId ||
      state.pack.id !== target.get("packId")
    )
      throw Error("Item identity changed; no fields were opened.");
    draft = structuredClone(state.pack);
    index = draft.items.findIndex((item) => item.id === state.record.id);
    draft.items[index] = structuredClone(state.record);
    if (
      !Object.hasOwn(state.record, "lootSources") &&
      draft.id === intel.packId &&
      state.record.sourceIds.includes(intel.sourceId)
    ) {
      draft.items[index].lootSources = [
        ...new Set(
          Object.keys(intel.mapping)
            .filter((id) => intel.mapping[id] === state.record.id)
            .flatMap((id) => intel.items[id].lootSources || []),
        ),
      ];
    }
    const fields = node("div");
    fields.id = "editor-fields";
    const internal = node("div");
    internal.hidden = true;
    const section = node("select");
    section.id = "editor-section";
    const option = node("option");
    option.value = "items";
    section.append(option);
    const selection = node("select");
    selection.id = "editor-record";
    const row = node("option");
    row.value = String(index);
    selection.append(row);
    internal.append(section, selection);
    for (const id of ["record-picker-label", "add-record", "remove-record"]) {
      const n = node("span");
      n.id = id;
      internal.append(n);
    }
    panel.insertBefore(internal, actions);
    panel.insertBefore(fields, actions);
    const guided = createGuidedEditor({
      schema: state.schema,
      root: panel,
      getDraft: () => draft,
      mutateDraft: (mutator) => {
        if (owner.busy) throw Error("Wait for the current save");
        mutator(draft);
        owner.dirty = true;
        status.textContent = "Unsaved item changes";
      },
      isIdentityReadOnly: (path) => path.join(".") === `items.${index}.id`,
      onError: report,
    });
    guided.renderFields();
    status.textContent =
      "Edit fields below. Save writes this item to the local repository; inventory and progress stay unchanged.";
    save.disabled = false;
    fields
      .querySelector("input:not(:disabled), textarea, select")
      ?.focus({ preventScroll: true });
    save.onclick = async () => {
      if (owner.busy || editing !== owner) return;
      owner.busy = true;
      save.disabled = true;
      cancel.disabled = true;
      const controls = [
        ...fields.querySelectorAll("input, select, textarea, button"),
      ].map((n) => [n, n.disabled]);
      controls.forEach(([n]) => {
        n.disabled = true;
      });
      status.textContent = "Saving item… Keep this page open.";
      try {
        const saved = await request("save", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Item-Edit-Token": state.editToken,
          },
          body: JSON.stringify({ record: draft.items[index] }),
        });
        if (editing !== owner) return;
        showSaved(workspace, saved);
        state = saved;
        draft = structuredClone(saved.pack);
        index = draft.items.findIndex((item) => item.id === saved.record.id);
        owner.dirty = false;
        status.setAttribute("role", "status");
        status.textContent = `Saved to the local repository. Record status: ${saved.record.status}. Rebuild the guide to update other pages; your saved inventory is unchanged.`;
        guided.renderFields();
      } catch (error) {
        report(error);
      } finally {
        owner.busy = false;
        save.disabled = false;
        cancel.disabled = false;
        controls.forEach(([n, disabled]) => {
          if (n.isConnected) n.disabled = disabled;
        });
      }
    };
  } catch (error) {
    report(error);
  }
}
