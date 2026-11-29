import * as fs from 'node:fs/promises';
import {constants} from 'node:fs';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash,randomUUID} from 'node:crypto';
import {validateHubSnapshot} from '../src/x01/dmzhub-model.ts';

const CURRENT='tools/hajin-map/src/x01/dmzhub-snapshot.json';
const CANDIDATE='.local/x01-dmzhub/snapshot.json';
const RECEIPT='.local/x01-dmzhub/last-check.json';
const MAX_INPUT=2_000_000,MAX_RECEIPT=65_536;
const repoRoot=fileURLToPath(new URL('../../../',import.meta.url));
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');

async function safeParents(root,path){
 const base=resolve(root);let current=base;
 for(const part of ['',...dirname(path).split('/')]){
  if(part)current=join(current,part);
  const info=await fs.lstat(current);
  if(info.isSymbolicLink()||!info.isDirectory())throw Error('DMZHub paths require real directories, not links');
 }
 return join(base,...path.split('/'));
}
const same=(a,b)=>a.dev===b.dev&&a.ino===b.ino&&a.size===b.size&&a.mtimeMs===b.mtimeMs&&a.ctimeMs===b.ctimeMs;
async function input(root,path){
 const full=await safeParents(root,path),before=await fs.lstat(full);
 if(!before.isFile()||before.isSymbolicLink()||before.nlink!==1)throw Error('DMZHub input must be a regular file without links');
 if(before.size<1||before.size>MAX_INPUT)throw Error('DMZHub JSON exceeds the 2,000,000-byte input limit');
 const handle=await fs.open(full,constants.O_RDONLY|(constants.O_NOFOLLOW||0));
 let bytes;
 try {
  if(!same(before,await handle.stat()))throw Error('DMZHub input changed while opening');
  const buffer=Buffer.alloc(MAX_INPUT+1);let length=0;
  for(;;){const result=await handle.read(buffer,length,buffer.length-length,null);length+=result.bytesRead;if(!result.bytesRead||length===buffer.length)break;}
  if(length>MAX_INPUT)throw Error('DMZHub JSON exceeds the input byte limit');
  const after=await handle.stat(),named=await fs.lstat(full);
  if(!same(before,after)||!same(after,named)||named.isSymbolicLink()||length!==after.size)throw Error('DMZHub input changed while reading');
  bytes=buffer.subarray(0,length);
 } finally {await handle.close();}
 const snapshot=validateHubSnapshot(JSON.parse(bytes.toString('utf8')));
 stable(snapshot);
 if(!Number.isFinite(Date.parse(snapshot.capturedAt))||new Date(snapshot.capturedAt).toISOString()!==snapshot.capturedAt)throw Error('Invalid DMZHub capture timestamp');
 return {snapshot,sha256:digest(bytes)};
}
function stable(value,depth=0,budget={left:200000}){
 if(depth>80||--budget.left<0)throw Error('DMZHub JSON nesting/node limit exceeded');
 if(typeof value==='number'&&!Number.isFinite(value))throw Error('Invalid nonfinite DMZHub JSON number');
 if(value===null||typeof value!=='object')return JSON.stringify(value);
 if(Array.isArray(value))return '['+value.map(v=>stable(v,depth+1,budget)).join(',')+']';
 return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+stable(value[k],depth+1,budget)).join(',')+'}';
}
const sortedIds=values=>[...values].sort((a,b)=>typeof a==='number'?a-b:a.localeCompare(b));
function differences(before,after){
 const a=new Map(before.map(row=>[row.id,row])),b=new Map(after.map(row=>[row.id,row]));
 return sortedIds(new Set([...a.keys(),...b.keys()])).filter(id=>stable(a.get(id)??null)!==stable(b.get(id)??null));
}
export async function prepareHubReview(root=repoRoot){
 const before=await input(root,CURRENT),after=await input(root,CANDIDATE);
 const a=new Map(before.snapshot.markers.map(m=>[m.id,m])),b=new Map(after.snapshot.markers.map(m=>[m.id,m]));
 const added=sortedIds([...b.keys()].filter(id=>!a.has(id))),removed=sortedIds([...a.keys()].filter(id=>!b.has(id)));
 const changed=sortedIds([...b.keys()].filter(id=>a.has(id))).flatMap(id=>{
  const old=a.get(id),next=b.get(id);
  const fields=sortedIds(new Set([...Object.keys(old),...Object.keys(next)])).filter(k=>stable(old[k])!==stable(next[k]));
  return fields.length?[{id,fields}]:[];
 });
 const ignored=new Set(['capturedAt','markers','categories','floors']);
 const metadata=sortedIds(new Set([...Object.keys(before.snapshot),...Object.keys(after.snapshot)])).filter(k=>!ignored.has(k)&&stable(before.snapshot[k])!==stable(after.snapshot[k]));
 const changes={added,removed,changed,categories:differences(before.snapshot.categories,after.snapshot.categories),floors:differences(before.snapshot.floors,after.snapshot.floors),metadata};
 const report={kind:'dmz-dmzhub-review',version:1,checkedAt:new Date().toISOString(),status:Object.values(changes).some(rows=>rows.length)?'changes':'unchanged',
  inputs:{currentSha256:before.sha256,candidateSha256:after.sha256},
  capturedAt:{current:before.snapshot.capturedAt,candidate:after.snapshot.capturedAt},
  floors:[1,2].map(floor=>({floor,current:before.snapshot.markers.filter(m=>m.floor===floor).length,candidate:after.snapshot.markers.filter(m=>m.floor===floor).length})),
  changes,candidateFile:CANDIDATE,reviewMapPath:'/map/x01/',applied:false};
 if(Buffer.byteLength(JSON.stringify(report,null,2)+'\n')>MAX_RECEIPT)throw Error('DMZHub review exceeds the 65,536-byte receipt limit');
 return report;
}
async function receiptTarget(root){
 const target=await safeParents(root,RECEIPT);
 let info;try{info=await fs.lstat(target);}catch(error){if(error.code!=='ENOENT')throw error;}
 if(info&&(!info.isFile()||info.isSymbolicLink()||info.nlink!==1||info.size>MAX_RECEIPT))throw Error('DMZHub receipt must be a bounded regular file without links');
 return target;
}
export async function preflightHubCapture(root=repoRoot,{assets=false}={}){
 await input(root,CURRENT);
 async function directory(path){
  let current=resolve(root);
  for(const part of ['',...path.split('/')]){
   if(part){current=join(current,part);try{await fs.mkdir(current);}catch(error){if(error.code!=='EEXIST')throw error;}}
   const info=await fs.lstat(current);if(info.isSymbolicLink()||!info.isDirectory())throw Error('DMZHub capture requires real directories without links');
  }
  return current;
 }
 await directory('.local/x01-dmzhub');
 for(const name of ['metadata.json','floor1.json','floor2.json','snapshot.json','last-check.json']){
  let info;try{info=await fs.lstat(join(root,'.local/x01-dmzhub',name));}catch(error){if(error.code!=='ENOENT')throw error;}
  if(info&&(!info.isFile()||info.isSymbolicLink()||info.nlink!==1||info.size>(name==='last-check.json'?MAX_RECEIPT:MAX_INPUT)))throw Error('DMZHub capture output must be a bounded regular file without links');
 }
 if(assets){
  const base=await directory('tools/hajin-map/public/maps/x01/dmzhub');let remaining=2048;
  async function inspect(path,depth=0){
   if(depth>10)throw Error('DMZHub asset tree is too deep');
   for(const entry of await fs.readdir(path,{withFileTypes:true})){
    if(--remaining<0)throw Error('DMZHub asset tree exceeds entry limit');
    const target=join(path,entry.name),info=await fs.lstat(target);
    if(info.isSymbolicLink()||info.isFile()&&info.nlink!==1)throw Error('DMZHub asset paths cannot contain links');
    if(info.isDirectory())await inspect(target,depth+1);else if(!info.isFile()||info.size>500_000)throw Error('DMZHub asset path is not a bounded regular file');
   }
  }
  await inspect(base);
 }
}
async function verifyInputs(root,expected){
 for(const [path,key] of [[CURRENT,'currentSha256'],[CANDIDATE,'candidateSha256']]){
  if((await input(root,path)).sha256!==expected[key])throw Error('DMZHub source or candidate changed; review the current draft again');
 }
}
export async function publishHubReview(root=repoRoot,expected){
 if(!expected||!['currentSha256','candidateSha256'].every(k=>/^[a-f0-9]{64}$/.test(expected[k])))throw Error('Review both current inputs before publishing a receipt');
 const report=await prepareHubReview(root);
 if(stable(report.inputs)!==stable(expected))throw Error('DMZHub source or candidate changed; stale review receipt refused');
 const target=await receiptTarget(root),temporary=join(dirname(target),`.last-check-${randomUUID()}.tmp`);
 try {
  const handle=await fs.open(temporary,'wx',0o600);
  try{await handle.writeFile(JSON.stringify(report,null,2)+'\n');await handle.sync();}finally{await handle.close();}
  await verifyInputs(root,report.inputs);await receiptTarget(root);
  await fs.rename(temporary,target);
 } catch(error){
  try{await safeParents(root,RECEIPT);await fs.unlink(temporary);}catch{}
  throw error;
 }
 return report;
}
async function main(){
 const args=process.argv.slice(2);
 if(args[0]==='--preflight'&&(args.length===1||args.length===2&&args[1]==='--assets')){
  await preflightHubCapture(repoRoot,{assets:args.includes('--assets')});console.log('DMZHub capture paths checked; no provider contacted.');return;
 }
 if(args.length)throw Error('Usage: node --experimental-strip-types tools/hajin-map/scripts/review-dmzhub-capture.mjs [--preflight [--assets]] (fixed local capture paths)');
 const preview=await prepareHubReview(),report=await publishHubReview(repoRoot,preview.inputs);
 console.log(JSON.stringify(report,null,2));
 console.log(report.status==='unchanged'?'Draft matches the installed snapshot: no marker/category/floor changes; nothing applied.':'Changes found. Open /map/x01/ → Review source update → DMZHub; choose the staged snapshot, review, then Apply reviewed update.');
 console.log('Draft: '+join(repoRoot,CANDIDATE));
 console.log('Local last-check receipt: '+join(repoRoot,RECEIPT));
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main().catch(error=>{console.error('DMZHub review failed: '+error.message+'; existing source and previous receipt preserved.');process.exitCode=1;});
