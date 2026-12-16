import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {kitchenMessage,noteReady} from '../js/kitchen-corner.js';
const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');

test('daily kitchen message is deterministic for the Kuwait day and drink',()=>{
  for(const drink of ['karak','chaaya','coffee','water']){
    const line=kitchenMessage(drink,'2026-12-16');
    assert.equal(line,kitchenMessage(drink,'2026-12-16'));
    assert.ok(line.length>30);
  }
  assert.equal(kitchenMessage('not-an-option','2026-12-16'),kitchenMessage('karak','2026-12-16'));
});

test('a note opens on another Kuwait calendar day, never immediately',()=>{
  const note={day:'2026-12-16',text:'A little good thing'};
  assert.equal(noteReady(note,'2026-12-16'),false);
  assert.equal(noteReady(note,'2026-12-17'),true);
  assert.equal(noteReady(note,'2026-12-15'),false);
  assert.equal(noteReady({day:'today',text:'hello'},'2026-12-17'),false);
  assert.equal(noteReady({day:'2026-12-16',text:'  '},'2026-12-17'),false);
  assert.equal(noteReady(null,'2026-12-17'),false);
});

test('the kitchen is an optional room addition with an offline stylesheet',()=>{
  const html=read('index.html');
  const room=read('js/new-home.js');
  const sw=read('sw.js');
  const js=read('js/kitchen-corner.js');
  const css=read('css/kitchen-corner.css');
  assert.ok(room.includes("mountKitchen(root)"));
  assert.ok(room.includes('disposeKitchen()'));
  assert.ok(html.includes('css/kitchen-corner.css'));
  assert.ok(sw.includes("'./js/kitchen-corner.js'"));
  assert.ok(sw.includes("'./css/kitchen-corner.css'"));
  assert.ok(js.includes("timeZone:'Asia/Kuwait'"));
  assert.ok(js.includes("store.set('kitchenFutureNote'"));
  assert.ok(js.includes('textContent=saved.text'));
  assert.match(css,/prefers-reduced-motion:reduce/);
  assert.doesNotMatch(js,/fetch\(|navigator\.geolocation|addEventListener\('beforeunload'/);
});
