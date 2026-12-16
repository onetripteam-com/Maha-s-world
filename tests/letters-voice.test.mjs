import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const raw=JSON.parse(read('content/letters.json')),letters=raw.letters;
const byId=id=>letters.find(l=>l.id===id);
test('all thirty-five envelopes contain independent intimate letters or complete special-day wishes',()=>{
 assert.equal(letters.length,35);
 assert.equal(new Set(letters.map(l=>l.id)).size,35);
 assert.equal(letters.reduce((n,l)=>n+l.pages.length,0),203);
 const paragraphs=letters.flatMap(l=>l.pages);
 assert.equal(new Set(paragraphs).size,paragraphs.length,'No reused paragraphs across letters');
 for(const l of letters){
  const isOccasion=l.section==='occasion';
  assert.equal(l.pages.length,isOccasion?1:7,l.id);
  assert.ok(l.pages.every(p=>p.length>=250&&p.length<(isOccasion?1600:750)),l.id);
  assert.ok(l.pages.every(p=>!/(?:^|\s)With love\.\s*♡?$/i.test(p)),l.id+' must not repeat a closing signature');
  if(!isOccasion){
   assert.equal(l.noteTitles?.length,7,l.id);
   assert.equal(l.notePostscripts?.length,7,l.id);
   assert.equal(new Set(l.noteTitles).size,7,l.id);
   assert.ok(l.notePostscripts.every(p=>p.length>=25),l.id);
  }
  assert.ok(l.ps?.length>=43,'Each letter has its own P.S.: '+l.id);
  assert.ok(l.preview?.length>=23,'Each shelf entry previews the actual story: '+l.id);
  assert.ok(/\b(I|I've|I'm|I'd|me|my)\b/i.test(l.pages.join(' ')),l.id+' must sound like a human writing');
  assert.doesNotMatch(l.pages.join(' '),/dear valued customer|your request has been processed/i,l.id);
 }
 assert.equal(new Set(letters.map(l=>l.ps)).size,35,'No repeated postscripts');
});
test('existing letter shelves, milestones and occasions remain in the same order',()=>{
 assert.equal(letters.filter(l=>l.section==='inbox').length,7);
 assert.equal(letters.filter(l=>l.section==='openWhen').length,20);
 assert.equal(letters.filter(l=>l.section==='quiet').length,1);
 assert.equal(letters.filter(l=>l.section==='occasion').length,7);
 assert.deepEqual(byId('five-visits').unlock,{type:'visits',n:5});
 assert.deepEqual(byId('handwritten-thirty').unlock,{type:'daysAfterFirstVisit',n:30});
 assert.deepEqual(byId('a-day-in-2027').unlock,{type:'date',on:'2027-07-07'});
 assert.deepEqual(byId('when-birthday').unlock,{type:'annual',month:7,day:7});
 for(const id of ['when-tired','when-missing-me','when-laugh'])
  assert.equal(byId(id).pages.length,7,id);
 for(const id of ['christmas-for-maha','easter-for-maha','onam-for-maha'])
  assert.equal(byId(id).pages.length,1,id);
 assert.equal(letters.filter(l=>l.secret).length,1,'Only this explicitly chosen letter has a secret ending');
 assert.equal(byId('when-missing-me').secret.yesLines.length,4);
});
test('what Maha means is written in past and present, without predicting the future',()=>{
 const letter=byId('when-what-i-meant'),copy=[letter.title,letter.preview,...letter.pages].join(' ');
 assert.equal(letter.title,'When you wonder what you mean to me');
 assert.match(copy,/meant an extraordinary amount.*mean an extraordinary amount/is);
 assert.match(copy,/were my best friend.*are my best friend/is);
 assert.doesNotMatch(copy,/\b(future|tomorrow|someday|will|won't|shall)\b|\bI['’]ll\b/i);
});
test('letter reading surface has personal previews, accessible page turning and individual P.S.',()=>{
 const js=read('js/letters.js'),css=read('css/letterbox-handwritten.css'),index=read('index.html'),sw=read('sw.js');
 for(const piece of ['reader-wax-stamp','reader-deck','letterVoice(current)','reader-postscript','data-keep-letter','letterPage:','keptLetters','data-select-note','reader-note-picker','notePostscript'])
  assert.ok(js.includes(piece),piece);
 assert.match(js,/e\.key==='ArrowRight'/);
 assert.match(js,/e\.key==='ArrowLeft'/);
 assert.match(js,/aria-live="polite"/);
 assert.match(css,/data-letter-voice="smile"/);
 assert.match(css,/data-letter-voice="soft"/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.ok(index.includes('./css/letterbox-handwritten.css'));
 assert.ok(sw.includes("'./css/letterbox-handwritten.css'"));
 assert.ok(index.includes('./css/letters-seven-notes.css'));
 assert.ok(sw.includes("'./css/letters-seven-notes.css'"));
 assert.match(js,/minimumFlightMs=10000/);
 assert.match(read('css/postroom-encore.css'),/post-wingbeat \.66s steps\(1,end\) 16/);
});
