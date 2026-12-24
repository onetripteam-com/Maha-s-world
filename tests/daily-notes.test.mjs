import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {dailyPeriod,noteForTime,validateDailyNotes} from '../js/daily-notes.js';
import {editableGroups} from '../js/studio-fields.js';
const doc=JSON.parse(readFileSync(new URL('../content/today.json',import.meta.url),'utf8'));
test('all five time-aware note collections are editable and originals preserved',()=>{
 assert.equal(validateDailyNotes(doc),true);assert.equal(doc.anytime.length,40);
 assert.equal(editableGroups('today',doc).length,88);
});
test('Kuwait day periods match exact boundaries',()=>{
 for(const [hour,p] of [[0,'night'],[4,'night'],[5,'morning'],[11,'morning'],[12,'afternoon'],[16,'afternoon'],[17,'evening'],[20,'evening'],[21,'night'],[23,'night']])assert.equal(dailyPeriod(hour),p);
});
test('same Kuwait period always gives same note and switches at its boundaries',()=>{
 const at=iso=>noteForTime(doc,new Date(iso));
 assert.equal(at('2026-12-24T09:00:00Z').period,'afternoon');
 assert.deepEqual(at('2026-12-24T09:00:00Z'),at('2026-12-24T12:00:00Z'));
 assert.equal(at('2026-12-24T14:00:00Z').period,'evening');
 assert.equal(at('2026-12-24T18:00:00Z').period,'night');
 assert.equal(at('2026-12-25T02:00:00Z').period,'morning');
});
test('invalid note collections are rejected',()=>{
 assert.throws(()=>validateDailyNotes({...doc,morning:[]}));
 assert.throws(()=>validateDailyNotes({...doc,timeZone:'Asia/Kolkata'}));
});
