import { features, featureURL } from "./feature-registry.mjs";
import { featureLabel } from "./workspace-shell.mjs";
import { e, pageHeading } from "./render.mjs";
export const mapAdministrationGroups = [
  {
    id: "sources",
    label: "Sources & review",
    copy: "Review staged updates, registration and coverage before applying source changes.",
    ids: [
      "tool-health",
      "tool-updates",
      "tool-sources",
      "tool-review",
      "tool-duplicates",
      "tool-completeness",
      "tool-discrepancies",
      "tool-source-check",
      "tool-update-impacts",
    ],
  },
  {
    id: "roads",
    label: "Roads & verification",
    copy: "Inspect road data, route alternatives and reported accuracy.",
    ids: [
      "tool-roads",
      "tool-road-verification",
      "tool-route-alternatives",
      "tool-accuracy",
      "tool-route-suggestions",
      "tool-relationships",
    ],
  },
  {
    id: "content",
    label: "Map content",
    copy: "Maintain custom points, icons, backgrounds and location observations.",
    ids: [
      "tool-points",
      "tool-icons",
      "tool-backgrounds",
      "tool-observations",
      "tool-comparisons",
    ],
  },
  {
    id: "backups",
    label: "Backups & settings",
    copy: "Use the map-specific backup, recovery and configuration tools.",
    ids: [
      "tool-backups",
      "tool-recovery",
      "tool-packs",
      "tool-settings",
      "tool-backup-guide",
    ],
  },
];
const link = (id) => {
  const feature = features.find((f) => f.id === id);
  if (!feature) throw Error("Unknown map administration destination: " + id);
  return `<a class="button secondary" data-workspace-link data-feature-id="${e(id)}" href="${e(featureURL(feature))}">${e(featureLabel(feature))}</a>`;
};
export function renderMapAdministration() {
  return (
    pageHeading(
      "MAP WORKSPACE",
      "Map administration",
      "Review map data, routing and backups. Opening a tool does not run a source update or change your saved progress.",
    ) +
    `<div class="actions">${["hajin-map", "map-help", "workspace-backup", "features"].map(link).join("")}</div>` +
    mapAdministrationGroups
      .map(
        (group, index) =>
          `<details class="panel" data-map-admin-group="${group.id}"${index === 0 ? " open" : ""}><summary>${e(group.label)}</summary><p>${e(group.copy)}</p><div class="actions">${group.ids.map(link).join("")}</div></details>`,
      )
      .join("") +
    `<details class="panel"><summary>Local startup & storage</summary><p>Run <code>npm run local</code> from the repository to serve the guide and maps together. Use the address printed by the server.</p><p>Standalone map development remains available with <code>npm run map:dev</code>. Repository editing uses the optional author service.</p><p>Waypoints are manually tracked, not live game GPS. Source roads and pixel distances do not establish verified travel times or passable routes.</p><p>Progress stays in this browser. Guide and map backups use separate formats; use their respective recovery tools. They do not automatically synchronize.</p><div class="actions">${["safe-runs", "loot-runs", "map-help", "maps", "help"].map(link).join("")}</div></details>`
  );
}
