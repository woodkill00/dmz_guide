import destinations from "./map-destinations.json" with { type: "json" };
import { features, featureURL } from "./feature-registry.mjs";
import { featureLabel } from "./workspace-shell.mjs";
const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );

// Help owns the complete directory; the global menu stays compact.
export function renderMapToolDirectory({ mapBase = "/" } = {}) {
  const links = [...destinations.tools, ...destinations.planner]
    .map(([id]) => {
      const feature = features.find(
        (f) => f.id === (id === "boss-checklist" ? id : "tool-" + id),
      );
      if (!feature) throw Error("Unregistered help tool: " + id);
      return `<li><a data-map-tool="${escape(id)}" href="${escape(featureURL(feature, "help", { mapBase }))}" target="_blank" rel="noopener noreferrer">${escape(featureLabel(feature))}</a></li>`;
    })
    .join("");
  return `<details data-map-tool-directory><summary>All map tools</summary><p>Open a tool directly. Opening a view does not run an update or save your work.</p><ul>${links}</ul></details>`;
}
