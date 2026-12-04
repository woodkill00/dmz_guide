export function individualMarkers() {
  const mode = document.documentElement.dataset.markerDisplay;
  if (mode === "individual" || mode === "auto") return mode === "individual";
  try {
    return localStorage.getItem("hajin-marker-display-v1") === "individual";
  } catch {
    return false;
  }
}
/** View preference only; never writes source records or workspace progress. */
export function mountDisplayMode(host: HTMLElement) {
  const label = document.createElement("label"),
    input = document.createElement("input");
  label.className = "grid-toggle";
  input.type = "checkbox";
  input.id = "group-nearby-markers";
  input.checked = !individualMarkers();
  label.title =
    "Group nearby source markers at overview zoom. Zoom into a group or switch this off to inspect individual markers.";
  label.append(input, document.createTextNode("Group nearby"));
  host.append(label);
  const change = () => {
    try {
      localStorage.setItem(
        "hajin-marker-display-v1",
        input.checked ? "auto" : "individual",
      );
    } catch {
      /* Session display remains available. */
    }
    document.documentElement.dataset.markerDisplay = input.checked
      ? "auto"
      : "individual";
    document.dispatchEvent(new Event("map-display-mode-change"));
  };
  document.documentElement.dataset.markerDisplay = input.checked
    ? "auto"
    : "individual";
  input.addEventListener("change", change);
  return () => {
    input.removeEventListener("change", change);
    label.remove();
  };
}
