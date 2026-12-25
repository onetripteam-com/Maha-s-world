/** Projector: custom player + painted 30–45s fallback film timeline. */
import {soundEffect,startSound} from './audio.js';
import {store} from './store.js';
import {takeMedia,releaseMedia,isMediaMuted} from './media-control.js';
import {paintedWorld} from './painted-worlds.js';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const time=n=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(Math.floor(n%60)).padStart(2,'0')}`;
function parseVTT(raw){const rows=raw.replace(/\r/g,'').split('\n'),cues=[];for(let i=0;i<rows.length;i++){const match=rows[i].match(/(\d\d):(\d\d):(\d\d)\.(\d{3})\s+-->\s+(\d\d):(\d\d):(\d\d)\.(\d{3})/);if(!match)continue;const start=Number(match[1])*3600+Number(match[2])*60+Number(match[3])+Number(match[4])/1000,end=Number(match[5])*3600+Number(match[6])*60+Number(match[7])+Number(match[8])/1000;const text=[];while(rows[i+1]&&!(rows[i+1].includes('-->')))text.push(rows[++i]);cues.push({start,end,text:text.join(' ')})}return cues}
function motif(type){const art={palms:'<path d="M140 195v-112m0 23q-47-38-83-14m83 14q26-46 74-30m-74 30q-8-55 13-79m-13 79q-60-13-87 29m87-29q55-4 77 25"/>',chai:'<path d="M94 105h118l-11 82q-49 25-95-3zM210 112q62-11 42 44-9 18-46 18M125 75q-10-23 8-39m26 35q-11-19 4-34m30 33q-9-16 2-29"/>',road:'<path d="M125 215 181 21M226 215 181 21m-11 194 7-36m8-26 2-29m-4-25 0-12"/>',rain:'<path d="M49 91q15-53 61-36 18-49 71-17 44-5 51 31 50 6 31 53H55q-26-17-6-31zm40 47-15 34m65-33-12 40m63-40-13 34"/>',sun:'<circle cx="156" cy="108" r="46"/><path d="M156 34v-21m0 187v-21M82 107H61m191 0h-21M105 53 89 37m133 134-16-16M207 52l16-16M89 176l17-17"/>',moon:'<path d="M176 38Q99 145 212 192 112 207 86 131 72 68 176 38zM240 53v17m-9-8h18"/>',hills:'<path d="M20 205 97 89l52 65 46-88 99 139zM98 89l29 38m69-61-31 49"/>',mountains:'<path d="M14 214 91 57l61 110 33-78 101 125zM91 57l36 67m58-35 32 62"/>',city:'<path d="M30 215V97h39v118m0-156h64v156m0-86h44v86m0-138h74v138M44 114h11m-11 25h11m57-52h10m-10 28h10m92-9h15m-15 27h15"/>',stars:'<path d="m90 60 9 20 21 3-16 15 3 21-17-11-18 11 5-21-16-15 21-3zm128 63 7 17 17 4-13 12 2 18-13-9-16 9 3-18-12-12 18-4"/>',camera:'<rect x="59" y="87" width="195" height="111" rx="15"/><circle cx="158" cy="143" r="37"/><path d="M98 88 115 62h83l16 26m-32 55h-23"/>'};return `<svg class="film-motif" viewBox="0 0 310 240" aria-hidden="true"><g stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none">${art[type]||art.stars}</g></svg>`;}
export function mountCinema(host){
 let films=[],active=null,playing=false,elapsed=0,raf=0,lastFrame=0,video=null,captions='en',cues={},disposed=false,expanded=false;
 const cinemaEvents=new AbortController();
 host.classList.add('cinema-host');
 const docMute=()=>{if(video)video.muted=isMediaMuted()};
 const onMute=()=>docMute();document.addEventListener('maha:mutechange',onMute);
 const bind=(selector,fn)=>host.querySelector(selector)?.addEventListener('click',fn);
 function stop(){playing=false;cancelAnimationFrame(raf);raf=0;lastFrame=0;releaseMedia(video);if(video){video.remove();video=null}expanded=false;host.querySelector('.cinema-viewer')?.classList.remove('cinema-fullscreen');}
 function lobby(){
  stop();active=null;
  const playable=films.map((film,i)=>({film,i})).filter(v=>v.film.video);const date=new Date();const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);const featured=playable.length?playable[(day%playable.length+playable.length)%playable.length]:{film:films[0],i:0};const first=featured.film;
  host.innerHTML=`<div class="cinema-app cinema-redesign">
   <header class="cinema-new-hero">
    <div class="cinema-new-overline"><span>✳ MINI DAYS WITH MAHA</span><span>LITTLE VLOGS, LOVELY PLACES · ♡</span></div>
    <span class="cinema-new-spark" aria-hidden="true">✦ &nbsp; ✳ &nbsp; ✦</span>
    <h1>Little days, <em>lovely places.</em></h1>
    <p>A church visit, a city walk, a favorite snack, or a sky full of stars. Every little vlog is a different place to pause and explore.</p>
    <div class="cinema-new-actions"><span>✧ Travel slowly. Notice everything.</span><span>SHORT CINEMATIC VLOGS</span></div>
   </header>
   ${first?`<section class="cinema-feature" aria-label="Featured film">
    <div class="cinema-feature-art" style="--p1:${first.poster[0]};--p2:${first.poster[1]}"><span class="cinema-feature-label">TODAY’S LITTLE FILM · CALENDAR PICK</span><span class="cinema-feature-motif" aria-hidden="true">${paintedWorld(first.shots[0].motif)}${motif(first.shots[0].motif)}</span></div>
    <div class="cinema-feature-copy"><span>✦ TODAY’S CALENDAR PICK</span><h2>${esc(first.title)}</h2><p>${esc(first.tag)}.</p><button type="button" data-film="${featured.i}">${first.video?'▶ Watch':'Preview'}</button><small>${time(first.duration)} · ${first.video?'NOW PLAYING':'VIDEO AWAITING UPLOAD'}</small></div>
   </section>`:''}
   <section class="cinema-collection" aria-label="Film collection">
    <div class="cinema-collection-heading"><div><span>THE MINI VLOG COLLECTION</span><h2>Where shall we go today?</h2></div><p>Every place has a different little story.</p></div>
    <div class="cinema-shelf">${films.map((f,i)=>`<${f.video?'button':'article'} class="cinema-poster ${f.video?'cinema-poster-featured':'cinema-poster-upcoming'}" ${f.video?`type="button" data-film="${i}" aria-label="Watch ${esc(f.title)}"`:`aria-label="${esc(f.title)} — coming soon"`} style="--p1:${f.poster[0]};--p2:${f.poster[1]}"><span class="film-frames" aria-hidden="true">${f.video?'✳ &nbsp; MINI VLOG':'✧ &nbsp; COMING SOON'}</span><span class="cinema-poster-art" aria-hidden="true">${paintedWorld(f.shots[0].motif)}${motif(f.shots[0].motif)}</span><span class="cinema-poster-copy"><strong>${esc(f.title)}</strong><small>${esc(f.tag)}</small><span>${f.video?'WATCH NOW':'A LITTLE JOURNEY TO COME'}</span></span></${f.video?'button':'article'}>`).join('')}</div>
   </section>
   <section class="cinema-invitation" aria-label="A note for Maha"><span>♡ A LITTLE NOTE FOR YOU</span><h2>One day, through your lens.</h2><p>I'd really love to see the places you explore, the little moments you capture, and the stories you choose to tell. I hope you get to travel, make beautiful memories, and enjoy life to the fullest. I'll always be looking forward to your next little vlog. ♡</p></section>
   <footer class="cinema-new-footer">✳ &nbsp; Some places stay with you long after you leave. &nbsp; ♡</footer>
  </div>`;
  host.querySelectorAll('[data-film]').forEach(b=>b.addEventListener('click',()=>open(films[Number(b.dataset.film)])));
 }
 async function loadCues(f){cues={};for(const lang of ['en','ml']){if(!f.vtt?.[lang])continue;try{const r=await fetch(f.vtt[lang]);if(r.ok)cues[lang]=parseVTT(await r.text())}catch{}}renderTick()}
 function getShot(){return active?.shots.find(s=>elapsed>=s.at&&elapsed<s.at+s.duration)||active?.shots.at(-1)}
 function setArtwork(){const s=getShot();const frame=host.querySelector('.cinema-painted');if(!s||!frame)return;if(frame.dataset.shot===String(s.at))return;frame.dataset.shot=String(s.at);frame.style.setProperty('--shot1',s.colors[0]);frame.style.setProperty('--shot2',s.colors[1]);frame.innerHTML=`${s.still?`<img src="${esc(s.still)}" alt="" loading="lazy" onerror="this.style.display='none'">`:''}${paintedWorld(s.motif)}<div class="cinema-shot-art">${motif(s.motif)}</div><div class="cinema-title-card"><span>${esc(active.eyebrow)}</span><h2>${esc(s.title)}</h2><small>${esc(s.caption)}</small></div>`;}
 function renderTick(){if(!active)return;setArtwork();const seek=host.querySelector('[data-seek]');if(seek){seek.value=String(elapsed);seek.max=String(active.duration);seek.setAttribute('aria-valuetext',`${time(elapsed)} of ${time(active.duration)}`)}const label=host.querySelector('[data-time]');if(label)label.textContent=`${time(elapsed)} / ${time(active.duration)}`;const play=host.querySelector('[data-toggle]');if(play){play.textContent=playing?'Ⅱ Pause':elapsed>=active.duration?'↻ Replay':'▶ Play';play.setAttribute('aria-label',playing?'Pause vlog':elapsed>=active.duration?'Replay vlog':'Play vlog');play.setAttribute('aria-pressed',String(playing));}const captionsEl=host.querySelector('.cinema-captions');if(captionsEl){captionsEl.hidden=!!active.video&&!active.vtt?.[captions];const cue=cues[captions]?.find(c=>elapsed>=c.start&&elapsed<c.end);captionsEl.textContent=captions==='off'?'':cue?.text||(captions==='en'?getShot()?.caption||'':'');}const stamp=host.querySelector('[data-subtitles]');if(stamp){stamp.hidden=!!active.video&&!Object.keys(active.vtt||{}).length;stamp.textContent='CC '+({en:'EN',ml:'മല',off:'OFF'}[captions]);}const sub=host.querySelector('.cinema-title-card small');if(sub)sub.hidden=captions!=='off';}
 function clock(now){if(!playing)return;if(video){if(video.readyState>=2)elapsed=clamp(video.currentTime,0,video.duration||active.duration)}else if(lastFrame){elapsed=clamp(elapsed+(now-lastFrame)/1000,0,active.duration)}lastFrame=now;if(elapsed>=active.duration){pause();elapsed=active.duration;host.querySelector('[data-toggle]').textContent='↻ Replay';}renderTick();if(playing)raf=requestAnimationFrame(clock)}
 function pause(){playing=false;cancelAnimationFrame(raf);lastFrame=0;if(video){video.pause();releaseMedia(video)}renderTick()}
 function play(){if(!active)return;if(elapsed>=active.duration)elapsed=0;startSound();soundEffect('tap');if(video){video.muted=isMediaMuted();takeMedia(video);video.currentTime=elapsed;video.play().catch(()=>{releaseMedia(video);playing=false;cancelAnimationFrame(raf);raf=0;renderTick();});}playing=true;lastFrame=0;raf=requestAnimationFrame(clock);renderTick()}
 function open(f){stop();active=f;elapsed=0;captions='en';cues={};startSound();soundEffect('door');host.innerHTML=`<div class="cinema-app cinema-viewer cinema-redesign"><div class="cinema-projector-head"><button type="button" data-back aria-label="Back to the vlog collection">← Back to vlogs</button><span>✦ NOW SHOWING · ${esc(f.title)}</span></div><div class="cinema-screening-arch" aria-hidden="true"><span>MINI DAYS WITH MAHA</span><span>A LITTLE PLACE TO EXPLORE</span></div><div class="cinema-screen-wrap" data-screen><div class="cinema-painted" aria-hidden="true"></div><div class="cinema-captions" aria-live="off"></div><div class="cinema-curtain-panel left"></div><div class="cinema-curtain-panel right"></div></div><div class="cinema-player-controls"><button type="button" data-toggle aria-label="Play vlog" aria-pressed="false">▶ Play</button><label class="cinema-scrubber">PROGRESS <input type="range" data-seek min="0" max="${f.duration}" step=".1" value="0" aria-label="Scrub film position"></label><span data-time>00:00 / ${time(f.duration)}</span><div class="cinema-button-row"><button data-subtitles type="button" aria-label="Cycle English Malayalam and off subtitles">CC EN</button><button data-fullscreen type="button" aria-label="Enter fullscreen" title="Fullscreen">⛶</button></div></div><div class="cinema-side-notes"><span class="cinema-note-kicker">A LITTLE VLOG · ${time(f.duration)}</span><h2>${esc(f.title)}</h2><p>${esc(f.tag)}</p><div class="cinema-chapters" role="group" aria-label="Jump between scenes">${f.shots.map((shot,i)=>`<button type="button" data-chapter="${shot.at}" aria-label="Jump to scene ${i+1}: ${esc(shot.title)}"><span class="cinema-chapter-no">0${i+1}</span><span>${esc(shot.title)}</span><small>${time(shot.at)}</small></button>`).join('')}</div><small class="cinema-reel-note">${f.video?'Cinematic vlog':'Visual preview · video coming soon'} · made to revisit</small><div class="cinema-ticket"><span>✦ YOUR LITTLE PICTURE HOUSE ✦</span><button type="button" data-ticket>Keep a cinema ticket ♡</button><small data-ticket-status role="status">A paper souvenir, just for this browser.</small></div></div>${f.id==='trailer'?'<button class="cinema-episode" data-episode>✦ Start Episode 1 — the tiny checklist →</button>':''}<div class="cinema-checklist" hidden><strong>EPISODE 1: 20 seconds is enough</strong><label><input type="checkbox"> Pick a moment you actually like</label><label><input type="checkbox"> Record one wide shot (5s)</label><label><input type="checkbox"> Capture a small detail (5s)</label><label><input type="checkbox"> Film one moving shot (5s)</label><label><input type="checkbox"> Record a little closing moment (5s)</label><p>That's an episode. No fancy camera required.</p><button data-check-close>Back to the premiere</button></div></div>`;
 const screen=host.querySelector('[data-screen]');
 if(f.video){video=document.createElement('video');video.src=f.video;video.preload='metadata';video.controls=false;video.disablePictureInPicture=true;video.setAttribute('disablepictureinpicture','');video.playsInline=true;video.setAttribute('playsinline','');video.muted=isMediaMuted();video.className='cinema-video';video.addEventListener('error',()=>{if(video){releaseMedia(video);video.remove();video=null}});video.addEventListener('ended',()=>{pause();elapsed=f.duration;renderTick()});screen.prepend(video)}
 host.querySelectorAll('[data-chapter]').forEach(button=>button.addEventListener('click',()=>{
   elapsed=clamp(Number(button.dataset.chapter)||0,0,active.duration);
   if(video&&video.readyState>=1)video.currentTime=elapsed;
   lastFrame=0;
   renderTick();
 }));
 const tickets=store.get('cinemaTickets',[]);const already=Array.isArray(tickets)&&tickets.some(t=>t&&t.id===f.id);
 const ticketButton=host.querySelector('[data-ticket]');const ticketStatus=host.querySelector('[data-ticket-status]');
 if(already){ticketButton.textContent='Ticket already tucked away ✓';ticketButton.disabled=true;}
 ticketButton.addEventListener('click',()=>{const old=store.get('cinemaTickets',[]);const list=Array.isArray(old)?old.filter(t=>t&&typeof t.id==='string').slice(-19):[];
  if(!list.some(t=>t.id===f.id)){const saved=store.set('cinemaTickets',[...list,{id:f.id,title:f.title,keptAt:new Date().toISOString()}]);ticketStatus.textContent=saved?'Kept with your local keepsakes.':'Saved for this visit; persistent browser storage is unavailable.';}
  ticketButton.textContent='Ticket tucked away ✓';ticketButton.disabled=true;soundEffect('tap');
 });
 bind('[data-back]',lobby);bind('[data-toggle]',()=>playing?pause():play());const seeker=host.querySelector('[data-seek]');seeker.addEventListener('input',()=>{elapsed=+seeker.value;if(video&&video.readyState>=1)video.currentTime=elapsed;renderTick()});bind('[data-subtitles]',()=>{captions=({en:'ml',ml:'off',off:'en'})[captions];renderTick()});bind('[data-fullscreen]',()=>{const box=host.querySelector('.cinema-viewer');if(document.fullscreenElement){document.exitFullscreen?.().catch(()=>{})}else if(box.requestFullscreen){box.requestFullscreen().catch(()=>{box.classList.toggle('cinema-fullscreen')})}else box.classList.toggle('cinema-fullscreen')});
 const syncFullscreen=()=>{const b=host.querySelector('[data-fullscreen]');if(!b)return;const on=!!document.fullscreenElement||!!host.querySelector('.cinema-viewer.cinema-fullscreen');b.textContent=on?'⤢':'⛶';b.title=on?'Exit fullscreen':'Fullscreen';b.setAttribute('aria-label',on?'Exit fullscreen':'Enter fullscreen')};
 document.addEventListener('fullscreenchange',syncFullscreen,{signal:cinemaEvents.signal});
 syncFullscreen();bind('[data-episode]',()=>{pause();host.querySelector('.cinema-checklist').hidden=false});bind('[data-check-close]',()=>{host.querySelector('.cinema-checklist').hidden=true});renderTick();loadCues(f);
 }
 // A new MP4 becomes playable automatically after upload, without editing movies.json.
 // Use same-origin HEAD checks; missing assets remain honest "Coming Soon" previews.
 async function resolveVideos(items){
   await Promise.all(items.map(async film=>{
     const candidate=film.video||film.suggestedVideo;
     if(!candidate||!/^\.\/assets\/video\/[a-z0-9/_-]+\.mp4$/i.test(candidate))return;
     try{
       const r=await fetch(candidate,{method:'HEAD',cache:'no-store'});
       if(r.ok&&((r.headers.get('content-type')||'').includes('video')||candidate.endsWith('.mp4'))){
         film.video=candidate;
         film.status='available';
       }
     }catch{}
   }));
 }
 let fetchDone=false;fetch('./content/movies.json?v=5',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('No movie manifest');return r.json()}).then(async data=>{if(disposed)return;films=data.films||[];await resolveVideos(films);if(disposed)return;fetchDone=true;lobby()}).catch(()=>{if(!disposed)host.innerHTML='<div class="cinema-error">The films have misplaced their reels. Try reloading the room.</div>'});
 return ()=>{disposed=true;cinemaEvents.abort();stop();document.removeEventListener('maha:mutechange',onMute);host.classList.remove('cinema-host');host.innerHTML=''};
}
export {parseVTT};