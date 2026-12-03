import { escapeHTML as e } from "./render.mjs";
import { traitTreeBranches } from "../domain/trait-tree.mjs";

export function renderTraitTree(catalog, { builder = false } = {}) {
  const branches = traitTreeBranches(catalog);
  return `<section class="trait-tree" data-trait-tree data-tree-builder="${builder}" data-tree-pack="${e(catalog.packId)}" aria-label="Interactive trait tree">
    <div class="trait-tree-toolbar"><div class="actions" role="group" aria-label="Trait tree branches">${[{ key: "all", name: "All trees" }, ...branches].map((b) => `<button type="button" disabled data-tree-startup-disabled data-tree-branch="${e(b.key)}" aria-pressed="${b.key === "all"}">${e(b.name)}</button>`).join("")}</div><div class="actions"><output data-tree-summary>${builder ? "0 selected" : "Explore traits"}</output><button type="button" disabled data-tree-startup-disabled data-tree-zoom="-1" aria-label="Zoom out trait tree">−</button><button type="button" disabled data-tree-startup-disabled data-tree-zoom="0">Reset zoom</button><button type="button" disabled data-tree-startup-disabled data-tree-zoom="1" aria-label="Zoom in trait tree">+</button></div></div>
    <div class="trait-tree-scroll" role="region" aria-label="Scrollable trait branches" tabindex="0"><div class="trait-tree-branches">${branches
      .map(
        (b) =>
          `<section class="trait-tree-branch trait-tree-${b.key}" data-tree-panel="${b.key}" aria-label="${e(b.name)} branch"><header><h3>${e(b.name)}</h3><small>${b.key === "prestige" ? "3 reveal slots" : "9 tiers"}</small></header><div class="trait-tree-canvas"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">${b.edges.map((points, index) => `<polyline data-tree-edge="${b.connections[index].from}|${b.connections[index].to}" points="${points}" vector-effect="non-scaling-stroke"/>`).join("")}</svg>${b.nodes
            .map((n) => {
              const shape =
                b.key === "scout"
                  ? '<circle cx="50" cy="50" r="47"/>'
                  : b.key === "warfighter"
                    ? '<polygon points="50,3 92,26 92,74 50,97 8,74 8,26"/>'
                    : b.key === "prestige"
                      ? '<polygon points="50,3 92,16 88,65 50,97 12,65 8,16"/>'
                      : '<rect x="3" y="3" width="94" height="94"/>';
              const name =
                n.record?.name ||
                (b.key === "prestige"
                  ? `Prestige slot ${n.tier}`
                  : `Random trait · tier ${n.tier}`);
              return `<button type="button" class="trait-tree-node" disabled data-tree-startup-disabled data-tree-node="${n.key}" data-tree-record="${e(n.recordId || "")}" data-tree-name="${e(name)}" data-tree-x="${n.x}" data-tree-tier="${n.tier}" aria-label="${e(name)}" aria-pressed="false" aria-haspopup="dialog" title="${e(n.record?.description ? name + ": " + n.record.description : name)}"><svg class="trait-tree-node-outline" viewBox="0 0 100 100" aria-hidden="true">${shape}</svg>${n.record ? `<span class="reference-image-fallback" role="img" aria-label="Image not yet available" data-reference-image="${e(n.record.id)}" data-reference-image-name="${e(n.record.name)}">◇</span>` : '<span aria-hidden="true">?</span>'}<span class="trait-tree-selected" aria-hidden="true">✓</span>${n.record ? `<span class="trait-tree-tooltip" aria-hidden="true">${e(name)}</span>` : ""}</button>`;
            })
            .join("")}</div></section>`,
      )
      .join("")}</div></div>
    <dialog class="trait-tree-inspector" data-tree-dialog aria-label="Trait details" tabindex="-1"><button type="button" data-tree-close aria-label="Close trait details" autofocus>Close</button><h3 data-tree-title>Select a trait</h3><p data-tree-description>Select a node to inspect it. Random traits and Prestige slots are revealed in game.</p><p data-tree-meta></p><div class="trait-personal-controls"><label data-tree-unlock-label hidden><input type="checkbox" data-tree-unlocked disabled> Unlocked · recorded by me</label><label data-tree-reveal-label hidden>Revealed trait<select data-tree-reveal disabled><option value="">Choose observed trait</option></select></label><button type="button" data-tree-save-reveal hidden>Save observation</button><button type="button" data-tree-clear-reveal hidden>Clear observation</button></div><p data-tree-personal-status role="status"></p><div class="actions"><button type="button" data-tree-export-personal hidden>Export unsaved draft</button><button type="button" data-tree-reload-personal hidden>Reload saved traits</button></div><div class="actions"><a data-tree-link hidden>Open trait page</a><a data-tree-source hidden target="_blank" rel="noopener noreferrer">View source ↗</a>${builder ? '<button type="button" data-tree-toggle hidden>Add to build</button>' : '<a class="button" href="/traits/builds/">Plan a build</a>'}</div></dialog>
    <small class="trait-tree-note">Source-reported layout · highlighted lines indicate adjacent selections, not verified unlock paths. Costs and unlock rules remain partially documented. <a href="https://dmzhub.gg/traits" target="_blank" rel="noopener noreferrer">DMZHub ↗</a></small>
    <noscript><p><a href="/traits/">Open the trait directory for record links and details.</a> Interactive build selection requires JavaScript.</p></noscript>
  </section>`;
}
