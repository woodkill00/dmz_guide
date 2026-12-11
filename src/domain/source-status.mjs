import { features, featureURL } from "../ui/feature-registry.mjs";
import { servicePath } from "./local-services.mjs";
const route = (id) => featureURL(features.find((f) => f.id === id));
export const sourceDomains = Object.freeze([
  {
    id: "maps",
    label: "Maps",
    scope:
      "Retained map checks; capture staging is separate from profile import",
    tools: [["Map updates", route("tool-updates")]],
  },
  {
    id: "weapons",
    label: "Weapons",
    scope:
      "Patch checks and DMZ reachability; *WZ stats remain untested in DMZ",
    tools: [
      ["Weapons", route("armory")],
      ["Review weapon updates", servicePath("manager", "/")],
    ],
  },
  {
    id: "items",
    label: "Items",
    scope:
      "Dated bundled source snapshot; not a live check or complete-game coverage",
    tools: [["Item maintenance", route("item-maintenance")]],
  },
  {
    id: "upgrades",
    label: "Upgrades",
    scope:
      "Dated TCNo reference; import/review/application results are not recorded here",
    tools: [["Upgrades", route("upgrades")]],
  },
]);
