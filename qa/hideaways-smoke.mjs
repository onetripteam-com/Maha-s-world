/** Browser regression for three immersive Rest hideaways. */
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {chromium,webkit} from 'playwright';
import {createMahaServer} from '../scripts/dev-server.mjs';
const server=createMahaServer();
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+'/';
async function check(engine,label,width,height){
 const browser=await engine.launch({headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width,height},isMobile:width<760,hasTouch:width<760,reducedMotion:'reduce'});
  await ctx.addInitScript(()=>{localStorage.setItem('maha.escape.v1.completed','true');localStorage.setItem('maha.escape.v1.visits','6');localStorage.setItem('maha.escape.v1.flowers',JSON.stringify(Array(7).fill('rose')))});
  const page=await ctx.newPage(),errors=[];page.setDefaultTimeout(30000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.locator('#home-menu-trigger').waitFor();
  if(width<760){await page.locator('#home-menu-trigger').click();await page.locator('#home-menu [data-visit="rest"]').click()}
  else await page.locator('[data-door="rest"]').click();
  await page.locator('#portal-screen[data-place="rest"].portal-arrived').waitFor();
  await page.locator('.hideaways-grid [data-open]').first().waitFor();
  assert.equal(await page.locator('.hideaways-grid [data-open]').count(),3);
  await mkdir('qa/ui-audit-screens',{recursive:true});
  await page.locator('.hideaways').screenshot({path:'qa/ui-audit-screens/hideaways-lobby-'+label+'.png',animations:'disabled'});
  for(const [id,selector] of [['rooftop','.hideaway-world-rooftop'],['bedroom','.hideaway-world-bedroom'],['midnight','.hideaway-world-midnight']]){
   await page.locator('[data-open="'+id+'"]').click();
   await page.locator(selector).waitFor();
   if(id!=='words'){
    const canvas=page.locator(selector+' canvas');
    assert.ok(await canvas.evaluate(el=>el.width>200&&el.height>200),'Canvas must have real dimensions');
    await page.locator(selector+' [data-moment]').click();
    assert.ok((await page.locator(selector+' [data-note]').innerText()).length>12);
    await page.locator(selector+' [data-pause]').click();
    assert.equal(await page.locator(selector+' [data-pause]').getAttribute('aria-pressed'),'true');
    await page.locator(selector+' [data-pause]').click();
    if(id==='rooftop'){
     assert.ok(await page.locator(selector+' .hideaway-moon svg circle').count());
     assert.match(await page.locator(selector+' [data-fact]').innerText(),/moon/i);
    }
   }else{
    await page.locator(selector+' #wg-focus').click();
    await page.locator(selector+' #wg-input').fill('MAHA');
    assert.match(await page.locator(selector+' #wg-visible-word').innerText(),/MAHA/);
   }
   await page.locator(selector).screenshot({path:'qa/ui-audit-screens/hideaways-'+id+'-'+label+'.png',animations:'disabled'});
   await page.locator(selector+' [data-back]').click();
   await page.locator('.hideaways-grid').waitFor();
  }
  assert.deepEqual(errors,[],'Browser errors: '+JSON.stringify(errors));
  await page.locator('.portal-back').click();
  await page.locator('#portal-screen').waitFor({state:'hidden'});
  console.log('HIDEAWAYS_PASS '+label);
  await ctx.close();
 }finally{await browser.close()}
}
try{await check(chromium,'mobile-chromium',393,852);await check(webkit,'desktop-webkit',1280,800)}
finally{await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()))}
