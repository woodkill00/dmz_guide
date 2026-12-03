import { referenceShell } from "./field-reference-page.mjs";
import { renderTraitTree } from "./trait-tree.mjs";
export function featurePages(packs, { fieldReference }) {
  return [
    {
      path: "/traits/builds/",
      page: "traits",
      title: "Trait builds",
      styles: [
        "/assets/src/ui/field-reference.css",
        "/assets/src/ui/trait-tree.css",
      ],
      scripts: ["/assets/src/client/field-reference.mjs"],
      body: referenceShell(
        packs,
        "Trait builds",
        "Save named selections, inspect documented constraints and compare builds. Unknown mechanics remain unknown.",
        `${renderTraitTree(fieldReference, { builder: true })}<div class="reference-builder"><section><form id="reference-build-form" class="reference-form"><label>Build name<input id="reference-build-name" maxlength="80" required></label><div class="trait-preset-controls"><label>Purpose<select id="reference-build-purpose"><option>Custom</option><option>Solo</option><option>Looting</option><option>Combat</option><option>X01</option></select></label><label><input type="checkbox" id="reference-build-preset"> Save as reusable preset</label><label>Preset<select id="reference-preset-select"><option value="">Choose a saved preset</option></select></label><button type="button" id="reference-preset-use">Use as new draft</button></div><p id="reference-unresolved" role="status"></p><button type="button" id="reference-remove-unresolved" hidden>Remove unavailable selections from draft</button><div id="reference-trait-options"></div><p id="reference-build-validation" role="status"></p><div class="actions"><button type="submit">Save build</button><button type="button" id="reference-build-new">New build</button><button type="button" id="reference-build-delete" disabled>Delete selected build</button></div></form></section><section><h2>Saved builds</h2><div id="reference-build-list" class="reference-build-list"></div><label>Compare with<select id="reference-build-compare"><option value="">Choose another build</option></select></label><div id="reference-build-difference"></div><h2>Run plan</h2><label>Named plan<select id="reference-plan-select"><option value="">Choose a plan</option></select></label><button id="reference-attach-build" type="button">Accept build for this plan</button><p><a href="/run-plan/">Manage named plans</a></p><div id="reference-plan-links"></div></section></div><section class="panel" id="reference-backups"><h2>Reference backup &amp; restore</h2><p>Includes trait builds, skin ownership and linked craft targets. Inventory, mission progress and weapon tracking remain separate.</p><button id="reference-export-raw" type="button">Export existing raw record</button><button id="reference-load-previous" type="button">Preview previous saved snapshot</button><button id="reference-export" type="button">Export saved reference workspace</button><button id="reference-export-draft" type="button">Export current draft</button><button id="reference-reload" type="button">Reload saved workspace</button><label>Restore file<input id="reference-import" type="file" accept=".json,application/json"></label><p id="reference-import-preview" role="status"></p><button type="button" id="reference-restore" hidden>Restore previewed workspace</button><button type="button" id="reference-import-cancel">Cancel preview</button><p><a href="/workspace-backup/">Whole-workspace file bundle</a></p></section>`,
        { kind: "builder", catalog: fieldReference },
      ),
    },
  ];
}
