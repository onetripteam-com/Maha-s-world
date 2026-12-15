/** MAHA regression: chosen flowers grow from the real photographed vase
 * at every responsive crop, including Kerala and Bengaluru.
 * Also verifies the replayable consent-first hug and global home link.
 */
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {createMahaServer} from '../scripts/dev-server.mjs';

const server=createMahaServer();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port+'/';

const worlds=[
 {id:'story',file:'maha-kuwait.webp',lip:[49.65,61.85]},
 {id:'kerala',file:'maha-kerala.webp',lip:[55.75,67.5]},
 {id:'bengaluru',file:'maha-bengaluru.webp',lip:[57.75,66.35]}
];

async function run(name,engine,viewport){
 const browser=await engine.launch({headless:true});
 try{
  const context=await browser.newContext({viewport,reducedMotion:'reduce'});
  await context.addInitScript(()=>{
   localStorage.setItem('maha.escape.v1.completed','true');
   localStorage.setItem('maha.escape.v1.flowers',JSON.stringify(['rose','jasmine','orchid','tulip','sunflower','lily','peony']));
   localStorage.setItem('maha.escape.v1.visits','4');
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.setDefaultTimeout(20000);
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.locator('.room-scene.new-home').waitFor();
  assert.equal(await page.locator('#brand-home').getAttribute('href'),'./');
  const checkVase=async world=>{
   await page.waitForFunction(file=>{
    const image=document.querySelector('.living-photo-image');
    return image?.complete&&image.naturalWidth>0&&image.currentSrc.includes(file);
   },world.file);
   const rect=await page.evaluate(lip=>{
    const img=document.querySelector('.living-photo-image');
    const blossoms=document.querySelector('.photographed-vase-flowers');
    const svg=blossoms.querySelector('svg');
    const photo=img.getBoundingClientRect();
    const flowers=blossoms.getBoundingClientRect();
    const svgRect=svg.getBoundingClientRect();
    const styles=getComputedStyle(blossoms);
    return {
     photoW:photo.width,photoH:photo.height,
     mouthX:photo.left+photo.width*lip[0]/100,
     mouthY:photo.top+photo.height*lip[1]/100,
     stemX:svgRect.left+svgRect.width*78/166,
     stemY:svgRect.top+svgRect.height*107/125,
     shown:styles.display!=='none'&&styles.visibility!=='hidden',
     animation:styles.animationName,
     flowerCount:svg.querySelectorAll('[data-species]').length
    };
   },world.lip);
   const dx=Math.abs(rect.stemX-rect.mouthX),dy=Math.abs(rect.stemY-rect.mouthY);
   assert.ok(rect.shown,name+' '+world.id+': flowers must be visible');
   assert.equal(rect.flowerCount,7,name+' '+world.id+': keep all chosen flowers');
   assert.ok(dx<Math.max(5,rect.photoW*.015),name+' '+world.id+': x offset '+dx.toFixed(1));
   assert.ok(dy<Math.max(5,rect.photoH*.015),name+' '+world.id+': y offset '+dy.toFixed(1));
   assert.equal(rect.animation,'none',name+' '+world.id+': no sway of stems relative to the vase');
  };
  for(const world of worlds){
   if(world.id!=='story'){
    await page.locator('#theme-trigger').click();
    await page.locator('#home-world-overlay[open] [data-world="'+world.id+'"]').click();
   }
   await checkVase(world);
   if(viewport.width<760){
    for(const peek of ['0','1','2']){
     await page.locator('.room-scene.new-home').evaluate((room,value)=>{room.dataset.peek=value;},peek);
     await checkVase(world);
    }
   }
  }
  await page.locator('#revisit-hug').click();
  await page.locator('#app[data-scene="hug"] .hug-letter').waitFor({state:'visible'});
  assert.equal(await page.locator('#hug-open').isVisible(),false,'Revisit goes straight to the question');
  await page.locator('[data-hug-no="no"]').click();
  assert.equal(await page.locator('#hug-result').getAttribute('data-outcome'),'no');
  assert.equal(await page.locator('#hug-one-more').isVisible(),false,'No answer has no follow-up persuasion');
  await page.locator('#next-flowers').click();
  await page.locator('.room-scene.new-home').waitFor();
  await page.locator('#revisit-hug').click();
  await page.locator('#hug-yes').click();
  assert.equal(await page.locator('#hug-result').getAttribute('data-outcome'),'yes');
  const beforePostscript=await page.locator('#hug-result-copy').innerText();
  await page.locator('#hug-one-more').click();
  const afterPostscript=await page.locator('#hug-result-copy').innerText();
  assert.notEqual(afterPostscript,beforePostscript,'The extra handwritten P.S. should reveal new text.');
  assert.ok(afterPostscript.length>20,'The P.S. should feel like a real note.');
  await page.locator('#brand-home').click();
  await page.locator('.room-scene.new-home').waitFor();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('maha.escape.v1.flowers')));
  assert.equal(saved.length,7,'Returning home retains the bouquet');
  await page.locator('[data-door="games"]').click();
  await page.locator('#portal-screen.portal-arrived[data-place="games"]').waitFor();
  await page.locator('#brand-home').click();
  await page.locator('.room-scene.new-home').waitFor();
  assert.equal(await page.locator('#portal-screen').count(),1,'The new room has only one portal shell');
  assert.equal(await page.locator('#portal-screen').isVisible(),false,'Home closes an active destination');
  assert.deepEqual(errors,[],name+' JS errors: '+errors.join('; '));
  await context.close();
  console.log(name+': photo vase coordinates, mobile pan, hug yes/no, home navigation — PASS');

  const first=await browser.newContext({viewport,reducedMotion:'reduce'});
  const initial=await first.newPage();
  await initial.goto(base,{waitUntil:'domcontentloaded'});
  await initial.locator('#hug-open').waitFor();
  await initial.locator('#hug-open').click();
  await initial.locator('#hug-letter').waitFor({state:'visible'});
  await initial.locator('[data-hug-no="never"]').click();
  assert.equal(await initial.locator('#hug-result').getAttribute('data-outcome'),'no');
  await initial.locator('#next-flowers').click();
  await initial.locator('#app[data-scene="flowers"]').waitFor();
  await initial.locator('#brand-home').click();
  await initial.locator('.room-scene.new-home').waitFor();
  await first.close();
 }finally{await browser.close();}
}
try{
 await run('Chromium phone',chromium,{width:393,height:852});
 await run('WebKit phone',webkit,{width:390,height:844});
 await run('Chromium narrow phone',chromium,{width:360,height:740});
}finally{
 await new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));
}
