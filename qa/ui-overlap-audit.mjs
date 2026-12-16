/**
 * MAHA responsive geometry audit — real Chromium/WebKit screenshots + DOM.
 * Reports rather than asserts during the discovery phase. --strict makes
 * actionable findings fail the CI once fixes are complete.
 */
import {chromium,webkit} from 'playwright';
import {createMahaServer} from '../scripts/dev-server.mjs';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
const STRICT=process.argv.includes('--strict'),OUT='qa/ui-audit-screens';
await mkdir(OUT,{recursive:true});
const server=createMahaServer();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const BASE='http://127.0.0.1:'+server.address().port+'/';
const sizes=[
 ['chromium',chromium,360,640],['chromium',chromium,393,852],
 ['chromium',chromium,768,1024],['chromium',chromium,1024,768],
 ['chromium',chromium,1280,720],['chromium',chromium,1440,900],
 ['chromium',chromium,1920,1080],
 ['webkit',webkit,390,844],['webkit',webkit,1440,900]
];
const problems=[],samples=[];
const push=(engine,view,screen,type,detail)=>problems.push({engine,view,screen,type,detail});
const key=(engine,w,h)=>engine+'-'+w+'x'+h;
async function capture(page,engine,w,h,screen){
 const view=w+'x'+h;
 try{
  const report=await page.evaluate((screen)=>{
   const viewW=window.innerWidth,viewH=window.innerHeight;
   const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height}};
   const visible=e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();return c.display!=='none'&&c.visibility!=='hidden'&&Number(c.opacity)>.03&&r.width>6&&r.height>6};
   const inter=(a,b)=>{const w=Math.max(0,Math.min(a.right,b.right)-Math.max(a.x,b.x)),h=Math.max(0,Math.min(a.bottom,b.bottom)-Math.max(a.y,b.y));return w*h};
   const active=document.querySelector('#portal-screen[data-place]')?.getAttribute('data-place');
   const root=active?document.querySelector('#portal-screen .portal-content'):
    document.querySelector('.f2-scene')||document.querySelector('.new-hug')||document.querySelector('.new-home');
   const checks=[];
   for(const [name,node] of [['html',document.documentElement],['body',document.body],['scene',root]]){
    if(!node)continue;
    const excess=Math.round(node.scrollWidth-node.clientWidth);
    const style=getComputedStyle(node);
    checks.push({metric:'scroll-width',name,excess,overflowX:style.overflowX,rect:rect(node)});
   }
   // Explicit UI chrome, rather than intentional artwork layers, should never overlap.
   const selectors=[
    ['header','.app-header > :is(button,a,.header-actions,.header-brand,.identity,.brand)'],
    ['tabs','.mail-tabs button'],
    ['postroom','.postroom-title-copy,.love-stamp,.post-courier,.postroom-side-top,.postroom-side-bottom'],
    ['portal-top','.portal-back, .portal-content'],
    ['letter-pages','.reader-bottom > button, .reader-pagination > button'],
    ['moods','.postroom-mood-choices button'],
    ['bouquet-final','.f2-final-actions > button'],
    ['game-tabs','.arcade-tabs button, .cabinet-controls > button'],
    ['travel-tabs','.atlas-nav [data-tab], .travel-tabs [data-tab]'],
    ['small-menu','.room-menu-dialog button'],
   ];
   const clashes=[];
   for(const [group,selector] of selectors){
    const elements=[...document.querySelectorAll(selector)].filter(visible);
    for(let i=0;i<elements.length;i++)for(let j=i+1;j<elements.length;j++){
     const a=elements[i],b=elements[j];
     if(a.contains(b)||b.contains(a))continue;
     // Only compare independent siblings in the same visual group.
     if(group==='portal-top')continue;
     const ra=rect(a),rb=rect(b),hit=inter(ra,rb),limit=Math.min(ra.w*ra.h,rb.w*rb.h);
     if(hit>90 && limit>200 && hit/limit>.17)clashes.push({group,a:a.getAttribute('aria-label')||a.textContent.trim().slice(0,36),b:b.getAttribute('aria-label')||b.textContent.trim().slice(0,36),overlap:Math.round(hit/limit*100)+'%',ra,rb});
    }
   }
   // Detect a functional label hard-clipped by a non-scrollable fixed-size box.
   const clipped=[];
   const textSelector='.mail-tabs button,.postroom-mood-words strong,.reader-bottom button,.postroom-spotlight-words h3,.f2-final h2,.mail-heading h1,.portal-back,.travel-head h1,.arcade-info h2,.new-hug h2,.room-heading h1';
   for(const e of document.querySelectorAll(textSelector)){
    if(!visible(e))continue;
    const c=getComputedStyle(e);
    if((c.overflowX==='hidden'||c.overflowX==='clip')&&e.scrollWidth>e.clientWidth+5)
      clipped.push({text:e.textContent.trim().slice(0,55),overflow:e.scrollWidth-e.clientWidth,box:rect(e)});
   }
   const blocker=[];
   const modal=document.querySelector('#portal-screen dialog[open]');
   const controls=active?[...document.querySelectorAll('#portal-screen button,#portal-screen a,#portal-screen input,#portal-screen textarea')]:
    [...document.querySelectorAll('.app-header button, .room-heading button, .f2-final-actions button, .new-hug button')];
   for(const e of controls){
    if(!visible(e)||e.disabled||e.getAttribute('aria-hidden')==='true')continue;
    // Native dialogs correctly block *all* background controls. Test only
    // controls inside the top-layer dialog while it is open.
    if(modal&&!modal.contains(e))continue;
    const r=rect(e);
    // A button below a nested scroller's visible edge is not being
    // overlapped: it must be scrolled into the scroller to become tappable.
    const paper=e.closest('.reader-paper');
    if(paper){const clip=rect(paper);if(r.y<clip.y-2||r.bottom>clip.bottom+2)continue;}
    if(r.x>=0&&r.right<=viewW&&r.y>=0&&r.bottom<=viewH){
     const px=(r.x+r.right)/2,py=(r.y+r.bottom)/2;
     const atop=document.elementFromPoint(px,py);
     if(atop&&atop!==e&&!e.contains(atop) && !atop.contains(e) && atop.getAttribute('data-ui-audit-ignore')!=='true'){
      const parent=e.closest('dialog');
      // A closed dialog is not a potential blocker.
      if(parent&&!parent.open)continue;
      blocker.push({label:e.getAttribute('aria-label')||e.textContent.trim().slice(0,44),controlId:e.id,controlClass:String(e.className).slice(0,75),top:atop.tagName+'.'+String(atop.className).slice(0,70),topId:atop.id,topLabel:atop.getAttribute('aria-label')||atop.textContent?.trim().slice(0,55),topMarkup:atop.outerHTML.slice(0,180),box:r});
     }
    }
   }
   const chrome=active?(()=>{
    const head=document.querySelector('#portal-screen .portal-back'),content=document.querySelector('#portal-screen .portal-content');
    if(!head||!content||!visible(head)||!visible(content))return null;
    return {back:rect(head),content:rect(content),gap:Math.round(content.getBoundingClientRect().top-head.getBoundingClientRect().bottom)};
   })():null;
   return {viewW,viewH,scene:screen,active,checks,clashes,clipped,blocker,chrome};
  },screen);
  samples.push({engine,view,screen,checks:report.checks.map(c=>[c.name,c.excess]),chrome:report.chrome?.gap,clashes:report.clashes.length,clipped:report.clipped.length,blockers:report.blocker.length});
  for(const c of report.checks){
   if(c.excess>4&&c.name!=='body'&&c.name!=='scene')push(engine,view,screen,'horizontal-scroll',c);
   // Inner overflow may be an intended horizontally swipeable gallery; only
   // flag large excess in containers meant to be ordinary scrollports.
   if(c.name==='scene'&&c.excess>8&&report.active)push(engine,view,screen,'portal-horizontal-overflow',c);
  }
  if(report.chrome && report.chrome.gap< -3)push(engine,view,screen,'portal-header-overlap',report.chrome);
  for(const x of report.clashes)push(engine,view,screen,'controls-overlap',x);
  for(const x of report.clipped)push(engine,view,screen,'clipped-text',x);
  // Some controls inside intentionally scrollable panels are hidden outside
  // the panel viewport. Only record center-hit errors when the topmost
  // blocking element is a distinct control/overlay rather than the scrollport.
  for(const x of report.blocker.filter(x=>/^(BUTTON|A|INPUT|TEXTAREA|DIALOG)\./.test(x.top)))
   push(engine,view,screen,'blocked-control',x);
  // Capture a representative image for review, without shipping raw photos in logs.
  if((w===360||w===393||w===1280||w===1440)&&['home','letters','letter','open-when','special-days','radio','movies','cinema-player','travel','travel-map','arcade','garden','rest','flowers','hug','hug-letter'].includes(screen))
   await page.screenshot({path:join(OUT,key(engine,w,h)+'-'+screen+'.png'),animations:'disabled'});
 }catch(e){push(engine,view,screen,'audit-script-error',String(e).slice(0,400));}
}
async function audit(engine,launcher,w,h){
 const view=w+'x'+h, browser=await launcher.launch({headless:true});
 try{
  const context=await browser.newContext({viewport:{width:w,height:h},reducedMotion:'reduce'});
  await context.addInitScript(()=>{
   localStorage.setItem('maha.escape.v1.completed','true');
   localStorage.setItem('maha.escape.v1.flowers',JSON.stringify(Array(7).fill('rose')));
   localStorage.setItem('maha.escape.v1.visits','6');
  });
  const page=await context.newPage();page.setDefaultTimeout(12000);
  page.on('pageerror',e=>push(engine,view,'runtime','page-error',e.message));
  await page.goto(BASE,{waitUntil:'domcontentloaded'});
  await page.locator('.room-scene.new-home').waitFor({state:'visible'});
  await capture(page,engine,w,h,'home');
  // Scan all seven physical portals and their key secondary states.
  const locations={letters:2,music:2,movies:2,travel:2,games:2,garden:1,rest:0};
  for(const [scene,desired] of Object.entries(locations)){
   try{
    if(w<760){
     for(let tries=0;tries<3;tries++){
      const current=Number(await page.locator('.cinematic-room').getAttribute('data-peek'));
      if(current===desired)break;
      await page.locator(current>desired?'#room-pan-left':'#room-pan-right').click();
      await page.waitForTimeout(370);
     }
    }
    if(scene==='games'&&w<=360&&h<=700){
     // The bottom-docked interface intentionally reserves the lower 70px
     // of very short phones. Explore provides the accessible Arcade route.
     await page.locator('#home-menu-trigger').click();
     await page.locator('#home-menu[open]').waitFor();
     await page.locator('#home-menu [data-visit="games"]').click();
    }else{
     await page.locator('[data-door="'+scene+'"]').first().click({timeout:9000});
    }
    await page.locator('#portal-screen[data-place="'+scene+'"].portal-arrived').waitFor({state:'visible',timeout:12000});
    await capture(page,engine,w,h,({music:'radio',movies:'movies',games:'arcade'})[scene]||scene);
    if(scene==='letters'){
     await page.locator('.love-stamp').waitFor();
     await page.locator('.love-stamp,.post-courier:visible img').evaluateAll(images=>Promise.all(images.map(i=>i.decode())));
     const art=await page.evaluate(()=>{
      const box=selector=>{
       const node=[...document.querySelectorAll(selector)].find(e=>e.getBoundingClientRect().width>0);
       const {x,y,width,height,right,bottom}=node.getBoundingClientRect();
       return {x,y,width,height,right,bottom};
      };
      return {bird:box('.post-courier'),seal:box('.love-stamp'),title:box('.postroom-title-copy')};
     });
     const {bird,seal,title}=art;
     if(bird.right>title.x+1||title.right>seal.x+1||bird.x<0||seal.right>w+1||
        Math.abs(seal.width-seal.height)>2||Math.min(bird.width,seal.width)<42||
        Math.abs(seal.y+seal.height/2-title.y-title.height/2)>4||
        (w<760&&Math.abs(bird.y+bird.height/2-title.y-title.height/2)>4))
      push(engine,view,'letters','postroom-alignment',art);
     console.log('POSTROOM_LAYOUT',engine,view,JSON.stringify(art));
     await page.locator('[data-tab="openWhen"]').click();
     await capture(page,engine,w,h,'open-when');
     await page.locator('[data-pick-letter]').click();
     await page.locator('dialog.postroom-mood-dialog[open]').waitFor();
     await capture(page,engine,w,h,'mood-dialog');
     await page.locator('[data-close-moods]').click();
     await page.locator('dialog.postroom-mood-dialog').waitFor({state:'detached'});
     await page.locator('[data-open-letter="when-missing-me"]').click();
     await page.locator('.postroom-reader').waitFor();
     await capture(page,engine,w,h,'letter');
     await page.locator('[data-back-letters]').click();
     await page.locator('[data-tab="specialDays"]').click();
     await capture(page,engine,w,h,'special-days');
    }else if(scene==='travel'){
     await page.locator('[data-tab="dreams"]').click();
     await capture(page,engine,w,h,'travel-dreams');
     await page.locator('[data-tab="map"]').click();
     await capture(page,engine,w,h,'travel-map');
    }else if(scene==='games'){
     await page.locator('[data-next]').click();
     await capture(page,engine,w,h,'arcade-game2');
    }else if(scene==='movies'){
     await page.locator('.cinema-poster').first().click();
     await capture(page,engine,w,h,'cinema-player');
    }
    await page.locator('.portal-back').click();
    await page.locator('#portal-screen').waitFor({state:'hidden',timeout:14000});
   }catch(e){
    push(engine,view,scene,'navigation-or-state',String(e).slice(0,360));
    try{
     const back=page.locator('.portal-back');
     if(await back.isVisible())await back.click({timeout:2500});
     await page.locator('.new-home').waitFor({timeout:4000});
    }catch{}
   }
  }
  if(w===360||w===393||w===1440){
   try{
    await page.locator('#room-bouquet').click({timeout:9000});
    await page.locator('.f2-scene').waitFor();
    await capture(page,engine,w,h,'flowers');
    await page.locator('[data-flower="rose"]').first().click();
    await capture(page,engine,w,h,'flowers-picked');
    await page.locator('#cancel-flowers').click();
    await page.locator('.new-home').waitFor();
   }catch(e){push(engine,view,'flowers','navigation-or-state',String(e).slice(0,370))}
   try{
    await page.locator('#revisit-hug').click({timeout:9000});
    await page.locator('.new-hug').waitFor();
    await capture(page,engine,w,h,'hug');
    if(await page.locator('#hug-open').isVisible())await page.locator('#hug-open').click();
    else await page.locator('#hug-letter').waitFor({state:'visible'});
    await capture(page,engine,w,h,'hug-letter');
    await page.locator('[data-hug-no]').first().click();
    await capture(page,engine,w,h,'hug-result');
   }catch(e){push(engine,view,'hug','navigation-or-state',String(e).slice(0,370))}
  }
  await context.close();
 }catch(e){push(engine,view,'setup','navigation-or-state',String(e).slice(0,390))}
 finally{await browser.close();}
 console.log('UI_AUDIT_VIEW '+engine+' '+view+' findings='+problems.filter(p=>p.engine===engine&&p.view===view).length);
}
try{
 for(const [engine,launcher,w,h] of sizes)await audit(engine,launcher,w,h);
}finally{await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()))}
const frequencies={};for(const p of problems){const id=p.screen+':'+p.type;frequencies[id]=(frequencies[id]||0)+1}
console.log('UI_AUDIT_SUMMARY '+JSON.stringify({scans:samples.length,findings:problems.length,byType:Object.entries(frequencies).sort((a,b)=>b[1]-a[1])}));
for(const p of problems)console.log('UI_AUDIT_FINDING '+JSON.stringify(p));
if(STRICT&&problems.length)process.exitCode=1;
