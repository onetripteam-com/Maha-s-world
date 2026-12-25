/** Dedicated interactive Arcade regression on real headless browser engines.
 * Runs against the repository's own local site. No external network needed.
 */
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
import {createMahaServer} from '../scripts/dev-server.mjs';

const server=createMahaServer();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port+'/';

async function visitArcade(page,small){
 await page.goto(base,{waitUntil:'domcontentloaded'});
 await page.locator('.room-scene.new-home').waitFor();
 if(small){
  await page.locator('#home-menu-trigger').click();
  await page.locator('#home-menu [data-visit="games"]').click();
 }else{
  await page.locator('[data-door="games"]').click();
 }
 await page.locator('#portal-screen[data-place="games"].portal-arrived').waitFor();
 await page.locator('.arcade-lobby-v2').waitFor();
}
async function check(engine,name,width,height){
 const browser=await engine.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',hasTouch:width<760,isMobile:width<760});
  await context.addInitScript(()=>{
   localStorage.setItem('maha.escape.v1.completed','true');
   localStorage.setItem('maha.escape.v1.flowers',JSON.stringify(Array(7).fill('rose')));
   localStorage.setItem('maha.escape.v1.visits','6');
  });
  const page=await context.newPage(),errors=[];
  page.setDefaultTimeout(25000);
  page.on('pageerror',e=>errors.push(e.message));
  await visitArcade(page,width<760);
  for(const id of ['kitkat','sugar','joys','guess','cafe','stars']){
   const file=await page.request.get(base+'assets/arcade/'+id+'.svg');
   assert.equal(file.status(),200,'Missing original Arcade artwork: '+id);
  }
  const count=page.locator('[data-count]').first();
  assert.match(await count.innerText(),/1 of 6/);
  await page.locator('.arcade-v2-nav[data-next]').click();
  assert.match(await count.innerText(),/2 of 6/);
  await page.locator('.arcade-v2-nav[data-prev]').click();
  assert.match(await count.innerText(),/1 of 6/);
  const arrows=await page.locator('.arcade-v2-nav').evaluateAll(els=>els.map(b=>{
   const r=b.getBoundingClientRect(),el=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
   return {width:r.width,height:r.height,hittable:el===b||b.contains(el)};
  }));
  assert.ok(arrows.every(a=>a.width>=44&&a.height>=44&&a.hittable),'Arcade arrows must be reliably tappable: '+JSON.stringify(arrows));
  // Verify horizontal pointer gesture without taking away the scroll owner.
  if(width>=760){
   const stage=page.locator('[data-stage]'),r=await stage.boundingBox();
   await page.mouse.move(r.x+r.width*.70,r.y+r.height*.55);
   await page.mouse.down();
   await page.mouse.move(r.x+r.width*.25,r.y+r.height*.55,{steps:8});
   await page.mouse.up();
   assert.match(await count.innerText(),/2 of 6/);
   await page.locator('.arcade-v2-nav[data-prev]').click();
  }else{
   const root=page.locator('.portal-content.arcade-host');
   const metric=await root.evaluate(el=>{const before=el.scrollTop;el.scrollTop=170;return {before,after:el.scrollTop,overflow:getComputedStyle(el).overflowY,scroll:el.scrollHeight,client:el.clientHeight}});
   assert.equal(metric.overflow,'auto','Arcade must own vertical scrolling');
   if(metric.scroll>metric.client)assert.ok(metric.after>0,'Arcade should scroll on a phone');
   await root.evaluate(el=>{el.scrollTop=0});
  }
  const open=async(id,selector)=>{
   await page.locator('[data-pick="'+id+'"]').click();
   await page.locator(selector).waitFor();
   assert.ok(await page.locator(selector).isVisible());
   await mkdir('qa/ui-audit-screens',{recursive:true});
   await page.locator(selector).screenshot({path:'qa/ui-audit-screens/arcade-'+id+'-'+name.replace(/[^a-z0-9]+/gi,'-').toLowerCase()+'.png',animations:'disabled'});
  };
  const back=async()=>{await page.locator('[data-cabinets]').click();await page.locator('.arcade-lobby-v2').waitFor()};

  await open(0,'.detective-game');
  for(let scene=0;scene<3;scene++){
   for(let i=0;i<3;i++)await page.locator('.detective-hotspots [data-object]:not([disabled])').first().click({force:true});
   await page.locator('.detective-toolbar [data-next]').click();
  }
  for(let i=0;i<3;i++)await page.locator('[data-order="'+i+'"]').click();
  await page.locator('.detective-toolbar [data-next]').click();
  for(let i=0;i<3;i++){if(await page.locator('.arcade-result').isVisible().catch(()=>false))break;await page.locator('[data-suspect="'+i+'"]').click();}
  await page.locator('.arcade-result').waitFor();
  await back();

  await open(1,'.premium-sugar');
  await page.locator('.sugar-toolbar [data-hint]').click();
  const pair=await page.locator('.sugar-hinted').evaluateAll(els=>els.map(el=>el.dataset.tile));
  assert.equal(pair.length,2,'Hint should identify a valid adjacent swap');
  await page.locator('.sugar-piece[data-tile="'+pair[0]+'"]').click();
  await page.locator('.sugar-piece[data-tile="'+pair[1]+'"]').click();
  await page.waitForTimeout(350);
  assert.doesNotMatch(await page.locator('.sugar-hud [data-score]').innerText(),/^0 \/ /);
  await back();

  await open(2,'.hideaways-game');
  await page.locator('.hideaways-actions [data-hint]').click();
  await page.locator('.hideaways-actions [data-zoom]').click();
  assert.equal(await page.locator('.hideaways-picture').evaluate(el=>el.classList.contains('is-zoomed')),true);
  await page.locator('.hideaways-actions [data-zoom]').click();
  for(let i=0;i<4;i++)await page.locator('.hideaways-hotspots [data-found]:not([disabled])').first().click({force:true});
  await page.locator('.hideaways-actions [data-next]').click();
  assert.match(await page.locator('[data-scene-title]').innerText(),/Rainy Café/);
  await page.locator('.hideaways-actions [data-done]').click();
  await page.locator('.arcade-result').waitFor();
  await back();

  await open(3,'.postcard-game');
  await page.locator('[data-group="mountains"]').click();
  await page.locator('[data-choice="0"]').click();
  assert.ok(await page.locator('.postcard-fact strong').isVisible(),'A place fact must be revealed');
  await page.locator('.postcard-actions [data-next]').click();
  await back();

  await open(4,'.cafe-studio');
  await page.locator('[data-addon="Ginger"]').click();
  await page.locator('[data-addon="Cardamom"]').click();
  await page.locator('[data-custom-name]').fill('Maha Morning Cup');
  await page.locator('.cafe-actions [data-pour]').click();
  await page.locator('.cafe-actions [data-stir]').click();
  await page.locator('.cafe-actions [data-serve]').click();
  assert.match(await page.locator('[data-recipes]').innerText(),/Maha Morning Cup/);
  await page.locator('[data-theme="rain"]').click();
  assert.equal(await page.locator('.cafe-studio-scene').getAttribute('data-theme'),'rain');
  await page.locator('.cafe-journal [data-finish]').click();
  await page.locator('.arcade-result').waitFor();
  await back();

  await open(5,'.universe-game');
  for(let i=0;i<8;i++)await page.locator('.universe-point.is-next').click();
  assert.match(await page.locator('.universe-game [data-message]').innerText(),/small, lovely/i);
  await page.locator('.universe-controls [data-next]').click();
  assert.match(await page.locator('.universe-caption [data-name]').innerText(),/Path Home/);
  await page.locator('.universe-controls [data-finish]').click();
  await page.locator('.arcade-result').waitFor();
  await back();
  const stored=await page.evaluate(()=>({
   cafe:JSON.parse(localStorage.getItem('maha.escape.v1.arcade:cafe:custom')||'[]'),
   stars:JSON.parse(localStorage.getItem('maha.escape.v1.arcade:stars:progress')||'0'),
   joys:JSON.parse(localStorage.getItem('maha.escape.v1.arcade:joys:progress')||'{}')
  }));
  assert.ok(stored.cafe.includes('Maha Morning Cup'));
  assert.ok(stored.joys[0]?.length>=4);
  await page.locator('.portal-back').click();
  await page.locator('#portal-screen').waitFor({state:'hidden'});
  assert.deepEqual(errors,[],'Arcade browser errors '+name+': '+JSON.stringify(errors));
  console.log('ARCADE_STUDIO_PASS '+name+' '+width+'x'+height);
  await context.close();
 }finally{await browser.close()}
}
try{
 await check(chromium,'Chromium mobile',393,852);
 await check(webkit,'WebKit desktop',1280,800);
}finally{await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()))}
