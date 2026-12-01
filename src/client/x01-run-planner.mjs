import {
  defaultRunSettings,
  validateRunSettings,
  editRunSetting,
  plannerReference,
  plannerItems,
} from "../domain/x01-run-planner.mjs";
import {
  renderRunCards,
  renderRunDetailOutput,
  renderStackControls,
} from "../ui/x01-run-planner.mjs";
import { hydrateInventoryIcons } from "./inventory-icons.mjs";
export const runPreferenceKey = "dmz-x01-run-planner-v1";
const mounted = new WeakMap();
const iconPack = {
  id: plannerReference.packId,
  items: plannerItems,
  assets: [],
};
export function mountX01Planner(root) {
  if (!root) return null;
  if (mounted.has(root)) return mounted.get(root);
  const compact = root.dataset.x01Planner === "compact",
    events = new AbortController();
  let settings = defaultRunSettings(),
    selected = plannerReference.recipes[0].itemId,
    disposed = false,
    unsavedSession = false,
    readWarning = false,
    showSteps = false;
  const dirty = new Set();
  const notice = root.querySelector("[data-x01-notice]"),
    error = root.querySelector("[data-x01-error]");
  function read(fallback = defaultRunSettings()) {
    readWarning = false;
    try {
      const raw = localStorage.getItem(runPreferenceKey);
      if (!raw) return defaultRunSettings();
      if (raw.length > 16384) throw Error("Stored plan exceeds limit");
      return validateRunSettings(JSON.parse(raw));
    } catch {
      readWarning = true;
      notice.textContent =
        "Saved plan settings unavailable or invalid. Using session settings; inventory is untouched.";
      return structuredClone(fallback);
    }
  }
  settings = read();
  if (!compact) {
    const ids = new URL(location.href).searchParams.getAll("item");
    if (
      ids.length === 1 &&
      plannerReference.recipes.some((r) => r.itemId === ids[0])
    )
      selected = ids[0];
    else if (ids.length)
      notice.textContent = "Unknown item selection; showing the vest plan.";
  }
  const recipe = () =>
    plannerReference.recipes.find((r) => r.itemId === selected);
  function controls({ force = false } = {}) {
    for (const input of root.querySelectorAll("[data-x01-setting]"))
      if (force || !dirty.has(input))
        input.value = String(settings[input.dataset.x01Setting]);
    root.querySelector('[data-x01-setting="reservedSlots"]').max = String(
      settings.secureSlots,
    );
    for (const input of root.querySelectorAll("[data-x01-stack]"))
      if (force || !dirty.has(input))
        input.value = String(settings.stackLimits[input.dataset.x01Stack]);
    for (const input of root.querySelectorAll("[data-x01-yield]"))
      if (force || !dirty.has(input))
        input.value = String(settings.yields[input.dataset.x01Yield]);
    for (const input of root.querySelectorAll("[data-x01-confirm-stack]"))
      input.checked = settings.confirmedStacks.includes(
        input.dataset.x01ConfirmStack,
      );
    for (const input of root.querySelectorAll("[data-x01-confirm-yield]"))
      input.checked = settings.confirmedYields.includes(
        input.dataset.x01ConfirmYield,
      );
  }
  function paint() {
    if (disposed) return;
    const active = document.activeElement,
      oldOutput = root.querySelector("[data-x01-detail-output]"),
      focusedCard = active?.closest("[data-x01-card]"),
      focusedCardId = root.contains(focusedCard)
        ? focusedCard?.dataset.x01Card
        : null,
      focusedHref = focusedCardId ? active.getAttribute("href") : null,
      focusIndex = oldOutput?.contains(active)
        ? [...oldOutput.querySelectorAll("a,summary")].indexOf(active)
        : -1;
    const oldSteps = root.querySelector("[data-x01-steps]");
    if (oldSteps) showSteps = oldSteps.open;
    root.querySelector("[data-x01-cards]").innerHTML = renderRunCards(
      settings,
      { compact },
    );
    if (!compact)
      root.querySelector("[data-x01-detail-output]").innerHTML =
        renderRunDetailOutput(recipe(), settings);
    const steps = root.querySelector("[data-x01-steps]");
    if (steps) steps.open = showSteps;
    controls();
    if (focusedCardId) {
      const card = root.querySelector(
        `[data-x01-card="${CSS.escape(focusedCardId)}"]`,
      );
      const target =
        active.tagName === "BUTTON"
          ? card?.querySelector("button")
          : [...(card?.querySelectorAll("a") || [])].find(
              (link) => link.getAttribute("href") === focusedHref,
            );
      (target || card?.querySelector("a"))?.focus({ preventScroll: true });
    } else if (focusIndex >= 0)
      root
        .querySelectorAll(
          "[data-x01-detail-output] a,[data-x01-detail-output] summary",
        )
        [focusIndex]?.focus({ preventScroll: true });
    void hydrateInventoryIcons(iconPack, {
      root,
      retain: true,
      readOnly: true,
      visibleOnly: true,
    });
  }
  function detail() {
    if (compact) return;
    root.querySelector("[data-x01-picker]").value = selected;
    root.querySelector("[data-x01-limits]").innerHTML = renderStackControls(
      recipe(),
      settings,
    );
    dirty.clear();
  }
  function save(next, input) {
    validateRunSettings(next);
    settings = next;
    if (input) {
      input.removeAttribute("aria-invalid");
      dirty.delete(input);
    }
    const invalid = root.querySelector('[aria-invalid="true"]');
    error.hidden = !invalid;
    error.textContent = invalid
      ? "Another field has an invalid draft. Only valid settings have been saved."
      : "";
    try {
      localStorage.setItem(runPreferenceKey, JSON.stringify(settings));
      unsavedSession = false;
      notice.textContent =
        "Plan settings saved locally. Inventory is unchanged.";
    } catch {
      unsavedSession = true;
      notice.textContent =
        "Plan updated for this session. Settings could not be saved; inventory is unchanged.";
    }
    paint();
  }
  const numeric = (input) => {
    if (!/^\d+$/.test(input.value))
      throw Error(
        "Enter a whole number within this field's displayed limits. The last valid plan is retained.",
      );
    return Number(input.value);
  };
  root.addEventListener(
    "input",
    (event) => {
      if (
        event.target.matches(
          "[data-x01-setting],[data-x01-stack],[data-x01-yield]",
        )
      )
        dirty.add(event.target);
    },
    { signal: events.signal },
  );
  root.addEventListener(
    "change",
    (event) => {
      const input = event.target;
      try {
        if (input.matches("[data-x01-picker]")) {
          if (dirty.size) {
            input.value = selected;
            notice.textContent =
              "Finish or reset your stack-setting draft before switching items.";
            return;
          }
          if (!plannerReference.recipes.some((r) => r.itemId === input.value))
            return;
          selected = input.value;
          detail();
          paint();
          const url = new URL(location.href);
          url.searchParams.set("item", selected);
          history.replaceState(null, "", url);
          return;
        }
        let next = structuredClone(unsavedSession ? settings : read(settings)),
          key;
        if ((key = input.dataset.x01Setting)) {
          next[key] = numeric(input);
          if (key === "secureSlots")
            next.reservedSlots = Math.min(next.reservedSlots, next.secureSlots);
        } else if ((key = input.dataset.x01Stack))
          next = editRunSetting(next, "stack", key, numeric(input));
        else if ((key = input.dataset.x01Yield))
          next = editRunSetting(next, "yield", key, numeric(input));
        else if ((key = input.dataset.x01ConfirmStack))
          next.confirmedStacks = [
            ...next.confirmedStacks.filter((id) => id !== key),
            ...(input.checked ? [key] : []),
          ];
        else if ((key = input.dataset.x01ConfirmYield))
          next.confirmedYields = [
            ...next.confirmedYields.filter((id) => id !== key),
            ...(input.checked ? [key] : []),
          ];
        else return;
        save(next, input);
      } catch (reason) {
        input.setAttribute("aria-invalid", "true");
        error.hidden = false;
        error.textContent =
          reason.message +
          " Other edits and the last valid results are retained.";
      }
    },
    { signal: events.signal },
  );
  root.addEventListener(
    "click",
    (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.hasAttribute("data-x01-reset")) {
        dirty.clear();
        root
          .querySelectorAll("[aria-invalid]")
          .forEach((n) => n.removeAttribute("aria-invalid"));
        save(defaultRunSettings());
        controls({ force: true });
        return;
      }
      const id = button.dataset.x01Select;
      if (
        id &&
        !compact &&
        plannerReference.recipes.some((r) => r.itemId === id)
      ) {
        if (dirty.size) {
          notice.textContent =
            "Finish or reset your stack-setting draft before switching items.";
          return;
        }
        selected = id;
        detail();
        paint();
        const url = new URL(location.href);
        url.searchParams.set("item", id);
        history.replaceState(null, "", url);
        const heading = root.querySelector("[data-x01-detail-output] h2");
        heading.tabIndex = -1;
        heading.focus();
      }
    },
    { signal: events.signal },
  );
  window.addEventListener(
    "storage",
    (event) => {
      if (event.key !== runPreferenceKey && event.key !== null) return;
      if (dirty.size || unsavedSession) {
        notice.textContent =
          "Plan settings changed in another tab. Your draft is retained; unsaved session settings are not replaced. Finish or reset your settings.";
        return;
      }
      settings = read(settings);
      paint();
      if (!readWarning)
        notice.textContent = "Plan settings refreshed from another tab.";
    },
    { signal: events.signal },
  );
  window.addEventListener(
    "pageshow",
    (event) => {
      if (event.persisted && !dirty.size && !unsavedSession) {
        settings = read(settings);
        paint();
      }
    },
    { signal: events.signal },
  );
  detail();
  paint();
  root.dataset.x01Ready = "true";
  const api = {
    dispose() {
      disposed = true;
      events.abort();
      mounted.delete(root);
    },
  };
  mounted.set(root, api);
  return api;
}
if (typeof document !== "undefined")
  for (const root of document.querySelectorAll("[data-x01-planner]"))
    mountX01Planner(root);
