/** Find familiar details in the actual living-room photograph; no new art style. */
const THINGS=[
 {id:'garden',name:'the tall green plant',x:49,y:23,w:13,h:19,reply:'A plant that has never once asked for a timetable.'},
 {id:'travel',name:'the travel wall',x:72,y:27,w:21,h:19,reply:'A little reminder that the world is bigger than the to-do list.'},
 {id:'flowers',name:'the flower vase',x:56,y:67,w:12,h:20,reply:'Flowers, just because. Correct.'},
 {id:'radio',name:'the radio',x:94,y:52,w:12,h:20,reply:'Somebody ought to play one more song.'},
 {id:'games',name:'the little game console',x:68,y:83,w:17,h:18,reply:'Extremely serious leisure equipment.'},
 {id:'letters',name:'the little writing desk',x:75,y:46,w:17,h:19,reply:'A tiny letter can turn an ordinary day around.'}
];
let active=null;
export function start(host,ctx){
 stop();let target=0,mistakes=0,done=false;
 const state={stop(){done=true;},result(){const found=target;return {id:'hiddenroom',score:Math.max(0,found*160-mistakes*10),maxScore:960,won:found>=4,description:found===THINGS.length?'Every little thing noticed. Detective Maha knows this home.':found>=4?'A keen eye for the small things that make a place feel like home.':'A good wander. There is always another little detail tomorrow.',duration:0};}};
 active=state;
 host.innerHTML='<section class="mini-game hidden-room-game"><span class="game-kicker">SIX LITTLE DISCOVERIES · NO TIMER</span><h2>Find the Little Things</h2><p>Look around the real living room. Tap the object described below. On a phone, swipe sideways to explore the picture.</p><div class="hidden-room-prompt"><strong data-prompt></strong><span data-progress></span></div><div class="hidden-room-scroller" tabindex="0" aria-label="Living room image with clickable objects; scroll horizontally on narrow screens"><div class="hidden-room-board"><img src="./assets/rooms/maha-kuwait.webp" alt="Maha’s living room. Find the named object in the photograph." loading="eager"><div class="hidden-room-spots" data-spots></div></div></div><p class="hidden-room-feedback" role="status">Look closely. The room has plenty of little secrets.</p><div class="hidden-room-actions"><button type="button" data-done>Finish this little wander</button></div></section>';
 const el=host.querySelector('.hidden-room-game'),panel=el.querySelector('[data-spots]'),feedback=el.querySelector('.hidden-room-feedback');
 const img=el.querySelector('img');img.onerror=()=>{if(img.getAttribute('src').includes('maha-kuwait'))img.src='./assets/rooms/maha-living-room.webp';};
 THINGS.forEach(item=>{
  const b=document.createElement('button');b.type='button';b.className='hidden-room-hotspot';b.dataset.spot=item.id;
  b.style.left=(item.x-item.w/2)+'%';b.style.top=(item.y-item.h/2)+'%';b.style.width=item.w+'%';b.style.height=item.h+'%';
  b.setAttribute('aria-label','Check '+item.name);b.title='Check '+item.name;b.innerHTML='<span aria-hidden="true">✦</span>';
  b.addEventListener('click',()=>choose(item));panel.append(b);
 });
 function render(){
  if(done)return;
  if(target>=THINGS.length){finish();return;}
  el.querySelector('[data-prompt]').textContent='Can you find '+THINGS[target].name+'?';
  el.querySelector('[data-progress]').textContent=(target+1)+' / '+THINGS.length;
  panel.querySelectorAll('button').forEach(b=>{b.disabled=THINGS.slice(0,target).some(item=>item.id===b.dataset.spot);});
 }
 function choose(item){
  if(done||ctx.isPaused())return;
  if(item.id!==THINGS[target].id){mistakes++;feedback.textContent='A lovely detail, but try '+THINGS[target].name+' instead.';ctx.sound('tap');return;}
  const b=panel.querySelector('[data-spot="'+item.id+'"]');b.classList.add('found');b.disabled=true;
  feedback.textContent=item.reply;ctx.sound('correct');target++;
  if(target===THINGS.length){finish();}else render();
 }
 function finish(){if(done)return;done=true;ctx.onFinish(state.result());}
 el.querySelector('[data-done]').addEventListener('click',()=>{if(!ctx.isPaused())finish();});
 render();return state;
}
export function stop(){active?.stop();active=null;}
export function result(){return active?.result()||null;}
