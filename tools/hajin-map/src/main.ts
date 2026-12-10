import { mapMarkup } from './site-paths.ts';
import {mountDisplayMode} from './map/display-mode.ts';
import {mountSelectionDiagnostics} from './map/selection-diagnostics.ts';
import {mountMapWorkspaceLayout} from './map/workspace-layout.ts';
import {mountSidebarSections} from './map/sidebar-sections.ts';
import {mountFieldToolbar} from './map/field-toolbar.ts';
import {keyGridFocus} from './map/key-grid-control.ts';
import {mountKeyMarkerTarget} from './map/key-marker-link.ts';
import { parseToolTarget } from './tool-links.ts';
import 'leaflet/dist/leaflet.css';
import './styles.css';
import "../../../src/ui/connected-workflows.css";
import { createMapView, type MapState } from './map/map-view';
import { hajin } from './map/hajin';
import { createSourceMarkers } from './map/source-markers';
import { markerSources as defaultMarkerSources } from './map/marker-sources';
import { loadLocalProviderSources } from './map/local-providers';
import type { MarkerSource } from './map/marker-sources';
import { loadCurrentCaptures } from './map/current-captures';
import { mountWorkspace } from './workspace/app';
import { mountMapMenuLayout } from './map/menu-layout';

const icon = (name: string) => {
  const paths: Record<string, string> = {
    cross: '<circle cx="12" cy="12" r="7"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/>',
    reset: '<path d="M3 9a9 9 0 1 1 1 9M3 3v6h6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
    expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5"/>',
    arrow: '<path d="M7 17 17 7M7 7h10v10"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Zm6-3v15m6-12v15"/>',
    layers: '<path d="m12 3 10 6-10 6L2 9Zm-9 11 9 5 9-5M3 18l9 5 9-5"/>',
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] ?? ''}</svg>`;
};

const sourceInfo = `
  <p class="eyebrow">MAP INTELLIGENCE</p>
  <h2>Know the ground.</h2>
  <p>Explore Hajin’s roads, rivers and districts. This is the foundation of your personal DMZ field guide.</p>
  <div class="info-rule"></div>
  <h3>The background</h3>
  <p>Official Hajin terrain imagery and optional official location icons. Your own gameplay discoveries will remain a separate layer.</p>
  <a class="source-link" href="${hajin.source}" target="_blank" rel="noopener noreferrer">Open official map ${icon('arrow')}</a>
  <h3>Map details</h3>
  <dl><div><dt>Coverage</dt><dd>Full surface map</dd></div><div><dt>Resolution</dt><dd>4096 × 4096</dd></div><div><dt>Source captured</dt><dd>25 Oct 2026</dd></div></dl>
  <p class="small-note">Orange terrain and reactor shading are part of the source image. They do not show live match conditions.</p>
  <div class="info-rule"></div>
  <p><a href="/help.html" target="_blank" rel="noopener noreferrer">Read the full workspace guide — tools, icons, updates and backups</a></p>
  <h3>Navigation</h3>
  <p>Drag to explore. Scroll or pinch to zoom. Use Reset view to see the full map.</p>
  <p class="small-note">Keyboard: focus the map, use arrow keys to pan and + / − to zoom. Tab moves to the next control.</p>
  <p class="independent">An independent fan project. Not affiliated with Activision or Infinity Ward.</p>`;

const modernKey = document.documentElement.dataset.uiVariant === 'modern';
document.querySelector<HTMLDivElement>('#app')!.innerHTML = mapMarkup(`
  <a class="skip-link" href="#map">Skip to map</a>
  <header class="app-header">
    <a class="brand" href="/" aria-label="Hajin Field Guide home"><span class="brand-mark">${icon('cross')}</span><span>FIELD GUIDE<span class="brand-sub">MODERN WARFARE · DMZ</span></span></a>
    <div class="header-center"><span class="status-dot"></span> HAJIN EXCLUSION ZONE</div>
    <div class="header-links"><div class="local-badge"><span></span> LOCAL EDITION</div><a class="help-link" href="/x01.html">X01 map</a><a id="open-help" class="help-link" href="/help.html" target="_blank" rel="noopener noreferrer">Help</a></div>
  </header>
  <main class="workspace">
    <aside id="map-key" class="sidebar" aria-label="Map key">
      <div class="sidebar-heading"><span class="section-number">MAP KEY</span><button id="close-key" class="key-close" aria-label="Hide map key" title="Retract menu and expand map">‹</button></div>
      ${modernKey ? `<div id="key-controls" data-section-name="controls" class="key-toolbar">
        <div class="key-quick-controls"><label class="grid-toggle"><input id="show-coordinate-grid" type="checkbox" checked aria-label="Coordinate grid (A–J / 1–9)" aria-describedby="coordinate-grid-help">Grid</label><div class="layer-bulk"><button id="key-show-all" disabled>Show all</button><button id="key-hide-all" disabled>Hide all</button></div></div>
        <div class="key-status-toolbar"><div class="key-stats-line"><div class="key-count"><span>Source markers</span><p id="key-summary" role="status">Loading…</p></div><details id="key-map-info"><summary aria-label="Map display details" title="Map display details">${icon('info')}</summary><div class="key-info-body"><p id="coordinate-grid-help">Grid A–J / 1–9 follows the source map. Unlabelled margins show —.</p><p id="key-summary-details">Loading source details…</p></div></details></div><div id="key-update-slot"></div></div>
        <p id="key-availability-warning" role="status" hidden></p>
      </div>` : `<div id="key-controls" data-section-name="controls" class="key-toolbar"><p>Choose the symbols shown on your map.</p><label class="grid-toggle"><input id="show-coordinate-grid" type="checkbox" checked aria-describedby="coordinate-grid-help"> Coordinate grid (A–J / 1–9)</label><p id="coordinate-grid-help" class="small-note">Source-aligned tactical grid. Unlabelled margins show —.</p><div class="layer-bulk"><button id="key-show-all" disabled>Show all</button><button id="key-hide-all" disabled>Hide all</button></div><p id="key-summary" role="status">Loading icons…</p></div>`}
      <div id="map-key-resizer" class="key-resizer" role="separator" aria-label="Resize map key sections" aria-orientation="horizontal" aria-controls="key-controls map-key-content" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0" tabindex="0" title="Drag or use Up and Down to resize map key sections"></div>
      <div id="map-key-content" data-section-name="layers" class="key-content"></div>
      <div class="overlay-summary">${icon('map')}<div><strong id="official-summary">Loading official locations…</strong><span>No authored markers yet</span></div><span id="official-summary-count" class="marker-count">—</span></div>
    </aside>
    <section class="map-workspace" aria-label="Hajin interactive map">
      <div id="map" tabindex="0" role="region" aria-label="Hajin map. Arrow keys pan. Plus and minus zoom." aria-describedby="map-help"></div>
      <div class="map-heading"><span class="eyebrow">THE EXCLUSION ZONE</span><h1>HAJIN<span>하진</span></h1><p>Your next deployment starts here.</p></div>
      <div class="map-top-right"><button id="toggle-key" class="key-toggle" aria-controls="map-key" aria-expanded="true">${icon('map')}<span>Map key</span></button><span class="north-indicator" aria-label="Map north is up"><span>↑</span>N</span><button id="fullscreen" class="icon-button" aria-label="Enter fullscreen" title="Fullscreen">${icon('expand')}</button></div>
      <div class="map-controls" role="group" aria-label="Map navigation">
        <button id="zoom-in" class="icon-button" aria-label="Zoom in" title="Zoom in" data-map-control disabled>${icon('plus')}</button>
        <button id="zoom-out" class="icon-button" aria-label="Zoom out" title="Zoom out" data-map-control disabled>${icon('minus')}</button>
        <span class="control-divider"></span>
        <button id="reset" class="icon-button" aria-label="Reset view" title="Reset view" data-map-control disabled>${icon('reset')}</button>
        <button id="layers" class="icon-button" aria-label="Map sources and layers" title="Map sources and layers">${icon('layers')}</button>
        <button id="info" class="icon-button" aria-label="Map information and keyboard help" title="Map information">${icon('info')}</button>
      </div>
      <div class="map-bottom-bar"><span class="map-position"><span><span class="coordinate-label">GRID</span><span id="grid-position">—</span></span><span><span class="coordinate-label">IMAGE POSITION</span><span id="position">X — &nbsp; Y —</span></span></span><span id="zoom-level">OVERVIEW</span></div>
      <div id="map-status" class="map-status" role="status" aria-live="polite"><span class="loader"></span><strong>Preparing the terrain</strong><p>Loading the Hajin background…</p></div>
      <p id="map-help" class="sr-only">Drag or use arrow keys to pan. Scroll, pinch, or use the zoom buttons to zoom. Reset view fits the whole map. Image positions are not in-game grid coordinates.</p>
      <footer class="map-credit"><a href="${hajin.source}" target="_blank" rel="noopener noreferrer">Official Hajin map & icons</a><span>© 2026 Activision Publishing, Inc.</span></footer>
    </section>
  </main>
  <dialog id="info-dialog" aria-labelledby="dialog-title"><div class="dialog-top"><span id="dialog-title">FIELD NOTES</span><button id="close-info" aria-label="Close map information">Close <span aria-hidden="true">×</span></button></div><div class="dialog-content">${sourceInfo}</div></dialog>
  <dialog id="layers-dialog" aria-labelledby="layers-title"><div class="dialog-top"><span id="layers-title">SOURCES & LAYERS</span><button id="close-layers" aria-label="Close map layers">Close <span aria-hidden="true">×</span></button></div><div class="layers-explanation">Choose a website, then pick the categories you want to see. Your choices are saved in this browser.</div><div id="source-controls" class="dialog-content"></div></dialog>`);

const keyBreakpoint = window.matchMedia('(max-width: 760px)');
// Keep the server-rendered menu outside map event handling, below its header.
const sharedNavigation=document.querySelector<HTMLElement>('.companion-nav');
if(sharedNavigation)document.querySelector('.app-header')!.after(sharedNavigation);
const keyPanel = document.querySelector<HTMLElement>('#map-key')!;
const keyInfo=document.querySelector<HTMLDetailsElement>('#key-map-info');
keyInfo?.addEventListener('keydown',event=>{if(event.key==='Escape'&&keyInfo.open){event.preventDefault();event.stopPropagation();keyInfo.open=false;keyInfo.querySelector<HTMLElement>('summary')?.focus({preventScroll:true});}});
keyInfo?.addEventListener('toggle',()=>{if(keyInfo.open){const updates=document.querySelector<HTMLDetailsElement>('.key-updates-menu');if(updates)updates.open=false;}});

const keyToggle = document.querySelector<HTMLButtonElement>('#toggle-key')!;
const keyControls = document.querySelector<HTMLElement>('#key-controls')!;
const keyDivider = document.querySelector<HTMLElement>('#map-key-resizer')!;
const keyHeading = document.querySelector<HTMLElement>('.sidebar-heading')!;
const keySummary = document.querySelector<HTMLElement>('.overlay-summary')!;
const keySplit=document.documentElement.dataset.uiVariant==='modern'?{refresh:()=>{}}:mountSidebarSections({root:keyPanel,panes:[keyControls,document.querySelector<HTMLElement>('#map-key-content')!],dividers:[keyDivider],fixed:[keyHeading,keySummary],shares:[.42,.58],minimum:120});
const scheduleKeySplitSync=keySplit.refresh;
let keyOpen = document.documentElement.dataset.uiVariant==='modern'||!keyBreakpoint.matches;
function setKeyOpen(open: boolean, returnFocus = false) {
  keyOpen = open;
  keyPanel.hidden = !open;
  document.querySelector('.workspace')!.classList.toggle('key-hidden', !open);
  keyToggle.setAttribute('aria-expanded', String(open));
  if (open) scheduleKeySplitSync();
  if (returnFocus) keyToggle.focus();
}
setKeyOpen(keyOpen);
keyToggle.addEventListener('click', () => {
  // This button is an explicit opener. Clicking it must never hide an already open key.
  if(modernLayout){document.dispatchEvent(new Event("ui-map-layers"));return;}
  setKeyOpen(true);

  document.querySelector<HTMLButtonElement>('#key-show-all')!.focus();
});
document.querySelector('#close-key')!.addEventListener('click', () => {if(modernLayout){modernLayout.showMap();document.querySelector<HTMLElement>('#ui-map-view')?.focus();}else setKeyOpen(false,true);});
keyPanel.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); if(modernLayout){modernLayout.showMap();document.querySelector<HTMLElement>('#ui-map-view')?.focus();}else setKeyOpen(false, true); } });
keyBreakpoint.addEventListener('change', event => {if(!modernLayout)setKeyOpen(!event.matches);});

const status = document.querySelector<HTMLDivElement>('#map-status')!;
let state: MapState = 'loading';
let focusRequestedKeyGrid=()=>{};
function updateState(next: MapState) {
  state = next;
  if(next==='ready'){document.querySelector<HTMLElement>('#map')!.dataset.uiToolTarget='map';focusRequestedKeyGrid();}
  document.querySelector('#map')!.setAttribute('aria-busy', String(next === 'loading'));
  document.querySelectorAll<HTMLButtonElement>('[data-map-control]').forEach(button => { button.disabled = next !== 'ready'; });
  status.hidden = next === 'ready';
  status.classList.toggle('failed', next === 'failed');
  if (next === 'loading') status.innerHTML = '<span class="loader"></span><strong>Preparing the terrain</strong><p>Loading the Hajin background…</p>';
  if (next === 'failed') {
    status.innerHTML = `<span class="failure-symbol" aria-hidden="true">!</span><strong>The map couldn’t load</strong><p>Try loading the background again.</p><button id="retry">Retry map</button><a href="${hajin.source}" target="_blank" rel="noopener noreferrer">View the official source ↗</a>`;
    document.querySelector('#retry')!.addEventListener('click', () => viewer.retry());
  }
}

export const viewer = createMapView(document.querySelector<HTMLElement>('#map')!, updateState, (x, y, grid) => {
  document.querySelector('#grid-position')!.textContent=grid??'—';
  document.querySelector('#position')!.textContent = x === null ? 'X —   Y —' : `X ${String(x).padStart(4, '0')}   Y ${String(y).padStart(4, '0')}`;
}, zoom => { document.querySelector('#zoom-level')!.textContent = `ZOOM ${Math.round(100 * 2 ** (zoom - 4))}%`; });
focusRequestedKeyGrid=keyGridFocus(viewer.map,viewer.coordinateGrid.supported,location.search);
const modernLayout=mountMapWorkspaceLayout();
const gridToggle=document.querySelector<HTMLInputElement>('#show-coordinate-grid')!;
gridToggle.checked=viewer.coordinateGrid.isVisible();gridToggle.disabled=!viewer.coordinateGrid.supported;
gridToggle.addEventListener('change',()=>viewer.coordinateGrid.setVisible(gridToggle.checked));
const disposeDisplayMode=mountDisplayMode(gridToggle.closest('.key-quick-controls')??document.querySelector<HTMLElement>('#key-controls')!);

const sourceStatus = new Map<string, { visible: number; total: number; state: string }>();
async function startSources() {
const markerSources = [...defaultMarkerSources];
if (import.meta.env.VITE_LOCAL_PROVIDER_SNAPSHOTS === '1') {
  try {
    markerSources.push(...await loadLocalProviderSources());
    for(const current of await loadCurrentCaptures()){
      const index=markerSources.findIndex(s=>s.id===current.id);
      if(index<0)markerSources.push(current);else markerSources[index]=current;
    }
  }
  catch {
    const warning = document.createElement('p'); warning.id = 'local-provider-load-error'; warning.setAttribute('role', 'alert');
    warning.textContent = 'Local provider captures could not load. Check the local manifest and registration evidence; the official map remains available.';
    document.querySelector('#map-key-content')!.prepend(warning);
  }
}
const createSource = (source: MarkerSource) => {
  const slot = document.createElement('section'); slot.className = 'source-slot'; slot.dataset.sourceSlot = source.id; slot.setAttribute('aria-label', `${source.name} layers`);
  document.querySelector('#source-controls')!.append(slot);
  const keySlot = document.createElement('section'); keySlot.className = 'key-source'; keySlot.dataset.keySource = source.id; keySlot.setAttribute('aria-label', `${source.name} map key`);
  document.querySelector('#map-key-content')!.append(keySlot);
  return createSourceMarkers(source, viewer.map, slot, (visible, total, state) => {
    sourceStatus.set(source.id, { visible, total, state });
    const values = [...sourceStatus.values()];
    const shown = values.reduce((sum, item) => sum + item.visible, 0);
    const available = values.reduce((sum, item) => sum + item.total, 0);
    const failed = values.some(item => item.state === 'failed');
    if (document.querySelector<HTMLElement>('#workspace-dialog')?.dataset.ready !== 'true') {
    document.querySelector('#official-summary')!.textContent = failed ? 'Some source locations unavailable' : `${shown} / ${available} imported locations`;
    document.querySelector('#official-summary-count')!.textContent = String(shown);
    document.querySelector('#key-summary')!.textContent = `${shown} / ${available} locations shown${failed ? ' · source unavailable' : ''}`;
    const loading = sourceStatus.size < markerSources.length || values.some(item => item.state === 'loading');
    document.querySelectorAll<HTMLButtonElement>('#key-show-all, #key-hide-all').forEach(button => { button.disabled = loading || values.every(item => item.state === 'failed'); });
    }
  }, keySlot);
};
const sources=markerSources.map(createSource);
document.querySelector('#key-show-all')!.addEventListener('click', () => sources.forEach(source => source.setAll(true)));
document.querySelector('#key-hide-all')!.addEventListener('click', () => sources.forEach(source => source.setAll(false)));
const layersDialog = document.querySelector<HTMLDialogElement>('#layers-dialog')!;
document.querySelector('#layers')!.addEventListener('click', () => {if(modernLayout){authorWorkspace.showLayers();}else layersDialog.showModal();});
document.querySelector('#close-layers')!.addEventListener('click', () => layersDialog.close());

document.querySelector('#zoom-in')!.addEventListener('click', () => viewer.zoomIn());
document.querySelector('#zoom-out')!.addEventListener('click', () => viewer.zoomOut());
document.querySelector('#reset')!.addEventListener('click', () => viewer.reset());
const dialog = document.querySelector<HTMLDialogElement>('#info-dialog')!;
document.querySelector('#info')!.addEventListener('click', () => {if(modernLayout)authorWorkspace.showInformation(dialog.querySelector<HTMLElement>('.dialog-content')!);else dialog.showModal();});
document.querySelector('#close-info')!.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
const fullscreen = document.querySelector<HTMLButtonElement>('#fullscreen')!;
fullscreen.hidden = !document.fullscreenEnabled;
fullscreen.addEventListener('click', async () => {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
  catch { fullscreen.title = 'Fullscreen is unavailable in this browser'; }
});
document.addEventListener('fullscreenchange', () => fullscreen.setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen'));
document.querySelector('#map')!.addEventListener('keydown', event => {
  if ((event as KeyboardEvent).key.toLowerCase() === 'r' && state === 'ready') { event.preventDefault(); viewer.reset(); }
});
const disposeSelectionDiagnostics=mountSelectionDiagnostics(viewer.map);
const authorWorkspace = mountWorkspace(viewer, sources,source=>{const controller=createSource(source);sources.push(controller);return controller;});
const disposeKeyMarkerTarget=mountKeyMarkerTarget(location.search,(source,id)=>authorWorkspace.openKeyMarker(source,id),()=>state==='ready');
document.addEventListener("ui-map-layers",()=>authorWorkspace.showLayers());
let workflowDisposed=false;window.addEventListener('pagehide',()=>workflowDisposed=true);window.addEventListener('pageshow',()=>workflowDisposed=false);
const openWorkflow=async(target:import('./tool-links.ts').ToolTarget)=>{await authorWorkspace.ready;if(workflowDisposed)return;if(target==='layers'){document.querySelector<HTMLButtonElement>('#layers')?.click();return;}if(target==='key'||target==='grid'||target==='updates'){if(modernLayout)authorWorkspace.showLayers(target);else setKeyOpen(true);document.querySelector<HTMLElement>(target==='grid'?'#show-coordinate-grid':target==='updates'?'#map-source-updates':'#key-show-all')?.focus();return;}if(target==='map'){modernLayout?.showMap();document.querySelector<HTMLElement>('#map')?.focus();return;}if(!authorWorkspace.openTool(target))throw Error('This tool is not available yet.');};
const disposeFieldToolbar=mountFieldToolbar(viewer.map,openWorkflow);
sharedNavigation?.addEventListener('click',event=>{if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;const a=(event.target as Element).closest<HTMLAnchorElement>('a[href]');if(!a||a.target&&a.target!=='_self'||a.hasAttribute('download'))return;const url=new URL(a.href,location.href);if(url.origin!==location.origin)return;const target=parseToolTarget(url.search);if(!target)return;event.preventDefault();void openWorkflow(target).then(()=>{if(workflowDisposed)return;sharedNavigation.querySelectorAll('[aria-current]').forEach(n=>n.removeAttribute('aria-current'));a.setAttribute('aria-current','page');}).catch(error=>{if(workflowDisposed)return;let p=document.querySelector<HTMLElement>('#workflow-navigation-status');if(!p){p=document.createElement('p');p.id='workflow-navigation-status';p.setAttribute('role','alert');sharedNavigation.after(p);}p.textContent=error instanceof Error?error.message:'Tool unavailable';});});
const disposeMenuLayout = modernLayout?()=>{}:mountMapMenuLayout(document.querySelector<HTMLElement>('.map-workspace')!);

const requestedTool=parseToolTarget(location.search);
function markToolNavigation(){const bosses=new URLSearchParams(location.search).getAll('boss'),target=requestedTool==='planner'&&bosses.length===1&&bosses[0].length>0&&bosses[0].length<=128?'boss-checklist':requestedTool,nav=document.querySelector('nav[aria-label="Main navigation"]');const match=Array.from(nav?.querySelectorAll<HTMLAnchorElement>('a[href]')??[]).find(a=>{const url=new URL(a.href,location.href);return url.origin===location.origin&&url.searchParams.get('tool')===target;});if(match){nav?.querySelectorAll('[aria-current="page"]').forEach(n=>n.removeAttribute('aria-current'));match.setAttribute('aria-current','page');const summary=nav?.querySelector('.nav-more > summary');if(summary)summary.textContent='More'+(match.closest('.nav-more')?' · '+match.textContent:'');}}

if(requestedTool)void authorWorkspace.ready.then(()=>{
  if(authorWorkspace.openTool(requestedTool)){markToolNavigation();return;}
  if(requestedTool==='layers'){if(modernLayout)authorWorkspace.showLayers();else layersDialog.showModal();document.querySelector<HTMLElement>('#close-layers')?.focus();}
  else if(requestedTool==='key'||requestedTool==='grid'||requestedTool==='updates'){
    if(modernLayout)authorWorkspace.showLayers(requestedTool);else setKeyOpen(true);
    const target=document.querySelector<HTMLElement>(requestedTool==='grid'?'#show-coordinate-grid':requestedTool==='updates'?'#map-source-updates':'#key-show-all');
    if(target){for(let parent=target.parentElement;parent&&parent!==keyPanel;parent=parent.parentElement)if(parent instanceof HTMLDetailsElement)parent.open=true;if(requestedTool==='updates')target.tabIndex=-1;target.focus();target.scrollIntoView({block:'center'});}
  }else document.querySelector<HTMLElement>('#map')?.focus();
  if(!modernLayout&&['key','layers','grid','updates'].includes(requestedTool)){
    const owner=requestedTool==='layers'?layersDialog:keyPanel;
    owner.dataset.uiToolTarget=requestedTool;
  }
  markToolNavigation();
}).catch(error=>{
  const message=document.createElement('p');message.id='tool-navigation-error';message.className='tool-navigation-error';message.setAttribute('role','alert');message.tabIndex=-1;
  message.textContent=error instanceof Error?error.message:'The requested tool could not open. Use My workspace to inspect its status.';
  document.querySelector('.map-workspace')?.append(message);message.focus();
});

if (import.meta.hot) import.meta.hot.dispose(() => {disposeDisplayMode(); disposeKeyMarkerTarget(); disposeSelectionDiagnostics(); modernLayout?.destroy(); disposeFieldToolbar(); disposeMenuLayout(); authorWorkspace.destroy(); sources.forEach(source => source.destroy()); viewer.destroy(); });
}
void startSources();
