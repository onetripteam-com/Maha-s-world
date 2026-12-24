/** Editorial structure safeguards for Maha's private letters. */
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const {letters}=JSON.parse(await readFile(new URL('../content/letters.json',import.meta.url),'utf8'));
assert.equal(letters.length,36,'Existing envelopes must remain');
const pages=letters.flatMap(letter=>letter.pages);
assert.equal(pages.length,210,'Every individual note must remain');
assert.equal(new Set(pages).size,210,'No duplicated letter text');
assert.equal(new Set(letters.map(letter=>letter.preview)).size,36,'Each envelope needs its own preview');
assert.equal(new Set(letters.map(letter=>letter.id)).size,36,'All letter IDs must be unique');
for(const letter of letters){
 assert.ok(letter.id&&letter.title&&letter.preview&&letter.ps,'Each envelope has a complete identity');
 assert.ok(letter.pages.every(page=>typeof page==='string'&&page.trim().length>80),'No placeholder letters');
 if(letter.pages.length>1){
  assert.equal(letter.noteTitles?.length,letter.pages.length,letter.id+' note titles');
  assert.equal(letter.notePostscripts?.length,letter.pages.length,letter.id+' postscript count');
 }
 if(letter.section==='occasion')assert.equal(letter.pages.length,1,'Special days are single complete letters');
}
const allText=JSON.stringify(letters);
assert.doesNotMatch(allText,/\b(?:kane|kanne|kani)\b/i,'Honor the preferred names');
const personal=letters.find(letter=>letter.id==='when-missing-me');
assert.equal(personal.pageSecrets?.length,6,'Personal folded notes remain optional and individual');
assert.ok(personal.secret,'Final optional reveal remains');
assert.equal(letters.filter(letter=>letter.pageSecrets||letter.secret).length,1,'Private reveal belongs only in its chosen envelope');
assert.equal(letters.find(letter=>letter.id==='when-what-i-meant').title,'What you mean to me');
assert.equal(letters.find(letter=>letter.id==='when-best-friend').title,'When you miss our little conversations');
assert.equal(letters.find(letter=>letter.id==='when-pickup-lines').pages.length,7,'Pickup-line notes are available');
assert.equal(letters.find(letter=>letter.id==='when-laugh').title,'Seven reasons to laugh at this boy','Natural funny stories replace the pigeon');
console.log('Letters editorial consistency: 36 envelopes, 210 unique notes, 7 private folds — PASS');
