/** Focused Letters opening checks, intentionally before legacy content assertions. */
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {createMahaServer} from '../scripts/dev-server.mjs';

const server=createMahaServer();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port+'/';

async function run(engine,name,viewport){
 const browser=await engine.launch({headless:true});
 try {
  const context=await browser.newContext({viewport,reducedMotion:'reduce'});
  await context.addInitScript(()=>{
   localStorage.setItem('maha.escape.v1.completed','true');
   localStorage.setItem('maha.escape.v1.flowers',JSON.stringify(Array(7).fill('rose')));
   localStorage.setItem('maha.escape.v1.visits','6');
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.setDefaultTimeout(20000);
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.locator('.room-scene.new-home').waitFor();
  await page.locator('[data-door="letters"]').first().click();
  await page.locator('#portal-screen.portal-arrived[data-place="letters"]').waitFor();
  await page.locator('.postroom-letter[data-open-letter="hello-from-here"]').waitFor();
  assert.equal(await page.locator('[data-retry-letters],[data-retry-mail]').count(),0,'Letters must load without fallback');
  await page.locator('[data-tab="openWhen"]').click();
  const missing=page.locator('[data-open-letter="when-missing-me"]');
  await missing.waitFor();
  await missing.click();
  // Personal letters intentionally require consent before opening.
  await page.locator('[data-continue-personal]').click();
  await page.locator('.postroom-reader[data-letter-id="when-missing-me"]').waitFor();
  assert.match(await page.locator('.postroom-reader h1').innerText(),/miss me/i);
  await page.locator('[data-miss-choice="yes"]').click();
  assert.equal(await page.locator('.reader-miss-reveal[hidden]').count(),0);
  await page.locator('[data-back-letters]').click();
  await page.locator('[data-open-letter="when-what-i-meant"]').click();
  await page.locator('[data-continue-personal]').click();
  await page.locator('.postroom-reader h1').waitFor();
  assert.equal(await page.locator('.postroom-reader h1').innerText(),'What you mean to me');
  assert.deepEqual(errors,[],name+' browser errors: '+errors.join('; '));
  await context.close();
  console.log(name+' letters portal, private reveal and present-tense note PASS');
 } finally {await browser.close();}
}
try{
 await run(chromium,'Chromium phone',{width:393,height:852});
 await run(webkit,'WebKit mobile',{width:390,height:844});
 await run(chromium,'Chromium desktop',{width:1366,height:768});
} finally {await new Promise(resolve=>server.close(resolve));}
