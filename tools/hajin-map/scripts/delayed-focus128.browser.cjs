const assert=require('node:assert/strict');
exports.runDelayedFocus128=async(parent,base,fixture)=>{
 const t=await require('./upgrades.browser.cjs').isolated(parent,base,fixture),{page,ready}=t;
 try{
  await ready('map');
  await page.evaluate(async()=>{const{openWorkspace}=await import('/src/workspace/store.ts'),{emptyWorkspace}=await import('/src/workspace/model.ts'),{emptyFieldGuide}=await import('/src/workspace/field-guide.ts');const db=await openWorkspace();try{const old=await db.read(),w=emptyWorkspace();w.fieldGuide=emptyFieldGuide();w.fieldGuide.checklists={version:1,kills:[],entries:[{id:'delayed',name:'SYNTHETIC delayed focus',type:'lieutenant',starting:0,goal:5,notes:'',pinned:false,waypoint:null,source:null}]};await db.commit(w,old.current?.revision??0);}finally{db.close();}});
  await ready('planner');
  await page.evaluate(()=>{window.__focusFrames=[];const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=callback=>String(callback).includes('focusFrame')?(window.__focusFrames.push(callback),-window.__focusFrames.length):raf(callback);});
  await page.locator('#planner-section-select').selectOption('boss-checklist');
  const plus=page.locator('#boss-quick-kills-plus-delayed');
  await plus.focus();
  assert.equal(await page.evaluate(()=>window.__focusFrames.length),1,'A real deferred directory focus callback is held');
  await page.evaluate(()=>window.__focusFrames.splice(0).forEach(fn=>fn(performance.now())));
  assert.equal(await plus.evaluate(n=>document.activeElement===n),true,'Late heading focus must not steal the selected counter');
  await page.keyboard.press('Enter');
  await page.waitForFunction(()=>document.querySelector('[data-boss-id="delayed"] td:nth-child(2) strong')?.textContent==='1');
  const token='a'.repeat(64);let capabilityReads=0,historyReads=0;
  await t.context.route('**/__map-updates/capabilities',route=>{assert.equal(route.request().method(),'GET');capabilityReads++;return route.fulfill({json:{enabled:true,token}});});
  await t.context.route('**/__map-updates/history',route=>{assert.equal(route.request().method(),'GET');assert.equal(route.request().headers()['x-map-update-token'],token);historyReads++;return route.fulfill({json:{jobs:[{id:'12345678-1234-1234-1234-123456789abc',state:'ready',createdAt:'2026-12-11T10:00:00Z',outcomes:['official','codmunity','wzstats','codcentral','mapgenie','dmzhub'].map(id=>({id,status:'unchanged',added:0,changed:0,missing:0}))}],retainedJobs:1,limit:64}});});
  await ready('health');
  capabilityReads=historyReads=0;
  await page.locator('#health-read-update-history').click();
  await page.locator('#health-update-history details').waitFor();
  assert.equal(await page.locator('#health-update-history details p').count(),6,'Map health accepts all six configured providers');
  assert.equal(capabilityReads,1,'History reads its synthetic capability exactly once');assert.equal(historyReads,1,'History reads only the authenticated synthetic receipt');
  t.verify();
 }finally{await t.context.close();}
};
