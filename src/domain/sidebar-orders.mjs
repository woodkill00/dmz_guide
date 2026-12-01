import { ordersPageCoverage } from "./progression.mjs";
import { chapterReaderPath } from "./mission-chapter.mjs";
import { hajinOrderSequence } from "../content/hajin-order-sequence.mjs";
export function orderPageLinks(pack) {
  if (pack.id === "official:mw4-dmz-starter")
    return [
      ...hajinOrderSequence.pages.map((row) => ({
        area: "hajin",
        path: chapterReaderPath(`hajin-${row.page}`),
        label: `Hajin page ${row.page}${row.label === `Page ${row.page}` ? "" : ` · ${row.label}`}`,
      })),
      ...ordersPageCoverage(pack, 5, "x01").map((row) => ({
        area: "x01",
        path: chapterReaderPath(`x01-${row.page}`),
        label: `X01 page ${row.page}`,
      })),
    ];
  return ["hajin", "x01"].flatMap((area) =>
    ordersPageCoverage(pack, area === "hajin" ? 24 : 5, area)
      .filter((row) => row.state === "recorded")
      .map((row) => ({
        area,
        path: chapterReaderPath(`${area}-${row.page}`),
        label: `${area === "x01" ? "X01" : "Hajin"} page ${row.page}`,
      })),
  );
}
