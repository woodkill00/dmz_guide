// Synthetic fixtures only; no owner profile or source collection.
const fs = require('node:fs/promises');
const {chromium, firefox, webkit} = require('playwright');
(async () => {
 const names=(process.env.ENGINES||'firefox,webkit').split(','),trials=Number(process.env.TRIALS||1);
 if(!names.length||names.some(name=>!['chromium','firefox','webkit'].includes(name))||new Set(names).size!==names.length||!Number.isInteger(trials)||trials<1||trials>20)throw Error('Use known engines and 1–20 trials.');
 const {createServer} = await import('vite');
 const server = await createServer({define:{'import.meta.env.VITE_LOCAL_PROVIDER_SNAPSHOTS':'"0"'},server:{host:'127.0.0.1',port:0,hmr:false}});
 await server.listen();
 const base = 'http://127.0.0.1:'+server.httpServer.address().port, results=[];
 let failed=false;
 try {
  for(const name of names) {
   const browser=await ({chromium,firefox,webkit}[name]).launch({headless:true});
   try {
    const parent=await browser.newPage();
    const image=Buffer.from(await parent.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=128;return c.toDataURL('image/png').split(',')[1];}),'base64');
    const fixture={image,snapshot:{schemaVersion:1,sourcePage:'https://www.callofduty.com/guides/modernwarfare4/dmz-maps/hajin',capturedAt:'2026-10-28T00:00:00Z',categories:[],records:[]}};
    await fs.mkdir('.local/browser-checks',{recursive:true});
    for(let trial=1;trial<=trials;trial++) {
     for(const [scenario,run] of [['marker',require('./marker-cache.browser.cjs').runMarkerCacheBrowser],['marker-draft',(parent,base,fixture)=>require('./marker-cache.browser.cjs').runMarkerCacheBrowser(parent,base,{...fixture,releaseDuringDraft:true})],['boss',require('./boss-counters.browser.cjs').runBossCountersBrowser],['delayed-focus',require('./delayed-focus128.browser.cjs').runDelayedFocus128]]) {
      const start=Date.now();
      try { await run(parent,base,fixture);results.push({engine:name,version:browser.version(),trial,scenario,status:'passed',ms:Date.now()-start}); }
      catch(error){failed=true;results.push({engine:name,version:browser.version(),trial,scenario,status:'failed',message:error.message,ms:Date.now()-start});}
      console.log(JSON.stringify(results.at(-1)));
     }
    }
   }finally{await browser.close();}
  }
 }finally{await fs.mkdir('.local/browser-checks',{recursive:true});await fs.writeFile('.local/browser-checks/reliability128.json',JSON.stringify({results},null,2));await server.close();}
 if(failed)process.exitCode=1;
})().catch(error=>{console.error(error);process.exitCode=1;});
