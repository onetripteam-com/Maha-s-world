import {store} from '../store.js';
/* Seven recognizable star patterns, drawn as connected asterisms.
   Coordinates are schematic drawings of recognizable star patterns, not measured sky positions.\n   The IAU standardizes constellation boundaries, not stick-figure connections.
   Edges explicitly describe each shape, including branched constellations. */
export const constellations=[
 {name:'Orion',subtitle:'The Hunter',wish:'Even the longest night holds a little light for us.',
  points:[[.32,.21],[.61,.17],[.42,.43],[.51,.45],[.60,.47],[.30,.77],[.68,.79],[.77,.35],[.22,.39]],
  edges:[[0,2],[1,4],[2,3],[3,4],[2,5],[4,6],[4,7],[2,8],[0,1]],note:'Find the three bright stars of Orion’s Belt across the middle.'},
 {name:'Ursa Major',subtitle:'The Great Bear · Big Dipper',wish:'May there always be a familiar light to guide you home.',
  points:[[.17,.27],[.32,.34],[.45,.44],[.58,.43],[.75,.37],[.79,.59],[.58,.62]],
  edges:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,3]],note:'The Big Dipper is the famous seven-star part of Ursa Major.'},
 {name:'Cassiopeia',subtitle:'The Queen',wish:'There is beauty in every unexpected turn of our story.',
  points:[[.14,.61],[.31,.29],[.49,.56],[.68,.27],[.86,.53]],
  edges:[[0,1],[1,2],[2,3],[3,4]],note:'Five bright stars form Cassiopeia’s unmistakable W.'},
 {name:'Cygnus',subtitle:'The Swan · Northern Cross',wish:'Some wishes learn to fly when we believe in them.',
  points:[[.49,.14],[.49,.46],[.49,.62],[.49,.84],[.20,.46],[.79,.46]],
  edges:[[0,1],[1,2],[2,3],[4,1],[1,5]],note:'The Northern Cross traces a long body and the swan’s outstretched wings.'},
 {name:'Lyra',subtitle:'The Lyre',wish:'May the quiet music of our days always feel like home.',
  points:[[.34,.20],[.48,.37],[.67,.40],[.69,.66],[.43,.64]],
  edges:[[0,1],[1,2],[2,3],[3,4],[4,1]],note:'Brilliant Vega sits near a small tilted parallelogram.'},
 {name:'Scorpius',subtitle:'The Scorpion',wish:'Even when the road bends, beautiful things can be ahead.',
  points:[[.25,.19],[.44,.22],[.59,.29],[.54,.42],[.48,.55],[.55,.68],[.68,.78],[.78,.67],[.82,.52]],
  edges:[[0,2],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8]],note:'Follow the scorpion’s curved tail and its hooked sting.'},
 {name:'Taurus',subtitle:'The Bull',wish:'May we keep finding a little wonder in the ordinary sky.',
  points:[[.19,.18],[.39,.40],[.53,.58],[.65,.39],[.83,.16],[.39,.66],[.65,.67]],
  edges:[[0,1],[1,2],[2,3],[3,4],[1,5],[5,6],[6,3]],note:'The bull’s face makes a V, with long horns stretching outward. The Pleiades are nearby in Taurus.'}
];
const stars=Array.from({length:200},(_,i)=>({x:((i*149+37)%1000)/10,y:((i*257+13)%1000)/10,r:i%11===0?.28:i%4===0?.16:.10,a:i%5===0?.8:.35}));
const PROGRESS='arcade:stars:progress',DONE='arcade:stars:discovered';
let active=null;
export function start(root,ctx){
 stop();let disposed=false,idx=0,step=0,hints=0,completed=new Set(),events=[];
 const saved=store.get(DONE,[]);if(Array.isArray(saved))completed=new Set(saved.filter(n=>Number.isInteger(n)&&n>=0&&n<constellations.length));
 const legacy=Math.min(2,Math.max(0,Number(store.get(PROGRESS,0))||0));
 // Legacy progress means the next pattern was unlocked; do not claim it was finished.
 let unlocked=Math.max(legacy,...[...completed].map(n=>Math.min(n+1,constellations.length-1)),0);
 idx=Math.min(unlocked,constellations.length-1);
 const on=(el,k,fn)=>{el.addEventListener(k,fn);events.push(()=>el.removeEventListener(k,fn))};
 const state={stop(){disposed=true;events.forEach(fn=>fn())}};active=state;
 root.innerHTML=`<section class="mini-game universe-game universe-atlas">
 <div class="universe-header"><span>✧ A LITTLE UNIVERSE · MADE FOR MAHA</span><h2>A Sky Full of Wishes</h2><p>Seven recognizable star patterns, seven little wishes. Trace the bright stars in order and watch the sky come alive.</p></div>
 <div class="universe-book" data-journal aria-label="Constellation journal"></div>
 <div class="universe-canvas" data-canvas>
 <svg class="universe-deepfield" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="universe-nebula"><stop stop-color="#b19cd8" stop-opacity=".42"/><stop offset=".55" stop-color="#6868a4" stop-opacity=".15"/><stop offset="1" stop-color="#25284a" stop-opacity="0"/></radialGradient></defs><ellipse cx="43" cy="43" rx="51" ry="30" fill="url(#universe-nebula)" transform="rotate(-26 43 43)"/>${stars.map(s=>`<circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="#f0e9ff" opacity="${s.a}"/>`).join('')}<g data-constellation-lines></g></svg>
 <div class="universe-interact" data-points></div><div class="universe-caption"><span data-caption></span><strong data-name></strong></div></div>
 <div class="universe-story"><span data-story-label>THE STAR ATLAS</span><p data-story></p></div>
 <p data-message role="status" aria-live="polite">Find the first glowing star.</p>
 <div class="universe-controls"><button type="button" data-hint>✧ Show me the next star</button><button type="button" data-next hidden>Explore another constellation →</button><button type="button" data-finish>Keep this little sky ♡</button></div></section>`;
 const panel=root.querySelector('[data-points]'),journal=root.querySelector('[data-journal]'),message=root.querySelector('[data-message]'),lines=root.querySelector('[data-constellation-lines]');
 const save=()=>{store.set(DONE,[...completed].sort((a,b)=>a-b));store.set(PROGRESS,unlocked)};
 const finished=()=>step>=constellations[idx].points.length;
 function render(){
  const p=constellations[idx],complete=finished();
  root.querySelector('[data-name]').textContent=p.name+' · '+p.subtitle;
  root.querySelector('[data-caption]').textContent=`CONSTELLATION ${idx+1} / ${constellations.length} · ${step} / ${p.points.length} STARS`;
  root.querySelector('[data-story]').textContent=complete?p.wish:p.note;
  root.querySelector('[data-story-label]').textContent=complete?'A LITTLE WISH FOR YOU':'LOOK UP & DISCOVER';
  journal.innerHTML=constellations.map((v,i)=>`<button type="button" data-select="${i}" aria-current="${i===idx}" ${i>unlocked?'disabled':''}>${completed.has(i)?'✦':i===idx?'✧':'·'} ${v.name}</button>`).join('');
  panel.innerHTML=p.points.map(([x,y],i)=>`<button type="button" class="universe-point ${i<step?'is-found':i===step?'is-next':''}" data-point="${i}" style="left:${x*100}%;top:${y*100}%" aria-label="${i===step?'Connect glowing star ': 'Star '}${i+1}" ${i<step?'disabled':''}><span aria-hidden="true">✦</span></button>`).join('');
  lines.innerHTML=p.edges.map(([a,b])=>{const [x1,y1]=p.points[a],[x2,y2]=p.points[b],lit=a<step&&b<step;return `<line x1="${x1*100}" y1="${y1*100}" x2="${x2*100}" y2="${y2*100}" class="${lit?'universe-line-lit':'universe-line-guide'}"/>`}).join('');
  root.querySelector('[data-next]').hidden=!complete||idx===constellations.length-1;
  root.querySelector('[data-hint]').disabled=complete;
  if(complete&&!completed.has(idx)){completed.add(idx);unlocked=Math.max(unlocked,Math.min(idx+1,constellations.length-1));save();ctx.sound('complete');message.textContent=p.wish}
 }
 function connect(i){if(disposed||ctx.isPaused()||finished())return;if(i!==step){message.textContent='Follow the softly glowing star — the next one is brighter.';return}step++;ctx.sound('correct');render();if(!finished())message.textContent='A little more light in your sky.';else message.textContent=constellations[idx].wish}
 on(panel,'click',e=>{const b=e.target.closest('[data-point]');if(b)connect(Number(b.dataset.point))});
 on(journal,'click',e=>{const b=e.target.closest('[data-select]');if(!b||b.disabled||ctx.isPaused())return;idx=Number(b.dataset.select);step=completed.has(idx)?constellations[idx].points.length:0;render();message.textContent=finished()?constellations[idx].wish:'A fresh sky is waiting.'});
 on(root.querySelector('[data-hint]'),'click',()=>{if(disposed||ctx.isPaused()||finished())return;hints++;panel.querySelector('.is-next')?.classList.add('is-hinted');message.textContent='The next star has a gentle halo. Follow its glow.'});
 on(root.querySelector('[data-next]'),'click',()=>{if(disposed||ctx.isPaused()||!finished()||idx>=constellations.length-1)return;idx++;step=completed.has(idx)?constellations[idx].points.length:0;render();message.textContent=finished()?constellations[idx].wish:'Another constellation awaits.'});
 on(root.querySelector('[data-finish]'),'click',()=>{if(disposed||ctx.isPaused())return;ctx.onFinish({id:'stars',score:Math.max(100,completed.size*120-hints*5),maxScore:840,won:true,description:`${completed.size} of seven constellations in your little sky. Each one carries a wish for you.`,duration:0})});
 render();return state;
}
export function stop(){active?.stop();active=null}
