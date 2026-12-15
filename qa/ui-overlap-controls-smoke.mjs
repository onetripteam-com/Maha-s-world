/** Regression checks for the UI collisions actually found in the full audit. */
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {createMahaServer} from '../scripts/dev-server.mjs';
const server=createMahaServer();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port+'/';
const errText=e=>String(e.message||e);
async function check(name,type,width,height){
 const browser=await type.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
  await context.addInitScript(()=>{
   localStorage.setItem('maha.escape.v1.completed','true');
   localStorage.setItem('maha.escape.v1.flowers',JSON.stringify(Array(7).fill('rose')));
   localStorage.setItem('maha.escape.v1.visits','6');
  });
  const page=await context.newPage(),errors=[];page.setDefaultTimeout(13000);
  page.on('pageerror',e=>errors.push(errText(e)));
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.locator('.new-home').waitFor();
  if(width<760){
   // A 360x640 phone deliberately reserves its bottom dock for touch navigation.
   // Its alternative route must be discoverable without tapping covered furniture.
   await page.locator('#home-menu-trigger').click();
   await page.locator('#home-menu[open]').waitFor();
   await page.locator('#home-menu [data-visit="games"]').click();
   await page.locator('#portal-screen[data-place="games"].portal-arrived').waitFor();
   assert.ok(await page.locator('.arcade-app').isVisible(),'Arcade must be reachable through Explore on short phones');
   await page.locator('.portal-back').click();
   await page.locator('#portal-screen').waitFor({state:'hidden'});
  }
  if(width>=760){
   await page.locator('[data-door="movies"]').click();
   await page.locator('#portal-screen[data-place="movies"].portal-arrived').waitFor();
   await page.locator('.cinema-poster').first().click();
   await page.locator('.cinema-player-controls').waitFor();
   // On 720px-high laptop windows, the player controls are initially below
   // the fold. A native scroll is expected before their hit targets exist.
   await page.locator('[data-subtitles]').scrollIntoViewIfNeeded();
   await page.locator('[data-fullscreen]').scrollIntoViewIfNeeded();
   const geometry=await page.locator('#portal-screen').evaluate(root=>{
    const ticket=root.querySelector('.cinema-ticket'),notes=root.querySelector('.cinema-side-notes'),sub=root.querySelector('[data-subtitles]'),full=root.querySelector('[data-fullscreen]');
    const r=e=>e.getBoundingClientRect(),overlap=(a,b)=>Math.max(0,Math.min(a.right,b.right)-Math.max(a.left,b.left))*Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top));
    const hit=el=>{const q=r(el),at=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return {ok:at===el||el.contains(at),at:at?.outerHTML.slice(0,140),rect:{x:q.x,y:q.y,width:q.width,height:q.height}}};
    return {ticketInColumn:r(ticket).left>=r(notes).left-1&&r(ticket).right<=r(notes).right+1,
     intersection:overlap(r(ticket),r(sub))+overlap(r(ticket),r(full)),
     subtitleHit:hit(sub),fullscreenHit:hit(full),ticketPosition:getComputedStyle(ticket).position};
   });
   assert.equal(geometry.ticketInColumn,true,'Ticket must sit inside its sidebar: '+JSON.stringify(geometry));
   assert.equal(geometry.intersection,0,'Ticket must not cover film playback buttons: '+JSON.stringify(geometry));
   assert.equal(geometry.subtitleHit.ok,true,'Subtitle button must be tappable: '+JSON.stringify(geometry));
   assert.equal(geometry.fullscreenHit.ok,true,'Fullscreen button must be tappable: '+JSON.stringify(geometry));
   assert.equal(geometry.ticketPosition,'relative');
   const beforeCaptions=await page.locator('[data-subtitles]').innerText();
   await page.locator('[data-subtitles]').click();
   const afterCaptions=await page.locator('[data-subtitles]').innerText();
   assert.notEqual(afterCaptions,beforeCaptions,'Captions must change when tapped');
   assert.match(afterCaptions,/^CC/);
   await page.locator('.portal-back').click();
   await page.locator('#portal-screen').waitFor({state:'hidden'});
   if(height<=760){
    await page.locator('[data-door="letters"]').click();
    await page.locator('#portal-screen[data-place="letters"].portal-arrived').waitFor();
    await page.locator('[data-open-letter="hello-from-here"]').click();
    await page.locator('.reader-paper').waitFor();
    // On shorter laptops the paper itself scrolls under the fixed page bar.
    // The last line must become fully tappable when scrolled into view.
    const pin=page.locator('[data-keep-line]');
    await pin.scrollIntoViewIfNeeded();
    const metrics=await pin.evaluate(el=>{
     const rect=el.getBoundingClientRect(),paper=el.closest('.reader-paper').getBoundingClientRect();
     const at=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
     return {top:rect.top,bottom:rect.bottom,paperTop:paper.top,paperBottom:paper.bottom,
      accessible:at===el||el.contains(at)};
    });
    assert.ok(metrics.top>=metrics.paperTop-2&&metrics.bottom<=metrics.paperBottom+2,
     'Pinned passage must fit inside scrolled letter paper: '+JSON.stringify(metrics));
    assert.equal(metrics.accessible,true,'Passage button cannot sit underneath Next page: '+JSON.stringify(metrics));
    await pin.click();
    assert.equal(await pin.getAttribute('aria-pressed'),'true');
    await page.locator('.portal-back').click();
    await page.locator('#portal-screen').waitFor({state:'hidden'});
   }
  }
  assert.deepEqual(errors,[],'Browser errors '+name+' '+width+'x'+height);
  console.log('UI_CONTROLS_PASS '+name+' '+width+'x'+height);
  await context.close();
 }finally{await browser.close()}
}
try{
 for(const [name,type] of [['Chromium',chromium],['WebKit',webkit]]){
  for(const [w,h] of [[360,640],[1280,720],[1440,900]])
   await check(name,type,w,h);
 }
}finally{await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()))}
