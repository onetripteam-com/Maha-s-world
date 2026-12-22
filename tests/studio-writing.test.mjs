import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {editableGroups,assertContentShape,updateTextAt,valueAt} from '../js/studio-fields.js';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const letters=JSON.parse(read('content/letters.json'));
const welcome=JSON.parse(read('content/welcome.json'));
test('Studio exposes every meaningful letter field including P.S. and seven little headings',()=>{
 const groups=editableGroups('letters',letters);
 assert.equal(groups.length,letters.letters.length);
 const note=groups.find(x=>x.fields.some(f=>f.path.includes('noteTitles')));
 assert.equal(note.fields.filter(f=>f.path.includes('pages')).length,7);
 assert.equal(note.fields.filter(f=>f.path.includes('noteTitles')).length,7);
 assert.equal(note.fields.filter(f=>f.path.includes('notePostscripts')).length,7);
 assert.ok(note.fields.some(f=>f.path.at(-1)==='ps'));
 const personal=groups.find(x=>x.fields.some(f=>f.path.includes('pageSecrets')));
 assert.ok(personal.fields.some(f=>f.label.includes('Secret')));
});
test('First-visit editable text is complete and no accepted nickname is stored in text JSON',()=>{
 assert.deepEqual(Object.keys(welcome),['heading','description','nameLabel','button','success','nameHint','wrongHint']);
 assert.equal(editableGroups('welcome',welcome)[0].fields.length,7);
 assert.match(read('js/main.js'),/habibi'\|\|answer==='habibiii'/);
 assert.match(read('js/main.js'),/content\/welcome\.json/);
});
test('Single-letter text edits do not change other letters, IDs, dates or unlock rules',()=>{
 const before=JSON.parse(JSON.stringify(letters)),after=JSON.parse(JSON.stringify(letters));
 const first=editableGroups('letters',{letters:[after.letters[0]]})[0];
 const page=first.fields.find(x=>x.path.includes('pages'));
 const path=['letters',0,...page.path.slice(2)];
 updateTextAt(after,path,'A lovely note, just for Maha.');
 assert.equal(valueAt(after,path),'A lovely note, just for Maha.');
 assertContentShape(before,after);
 assert.deepEqual(after.letters.slice(1),before.letters.slice(1));
 assert.deepEqual(after.letters[0].unlock,before.letters[0].unlock);
});
test('Studio supports single-letter import/export and full JSON review',()=>{
 const studio=read('js/content-studio.js'),html=read('studio.html');
 for(const k of ['studio-export-entry','studio-import-entry','studio-entry-file','assertContentShape','editableGroups'])assert.ok(studio.includes(k));
 assert.ok(html.includes('data-category="welcome"'));
 assert.ok(html.includes('Export selected letter'));
 assert.ok(read('sw.js').includes('content/welcome.json'));
});
