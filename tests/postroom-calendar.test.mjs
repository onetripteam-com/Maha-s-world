import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {postboxCalendarHighlight,calendarShelf,seasonalGreeting} from '../js/postroom-calendar.js';
const letters=JSON.parse(readFileSync(new URL('../content/letters.json',import.meta.url),'utf8')).letters;
const at=s=>new Date(s);
test('the upcoming postbox letter follows Kuwait calendar, not device clock',()=>{
 const upcoming=postboxCalendarHighlight(letters,at('2026-12-15T14:30:00Z'));
 assert.equal(upcoming.name,'Christmas');
 assert.equal(upcoming.days,10);
 assert.equal(upcoming.ready,false);
 assert.match(upcoming.description,/No need to count down/);
 const midnight=postboxCalendarHighlight(letters,at('2026-12-24T20:59:00Z'));
 assert.equal(midnight.ready,false);
 const christmas=postboxCalendarHighlight(letters,at('2026-12-24T21:01:00Z'));
 assert.equal(christmas.ready,true);
 assert.equal(christmas.name,'Christmas');
 assert.match(christmas.description,/Kuwait/);
});
test('special-day note can remain open after its day and new year takes precedence',()=>{
 const newYear=postboxCalendarHighlight(letters,at('2026-12-31T22:00:00Z'));
 assert.equal(newYear.name,'New Year');
 assert.equal(newYear.ready,true);
 const jan2=postboxCalendarHighlight(letters,at('2027-01-02T12:00:00Z'));
 assert.equal(jan2.name,'New Year');
 assert.equal(jan2.ready,true);
 const birthday=postboxCalendarHighlight(letters,at('2027-07-06T21:15:00Z'));
 assert.equal(birthday.name,"Maha's birthday");
 assert.equal(birthday.ready,true);
});
test('no invented calendar dates for unsupported future Onam years',()=>{
 const result=postboxCalendarHighlight(letters,at('2037-07-01T09:00:00Z'));
 assert.ok(result);
 assert.notEqual(result.when,'Invalid Date');
 assert.equal(result.name,"Maha's birthday");
});

test('March highlights only the selected days, and May has no Mother’s Day',()=>{
 const highlight=day=>postboxCalendarHighlight(letters,at(day+'T00:00:00+03:00'));
 assert.equal(highlight('2027-03-08').name,'International Women’s Day');
 assert.deepEqual(highlight('2027-03-21').choices.map(c=>c.id),['palm-sunday-for-maha']);
 assert.equal(highlight('2027-03-28').name,'Easter');
 assert.equal(highlight('2027-05-09').name,"Maha's birthday");
 assert.equal(highlight('2027-05-09').ready,false);
});
test('shelf renews each wish after its own window and dates saved greetings by the last opening',()=>{
 const event=(key,day)=>calendarShelf(letters,at(day+'T00:00:00+03:00')).find(e=>e.letter.occasion===key);
 for(const y of [2026,2027,2028,2030]){
  const jan=y+1;
  assert.equal(event('christmas',jan+'-01-04').date,y+'-12-25');
  assert.equal(event('christmas',jan+'-01-05').date,jan+'-12-25');
  assert.equal(event('newyear',jan+'-01-11').date,jan+'-01-01');
  assert.equal(event('newyear',jan+'-01-12').date,(jan+1)+'-01-01');
  for(const key of ['christmas','newyear']){
   const l=letters.find(l=>l.occasion===key);
   const first=seasonalGreeting(l,at(jan+'-01-01T00:00:00+03:00'));
   assert.ok(first.preview.includes(String(key==='christmas'?y:jan)));
   assert.equal(first.date,event(key,jan+'-01-01').date);
   assert.notEqual(first.preview,seasonalGreeting(l,at((jan+1)+'-01-01T00:00:00+03:00')).preview);
  }
 }
});
