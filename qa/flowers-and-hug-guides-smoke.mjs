/** Personal letter butterflies, orchid structure and seven-flower delivery on phones. */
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
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(20000);
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.locator('#hug-open').click();
  await page.locator('.hug-gentle-guide').waitFor();
  assert.equal(await page.locator('.hug-guide-wing').count(),2);
  const invitation=await page.locator('.hug-gentle-guide').innerText();
  assert.match(invitation,/I tucked a small hug into the envelope/i,'Show the handwritten question here');
  assert.doesNotMatch(invitation,/there's a little hug here/i,'Do not repeat a generic hug prompt');
  assert.equal(await page.locator('.hug-gentle-question').count(),1,'Only one question, framed by butterflies');
  assert.equal(await page.locator('.hug-gentle-question').getAttribute('aria-hidden'),null,'The question must remain accessible');
  await page.locator('#hug-yes').scrollIntoViewIfNeeded();
  assert.equal(await page.locator('.hug-gentle-guide').evaluate(el=>getComputedStyle(el).transform),'none');
  await page.locator('#hug-skip').click();
  await page.locator('#app[data-scene="flowers"]').waitFor();
  const labels=await page.locator('.f2-card-name').allInnerTexts();
  assert.equal(labels.length,13);
  for(const label of labels)assert.match(label,/^[A-Za-z ]+$/,'English flower labels');
  const orchid=page.locator('.f2-card[data-flower="orchid"]');
  assert.equal(await orchid.locator('.orchid-labellum').count(),1);
  assert.equal(await orchid.locator('.orchid-column').count(),1);
  for(const id of ['orchid','lily','peony','tulip','rose','daisy','sunflower'])
   await page.locator('.f2-card[data-flower="'+id+'"]').click();
  await page.locator('#bouquet-final').waitFor({state:'visible'});
  assert.match(await page.locator('#bouquet-final h2').innerText(),/seven flowers/i);
  assert.match(await page.locator('.f2-personal-note').innerText(),/you (picked|chose) every petal/i);
  assert.match((await page.locator('#flower-counter strong').innerText()).replace(/\s+/g,' '),/7\s*of\s*7/);
  await page.locator('#carry-bouquet').click();
  await page.locator('.room-scene.new-home').waitFor();
  await page.locator('.bouquet-home-note').waitFor();
  assert.match(await page.locator('.bouquet-home-note').innerText(),/Habibiii/);
  await page.locator('.bouquet-home-note button').click();
  assert.equal(await page.locator('.bouquet-home-note').count(),0);
  assert.deepEqual(errors,[],name+' errors: '+errors.join('; '));
  console.log(name+': butterfly guide, orchid details, English catalogue, bouquet arrival PASS');
 }finally{await browser.close();}
}
try{
 await check('Chromium mobile',chromium,{width:393,height:852});
 await check('WebKit mobile',webkit,{width:390,height:844});
}finally{await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}
