/** The everyday kitchen stays optional, private, accessible and usable on mobile. */
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {createMahaServer} from '../scripts/dev-server.mjs';
const server=createMahaServer();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port+'/';

async function check(name,engine,viewport){
 const browser=await engine.launch({headless:true});
 try{
  const context=await browser.newContext({viewport,reducedMotion:'reduce'});
  await context.addInitScript(()=>{
   localStorage.setItem('maha.escape.v1.completed','true');
   localStorage.setItem('maha.escape.v1.flowers',JSON.stringify(Array(7).fill('rose')));
   localStorage.setItem('maha.escape.v1.visits','4');
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(20000);
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.locator('.room-scene.new-home').waitFor();
  await page.locator('#home-menu-trigger').click();
  await page.locator('.mk-invitation .mk-enter').click();
  await page.locator('.maha-kitchen[open]').waitFor();
  assert.ok((await page.locator('[data-mk-date]').innerText()).length>7);
  const bounds=await page.locator('.maha-kitchen').boundingBox();
  assert.ok(bounds.x>=0 && bounds.x+bounds.width<=viewport.width+1,name+' kitchen exceeds viewport');
  await page.locator('[data-mk-drink="chaaya"]').click();
  assert.match(await page.locator('[data-mk-response]').innerText(),/chaaya|Kerala|kettle|rain/i);
  assert.equal(await page.locator('[data-mk-drink="chaaya"]').getAttribute('aria-pressed'),'true');
  await page.locator('.mk-biscuit').click();
  assert.match(await page.locator('[data-mk-response]').innerText(),/Biscuit security report/);
  await page.locator('#mk-note-text').fill('Tomorrow can be a softer day.');
  await page.locator('.mk-save').click();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('maha.escape.v1.kitchenFutureNote')));
  assert.equal(saved.text,'Tomorrow can be a softer day.');
  assert.equal(await page.locator('[data-mk-folded]').isVisible(),false);
  await page.locator('.maha-kitchen .picker-close').click();
  assert.equal(await page.locator('#home-menu-trigger').evaluate(x=>document.activeElement===x),true);
  await page.evaluate(()=>localStorage.setItem('maha.escape.v1.kitchenFutureNote',
    JSON.stringify({day:'2020-01-01',text:'<img onerror=alert(1)> Keep your lovely little moments.'})));
  await page.locator('#home-menu-trigger').click();
  await page.locator('.mk-enter').click();
  await page.locator('[data-mk-folded]').waitFor({state:'visible'});
  await page.locator('[data-mk-read]').click();
  assert.match(await page.locator('[data-mk-note-text]').innerText(),/<img onerror=alert\(1\)>/);
  assert.equal(await page.locator('[data-mk-note-text] img').count(),0,'Private note must render as text');
  await page.locator('[data-mk-clear]').click();
  assert.equal(await page.locator('[data-mk-folded]').isVisible(),false);
  await page.locator('.maha-kitchen .picker-close').click();
  await page.locator('[data-door="rest"]').click();
  await page.locator('#portal-screen.portal-arrived[data-place="rest"]').waitFor();
  assert.deepEqual(errors,[],name+' JavaScript errors: '+errors.join('; '));
  await context.close();
  console.log(name+': kitchen choice, biscuits, private note, navigation — PASS');
 }finally{await browser.close();}
}
try{
 await check('Chromium mobile',chromium,{width:393,height:852});
 await check('WebKit desktop',webkit,{width:1280,height:800});
}finally{
 await new Promise(resolve=>server.close(resolve));
}
