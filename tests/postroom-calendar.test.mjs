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
 assert.ok(['Maha\'s birthday','Christmas','New Year','Easter','Onam'].includes(result.name));
});
