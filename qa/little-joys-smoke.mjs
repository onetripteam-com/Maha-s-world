/** End-to-end smoke: little jar, photo-free wall, escapes and two playable games.
 * Runs against localhost and exercises the same entry points as the live site.
 */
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
   localStorage.setItem('maha.escape.v1.visits','3');
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(20000);
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.locator('.room-scene.new-home').waitFor();
  await page.locator('#home-menu-trigger').click();
  await page.locator('#little-jar-trigger').click();
  await page.locator('.little-jar-picker[open]').waitFor();
  await page.locator('[data-jar-pick]').click();
  assert.notEqual(await page.locator('[data-jar-note]').innerText(),'Something lovely is waiting inside.');
  await page.locator('.little-jar-picker .picker-close').click();
  await page.locator('#home-menu-trigger').click();
  await page.locator('#little-wall-trigger').click();
  await page.locator('.little-wall-picker[open]').waitFor();
  await page.locator('[data-wall-form] [name="memory"]').fill('A very good cup of chai.');
  await page.locator('[data-wall-form] button[type="submit"]').click();
  await page.locator('[data-wall-list] article').filter({hasText:'A very good cup of chai.'}).waitFor();
  const wall=await page.evaluate(()=>JSON.parse(localStorage.getItem('maha.escape.v1.littleWall')));
  assert.equal(wall[0].text,'A very good cup of chai.');
  await page.locator('.little-wall-picker .picker-close').click();
  await page.locator('#home-menu-trigger').click();
  await page.locator('#little-escapes-trigger').click();
  await page.locator('.little-escapes-picker[open]').waitFor();
  await page.locator('[data-escape="garden"]').click();
  assert.equal(await page.locator('.little-escape-scene').getAttribute('data-escape-scene'),'garden');
  const photo=await page.request.get(base+'assets/escapes/midnight-garden.webp');
  assert.equal(photo.status(),200,'Generated garden photograph must ship with the site.');
  assert.match(await page.locator('.little-escape-scene').evaluate(el=>getComputedStyle(el,'::before').backgroundImage),/midnight-garden\.webp/);
  await page.locator('.little-escape-hotspot').first().click();
  assert.ok((await page.locator('[data-escape-extra]').innerText()).length>10);
  await page.locator('.little-escapes-picker .picker-close').click();
  await page.locator('[data-door="games"]').click();
  await page.locator('#portal-screen.portal-arrived[data-place="games"]').waitFor();
  // The Arcade now features four games, with the constellation atlas first.
  await page.locator('[data-pick="0"]').click();
  await page.locator('.universe-game').waitFor();
  assert.equal(await page.locator('.universe-book [data-select]').count(),7);
  const starCount=await page.locator('.universe-point').count();
  for(let i=0;i<starCount;i++)await page.locator('.universe-point.is-next').click();
  await page.locator('.universe-controls [data-finish]').click();
  await page.locator('.arcade-result').waitFor();
  assert.match(await page.locator('.arcade-result').innerText(),/PASSPORT STAMPED/);
  await page.locator('[data-cabinets]').click();
  await page.locator('[data-pick="3"]').click();
  await page.locator('.cafe-studio').waitFor();
  await page.locator('[data-addon="Honey"]').click();
  await page.locator('.cafe-actions [data-pour]').click();
  await page.locator('.cafe-actions [data-stir]').click();
  await page.locator('.cafe-actions [data-serve]').click();
  await page.locator('.cafe-journal [data-finish]').click();
  await page.locator('.arcade-result').waitFor();
  assert.match(await page.locator('.arcade-result').innerText(),/PASSPORT STAMPED/);
  await page.locator('.portal-back').click();
  await page.locator('#portal-screen').waitFor({state:'hidden'});
  await page.locator('[data-door="music"]').click();
  await page.locator('#portal-screen.portal-arrived[data-place="music"]').waitFor();
  await page.locator('[data-sleep="10"]').click();
  assert.equal(await page.locator('[data-sleep="10"]').getAttribute('aria-pressed'),'true');
  await page.locator('.portal-back').click();
  await page.locator('#portal-screen').waitFor({state:'hidden'});
  await page.locator('[data-door="movies"]').click();
  await page.locator('#portal-screen.portal-arrived[data-place="movies"]').waitFor();
  await page.locator('.cinema-poster').first().click();
  await page.locator('[data-ticket]').click();
  const tickets=await page.evaluate(()=>JSON.parse(localStorage.getItem('maha.escape.v1.cinemaTickets')));
  assert.ok(tickets?.length>=1,'Cinema ticket must be saved locally');
  assert.deepEqual(errors,[],name+' JavaScript errors: '+errors.join('; '));
  await context.close();
  console.log(name+': Little Jar, wall, escapes, seven-constellation atlas, chai café — PASS');
 }finally{await browser.close();}
}
try{
 await check('Chromium mobile',chromium,{width:393,height:852});
 await check('WebKit desktop',webkit,{width:1280,height:800});
}finally{
 await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));
}
