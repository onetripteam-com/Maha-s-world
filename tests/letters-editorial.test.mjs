import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const letters=JSON.parse(read('content/letters.json')).letters;
test('the main shelf has exactly seven complete, distinctive everyday notes',()=>{
 const inbox=letters.filter(l=>l.section==='inbox');
 assert.equal(inbox.length,7);
 for(const l of inbox){assert.ok(l.pages.length>=2,l.id);assert.ok(l.pages.every(p=>p.length>40),l.id);}
 assert.ok(inbox.find(l=>l.id==='five-visits'));
 assert.ok(inbox.find(l=>l.id==='handwritten-thirty'));
 assert.ok(inbox.find(l=>l.id==='a-day-in-2027'));
});
test('the 30-day letter is finished and promises no missing handwritten asset',()=>{
 const letter=letters.find(l=>l.id==='handwritten-thirty');
 assert.equal(letter.unlock.type,'daysAfterFirstVisit');
 assert.equal(letter.unlock.n,30);
 assert.doesNotMatch(letter.pages.join(' '),/promise of better stationery|\[ADD|placeholder/i);
});
test('fixed future date and major festival rules remain untouched',()=>{
 const future=letters.find(l=>l.id==='a-day-in-2027');
 assert.deepEqual(future.unlock,{type:'date',on:'2027-07-07'});
 assert.deepEqual(letters.find(l=>l.id==='christmas-for-maha').unlock,{type:'festival',name:'christmas'});
 assert.deepEqual(letters.find(l=>l.id==='easter-for-maha').unlock,{type:'festival',name:'easter'});
});
test('open when has gentle and playful shelves, and keeps the personal question separate',()=>{
 const js=read('js/letters.js');
 assert.equal(letters.filter(l=>l.section==='openWhen').length,20);
 const names=[...js.matchAll(/'when-(?:tired|miss-home|nervous|cant-sleep|overthinking|stuck|forgot-yourself|prayer|great-news|laugh|finished-big|raining|change-scene|first-vlog|missing-me|angry-with-me|dont-like-me|best-friend|tell-me|what-i-meant)'/g)].map(m=>m[0].slice(1,-1));
 assert.equal(new Set(names).size,20);
 assert.match(js,/When you think of me/);
 assert.doesNotMatch(js+JSON.stringify(letters),/Sanjay|one very cheeky envelope/i);
 assert.match(js,/alt="To Maha, with love"/);
 assert.match(js,/openMoodPicker/);
 assert.ok(!letters.some(l=>l.section==='openWhen'&&l.id==='when-birthday'));
 assert.deepEqual(letters.find(l=>l.id==='when-birthday').unlock,{type:'annual',month:7,day:7});
});
test('reader labels centre Maha and public site has no admin token',()=>{
 const js=read('js/letters.js');
 assert.match(js,/ONE OF SEVEN LITTLE LETTERS/);
 assert.match(js,/A SPECIAL DAY WISH FOR MAHA/);
 assert.match(js,/A LITTLE NOTE, JUST FOR YOU/);
 assert.doesNotMatch(js,/FROM \$\{esc\(config.senderName/);
 assert.match(read('README.md'),/GitHub/);
});

test('postroom avoids assumptions about Maha and shows only the three requested groups',()=>{
 const js=read('js/letters.js'),moods=read('js/letter-moods.js');
 const shelves=js.slice(js.indexOf('const shelves=['),js.indexOf('const used=new Set(shelves'));
 assert.deepEqual([...shelves.matchAll(/name:'([^']+)'/g)].map(m=>m[1]),['For the slower days','For the days with stories','When you think of me']);
 assert.match(shelves.split('\n')[1],/when-prayer/);
 assert.doesNotMatch(js+moods+JSON.stringify(letters),/when-mum|when-lonely|moment shelf|Amma|\b(mum|mother|mom|married|husband|wife|boyfriend|girlfriend)\b/i);
 assert.doesNotMatch(read('js/postroom-calendar.js')+read('js/letter-unlocks.js'),/International Women/);
});
