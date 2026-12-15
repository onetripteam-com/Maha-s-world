import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('the open portal replaces duplicate header controls, not its branding',()=>{
 const css=read('css/ui-integrity.css'),html=read('index.html'),portal=read('js/portal.js');
 assert.match(css,/data-portal-open="true"/);
 assert.match(css,/\.room-top-controls/);
 assert.match(css,/\.portal-back/);
 assert.match(css,/backdrop-filter:none!important/);
 assert.match(css,/\.app-header \.room-top-controls button/);
 assert.match(css,/display:none!important;visibility:hidden!important/);
 assert.match(portal,/frame\.dataset\.portalOpen='true'/);
 assert.match(portal,/delete frame\.dataset\.portalOpen/);
 assert.match(html,/css\/ui-integrity\.css/);
});
test('map regional marker avoids hiding independent Nepal and Kuwait pins',()=>{
 const css=read('css/ui-integrity.css'),js=read('js/travel.js');
 assert.match(css,/\.atlas-region-cluster/);
 assert.match(css,/top:57\.5%!important/);
 assert.match(css,/min-width:44px!important/);
 assert.match(js,/atlas-pin-clustered/);
});
test('cinema subtitles and fullscreen use separate generous hit areas',()=>{
 const css=read('css/ui-integrity.css');
 assert.match(css,/\.cinema-button-row button/);
 assert.match(css,/flex:0 0 50px!important/);
 assert.match(css,/\.cinema-side-notes \.cinema-ticket/);
 assert.match(css,/position:relative!important/);
 assert.match(css,/scroll-padding-bottom:80px!important/);
});
