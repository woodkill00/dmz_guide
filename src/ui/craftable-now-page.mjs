import { referenceShell } from "./field-reference-page.mjs";
export function featurePages(packs, { fieldReference }) {
  return [
    {
      path: "/crafting/available/",
      page: "craftable-now",
      title: "Craftable now",
      styles: ["/assets/src/ui/field-reference.css"],
      scripts: ["/assets/src/client/craftable-now.mjs"],
      body: referenceShell(
        packs,
        "Craftable now",
        "Compare material coverage with recipe eligibility. Build a priority-ordered trial without consuming saved inventory.",
        `<div class="actions"><label>Show<select id="craftable-filter"><option value="all">All recipes</option><option value="materials">Materials available</option><option value="ready">Confirmed craftable</option></select></label><a class="button" href="/recipes/x01/run/">X01 carried-material run planner</a><a class="button" href="/quick-collect/">Quick collect</a></div><details open><summary>Multi-item trial</summary><form id="craft-trial-add" class="profile-toolbar"><label>Recipe<select id="craft-trial-recipe"></select></label><label>Additional outputs<input id="craft-trial-quantity" type="number" min="1" max="1000000" value="1" required></label><button>Add target</button></form><div id="craft-trial-goals"></div><p id="craft-trial-notice"></p><div id="craft-trial-needs" class="reference-grid"></div><div class="profile-toolbar"><label>Named plan<select id="craft-trial-plan"><option value="">Choose a plan</option></select></label><button type="button" id="craft-trial-save">Save targets to plan</button><button type="button" id="craft-trial-load">Load plan targets</button><button type="button" id="craft-trial-clear">Clear trial</button><a href="/run-plan/">Manage plans</a></div><p>At most 100 trial targets, 32 saved targets per plan. Targets request additional outputs, even when the item is already owned.</p><button type="button" id="craft-trial-export">Export sanitized target list</button><label>Import target list<input id="craft-trial-import" type="file" accept=".json,application/json"></label><p id="craft-trial-import-preview" role="status"></p><button type="button" id="craft-trial-apply-import" hidden>Use previewed targets</button><button type="button" id="craft-trial-cancel-import">Cancel import</button></details><h2>Recipe availability</h2><noscript><p>Saved inventory calculations need JavaScript. <a href="/recipes/">Read the recipe directory</a>.</p></noscript><div class="reference-grid" id="reference-rows"></div>`,
        { kind: "craftable", catalog: fieldReference },
      ),
    },
  ];
}
