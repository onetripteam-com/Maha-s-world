/** PROMPT C / Phase 1 — the room's one-cabinet-at-a-time arcade. */
import {store} from './store.js';
import {startSound,soundEffect} from './audio.js';
const NEW_GAME=()=>import('./games/maha-six.js?v=2');
const MODULES=Object.fromEntries(['guess'].map(id=>[id,async()=>{const mod=await NEW_GAME();return {start:(root,ctx)=>mod.start(root,ctx,id),stop:mod.stop}}]));
MODULES.sugar=()=>import('./games/sugar-garden.js?v=1');
MODULES.stars=()=>import('./games/sky-universe.js?v=1');
MODULES.joys=()=>import('./games/little-joys.js?v=1');
MODULES.kitkat=()=>import('./games/chocolate-mystery.js?v=1');
MODULES.cafe=()=>import('./games/chai-cafe-studio.js?v=1');
const CABINETS=[
 {id:'kitkat',name:'Who Kidnapped the KitKat?',marquee:'THE CHOCOLATE CASE',subtitle:'A tiny chocolate mystery',colour:'#a87963',screen:'#433736',icon:'🍫',accent:'#f4d5a0',blurb:'Someone took Maha’s KitKat! Follow clues, investigate the café and garden, and rescue the missing chocolate.'},
 {id:'sugar',name:'Sugar Rush Garden',marquee:'THE BLOOM LAB',subtitle:'Match, bloom, grow',colour:'#759879',screen:'#344e43',icon:'✿',accent:'#f7d6a1',blurb:'An original garden match-three puzzle. Swap blossoms, petals, clovers, starlight and dew to grow your little garden.'},
 {id:'joys',name:'Find the Little Joys',marquee:'THE LITTLE THINGS',subtitle:'Hidden treasures, no timer',colour:'#8a8770',screen:'#3a453b',icon:'♡',accent:'#eee0b5',blurb:'Explore a cozy illustrated room and discover eight little treasures hiding in plain sight.'},
 {id:'guess',name:'Guess the Place',marquee:'POSTCARD MYSTERY',subtitle:'Six beautiful little destinations',colour:'#709a98',screen:'#304d55',icon:'⌖',accent:'#f4dda7',blurb:'A real travel photograph appears. Pick the destination from four choices and learn a lovely little fact.'},
 {id:'cafe',name:'Maha’s Little Chai Café',marquee:'THE LITTLE CAFÉ',subtitle:'Mix, taste, discover',colour:'#b58b6b',screen:'#4b4137',icon:'☕',accent:'#f7d7a4',blurb:'Experiment with chai, milk, spices, honey and more. Discover signature drinks and build your own cozy menu.'},
 {id:'stars',name:'A Sky Full of Wishes',marquee:'THE STAR GARDEN',subtitle:'Connect the stars, take your time',colour:'#777c9c',screen:'#303750',icon:'✦',accent:'#e4d8ff',blurb:'A quiet constellation puzzle. Connect glowing stars and uncover little wishes, with no timer or pressure.'}
];
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const escape=s=>String(s).replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
export function mountArcade(host,{onStamp=()=>{},autoPlayId=null}={}){
 let index=0,current=null,game=null,disposed=false,paused=false,muted=store.get('arcadeMuted',false)===true,showing='lobby',entryTimer=null;
 host.classList.add('arcade-host');
 const stats=id=>({best:Number(store.get('arcadeBest:'+id,0))||0,stamp:Boolean(store.get('gameCompletions',{})[id])});
 const goodSound=k=>{if(!muted){startSound();soundEffect(k)}};
 const markup=c=>{const a=stats(c.id);return `<div class="arcade-cabinet" style="--cab:${c.colour};--monitor:${c.screen};--neon:${c.accent}">
  <div class="cabinet-top"><div class="cabinet-marquee"><span class="marquee-tiny">MAHA'S VERY UNOFFICIAL</span><strong>${c.marquee}</strong><span class="marquee-star">✦ &nbsp; ✳ &nbsp; ✦</span></div></div>
  <div class="cabinet-bezel"><div class="cabinet-monitor"><div class="scanlines"></div><span class="cabinet-pixel-art">${c.icon}</span><strong>${c.name}</strong><small>${c.subtitle}</small></div></div>
  <div class="cabinet-deck"><span class="cabinet-stick"><i></i></span><span class="cabinet-buttons"><i></i><i></i><i></i></span><span class="cabinet-coin">◉ INSERT</span></div><div class="cabinet-bottom"><span>PLAYER ONE: MAHA</span><span>✦ THE WORLD'S MOST SERIOUS NON-SPORTS</span></div></div>
 <p class="cabinet-description">${c.blurb}</p><p class="arcade-cabinet-score">${a.stamp?'◉ PASSPORT STAMP EARNED':'○ NOT YET STAMPED'} &nbsp;·&nbsp; BEST ${a.best.toLocaleString('en-IN')}</p>`};
 const getIndex=i=>(i+CABINETS.length)%CABINETS.length;
 const renderDossier=c=>{
  const i=CABINETS.findIndex(x=>x.id===c.id),record=stats(c.id);
  return '<span class="arcade-info-kicker">THE COLLECTION · '+String(i+1).padStart(2,'0')+' / '+String(CABINETS.length).padStart(2,'0')+'</span>'+
   '<h2>'+escape(c.name)+'</h2><p>'+escape(c.blurb)+'</p>'+
   '<div class="arcade-info-rule"></div><div class="arcade-info-stats"><span>'+(record.stamp?'✳ PASSPORT STAMPED':'○ A FRESH CABINET')+'</span><strong>BEST '+record.best.toLocaleString('en-IN')+'</strong></div>'+
   '<small>Arrow keys, swipe, or use the cabinet controls. No rankings. No pressure.</small>';
 };
 function lobby(){showing='lobby';paused=false;current=null;
  host.innerHTML=`<div class="arcade-app arcade-lobby arcade-lobby-v2">
    <header class="arcade-v2-heading"><span>✦ THE SLIGHTLY SILLY ARCADE ✦</span><h2>Little adventures, just for you.</h2><p>Choose a little world. Stay as long as you like.</p></header>
    <div class="arcade-v2-feature" aria-label="Selected game">
      <button class="arcade-v2-nav" data-prev type="button" aria-label="Previous game">‹</button>
      <div class="arcade-v2-scene" data-stage tabindex="0" role="group" aria-label="Selected game. Swipe left or right to browse."></div>
      <button class="arcade-v2-nav" data-next type="button" aria-label="Next game">›</button>
    </div>
    <div class="arcade-v2-under"><div class="arcade-v2-count" data-count></div><div class="arcade-v2-dots" data-dots></div></div>
    <button class="arcade-v2-play" type="button" data-play>Enter this little world <span aria-hidden="true">↗</span></button>
    <div class="arcade-v2-collection"><span>OR PICK YOUR ADVENTURE</span><div class="arcade-v2-grid" data-grid></div></div>
  </div>`;
  const stage=host.querySelector('[data-stage]');
  function paint(){const c=CABINETS[index],a=stats(c.id);
   stage.innerHTML=`<div class="arcade-v2-art arcade-v2-art-${c.id}" style="--scene-accent:${c.colour};--scene-light:${c.accent}">
      <img class="arcade-v3-artwork" src="./assets/arcade/${c.id}.svg" alt="" loading="eager" decoding="async"><span class="arcade-v2-scene-glow" aria-hidden="true"></span>
      <span class="arcade-v2-art-label">${escape(c.marquee)}</span></div>
      <div class="arcade-v2-details"><span class="arcade-v2-eyebrow">LITTLE WORLD ${String(index+1).padStart(2,'0')} / ${CABINETS.length}</span>
      <h3>${escape(c.name)}</h3><p>${escape(c.blurb)}</p><span class="arcade-v2-progress">${a.stamp?'✦ Already explored':'♡ Waiting to be explored'}</span></div>`;
   host.querySelector('[data-count]').textContent=`${index+1} of ${CABINETS.length}`;
   host.querySelector('[data-dots]').innerHTML=CABINETS.map((x,i)=>`<button type="button" data-pip="${i}" aria-label="Choose ${escape(x.name)}" aria-pressed="${i===index}"></button>`).join('');
   host.querySelector('[data-grid]').innerHTML=CABINETS.map((x,i)=>`<button type="button" data-pick="${i}" aria-pressed="${i===index}"><img src="./assets/arcade/${x.id}.svg" alt="" loading="lazy" decoding="async"><strong>${escape(x.name)}</strong><span class="arcade-v3-card-action" aria-hidden="true">PLAY ↗</span></button>`).join('');
  }
  function select(i){if(showing!=='lobby')return;index=(i+CABINETS.length)%CABINETS.length;paint();}
  host.querySelector('[data-prev]').addEventListener('click',()=>select(index-1));
  host.querySelector('[data-next]').addEventListener('click',()=>select(index+1));
  host.querySelector('[data-play]').addEventListener('click',()=>launch());
  host.querySelector('[data-dots]').addEventListener('click',e=>{const b=e.target.closest('[data-pip]');if(b)select(Number(b.dataset.pip))});
  host.querySelector('[data-grid]').addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(b){select(Number(b.dataset.pick));}});
  let start=null;
  stage.addEventListener('pointerdown',e=>{if(e.isPrimary)start={x:e.clientX,y:e.clientY,id:e.pointerId};});
  stage.addEventListener('pointerup',e=>{if(!start||start.id!==e.pointerId)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.2)select(index+(dx<0?1:-1))});
  stage.addEventListener('pointercancel',()=>{start=null});
  stage.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();select(index+1)}else if(e.key==='ArrowLeft'){e.preventDefault();select(index-1)}else if(e.key==='Enter'){e.preventDefault();launch()}});
  paint();
 }
 async function launch(){if(showing!=='lobby'||disposed)return;showing='loading';goodSound('coin');const app=host.querySelector('.arcade-app');app.classList.add('coin-inserting');await new Promise(r=>entryTimer=setTimeout(r,reduced()?20:180));if(disposed||showing!=='loading')return;await startGame(CABINETS[index].id);}
 async function startGame(id){if(game){game.stop();game=null}showing='playing';paused=false;current=id;host.innerHTML=`<div class="arcade-app arcade-active arcade-active-${id}"><div class="arcade-game-bar"><button type="button" data-cabinets aria-label="Return to arcade cabinets">‹ Cabinets</button><span>◉ ${CABINETS.find(x=>x.id===id).name}</span><button type="button" data-arcade-mute aria-pressed="${muted}" aria-label="${muted?'Enable':'Mute'} arcade game sounds">${muted?'♩':'♫'}</button></div><div class="arcade-game-board" id="arcade-game-board"><p>Warming up the cabinet…</p></div><div class="arcade-control-row"><button type="button" data-pause>Ⅱ Pause</button><button type="button" data-restart>↻ Restart</button></div><div class="arcade-pause-curtain" hidden><strong>PAUSED</strong><span>Even a highly unofficial arcade allows breaks.</span><button type="button" data-resume>▶ Resume</button></div></div>`;
  let mod;
  try { mod=await MODULES[id](); }
  catch(error) {
    if(disposed||showing!=='playing'||current!==id)return;
    console.error('Could not load arcade cabinet',id,error);
    showing='unavailable';
    host.innerHTML='<div class="arcade-app arcade-result" role="alert"><h2>This cabinet needs a moment.</h2><p>The game could not load. Check the connection and try again, or choose another cabinet.</p><div class="arcade-result-buttons"><button type="button" data-retry>↻ Try again</button><button type="button" data-cabinets>Other cabinets →</button></div></div>';
    host.querySelector('[data-retry]').addEventListener('click',()=>startGame(id));
    host.querySelector('[data-cabinets]').addEventListener('click',returnToCabinets);
    return;
  }
  if(disposed||showing!=='playing'||current!==id)return;const board=host.querySelector('#arcade-game-board');
  const handleFinish=r=>{if(disposed||showing!=='playing')return;showResult(r)};
  game=mod.start(board,{isPaused:()=>paused,onFinish:handleFinish,sound:goodSound});
  host.querySelector('[data-cabinets]').addEventListener('click',returnToCabinets);
  host.querySelector('[data-pause]').addEventListener('click',()=>setPause(!paused));host.querySelector('[data-resume]').addEventListener('click',()=>setPause(false));host.querySelector('[data-restart]').addEventListener('click',()=>{goodSound('tap');startGame(id)});
  host.querySelector('[data-arcade-mute]').addEventListener('click',()=>{muted=!muted;store.set('arcadeMuted',muted);const b=host.querySelector('[data-arcade-mute]');b.textContent=muted?'♩':'♫';b.setAttribute('aria-pressed',String(muted));b.setAttribute('aria-label',muted?'Enable arcade game sounds':'Mute arcade game sounds')});
 }
 function setPause(v){paused=v;const curtain=host.querySelector('.arcade-pause-curtain');if(curtain)curtain.hidden=!v;const b=host.querySelector('[data-pause]');if(b)b.textContent=v?'▶ Resume':'Ⅱ Pause';}
 function showResult(r){showing='result';paused=false;const id=current;if(game){game.stop();game=null}const best=Math.max(r.score,Number(store.get('arcadeBest:'+id,0))||0);store.set('arcadeBest:'+id,best);
  if(r.won){const completed={...store.get('gameCompletions',{}),[id]:true};store.set('gameCompletions',completed);store.set('game:'+id+':completed',true);const passport=Array.isArray(store.get('passportStamps',[]))?store.get('passportStamps',[]):[];if(!passport.some(p=>p.id===id)){store.set('passportStamps',[...passport,{id,earnedAt:new Date().toISOString(),score:r.score}])}goodSound('complete');onStamp(id)}else goodSound('undo');
  host.innerHTML=`<div class="arcade-app arcade-result"><span class="arcade-result-top">ARCADE OFFICIAL RESULTS OFFICE</span><span class="arcade-result-medal">${r.won?'✦':'♡'}</span><h2>${r.won?'PASSPORT STAMPED!':'EVERY ATTEMPT COUNTS.'}</h2><div class="arcade-result-score"><span>SCORE</span><strong>${r.score.toLocaleString('en-IN')}</strong><small>PERSONAL BEST · ${best.toLocaleString('en-IN')}</small></div><p class="arcade-result-quote">“${escape(r.description)}”</p>${r.won?'<div class="arcade-stamp-award">✦ One more stamp in your little passport ✦</div>':'<div class="arcade-stamp-award">No shame. Not even from imaginary airport staff.</div>'}<div class="arcade-result-buttons"><button type="button" data-again>↻ One more?</button><button type="button" data-cabinets>Other cabinets →</button></div></div>`;
  host.querySelector('[data-again]').addEventListener('click',()=>startGame(id));host.querySelector('[data-cabinets]').addEventListener('click',returnToCabinets);
 }
 function returnToCabinets(){if(game){game.stop();game=null}clearTimeout(entryTimer);showing='lobby';paused=false;goodSound('tap');lobby()}
 if(autoPlayId&&MODULES[autoPlayId]){index=CABINETS.findIndex(c=>c.id===autoPlayId);startGame(autoPlayId);}else lobby();
 return ()=>{disposed=true;clearTimeout(entryTimer);if(game){game.stop();game=null}host.innerHTML='';host.classList.remove('arcade-host')};
}
