import type L from "leaflet";
export function decorateDisplayGroup(
  marker: L.Marker,
  id: string,
  count: number,
) {
  const node = marker.getElement();
  if (!node) return;
  node.dataset.displayGroup = id;
  node.setAttribute("aria-label", `${count} markers · zoom to inspect`);
  node.setAttribute("role", "button");
  node.onkeydown = (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      marker.fire("click");
    }
  };
}
