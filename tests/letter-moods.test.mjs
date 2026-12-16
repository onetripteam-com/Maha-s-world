import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MOOD_CHOICES,letterForMood} from '../js/letter-moods.js';
const letters=JSON.parse(readFileSync(new URL('../content/letters.json',import.meta.url),'utf8')).letters;
test('a person explicitly picks their mood before receiving a letter',()=>{
 assert.equal(MOOD_CHOICES.length,11);
 assert.equal(new Set(MOOD_CHOICES.map(x=>x.id)).size,11);
 assert.equal(new Set(MOOD_CHOICES.map(x=>x.letterId)).size,11);
 for(const mood of MOOD_CHOICES){
  assert.ok(mood.label.length>10&&mood.hint.length>17);
  assert.equal(letterForMood(mood.id,letters)?.id,mood.letterId);
 }
 assert.equal(letterForMood('unknown',letters),null);
 assert.equal(letterForMood('rough',[]),null);
 assert.equal(letterForMood('rough',[{id:'when-tired',section:'occasion',unlock:{type:'always'}}]),null);
 assert.ok(!MOOD_CHOICES.some(x=>x.letterId==='when-missing-me'));
});
test('a hard day cannot be matched to a celebratory or personal letter',()=>{
 assert.equal(letterForMood('rough',letters)?.id,'when-tired');
 assert.equal(letterForMood('thoughts',letters)?.id,'when-overthinking');
 assert.equal(letterForMood('good',letters)?.id,'when-great-news');
 assert.equal(letterForMood('laugh',letters)?.id,'when-laugh');
 assert.equal(letterForMood('wander',letters)?.id,'when-change-scene');
});
test('the Do you miss me letter is a warm seven-page choice, never a mood prediction',()=>{
 const letter=letters.find(x=>x.id==='when-missing-me');
 assert.equal(letter.title,'Do you miss me?');
 assert.equal(letter.pages.length,7);
 assert.ok(letter.pages.every(p=>p.length>125));
 assert.match(letter.pages[0],/In your dreams, boy/);
 assert.match(letter.pages[6],/Bye-bye, take care/);
 assert.match(letter.pages.join(' '),/This is a letter, not a test/);
 assert.doesNotMatch(letter.pages.join(' '),/you must|you have to miss|you owe me|come back to me/i);
 assert.match(letter.ps,/whale/i);
 assert.match(letter.preview,/Only open if you miss this boy/i);
 assert.equal(letter.secret.yesLines.length,4);
 assert.equal(letter.secret.curiousLines.length,3);
 assert.match(letter.secret.yesLines.join(' '),/Are you my favourite bookmark/);
 assert.match(letter.secret.yesLines.join(' '),/close your eyes/i);
 assert.match(letter.secret.curiousLines.join(' '),/You came to see how badly/i);
 assert.match(letter.secret.prompt,/No answers leave this page/);
 assert.doesNotMatch(letter.secret.yesLines.join(' '),/you must|prove it|promise me|reply to me/i);
});

test('all seven pages have a distinct opt-in P.S. secret and the original finale stays intact',()=>{
 const letter=letters.find(x=>x.id==='when-missing-me');
 const secrets=[...letter.pageSecrets,letter.secret];
 assert.equal(secrets.length,letter.pages.length);
 assert.equal(letters.filter(l=>l.pageSecrets).length,1);
 assert.equal(new Set(secrets.map(s=>s.prompt)).size,7);
 const replies=secrets.flatMap(s=>[s.yesLines.join(' '),s.curiousLines.join(' ')]);
 assert.equal(new Set(replies).size,14);
 for(const secret of secrets){
  for(const key of ['prompt','yesLabel','curiousLabel']) assert.ok(secret[key]?.trim().length,key);
  for(const key of ['yesLines','curiousLines']){
   assert.ok(Array.isArray(secret[key])&&secret[key].length);
   assert.ok(secret[key].every(line=>typeof line==='string'&&line.trim().length));
   assert.doesNotMatch(secret[key].join(' '),/you must|you owe me|prove it|promise me|reply to me/i);
  }
 }
 const reader=readFileSync(new URL('../js/letters.js',import.meta.url),'utf8');
 assert.ok(reader.includes("last?current.secret:current.pageSecrets?.[page]"));
 assert.ok(reader.includes("selected==='yes'?missSecret?.yesLines:missSecret?.curiousLines"));
 assert.match(reader,/reader-miss-reveal[^\n]*hidden/);
});
