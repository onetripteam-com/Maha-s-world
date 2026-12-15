import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bouquetPresentation} from '../js/bouquet-notes.js';
const flowers=JSON.parse(readFileSync(new URL('../content/flowers.json',import.meta.url),'utf8'));
test('flower catalogue uses English display names and English meanings',()=>{
 assert.equal(flowers.length,13);
 assert.ok(flowers.every(f=>/^[A-Za-z ]+$/.test(f.name)&&!(/[\u0d00-\u0d7f]/u.test(f.meaning))));
 assert.ok(!flowers.some(f=>/mulla|chembarathi|baby|marigold/i.test(f.name+' '+f.meaning)));
});
test('seven flowers get a meaningful private welcome',()=>{
 for(const picks of [
  Array(7).fill('rose'),
  ['rose','orchid','daisy','tulip','sunflower','lily','peony'],
  ['tulip','rose','peony','lily','daisy','sunflower','jasmine'],
  ['tulip','rose','peony','lily','daisy','hibiscus','jasmine']
 ]){
  const message=bouquetPresentation(picks);
  assert.ok(message.title.length>25);
  assert.ok(message.message.length>70);
  assert.ok(message.arrival.length>45);
  assert.match(JSON.stringify(message),/Habibiii|vase|sunflower/i);
  assert.doesNotMatch(JSON.stringify(message),/\bbaby\b|\bmarigold\b/i);
 }
 assert.match(bouquetPresentation([]).title,/Seven/);
});
test('the orchid has a proper lip and column in its detailed SVG',async()=>{
 const {flowerHeadSVG}=await import('../js/botanical.js');
 const s=flowerHeadSVG('orchid');
 assert.match(s,/orchid-labellum/);
 assert.match(s,/orchid-column/);
 assert.match(s,/f1c26e/i);
});
