import {
  readActivity,
  enableActivity,
  clearActivity,
} from "../storage/activity-journal.mjs";
import { subscribeSaveReceipts } from "../storage/save-events.mjs";
const roots = [...document.querySelectorAll("[data-recorded-activity]")];
function paint() {
  for (const root of roots) {
    const status = root.querySelector("[data-activity-status]"),
      list = root.querySelector("[data-activity-rows]");
    list.replaceChildren();
    try {
      const doc = readActivity();
      status.textContent = doc
        ? `${doc.entries.length} recorded saves since${new Date(doc.startedAt).toLocaleString()}. No earlier history.`
        : "History disabled; canonical progress is unchanged.";
      root.querySelector("[data-activity-enable]").hidden = !!doc;
      root.querySelector("[data-activity-export]").hidden = root.querySelector(
        "[data-activity-clear]",
      ).hidden = !doc;
      if (doc)
        for (const row of [...doc.entries].reverse().slice(0, 10)) {
          const li = document.createElement("li");
          li.textContent = `${row.owner} · ${row.key} · revision${row.revision} · ${new Date(row.savedAt).toLocaleString()}`;
          list.append(li);
        }
    } catch {
      status.textContent =
        "History unavailable or invalid. Existing data retained; use browser storage recovery before enabling a replacement.";
      for (const button of root.querySelectorAll("button"))
        button.disabled = true;
    }
  }
}
for (const root of roots) {
  root.querySelector("[data-activity-enable]").onclick = () => {
    try {
      enableActivity();
      paint();
    } catch {
      root.querySelector("[data-activity-status]").textContent =
        "History could not be enabled. Progress is unchanged.";
    }
  };
  root.querySelector("[data-activity-clear]").onclick = () => {
    try {
      clearActivity();
      paint();
    } catch {
      root.querySelector("[data-activity-status]").textContent =
        "History could not be cleared.";
    }
  };
  root.querySelector("[data-activity-export]").onclick = () => {
    try {
      const doc = readActivity();
      if (!doc) return;
      const url = URL.createObjectURL(
          new Blob([JSON.stringify(doc, null, 2)], {
            type: "application/json",
          }),
        ),
        a = document.createElement("a");
      a.href = url;
      a.download = "dmz-recorded-saves.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch {
      root.querySelector("[data-activity-status]").textContent =
        "History export failed; progress is unchanged.";
    }
  };
}
if (roots.length) {
  paint();
  let unsubscribe = subscribeSaveReceipts(paint);
  window.addEventListener("pagehide", () => {
    unsubscribe?.();
    unsubscribe = null;
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      unsubscribe ??= subscribeSaveReceipts(paint);
      paint();
    }
  });
}
