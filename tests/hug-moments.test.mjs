import test from 'node:test';
import assert from 'node:assert/strict';
import {hugMoment,firstDelivery,deliveryReceipts} from '../js/hug-moments.js';
import {completeBloomSilhouette} from '../js/bloom-depth.js';
test('the first delivery is special, and visits 2–21 have unique copy',()=>{
 const scenes=Array.from({length:20},(_,i)=>hugMoment(i+2));
 assert.equal(hugMoment(1).first,true);
 assert.equal(hugMoment(10).title,'Ten little hellos.');
 assert.equal(new Set(scenes.map(x=>x.title)).size,scenes.length);
 assert.ok(firstDelivery.opening.toLowerCase().includes('habibiii'));
 assert.ok(firstDelivery.refusals.some(x=>/boy/i.test(x)));
 assert.ok(firstDelivery.third.includes('Your little home'));
 assert.ok(hugMoment(2).refusals.some(x=>/nice try, boy/i.test(x)));
 assert.ok(deliveryReceipts.length>=4);
 assert.ok(firstDelivery.opening.includes('Habibiii'));
 assert.ok(firstDelivery.second.includes('cup of chai'));
 assert.ok(firstDelivery.accepted.includes('Come here'));
 assert.ok(deliveryReceipts.some(x=>/I folded that hug/i.test(x)));
 for(const m of scenes){
  assert.equal(m.refusals.length,3);
  assert.equal(m.declined.length,3);
  assert.equal(new Set(m.refusals).size,3);
  assert.ok(m.question.length>30);
  assert.ok(m.opening.length>14,'Each letter should begin in a personal voice.');
  assert.ok(m.note.length>75,'Each note should feel thoughtfully handwritten.');
  assert.ok(m.postscript.length>25,'Each note gets a distinct small P.S.');
  assert.ok(/\b(I|I'd|I'm|I've|my)\b/i.test(m.note+' '+m.postscript),'Keep the sender human, not a courier bot.');
  assert.ok(m.accepted.length>30);
 }
});
test('no approval is assumed for any decline',()=>{
 for(let i=1;i<=45;i++){
  const m=hugMoment(i);
  assert.ok(m.refusals.length===3&&m.declined.length===3);
  assert.ok(!m.declined.some(x=>/give me|please accept|try again|I need|you must/i.test(x)));
 }
});
test('back petals complete orchid, tulip, lily and peony silhouettes',()=>{
 for(const id of ['orchid','peony','lily','tulip','rose','daisy','sunflower','frangipani']){
  const art=completeBloomSilhouette(id);
  assert.ok(art.includes('bloom-depth'),id);
  assert.ok(art.includes('fill='),id);
 }
 assert.equal(completeBloomSilhouette('unknown'), '');
});
