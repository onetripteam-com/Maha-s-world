/** MAHA postbox: personal copy, paper styling, saved letters and page turns on phones. */
import assert from 'node:assert/strict';
import {chromium,webkit} from 'playwright';
import {createMahaServer} from '../scripts/dev-server.mjs';
import {readFileSync} from 'node:fs';
const missing=JSON.parse(readFileSync(new URL('../content/letters.json',import.meta.url),'utf8')).letters.find(l=>l.id==='when-missing-me');
const pageSecrets=[...missing.pageSecrets,missing.secret];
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
   localStorage.setItem('maha.escape.v1.visits','6');
  });
  const page=await context.newPage(),errors=[];
  page.setDefaultTimeout(20000);
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.locator('.room-scene.new-home').waitFor();
  await page.locator('[data-door="letters"]').first().click();
  await page.locator('#portal-screen.portal-arrived[data-place="letters"]').waitFor();
  await page.locator('.love-stamp').waitFor();
  assert.equal(await page.locator('.love-stamp').getAttribute('alt'),'To Maha, with love');
  await page.locator('.love-stamp').evaluate(img=>img.decode());
  const courier=page.locator('.post-courier:visible img');
  await courier.evaluate(img=>img.decode());
  assert.equal(await courier.count(),1);
  assert.equal(await page.locator('.post-courier video[src]').count(),0,'Reduced motion uses the still illustration');
  const bird=await page.locator('.post-courier:visible').boundingBox(), stamp=await page.locator('.love-stamp').boundingBox();
  assert.ok(bird.width>35&&bird.x>=0&&bird.x+bird.width<stamp.x&&stamp.x+stamp.width<=viewport.width+1,'Courier and stamp fit their header');
  await page.locator('.postroom-letter[data-open-letter="hello-from-here"]').click();
  await page.locator('.postroom-reader').waitFor();
  assert.equal((await page.locator('[data-back-letters]').innerText()).trim(),'');
  assert.equal(await page.locator('[data-back-letters]').getAttribute('aria-label'),'Back to letters');
  assert.equal(await page.locator('.postroom-reader').getAttribute('data-letter-voice'),'smile');
  assert.equal(await page.locator('[data-select-note]').count(),7);
  assert.match(await page.locator('.reader-deck').innerText(),/seven little letters/i);
  assert.match(await page.locator('.reader-page').innerText(),/Maha jiii/i);
  assert.equal(await page.locator('.reader-note-picker button').count(),7,'Seven independently selectable notes');
  assert.equal(await page.locator('.postroom-save-label').innerText(),'Save envelope');
  assert.equal(await page.locator('.reader-note-title').innerText(),'The boy who built a postbox');
  assert.equal(await page.locator('.reader-wax-stamp').count(),1);
  const paper=await page.locator('.reader-paper').boundingBox();
  assert.ok(paper&&paper.x>=0&&paper.width<=viewport.width+2,name+' paper must fit the screen');
  for(let n=2;n<=7;n++){
   await page.locator('.reader-paper').focus();
   await page.keyboard.press('ArrowRight');
   await page.waitForFunction(target=>document.querySelector('.reader-progress')?.getAttribute('aria-valuenow')===String(target),n);
  }
  assert.match(await page.locator('.reader-postscript').innerText(),/postbox accepts visits|attendance records/i);
  await page.locator('[data-keep-line]').click();
  assert.equal(await page.locator('[data-keep-line]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('maha.escape.v1.keptLetterLines'))['hello-from-here']),6);
  await page.locator('[data-keep-letter]').click();
  assert.equal(await page.locator('[data-keep-letter]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('.postroom-save-label').innerText(),'Envelope saved');
  await page.locator('[data-back-letters]').click();
  await page.locator('.mail-tabs').waitFor();
  await page.locator('[data-tab="keepsakes"]').click();
  await page.locator('[data-open-letter="hello-from-here"]').waitFor();
  await page.locator('[data-pinned-letter="hello-from-here"]').waitFor();
  assert.match(await page.locator('[data-pinned-letter="hello-from-here"] blockquote').innerText(),/Maha|affection/i);
  await page.locator('[data-open-pinned="hello-from-here"]').click();
  await page.locator('.postroom-reader').waitFor();
  assert.equal(await page.locator('.reader-progress').getAttribute('aria-valuenow'),'7');
  await page.locator('[data-select-note="1"]').click();
  await page.locator('[data-keep-line]').click();
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('maha.escape.v1.keptLetterLines'))['hello-from-here']),[1,6],
   'Keeping a second standalone letter must not overwrite the first one');
  await page.locator('[data-back-letters]').click();
  assert.equal(await page.locator('[data-pinned-letter="hello-from-here"]').count(),2);
  await page.locator('[data-remove-pinned="hello-from-here"][data-remove-pinned-index="6"]').click();
  assert.equal(await page.locator('[data-pinned-letter="hello-from-here"]').count(),1);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('maha.escape.v1.keptLetterLines'))['hello-from-here']),1);
  await page.locator('[data-remove-pinned="hello-from-here"][data-remove-pinned-index="1"]').click();
  assert.equal(await page.locator('[data-pinned-letter="hello-from-here"]').count(),0);
  await page.locator('[data-tab="openWhen"]').click();
  assert.deepEqual(await page.locator('.when-shelf-heading h3').allTextContents(),['For the slower days','For the days with stories','When you think of me']);
  assert.equal(await page.locator('.when-shelf [data-open-letter]').count(),20);
  assert.equal(await page.locator('.when-shelf').first().locator('[data-open-letter="when-prayer"]').count(),1);
  assert.doesNotMatch(await page.locator('.when-collection').textContent(),/moment shelf|Amma|as a mum|wish somebody would stay/i);
  // Mood is chosen first, never predicted or stored. A hard day cannot
  // accidentally result in a happy-news letter.
  await page.locator('[data-pick-letter]').click();
  await page.locator('dialog.postroom-mood-dialog[open]').waitFor();
  assert.equal(await page.locator('[data-choose-mood]').count(),9);
  assert.equal(await page.locator('[data-choose-mood="mum"],[data-choose-mood="lonely"]').count(),0);
  assert.equal(await page.locator('[data-choose-mood="missing-me"]').count(),0);
  assert.match(await page.locator('#postroom-mood-description').innerText(),/don't have to explain/i);
  await page.locator('[data-close-moods]').click();
  await page.locator('dialog.postroom-mood-dialog').waitFor({state:'detached'});
  assert.equal(await page.locator('dialog.postroom-mood-dialog').count(),0);
  await page.locator('[data-pick-letter]').click();
  await page.locator('[data-choose-mood="rough"]').click();
  await page.locator('.postroom-reader').waitFor();
  assert.equal(await page.locator('.postroom-reader').getAttribute('data-letter-id'),'when-tired');
  assert.equal(await page.locator('.postroom-reader').getAttribute('data-letter-voice'),'soft');
  assert.match(await page.locator('.reader-page').innerText(),/Habibiii/i);
  await page.locator('[data-back-letters]').click();
  await page.locator('[data-pick-letter]').click();
  await page.locator('[data-choose-mood="good"]').click();
  await page.locator('.postroom-reader').waitFor();
  assert.equal(await page.locator('.postroom-reader').getAttribute('data-letter-id'),'when-great-news');
  await page.locator('[data-back-letters]').click();
  await page.locator('[data-pick-letter]').click();
  await page.locator('[data-choose-mood="laugh"]').click();
  await page.locator('.postroom-reader').waitFor();
  assert.equal(await page.locator('.postroom-reader').getAttribute('data-letter-id'),'when-laugh');
  await page.locator('[data-back-letters]').click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('maha.escape.v1.postroomPickCount')),null);
  assert.equal(await page.evaluate(()=>localStorage.getItem('maha.escape.v1.mood')),null);
  await page.locator('[data-pick-letter]').click();
  await page.locator('[data-choose-mood="prayer"]').click();
  await page.locator('.postroom-reader[data-letter-id="when-prayer"]').waitFor();
  assert.match(await page.locator('.reader-page').innerText(),/pray for you today/i);
  await page.locator('[data-back-letters]').click();
  const shelf=page.locator('.when-shelf[aria-label="When you think of me"]');
  assert.equal(await shelf.locator('[data-open-letter]').count(),6);
  for(const id of ['angry-with-me','dont-like-me','best-friend','tell-me','what-i-meant']){
   await shelf.locator('[data-open-letter="when-'+id+'"]').click();
   await page.locator('.postroom-reader[data-letter-id="when-'+id+'"]').waitFor();
   assert.equal(await page.locator('.reader-progress').getAttribute('aria-valuemax'),'7');
   await page.locator('[data-back-letters]').click();
  }
  await page.locator('[data-open-letter="when-missing-me"]').click();
  await page.locator('.postroom-reader').waitFor();
  assert.equal(await page.locator('.postroom-reader h1').innerText(),'When you miss me');
  assert.match(await page.locator('.reader-page').innerText(),/I miss you, Maha/i);
  for(let n=1;n<=7;n++){
   const expected=pageSecrets[n-1];
   assert.equal(await page.locator('.reader-progress').getAttribute('aria-valuenow'),String(n));
   assert.equal(await page.locator('[data-miss-choice]').count(),2);
   assert.match(await page.locator('.reader-miss-kicker').innerText(),/P\.S\./);
   assert.equal(await page.locator('.reader-miss-prompt').innerText(),expected.prompt);
   assert.equal(await page.locator('.reader-miss-reveal').isHidden(),true,'Page '+n+' starts sealed');
   assert.equal(await page.locator('.reader-miss-reveal').textContent(),'','No previous reveal should survive a page turn');
   const bounds=await page.locator('.reader-miss-secret').boundingBox();
   assert.ok(bounds&&bounds.x>=0&&bounds.x+bounds.width<=viewport.width+3,name+' secret fits phone on page '+n);
   const storageBefore=await page.evaluate(()=>Object.entries(localStorage).sort());
   for(const choice of ['curious','yes']){
    const other=choice==='yes'?'curious':'yes';
    const trigger=page.locator('[data-miss-choice="'+choice+'"]');
    await trigger.click();
    assert.equal(await trigger.getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('[data-miss-choice="'+other+'"]').getAttribute('aria-pressed'),'false');
    assert.deepEqual(await page.locator('.reader-miss-reveal p').allTextContents(),expected[choice==='yes'?'yesLines':'curiousLines']);
    assert.deepEqual(await page.evaluate(()=>Object.entries(localStorage).sort()),storageBefore,'Reveal is not stored');
   }
   if(n<7){
    await page.locator('[data-next-page]').click();
    await page.waitForFunction(target=>document.querySelector('.reader-progress')?.getAttribute('aria-valuenow')===String(target),n+1);
   }
  }
  await page.locator('[data-prev-page]').click();
  await page.waitForFunction(()=>document.querySelector('.reader-progress')?.getAttribute('aria-valuenow')==='6');
  assert.equal(await page.locator('.reader-miss-reveal').isHidden(),true,'Revisiting a page resets the secret');
  await page.locator('[data-next-page]').click();
  await page.waitForFunction(()=>document.querySelector('.reader-progress')?.getAttribute('aria-valuenow')==='7');
  assert.equal(await page.locator('.reader-miss-reveal').isHidden(),true,'Final secret is sealed again');
  assert.match(await page.locator('.reader-postscript').innerText(),/nothing is required|softest/i);
  assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage).filter(k=>/missChoice|missAnswer|missingReply/i.test(k))),[],
   'No private answer should be saved');
  await page.locator('[data-back-letters]').click();
  await page.locator('[data-tab="specialDays"]').click();
  assert.equal(await page.locator('.postroom-special-wrap').count(),7);
  await page.locator('.postroom-date-spotlight').waitFor();
  assert.match(await page.locator('.postroom-date-spotlight').innerText(),/Kuwait/i);
  const spotlight=await page.locator('.postroom-date-spotlight').boundingBox();
  assert.ok(spotlight&&spotlight.x>=0&&spotlight.width<=viewport.width+2,'The date spotlight fits a phone');
  for(const [instant,id] of [
   ['2027-03-07T21:00:00Z','womens-day-for-maha'],
   ['2027-03-20T21:00:00Z','palm-sunday-for-maha'],
   ['2027-12-24T21:00:00Z','christmas-for-maha'],
   ['2027-12-31T21:00:00Z','new-year-for-maha']
  ]){
   await page.clock.setFixedTime(new Date(instant));
   await page.locator('[data-tab="inbox"]').click();
   await page.locator('[data-tab="specialDays"]').click();
   assert.equal(await page.locator('[data-open-occasion]').count(),1);
   await page.locator('[data-open-occasion="'+id+'"]').click();
   await page.locator('.postroom-reader[data-letter-id="'+id+'"]').waitFor();
   assert.equal(await page.locator('.reader-note-picker').count(),0,'Special days are a single complete letter');
   assert.equal(await page.locator('.reader-progress').count(),0);
   assert.equal(await page.locator('.postroom-save-label').innerText(),'Save letter');
   if(id==='christmas-for-maha'||id==='new-year-for-maha'){
    const year=id==='christmas-for-maha'?'2027':'2028';
    assert.ok((await page.locator('.reader-deck').innerText()).includes(year));
   }
   await page.locator('[data-back-letters]').click();
  }
  // A saved page from the previous seven-page version of a Special Day
  // must remain discoverable after that occasion becomes a single letter.
  await page.evaluate(()=>{
   const key='maha.escape.v1.keptLetterLines',pins=JSON.parse(localStorage.getItem(key)||'{}');
   pins['new-year-for-maha']=6;localStorage.setItem(key,JSON.stringify(pins));
  });
  await page.locator('[data-tab="keepsakes"]').click();
  await page.locator('[data-pinned-letter="new-year-for-maha"]').waitFor();
  await page.locator('[data-open-pinned="new-year-for-maha"]').click();
  await page.locator('.postroom-reader[data-letter-id="new-year-for-maha"]').waitFor();
  assert.equal(await page.locator('.reader-progress').count(),0);
  assert.equal(await page.locator('[data-keep-line]').getAttribute('aria-pressed'),'true');
  await page.locator('[data-keep-line]').click();
  await page.locator('[data-back-letters]').click();
  assert.equal(await page.locator('[data-pinned-letter="new-year-for-maha"]').count(),0);
  assert.deepEqual(errors,[],name+': page errors '+errors.join('; '));
  console.log(name+': independent note choices, personal P.S., saved progress and special days PASS');
  await context.close();
 }finally{await browser.close();}
}
try{
 await check('Chromium mobile',chromium,{width:393,height:852});
 await check('WebKit mobile',webkit,{width:390,height:844});
}finally{await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}
