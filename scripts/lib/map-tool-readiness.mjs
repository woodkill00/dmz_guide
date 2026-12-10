// Serialized into an isolated browser by the topology observer.
// Tool links need not exist in the global sidebar: inspect the visible owner.
export function mapToolReadiness(tool) {
  if (document.querySelector("#tool-navigation-error")) return true;
  return [...document.querySelectorAll("[data-ui-tool-target]")].some(
    (node) =>
      node.dataset.uiToolTarget === tool &&
      node.getClientRects().length > 0 &&
      getComputedStyle(node).visibility !== "hidden",
  );
}
