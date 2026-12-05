import { subjectKey } from "./verification-cases.mjs";
export function mapVerificationSubjects(
  snapshot,
  sourceId,
  readerBase = "/map/",
  registration = null,
) {
  if (
    !snapshot ||
    (!Array.isArray(snapshot.records) && !Array.isArray(snapshot.markers))
  )
    throw Error("Unsupported map capture; retain the previous capture.");
  const rows = snapshot.records || snapshot.markers;
  if (rows.length > 10000)
    throw Error("Map verification capture exceeds10,000 records.");
  const categories = new Map(
    (snapshot.categories || []).map((c) => [c.id, c.name]),
  );
  return rows.map((row) => {
    const mapId = row.mapId || snapshot.mapId || "hajin",
      floorId = String(row.floor ?? "unknown");
    const ref = {
      owner: "map-source",
      packId: sourceId,
      collection: "markers",
      recordId: String(row.id),
      mapId,
      floorId,
    };
    const coordinateVersion =
      row.coordinateSpaceVersion || snapshot.coordinateVersion || "unknown";
    const floor =
      (snapshot.floors || []).find((f) => String(f.id) === floorId) || null;
    const aligned =
      coordinateVersion === "hajin-official-v1-4096" ||
      (mapId === "x01" &&
        coordinateVersion === "dmzhub-x01-v1-wm-4096" &&
        !!floor) ||
      registration?.validated === true;
    const registered =
      aligned &&
      Number.isFinite(row.x) &&
      Number.isFinite(row.y) &&
      row.x >= 0 &&
      row.x <= 1 &&
      row.y >= 0 &&
      row.y <= 1;
    const record = {
      ...row,
      mapId,
      floor: floorId,
      coordinateVersion,
      registration: {
        state: registered ? "aligned-coordinate-space" : "unknown",
        floor,
        coordinateVersion,
      },
      description: row.notes || row.description || "",
    };
    const name =
      row.name ||
      row.title ||
      categories.get(row.categoryId) ||
      categories.get(row.category) ||
      "Unnamed source marker";
    return {
      ref,
      key: subjectKey(ref),
      name: String(name).slice(0, 200),
      kind: "marker",
      category: String(
        row.layer ||
          categories.get(row.categoryId) ||
          row.category ||
          "Map marker",
      ),
      mapId,
      floorId,
      packId: sourceId,
      aliases: [],
      record,
      sources: [
        {
          url: snapshot.sourcePage || snapshot.source || "",
          name: sourceId,
          date: snapshot.capturedAt || "unknown",
          status: "source-reported; gameplay unverified",
        },
      ],
      context: { mode: "dmz", build: "unknown", coordinateVersion },
      dependencies: {
        position: [floor, registration],
        route: [floor, row.path || null, registration],
      },
      readerURL:
        readerBase +
        (mapId === "x01" ? "x01/" : "") +
        "?" +
        new URLSearchParams({
          marker: String(row.id),
          floor: floorId,
          ...(mapId === "hajin" ? { "verification-source": sourceId } : {}),
        }),
      editorURL:
        readerBase +
        (mapId === "x01" ? "x01/" : "") +
        "?" +
        new URLSearchParams({
          marker: String(row.id),
          floor: floorId,
          "verification-edit": "1",
          ...(mapId === "hajin" ? { "verification-source": sourceId } : {}),
        }),
      registered,
    };
  });
}
export function routeVerificationSubjects(graph, readerBase = "/map/") {
  if (!graph || !Array.isArray(graph.edges) || graph.edges.length > 10000)
    throw Error("Unsupported bounded road graph.");
  return graph.edges.map((edge) => {
    const ref = {
      owner: "map-workspace",
      packId: "local-roads",
      collection: "edges",
      recordId: edge.id,
      mapId: graph.mapId,
    };
    return {
      ref,
      key: subjectKey(ref),
      name: "Road segment " + edge.id,
      kind: "map",
      category: "Route segments",
      mapId: graph.mapId,
      floorId: "surface",
      packId: "local-roads",
      aliases: [],
      record: {
        ...edge,
        coordinateVersion: graph.coordinateSpaceVersion,
        registration: graph.coordinateSpaceVersion,
      },
      sources: [],
      context: {
        mode: "dmz",
        build: "unknown",
        coordinateVersion: graph.coordinateSpaceVersion,
      },
      dependencies: {
        route: [
          graph.coordinateSpaceVersion,
          edge,
          (graph.nodes || []).filter(
            (n) => n.id === edge.from || n.id === edge.to,
          ),
        ],
      },
      readerURL: readerBase + "?tool=planner",
      editorURL: readerBase + "?tool=roads",
      registered: graph.coordinateSpaceVersion === "hajin-official-v1-4096",
    };
  });
}
