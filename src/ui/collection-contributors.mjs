const escape = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export function renderCollectionContributors(row, { defer = false } = {}) {
  const refs = row.contributorRefs || [];
  if (!refs.length) return "";
  if (defer)
    return `<details class="collection-contributors" data-collection-lazy="${escape(JSON.stringify(refs))}"><summary>Used by ${refs.length} references</summary></details>`;
  return `<details class="collection-contributors"><summary>Used by ${refs.length} references</summary><ul>${refs.map((ref) => `<li><a data-collection-contributor="${escape(ref.kind + ":" + ref.id)}" href="${escape(ref.href)}">${escape(ref.name)}</a> <small>${escape(ref.kind === "item" ? "Additional build" : ref.kind)}</small></li>`).join("")}</ul></details>`;
}
