import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {dailyPeriod,noteForTime,noteForVisit,noteForReturn,validateDailyNotes} from '../js/daily-notes.js';
import {editableGroups} from '../js/studio-fields.js';
const doc=JSON.parse(readFileSync(new URL('../content/today.json',import.meta.url),'utf8'));
test('all five collections and 40 categorized original notes are editable',()=>{
 assert.equal(validateDailyNotes(doc),true);assert.equal(doc.anytime.length,40);assert.equal(doc.anytimeTags.length,40);
 assert.equal(editableGroups('today',doc).length,88);
});
test('Kuwait period boundaries',()=>{
 for(const [hour,p] of [[0,'night'],[4,'night'],[5,'morning'],[11,'morning'],[12,'afternoon'],[16,'afternoon'],[17,'evening'],[20,'evening'],[21,'night'],[23,'night']])assert.equal(dailyPeriod(hour),p);
});
test('primary first, context-matched extra on return',()=>{
 const date=new Date('2026-12-24T05:00:00Z');
 assert.equal(noteForTime(doc,date).kind,'primary');
 const second=noteForVisit(doc,date,2);
 assert.equal(second.kind,'anytime');
 assert.ok(['morning','universal'].includes(second.tag));
 assert.notEqual(second.text,noteForTime(doc,date).text);
 assert.notEqual(noteForVisit(doc,date,3,[second.index]).index,second.index);
});
test('15-minute visit gap, period reset, and refresh protection',()=>{
 const state=new Map(),storage={getItem:k=>state.get(k)||null,setItem:(k,v)=>state.set(k,v)};
 const first=noteForReturn(doc,new Date('2026-12-24T05:00:00Z'),storage);
 const refresh=noteForReturn(doc,new Date('2026-12-24T05:01:00Z'),storage);
 assert.deepEqual(refresh.text,first.text);
 const again=noteForReturn(doc,new Date('2026-12-24T05:16:00Z'),storage);
 assert.equal(again.kind,'anytime');
 const afternoon=noteForReturn(doc,new Date('2026-12-24T09:00:00Z'),storage);
 assert.equal(afternoon.kind,'primary');assert.equal(afternoon.period,'afternoon');
});
test('bad classifications rejected',()=>{
 assert.throws(()=>validateDailyNotes({...doc,anytimeTags:['universal']}));
 assert.throws(()=>validateDailyNotes({...doc,anytimeTags:doc.anytimeTags.map(()=> 'wrong')}));
});
