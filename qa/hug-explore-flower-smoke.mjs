/** MAHA: one first delivery, replay variety, self-directed Explore and all petals.
 * Include in the existing GitHub Actions browser job with Playwright installed.
 */
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {createMahaServer} from '../scripts/dev-server.mjs';
const server=createMahaServer();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port+'/';
async function run(browserType,name,viewport){
 const browser=await browserType.launch({headless:true});
 try{
  const context=await browser.newContext({viewport,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(16000);
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.locator('#hug-open').waitFor();
  await page.locator('#hug-open').click();
  assert.match(await page.locator('.hug-gift-note').innerText(),/little home|your little home/i);
  const butterfly=await page.locator('.hug-butterflies .flutter-1').evaluate(el=>getComputedStyle(el).width);
  assert.ok(parseFloat(butterfly)>=33,name+': butterflies should be larger and visible');
  const svgAsset=await page.request.get(base+'assets/butterfly-courier.svg');
  assert.equal(svgAsset.status(),200);
  const svgSource=await svgAsset.text();
  assert.match(svgSource,/courier-wing-left/);
  assert.match(svgSource,/@keyframes maha-wing-right/);
  // Verify pixels of the SVG-as-image change without whole-element movement.
  // This checks actual wing motion rather than merely the presence of keyframes.
  const wingContext=await browser.newContext({viewport:{width:320,height:270},reducedMotion:'no-preference'});
  const wingPage=await wingContext.newPage();
  await wingPage.goto(base,{waitUntil:'domcontentloaded'});
  await wingPage.setContent('<!doctype html><html><body style="margin:0;background:#102137"><img src="./assets/butterfly-courier.svg" width="290" height="248" style="display:block" alt="Animated butterfly"></body></html>');
  await wingPage.waitForFunction(()=>document.querySelector('img')?.complete&&document.querySelector('img')?.naturalWidth>0);
  const standalone=wingPage.locator('img');
  const stills=[await standalone.screenshot({animations:'allow'})];
  for(let i=0;i<4;i++){await wingPage.waitForTimeout(180);stills.push(await standalone.screenshot({animations:'allow'}));}
  assert.ok(stills.slice(1).some(frame=>!frame.equals(stills[0])),name+': wings should visibly flap within the butterfly SVG image');
  await wingContext.close();
  await page.locator('.hug-delivery-inspection').waitFor();
  await page.locator('.hug-delivery-inspection summary').click();
  assert.equal(await page.locator('.hug-delivery-inspection li').count(),3);
  await page.locator('[data-hug-no="no"]').click();
  assert.equal(await page.locator('#hug-result').getAttribute('data-outcome'),'no');
  assert.equal(await page.locator('#hug-one-more').isVisible(),false);
  await page.locator('#next-flowers').click();
  await page.locator('#app[data-scene="flowers"]').waitFor();
  await page.locator('#brand-home').click();
  await page.locator('.room-scene.new-home').waitFor();
  const greetings=[];
  for(let visit=2;visit<=10;visit++){
   await page.locator('#revisit-hug').click();
   await page.locator('#hug-letter').waitFor({state:'visible'});
   assert.equal(await page.locator('#hug-open').isVisible(),false);
   greetings.push(await page.locator('.new-hug h1').innerText());
   assert.equal(Number(await page.locator('.new-hug').getAttribute('data-hug-visit')),visit);
   assert.ok((await page.locator('.hug-gift-note').innerText()).length>20,'A new handwritten P.S. should appear on each visit');
   const currentQuestion=await page.locator('.hug-gentle-question').innerText();
   assert.ok(currentQuestion.length>30,'The note has a genuine visit-specific question');
   assert.doesNotMatch(currentQuestion,/there's a little hug here/i);
   const labels=await page.locator('[data-hug-no]').allInnerTexts();
   assert.equal(new Set(labels).size,3);
   if(visit===10)assert.match(greetings.at(-1),/TEN/i);
   if(visit%2===0){await page.locator('#hug-yes').click();await page.locator('#hug-one-more').click();}
   else await page.locator('[data-hug-no="never"]').click();
   await page.locator('#next-flowers').click();
   await page.locator('.room-scene.new-home').waitFor();
  }
  assert.equal(new Set(greetings).size,greetings.length,'No repeated hug introductions for visits 2–10');
  await page.locator('#home-menu-trigger').click();
  await page.locator('.explore-treasure').waitFor();
  await page.locator('[data-treasure-next]').click();
  assert.match(await page.locator('[data-treasure-title]').innerText(),/radio/i);
  await page.locator('[data-treasure-go]').click();
  await page.locator('#portal-screen.portal-arrived[data-place="music"]').waitFor();
  await page.locator('#brand-home').click();
  await page.locator('.room-scene.new-home').waitFor();
  await context.close();
  const filled=await browser.newContext({viewport,reducedMotion:'reduce'});
  await filled.addInitScript(()=>{
   localStorage.setItem('maha.escape.v1.completed','true');
   localStorage.setItem('maha.escape.v1.flowers',JSON.stringify(['orchid','lily','peony','tulip','rose','daisy','sunflower']));
   localStorage.setItem('maha.escape.v1.visits','3');
  });
  const flowerPage=await filled.newPage();
  flowerPage.on('pageerror',e=>errors.push(e.message));
  await flowerPage.goto(base,{waitUntil:'domcontentloaded'});
  await flowerPage.locator('.photo-blooms').waitFor();
  const anatomy=await flowerPage.locator('.photo-blooms').evaluate(svg=>({
   heads:svg.querySelectorAll('[data-species]').length,
   depth:svg.querySelectorAll('.bloom-depth').length,
   filler:svg.querySelectorAll('.photo-flower-fill').length,
   headAnimation:getComputedStyle(svg.querySelector('.photo-bloom-sway')).animationName
  }));
  assert.equal(anatomy.heads,7);
  assert.ok(anatomy.depth>=4,'Orchid, lily, peony and tulip petals must have a full back layer');
  assert.equal(anatomy.filler,1);
  assert.equal(anatomy.headAnimation,'none','Respect reduced motion');
  assert.deepEqual(errors,[],name+' JavaScript errors: '+errors.join(' | '));
  await filled.close();
  console.log(name+': first delivery, 9 distinct replays, consent, Explore clues, petals — PASS');
 }finally{await browser.close();}
}
try{
 await run(chromium,'Chromium phone',{width:393,height:852});
 await run(webkit,'WebKit phone',{width:390,height:844});
}finally{
 await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));
}
