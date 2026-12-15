/** Regression for the header-versus-portal collision found at 360px. */
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {createMahaServer} from '../scripts/dev-server.mjs';
const server=createMahaServer();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port+'/';
async function check(browserType,name,width,height){
 const browser=await browserType.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
  await context.addInitScript(()=>{
   localStorage.setItem('maha.escape.v1.completed','true');
   localStorage.setItem('maha.escape.v1.flowers',JSON.stringify(Array(7).fill('rose')));
   localStorage.setItem('maha.escape.v1.visits','6');
  });
  const page=await context.newPage();page.setDefaultTimeout(12000);
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.locator('.new-home').waitFor();
  if(width<760){
   for(let j=0;j<3;j++){
    const peek=Number(await page.locator('.cinematic-room').getAttribute('data-peek'));
    if(peek===2)break;
    await page.locator('#room-pan-right').click();
    await page.waitForTimeout(360);
   }
  }
  await page.locator('[data-door="letters"]').click();
  await page.locator('#portal-screen[data-place="letters"].portal-arrived').waitFor();
  const metrics=await page.locator('.portal-back').evaluate(button=>{
   const r=button.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
   const header=document.querySelector('.app-header');
   const sound=document.querySelector('#sound-toggle');
   return {accessible:top===button||button.contains(top),blockedBy:top?.outerHTML.slice(0,135),
    headerBackground:getComputedStyle(header).backgroundColor,
    headerBackdrop:getComputedStyle(header).backdropFilter,
    soundVisible:sound?getComputedStyle(sound).visibility:null,
    backOpacity:getComputedStyle(button).opacity};
  });
  assert.equal(metrics.accessible,true,name+' the portal-back must be topmost: '+JSON.stringify(metrics));
  assert.equal(metrics.backOpacity,'1');
  assert.equal(metrics.headerBackdrop,'none');
  assert.equal(metrics.soundVisible,'hidden','The redundant sound control must not cover the Back button');
  await page.locator('.portal-back').click();
  await page.locator('#portal-screen').waitFor({state:'hidden'});
  await page.locator('.new-home').waitFor();
  console.log('Portal header collision PASS '+name+' '+width+'x'+height);
  await context.close();
 }finally{await browser.close();}
}
try{
 for(const [name,type] of [['Chromium',chromium],['WebKit',webkit]]){
  for(const [w,h] of [[360,640],[393,852],[768,1024],[1440,900]])
   await check(type,name,w,h);
 }
}finally{await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}
