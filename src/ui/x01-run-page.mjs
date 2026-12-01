import { runPlannerShell, x01RunURL } from "./x01-run-planner.mjs";
import { x01Printer, validateX01Printer } from "../content/x01-printer.mjs";
export function featurePages(packs) {
  const pack = packs.find((p) => p.id === x01Printer.packId);
  if (!pack)
    return [
      {
        path: x01RunURL(),
        page: "x01-printer-run",
        title: "X01 printer run planner",
        body: "<h1>X01 printer run planner</h1><p>The source-backed X01 catalog is not included in this build.</p>",
      },
    ];
  validateX01Printer(x01Printer, pack);
  return [
    {
      path: x01RunURL(),
      page: "x01-printer-run",
      title: "X01 printer run planner",
      body: `<header class="page-heading"><p class="eyebrow">X01 · PACK, PRINT, RETURN</p><h1>X01 printer run planner</h1><p>Choose an item and see the largest batch that fits your secure slots on entry and return, including temporary working space.</p></header>${runPlannerShell()}`,
      scripts: ["/assets/src/client/x01-run-planner.mjs"],
      styles: ["/assets/src/ui/x01-run-planner.css"],
    },
  ];
}
