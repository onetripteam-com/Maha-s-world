import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {postboxCalendarHighlight} from '../js/postroom-calendar.js';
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

test('both letters appear on a shared day and the newest Holy Week date takes priority',()=>{
 const atMidnight=postboxCalendarHighlight(letters,at('2027-03-20T21:00:00Z'));
 assert.deepEqual(atMidnight.choices.map(c=>c.id),['mothers-day-for-maha','palm-sunday-for-maha']);
 assert.equal(postboxCalendarHighlight(letters,at('2027-03-25T11:00:00Z')).name,'Maundy Thursday');
 assert.equal(postboxCalendarHighlight(letters,at('2027-03-26T11:00:00Z')).name,'Good Friday');
 assert.equal(postboxCalendarHighlight(letters,at('2027-03-28T11:00:00Z')).name,'Easter');
 assert.equal(postboxCalendarHighlight(letters,at('2027-05-09T11:00:00Z')).name,'Mother’s Day');
 assert.equal(postboxCalendarHighlight(letters,at('2027-05-16T11:00:00Z')).name,'Pentecost');
});
