import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

test('each delivery keeps real yes and no choices without pursuit',()=>{
 const hug=read('js/hug.js');
 for(const token of ["hugMoment(visit)","data-hug-no","finish('no'","result.dataset.outcome=outcome","receipt.hidden=outcome!=='yes'","onDone()"])
  assert.ok(hug.includes(token),token);
 const stories=read('js/hug-moments.js');
 for(const keyword of ['Ten little hellos.','Doctor Maha, a tiny prescription.','Habibiii'])assert.ok(stories.includes(keyword));
});
test('flower studio uses current-room photography, not fake baked-in flower cards',()=>{
 const css=read('css/flora-rebuild.css');
 assert.match(css,/--f2-photo/);
 assert.match(css,/\.f2-backdrop/);
 assert.match(read('js/flowers.js'),/chosen\.push\(f\.id\)/);
 assert.match(read('js/flowers.js'),/flower-steps/);
 const index=read('index.html');
 assert.ok(index.indexOf('flora-rebuild.css')>index.indexOf('experience-polish.css'));
 assert.ok(!index.includes('atelier-photo.css'));
 const sw=read('sw.js');
 assert.ok(sw.includes('flora-rebuild.css'));
});

test('new Kuwait artwork is optional until placed, with safe fallback and flowers matching the active image',()=>{
 const stage=read('js/room-photo-stage.js');
 assert.match(stage,/maha-kuwait\.webp/);
 assert.match(stage,/maha-living-room\.webp/);
 assert.match(stage,/kuwaitMissing=true/);
 assert.match(stage,/photoBloomsMarkup\(chosen,spriteScene\)/);
 assert.match(read('css/arrival-and-kuwait.css'),/data-kuwait-photo="ready"/);
});
