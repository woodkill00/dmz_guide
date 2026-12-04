/** Retain exact already-bound controls; only unopened hidden content leaves layout. */
export function deferHiddenPanel(root) {
  if (!root || !root.hidden) return { ensure() {}, dispose() {} };
  const nodes = [...root.childNodes];
  for (const node of nodes) node.remove();
  const ensure = () => {
    for (const node of nodes) if (node.parentNode !== root) root.append(node);
  };
  return { ensure, dispose: ensure };
}
