import { verificationHref } from "../../../../src/domain/verification-cases.mjs";
import { guideURL } from "../site-paths.ts";
export { recordMapVerificationSave } from "../../../../src/client/verification-map-owner.mjs";
import { mapVerificationReturnURL } from "../../../../src/client/verification-map-owner.mjs";
export function mapVerificationReturnLink() {
  const link = document.createElement("a");
  link.href = guideURL(mapVerificationReturnURL());
  link.textContent = "Return to verification";
  return link;
}
export function mapVerificationLink(
  sourceId: string,
  recordId: string,
  mapId = "hajin",
  floor: string | number | null = null,
) {
  return guideURL(
    verificationHref(
      {
        owner: "map-source",
        packId: sourceId,
        collection: "markers",
        recordId,
        mapId,
        floorId: String(floor ?? "unknown"),
      },
      "position",
    ),
  );
}
export function mapVerificationAction(
  sourceId: string,
  recordId: string,
  mapId = "hajin",
  floor: string | number | null = null,
) {
  const link = document.createElement("a");
  link.href = mapVerificationLink(sourceId, recordId, mapId, floor);
  link.textContent = "Verify this location";
  return link;
}
