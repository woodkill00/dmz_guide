/** Display coordinates are projected world pixels at the current zoom, not game positions. */
export type DisplayPoint = {
  id: string;
  x: number;
  y: number;
  floor?: string | number | null;
  editable?: boolean;
};
export type DisplayBounds = {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
};
export function projectMarkerDisplay<T extends DisplayPoint>(
  points: readonly T[],
  options: {
    bounds: DisplayBounds;
    zoom: number;
    detailZoom?: number;
    pinnedIds?: ReadonlySet<string>;
    cellSize?: number;
    padding?: number;
  },
) {
  const {
    bounds,
    zoom,
    detailZoom = 0,
    pinnedIds = new Set<string>(),
    cellSize = 64,
    padding = 64,
  } = options;
  if (
    ![bounds.minX, bounds.minY, bounds.maxX, bounds.maxY].every(
      Number.isFinite,
    ) ||
    bounds.minX > bounds.maxX ||
    bounds.minY > bounds.maxY
  )
    throw Error("Invalid display bounds");
  if (
    !Number.isFinite(zoom) ||
    !Number.isFinite(detailZoom) ||
    !Number.isFinite(cellSize) ||
    cellSize < 16 ||
    cellSize > 256 ||
    !Number.isFinite(padding) ||
    padding < 0 ||
    padding > 256 ||
    points.length > 20000
  )
    throw Error("Invalid display options");
  const seen = new Set<string>(),
    singles: T[] = [],
    buckets = new Map<string, T[]>();
  let culled = 0;
  for (const point of points) {
    if (typeof point.id !== "string" || !point.id || seen.has(point.id))
      throw Error("Invalid display identity");
    seen.add(point.id);
    if (
      !Number.isFinite(point.x) ||
      !Number.isFinite(point.y) ||
      Math.abs(point.x) > 1e9 ||
      Math.abs(point.y) > 1e9
    )
      throw Error("Invalid display coordinate");
    if (
      point.floor != null &&
      !(
        typeof point.floor === "string" &&
        point.floor.length > 0 &&
        point.floor.length <= 128
      ) &&
      !(typeof point.floor === "number" && Number.isFinite(point.floor))
    )
      throw Error("Invalid display floor");
    const pinned = point.editable || pinnedIds.has(point.id);
    if (
      !pinned &&
      (point.x < bounds.minX - padding ||
        point.x > bounds.maxX + padding ||
        point.y < bounds.minY - padding ||
        point.y > bounds.maxY + padding)
    ) {
      culled++;
      continue;
    }
    if (pinned || zoom >= detailZoom) {
      singles.push(point);
      continue;
    }
    const key = JSON.stringify([
      point.floor ?? null,
      Math.floor(point.x / cellSize),
      Math.floor(point.y / cellSize),
    ]);
    const members = buckets.get(key) || [];
    members.push(point);
    buckets.set(key, members);
  }
  const groups: { id: string; x: number; y: number; members: T[] }[] = [];
  for (const [key, members] of buckets) {
    members.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    if (members.length === 1) {
      singles.push(members[0]);
      continue;
    }
    groups.push({
      id: "display-group:" + key,
      x: members.reduce((sum, p) => sum + p.x, 0) / members.length,
      y: members.reduce((sum, p) => sum + p.y, 0) / members.length,
      members,
    });
  }
  singles.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  groups.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return { singles, groups, culled };
}
