import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,symlink,link,readdir,appendFile,copyFile} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {prepareHubReview,publishHubReview,preflightHubCapture} from '../scripts/review-dmzhub-capture.mjs';

const currentPath='tools/hajin-map/src/x01/dmzhub-snapshot.json';
const candidatePath='.local/x01-dmzhub/snapshot.json';
const receiptPath='.local/x01-dmzhub/last-check.json';
const template=JSON.parse(readFileSync(new URL('../src/x01/dmzhub-snapshot.json',import.meta.url),'utf8'));
function synthetic(){
 const s=structuredClone(template);s.categories=s.categories.slice(0,2);
 s.markers=[1,2].map((floor)=>({id:`dmzhub-${900000+floor}`,sourceId:900000+floor,floor,categoryId:s.categories[0].id,title:`SYNTHETIC floor ${floor}`,x:.3,y:.4,renderer:'marker',path:null,icon:null}));
 return s;
}
async function fixture(t:any){
 const root=await mkdtemp(join(tmpdir(),'dmz-hub-review-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const before=synthetic(),after=structuredClone(before);after.capturedAt='2026-11-29T00:00:00.000Z';
 for(const path of [currentPath,candidatePath])await mkdir(dirname(join(root,path)),{recursive:true});
 await writeFile(join(root,currentPath),JSON.stringify(before));
 const set=async(value:any)=>writeFile(join(root,candidatePath),JSON.stringify(value));await set(after);
 return{root,before,after,set,readReceipt:()=>readFile(join(root,receiptPath),'utf8')};
}
test('116 preview is read-only; repeat/timestamp-only review retains exact source and duplicate-free floor counts',async t=>{
 const f=await fixture(t);const old=await readFile(join(f.root,currentPath));
 const first=await prepareHubReview(f.root);
 assert.equal(first.status,'unchanged');assert.deepEqual(first.floors,[{floor:1,current:1,candidate:1},{floor:2,current:1,candidate:1}]);
 assert.deepEqual(first.changes,{added:[],removed:[],changed:[],categories:[],floors:[],metadata:[]});
 await assert.rejects(f.readReceipt(),/ENOENT/);
 const saved=await publishHubReview(f.root,first.inputs);assert.equal(saved.status,'unchanged');
 const second=await publishHubReview(f.root,(await prepareHubReview(f.root)).inputs);
 assert.deepEqual(second.changes,first.changes);assert.equal(JSON.parse(await f.readReceipt()).status,'unchanged');
 assert.deepEqual(await readFile(join(f.root,currentPath)),old);
 assert.equal(f.after.markers.length,2);
});
test('116 preview reports add/remove/name/floor/geometry/icon/category/frame changes without applying them',async t=>{
 const f=await fixture(t);const old=await readFile(join(f.root,currentPath));
 f.after.markers[0].title='SYNTHETIC edited';f.after.markers[0].floor=2;f.after.markers[0].x=.6;f.after.markers[0].path=[[.1,.2],[.3,.4]];f.after.markers[0].icon='synthetic.webp';
 f.after.markers.splice(1,1,{...f.before.markers[1],id:'dmzhub-900003',sourceId:900003,title:'SYNTHETIC added'});
 f.after.categories[0].name='SYNTHETIC revised category';f.after.floors[0].grid.frame.x+=.001;await f.set(f.after);
 const r=await prepareHubReview(f.root);assert.equal(r.status,'changes');
 assert.deepEqual(r.changes.added,['dmzhub-900003']);assert.deepEqual(r.changes.removed,['dmzhub-900002']);
 assert.equal(r.changes.changed[0].id,'dmzhub-900001');
 for(const key of ['title','floor','x','path','icon'])assert.ok(r.changes.changed[0].fields.includes(key));
 assert.deepEqual(r.changes.categories,[f.after.categories[0].id]);assert.deepEqual(r.changes.floors,[1]);
 assert.deepEqual(await readFile(join(f.root,currentPath)),old);
});
test('116 object keys and marker/category order are nonmaterial; line-point order remains material',async t=>{
 const f=await fixture(t);f.after.markers.reverse();f.after.categories.reverse();
 f.after.markers=f.after.markers.map((m:any)=>Object.fromEntries(Object.entries(m).reverse()));await f.set(f.after);
 assert.equal((await prepareHubReview(f.root)).status,'unchanged');
 f.before.markers[0].path=[[.1,.2],[.3,.4]];await writeFile(join(f.root,currentPath),JSON.stringify(f.before));
 const marker=f.after.markers.find((m:any)=>m.id===f.before.markers[0].id);marker.path=[[.3,.4],[.1,.2]];await f.set(f.after);
 assert.deepEqual((await prepareHubReview(f.root)).changes.changed[0].fields,['path']);
});
for(const [label,mutate] of [
 ['duplicate marker',(s:any)=>s.markers.push({...s.markers[0]})],
 ['duplicate category',(s:any)=>s.categories.push({...s.categories[0]})],
 ['foreign revision',(s:any)=>s.revision='foreign-v2'],
 ['foreign source',(s:any)=>s.source='https://example.invalid/map'],
 ['foreign frame',(s:any)=>s.coordinateVersion='wrong'],
 ['unsafe coordinate',(s:any)=>s.markers[0].x=3],
 ['unsafe icon',(s:any)=>s.markers[0].icon='../secret.webp'],
 ['reversed floors',(s:any)=>s.floors.reverse()],
] as const)test(`116 rejects ${label} and preserves prior receipt`,async t=>{
 const f=await fixture(t);await writeFile(join(f.root,receiptPath),'previous-good');mutate(f.after);await f.set(f.after);
 await assert.rejects(prepareHubReview(f.root));assert.equal(await f.readReceipt(),'previous-good');
});
test('116 input byte and JSON boundaries preserve the previous receipt',async t=>{
 const f=await fixture(t);await writeFile(join(f.root,receiptPath),'previous-good');
 for(const bytes of ['{bad json', ' '.repeat(2_000_001)]){
  await writeFile(join(f.root,candidatePath),bytes);await assert.rejects(prepareHubReview(f.root));assert.equal(await f.readReceipt(),'previous-good');
 }
});
test('116 reviewed input changing before commit rejects the stale receipt, including same-size edits',async t=>{
 const f=await fixture(t);await writeFile(join(f.root,receiptPath),'previous-good');const r=await prepareHubReview(f.root);
 f.after.markers[0].x=.4;await f.set(f.after);
 await assert.rejects(publishHubReview(f.root,r.inputs),/changed|stale/i);assert.equal(await f.readReceipt(),'previous-good');
 assert.deepEqual((await readdir(dirname(join(f.root,receiptPath)))).sort(),['last-check.json','snapshot.json']);
});
test('116 linked input and receipt paths are refused without modifying targets',async t=>{
 const f=await fixture(t);const target=join(f.root,'synthetic-target.json');await writeFile(target,'preserve');
 await rm(join(f.root,receiptPath),{force:true});await link(target,join(f.root,receiptPath));
 const r=await prepareHubReview(f.root);await assert.rejects(publishHubReview(f.root,r.inputs),/link|regular/i);
 assert.equal(await readFile(target,'utf8'),'preserve');
 await rm(join(f.root,receiptPath));await rm(join(f.root,candidatePath));await link(join(f.root,currentPath),join(f.root,candidatePath));
 await assert.rejects(prepareHubReview(f.root),/link|regular/i);
});
test('116 symlinked capture ancestor is refused without writing an outside receipt',async t=>{
 const f=await fixture(t);const actual=join(f.root,'.local/real-capture');await mkdir(actual);await writeFile(join(actual,'snapshot.json'),JSON.stringify(f.after));
 await rm(join(f.root,'.local/x01-dmzhub'),{recursive:true});await symlink(actual,join(f.root,'.local/x01-dmzhub'),'junction');
 await assert.rejects(prepareHubReview(f.root),/link|directory/i);
 await assert.rejects(readFile(join(actual,'last-check.json')),/ENOENT/);
});
test('116 invalid timestamp, excessive depth and nonfinite unknown data preserve prior receipt',async t=>{
 const f=await fixture(t);await writeFile(join(f.root,receiptPath),'previous-good');
 const invalidDate=structuredClone(f.after);invalidDate.capturedAt='2026-99-99T00:00:00.000Z';await f.set(invalidDate);await assert.rejects(prepareHubReview(f.root),/timestamp/i);
 const deep=structuredClone(f.after);let value:any={};deep.markers[0].extra=value;for(let i=0;i<90;i++){value.next={};value=value.next;}await f.set(deep);await assert.rejects(prepareHubReview(f.root),/nesting|node/i);
 const infinite=structuredClone(f.after);infinite.markers[0].probe=0;await writeFile(join(f.root,candidatePath),JSON.stringify(infinite).replace('"probe":0','"probe":1e999'));await assert.rejects(prepareHubReview(f.root),/nonfinite/i);
 assert.equal(await f.readReceipt(),'previous-good');
});
test('116 oversized review output is rejected before replacing the bounded last-check receipt',async t=>{
 const f=await fixture(t);await writeFile(join(f.root,receiptPath),'previous-good');f.after.markers[0]['x'.repeat(65536)]=1;await f.set(f.after);
 await assert.rejects(prepareHubReview(f.root),/receipt limit/i);assert.equal(await f.readReceipt(),'previous-good');
});
test('116 public reviewer CLI refuses arbitrary paths/options without accepting input',()=>{
 const result=spawnSync(process.execPath,['--experimental-strip-types',fileURLToPath(new URL('../scripts/review-dmzhub-capture.mjs',import.meta.url)),'--root=untrusted'],{encoding:'utf8'});
 assert.equal(result.status,1);assert.match(result.stderr,/Usage:/);
});
test('116 PowerShell launcher uses its checkout root and never reviews a failed capture',async t=>{
 const probe=spawnSync('pwsh',['-NoProfile','-NonInteractive','-Command','$PSVersionTable.PSVersion.Major'],{encoding:'utf8'});
 if(probe.error&&(probe.error as any).code==='ENOENT'){t.skip('PowerShell unavailable; native launcher must be checked on Windows');return;}
 assert.equal(probe.status,0);
 const f=await fixture(t),scripts=join(f.root,'scripts'),mapScripts=join(f.root,'tools/hajin-map/scripts');await mkdir(scripts);await mkdir(mapScripts,{recursive:true});
 await mkdir(join(f.root,'tools/hajin-map/node_modules/playwright'),{recursive:true});await writeFile(join(f.root,'tools/hajin-map/node_modules/playwright/package.json'),'{}');
 await writeFile(join(f.root,receiptPath),'previous-good');
 const launcher=join(scripts,'refresh-dmzhub.ps1');await writeFile(launcher,await readFile(new URL('../../../scripts/refresh-dmzhub.ps1',import.meta.url)));
 await writeFile(join(mapScripts,'capture-dmzhub-x01.mjs'),`console.log('SYNTHETIC capture fails before network');process.exitCode=7;`);
 await writeFile(join(mapScripts,'review-dmzhub-capture.mjs'),`import fs from 'node:fs';if(!process.argv.includes('--preflight'))fs.writeFileSync('review-was-called','SYNTHETIC');`);
 const nodeDirs=[join(f.root,'node-first'),join(f.root,'node-second')];
 for(const dir of nodeDirs){await mkdir(dir);await copyFile(process.execPath,join(dir,process.platform==='win32'?'node.exe':'node'));}
 const launcherEnv={...process.env,PATH:nodeDirs.concat(process.env.PATH??'').join(process.platform==='win32'?';':':')};
 const fail=spawnSync('pwsh',['-NoProfile','-NonInteractive','-File',launcher],{cwd:tmpdir(),encoding:'utf8',env:launcherEnv});
 assert.notEqual(fail.status,0);assert.match(fail.stderr,/capture failed/i);await assert.rejects(readFile(join(f.root,'review-was-called')),/ENOENT/);assert.equal(await f.readReceipt(),'previous-good');
 const offline=spawnSync('pwsh',['-NoProfile','-NonInteractive','-File',launcher,'-ReviewOnly'],{cwd:tmpdir(),encoding:'utf8',env:launcherEnv});
 assert.equal(offline.status,0,offline.stderr);assert.equal(await readFile(join(f.root,'review-was-called'),'utf8'),'SYNTHETIC');
 const conflict=spawnSync('pwsh',['-NoProfile','-NonInteractive','-File',launcher,'-ReviewOnly','-Assets'],{cwd:tmpdir(),encoding:'utf8',env:launcherEnv});
 assert.notEqual(conflict.status,0);assert.match(conflict.stderr,/cannot collect assets/i);
});
test('116 capture preflight rejects linked raw outputs before the legacy collector can overwrite them',async t=>{
 const f=await fixture(t);const outside=join(f.root,'synthetic-outside');await writeFile(outside,'preserve');
 await link(outside,join(f.root,'.local/x01-dmzhub/floor1.json'));
 await assert.rejects(preflightHubCapture(f.root),/regular|links/i);assert.equal(await readFile(outside,'utf8'),'preserve');
});
test('116 optional asset preflight rejects directory junctions and default preflight leaves asset paths alone',async t=>{
 const f=await fixture(t),parent=join(f.root,'tools/hajin-map/public/maps/x01/dmzhub');await mkdir(parent,{recursive:true});
 const outside=join(f.root,'synthetic-asset-target');await mkdir(outside);await symlink(outside,join(parent,'icons'),'junction');
 await preflightHubCapture(f.root);await assert.rejects(preflightHubCapture(f.root,{assets:true}),/links/i);
 assert.deepEqual(await readdir(outside),[]);
});
test('116 newly added records cannot bypass nonfinite validation or replace a previous receipt',async t=>{
 const f=await fixture(t);await writeFile(join(f.root,receiptPath),'previous-good');
 f.after.markers.push({...f.after.markers[0],id:'dmzhub-900003',sourceId:900003,probe:0});
 await writeFile(join(f.root,candidatePath),JSON.stringify(f.after).replace('"probe":0','"probe":1e999'));
 await assert.rejects(prepareHubReview(f.root),/nonfinite/i);assert.equal(await f.readReceipt(),'previous-good');
});
test('116 removed records in the current snapshot still undergo full JSON validation',async t=>{
 const f=await fixture(t);await writeFile(join(f.root,receiptPath),'previous-good');
 f.before.markers[0].probe=0;await writeFile(join(f.root,currentPath),JSON.stringify(f.before).replace('"probe":0','"probe":1e999'));
 f.after.markers.shift();await f.set(f.after);
 await assert.rejects(prepareHubReview(f.root),/nonfinite/i);assert.equal(await f.readReceipt(),'previous-good');
});
test('116 unknown data in new records obeys whole-snapshot depth and node budgets',async t=>{
 const f=await fixture(t);await writeFile(join(f.root,receiptPath),'previous-good');
 const added={...f.after.markers[0],id:'dmzhub-900003',sourceId:900003,extra:{}};f.after.markers.push(added);
 let value:any=added.extra;for(let i=0;i<90;i++){value.next={};value=value.next;}await f.set(f.after);await assert.rejects(prepareHubReview(f.root),/nesting|node/i);
 added.extra=Array(200001).fill(0);await f.set(f.after);await assert.rejects(prepareHubReview(f.root),/node/i);
 assert.equal(await f.readReceipt(),'previous-good');
});
test('116 accepts exactly 2,000,000 JSON bytes but rejects one additional byte without replacing a receipt',async t=>{
 const f=await fixture(t);await writeFile(join(f.root,receiptPath),'previous-good');const json=Buffer.from(JSON.stringify(f.after));
 await writeFile(join(f.root,candidatePath),Buffer.concat([json,Buffer.alloc(2_000_000-json.length,0x20)]));
 assert.equal((await prepareHubReview(f.root)).status,'unchanged');
 await appendFile(join(f.root,candidatePath),' ');await assert.rejects(prepareHubReview(f.root),/byte.*limit|2,000,000/i);
 assert.equal(await f.readReceipt(),'previous-good');
});
