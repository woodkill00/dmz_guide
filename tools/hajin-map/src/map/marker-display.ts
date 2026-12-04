import L from "leaflet";
import { projectMarkerDisplay } from "./display-projection.ts";
import { individualMarkers } from "./display-mode.ts";
import { decorateDisplayGroup } from "./display-group.ts";
export type DisplayMarker = {
  id: string;
  marker: L.Marker;
  layer: L.LayerGroup;
  floor?: string | number | null;
};
/** View-only owner. Eligible input has already passed source/category/duplicate masks. */
export function mountMarkerDisplay(map: L.Map, groupLayer: L.LayerGroup) {
  let entries: readonly DisplayMarker[] = [],
    pinned: ReadonlySet<string> = new Set(),
    selected: string | undefined,
    disposed = false;
  const owned = new Map<L.LayerGroup, Set<L.Layer>>(),
    listeners = new Map<L.Marker, () => void>();
  const clusters = new Map<
    string,
    { marker: L.Marker; members: DisplayMarker[] }
  >();
  function paint() {
    if (disposed) return;
    const zoom = map.getZoom(),
      bounds = map.getPixelBounds(),
      pins = new Set(pinned);
    if (selected) pins.add(selected);
    const points = entries.map((entry) => {
      if (entry.marker.isPopupOpen()) pins.add(entry.id);
      const p = map.project(entry.marker.getLatLng(), zoom);
      return { ...entry, x: p.x, y: p.y };
    });
    const individual = individualMarkers();
    const projection = projectMarkerDisplay(points, {
      zoom,
      detailZoom: individual ? -100 : 3,
      bounds: {
        minX: bounds.min!.x,
        minY: bounds.min!.y,
        maxX: bounds.max!.x,
        maxY: bounds.max!.y,
      },
      pinnedIds: pins,
    });
    const wanted = new Map<L.LayerGroup, Set<L.Layer>>([
      [groupLayer, new Set()],
    ]);
    for (const point of projection.singles) {
      if (!wanted.has(point.layer)) wanted.set(point.layer, new Set());
      wanted.get(point.layer)!.add(point.marker);
    }
    const active = new Set<string>();
    for (const group of projection.groups) {
      active.add(group.id);
      let cluster = clusters.get(group.id);
      if (!cluster) {
        const marker = L.marker(map.unproject([group.x, group.y], zoom), {
          keyboard: true,
          icon: L.divIcon({
            className: "density-marker",
            html: "",
            iconSize: [44, 44],
          }),
        });
        cluster = { marker, members: [] };
        clusters.set(group.id, cluster);
        marker.on("click", () => {
          const latest = clusters.get(group.id);
          if (!latest || disposed) return;
          map.fitBounds(
            latest.members.map((member) => {
              const p = member.marker.getLatLng();
              return [p.lat, p.lng] as [number, number];
            }),
            { maxZoom: Math.max(3, map.getZoom() + 1), animate: false },
          );
          if (map.getZoom() < 3) map.setZoom(3, { animate: false });
          map.getContainer().focus({ preventScroll: true });
        });
      }
      cluster.members = group.members;
      cluster.marker.setLatLng(map.unproject([group.x, group.y], zoom));
      const label = `${group.members.length} markers · zoom to inspect`,
        element = cluster.marker.getElement();
      // Avoid replacing focused cluster elements on an unchanged repaint.
      if (element) {
        const badge = element.querySelector(".density-count");
        if (badge) badge.textContent = String(group.members.length);
        element.setAttribute("aria-label", label);
        element.title = label;
      } else
        cluster.marker.setIcon(
          L.divIcon({
            className: "density-marker",
            html:
              '<span class="density-count">' +
              String(group.members.length) +
              "</span>",
            iconSize: [44, 44],
          }),
        );
      cluster.marker
        .off("add")
        .on("add", () =>
          decorateDisplayGroup(
            cluster!.marker,
            group.id,
            cluster!.members.length,
          ),
        );
      decorateDisplayGroup(cluster.marker, group.id, group.members.length);
      wanted.get(groupLayer)!.add(cluster.marker);
    }
    for (const [layer, previous] of owned)
      for (const marker of previous)
        if (!wanted.get(layer)?.has(marker)) layer.removeLayer(marker);
    for (const [layer, members] of wanted)
      for (const marker of members)
        if (!layer.hasLayer(marker)) layer.addLayer(marker);
    owned.clear();
    for (const pair of wanted) owned.set(...pair);
    for (const [id, cluster] of clusters)
      if (!active.has(id)) {
        cluster.marker.off();
        clusters.delete(id);
      }
  }
  const redraw = () => paint();
  map.on("zoomend moveend", redraw);
  document.addEventListener("map-display-mode-change", redraw);
  return {
    show(
      next: readonly DisplayMarker[],
      pins: ReadonlySet<string> = new Set(),
    ) {
      if (disposed) return;
      entries = next;
      pinned = pins;
      if (selected && !next.some((entry) => entry.id === selected))
        selected = undefined;
      const current = new Set(next.map((entry) => entry.marker));
      for (const [marker, listener] of listeners)
        if (!current.has(marker)) {
          marker.off("click popupopen", listener);
          listeners.delete(marker);
        }
      for (const entry of next)
        if (!listeners.has(entry.marker)) {
          const listener = () => {
            selected = entry.id;
          };
          entry.marker.on("click popupopen", listener);
          listeners.set(entry.marker, listener);
        }
      paint();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      map.off("zoomend moveend", redraw);
      document.removeEventListener("map-display-mode-change", redraw);
      for (const [marker, listener] of listeners)
        marker.off("click popupopen", listener);
      listeners.clear();
      for (const [layer, members] of owned)
        for (const marker of members) layer.removeLayer(marker);
      owned.clear();
      for (const cluster of clusters.values()) cluster.marker.off();
      clusters.clear();
      entries = [];
    },
  };
}
