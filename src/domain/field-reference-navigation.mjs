import {
  filterLocations,
  placementReason,
  projectLocation,
} from "./locations.mjs";
import { spoilerGuard, projectSpoilerValue } from "./progression.mjs";
import { mapPath } from "./map-routes.mjs";
const path = (group, id) =>
  `/${group}/${encodeURIComponent(id).replace(/%3A/gi, "--")}/`;
export function locationDirectory(pack, filters = {}) {
  return filterLocations(pack, filters)
    .map((r) => {
      const map = pack.maps.find((m) => m.id === r.mapId);
      return {
        ...r,
        packId: pack.id,
        href: path("locations", r.id),
        mapName: map?.name || r.mapId,
        placement: projectLocation(map, r),
        reason: placementReason(map, r),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}
export function storyDirectory(pack, { reveal = false, query = "" } = {}) {
  const guard = spoilerGuard(pack, reveal);
  return pack.objectives
    .filter(
      (r) =>
        r.track === "dmz-story" &&
        (reveal ||
          (!r.spoiler &&
            !guard.contains(r.id) &&
            !guard.contains(r.name) &&
            !guard.contains(r.description))) &&
        (!query ||
          [r.name, r.description]
            .join(" ")
            .toLowerCase()
            .includes(query.toLowerCase())),
    )
    .map((r) => ({
      ...projectSpoilerValue(r, guard),
      packId: pack.id,
      href: path("objectives", r.id),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
export function mapFeatureDirectory(snapshot) {
  if (
    snapshot.mapId !== "x01" ||
    snapshot.schemaVersion !== 1 ||
    snapshot.coordinateVersion !== "dmzhub-x01-v1-wm-4096" ||
    !Array.isArray(snapshot.markers) ||
    snapshot.markers.length > 5000
  )
    throw Error("Unsupported map reference snapshot");
  const seen = new Set();
  return snapshot.markers
    .map((marker) => {
      const category = snapshot.categories.find(
          (c) => c.id === marker.categoryId,
        ),
        floor = snapshot.floors.find((f) => f.id === marker.floor);
      if (
        !/^dmzhub-[0-9]+$/.test(marker.id) ||
        seen.has(marker.id) ||
        !category ||
        !floor ||
        ![1, 2].includes(marker.floor) ||
        ![marker.x, marker.y].every(
          (n) => Number.isFinite(n) && n >= 0 && n <= 1,
        )
      )
        throw Error("Invalid registered map reference");
      seen.add(marker.id);
      return {
        id: marker.id,
        name: marker.title || category.name,
        category: category.name,
        mapId: "x01",
        mapName: "X01 Black Site",
        floor: String(marker.floor),
        floorName: floor.name,
        href: mapPath(
          `/x01/?floor=${marker.floor}&marker=${encodeURIComponent(marker.id)}`,
        ),
        sourceUrl: snapshot.source,
        coordinateVersion: snapshot.coordinateVersion,
      };
    })
    .sort(
      (a, b) =>
        a.floor.localeCompare(b.floor) ||
        a.name.localeCompare(b.name) ||
        a.id.localeCompare(b.id),
    );
}
