import {takeMedia,releaseMedia,isMediaMuted} from './media-control.js';
import {store} from './store.js';
import {ensureMediaSoundOn} from './audio.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function mountCassette(host){
 let tracks=[],order=[],position=0,audio=null,playing=false,shuffle=false,repeat=false,disposed=false,loadedIndex=-1;
 const saved=store.get('cassetteShuffle',false);shuffle=saved===true;
 let favorites=new Set((store.get('cassetteFavorites',[])||[]).filter(x=>typeof x==='string'));
 let showFavorites=false;
 host.innerHTML='<section class="cassette-app" aria-label="Maha’s cassette mixtape"><div class="cassette-heading"><span>THE SONGS YOU LOVE</span><h2>The <em>cassette.</em></h2><p>These are your songs, Habibiii. Play the one you came for, discover another, or save the ones you love with a little heart. There’s no hurry. ♡</p></div><div class="cassette-shell"><div class="cassette-label"><span>MAHA’S LITTLE MIXTAPE ♡</span><strong data-song-title>Waiting for your songs</strong><small data-song-artist>Songs for Maha</small></div><div class="cassette-window" aria-hidden="true"><span class="cassette-reel"><i></i></span><span class="cassette-tape"></span><span class="cassette-reel"><i></i></span></div><div class="cassette-bottom"><span>HABIBIII RECORDS</span><span>HABIBIII FM · ♡</span></div></div><div class="cassette-controls"><button type="button" data-cassette-shuffle aria-pressed="false" aria-label="Shuffle songs" title="Shuffle songs">⤨</button><button type="button" data-cassette-prev aria-label="Previous song" title="Previous song">⏮</button><button type="button" data-cassette-play aria-label="Play or pause">▶ Play</button><button type="button" data-cassette-next aria-label="Next song" title="Next song">⏭</button><button type="button" data-cassette-repeat aria-pressed="false" aria-label="Repeat current song" title="Repeat current song">↻</button></div><div class="cassette-progress"><span data-elapsed>0:00</span><input type="range" data-cassette-seek min="0" max="1000" value="0" aria-label="Seek within song"><span data-duration>0:00</span></div><div class="cassette-footer"><label>Volume <input type="range" data-cassette-volume min="0" max="100" value="70" aria-label="Cassette volume"></label><span data-cassette-counter aria-label="Track position">♫</span></div><p class="cassette-status" role="status" data-cassette-status>Choose a song and press play. ♡</p><div class="cassette-tracklist"><div class="cassette-library-head"><div><span>YOUR SONG COLLECTION</span><h3>Pick a song</h3></div></div><div class="cassette-library-tools"><label class="cassette-search-label">Find a song<input type="search" data-song-search autocomplete="off" placeholder="Find a song or favorite..." aria-label="Search songs by name"></label><label class="cassette-sort-label">Arrange by<select data-song-sort aria-label="Sort cassette songs"><option value="featured">Mixtape order</option><option value="az">Name A–Z</option><option value="za">Name Z–A</option></select></label></div><div class="cassette-favorites-toolbar" role="group" aria-label="Song library view"><button type="button" data-view-all aria-pressed="true">All songs</button><button type="button" data-favorites-only aria-pressed="false">♡ Favorites</button></div><div data-cassette-list></div><p class="cassette-no-results" data-no-results hidden>No songs match that search, Habibiii.</p></div></section>';
 const $=s=>host.querySelector(s);
 const format=t=>{if(!Number.isFinite(t))return '0:00';const v=Math.max(0,Math.floor(t));return Math.floor(v/60)+':'+String(v%60).padStart(2,'0')};
 const current=()=>tracks[order[position]]||null;
 const status=s=>{const el=$('[data-cassette-status]');if(el)el.textContent=s};
 const stop=()=>{const old=audio;audio=null;playing=false;loadedIndex=-1;host.classList.remove('is-cassette-playing');if(old){releaseMedia(old);old.removeAttribute('src')}};
 function paint(){
  const t=current();$('[data-song-title]').textContent=t?.title||'Waiting for your songs';$('[data-song-artist]').textContent=t?.artist||'Maha’s mixtape';
  $('[data-cassette-counter]').textContent='♫';
  $('[data-cassette-play]').textContent=playing?'Ⅱ Pause':'▶ Play';
  $('[data-cassette-shuffle]').setAttribute('aria-pressed',String(shuffle));$('[data-cassette-repeat]').setAttribute('aria-pressed',String(repeat));
  host.classList.toggle('is-cassette-playing',playing);
  host.querySelectorAll('[data-track]').forEach(b=>{b.setAttribute('aria-current',String(Number(b.dataset.track)===order[position]));});
 }
 function play(){
  const t=current();if(!t)return;
  // This runs directly inside the Play/track-selection gesture.
  ensureMediaSoundOn();
  if(audio&&loadedIndex===order[position]){const el=audio;host.dispatchEvent(new CustomEvent('maha:cassette-play',{bubbles:true}));el.muted=isMediaMuted();takeMedia(el);el.play().then(()=>{if(disposed||audio!==el)return;playing=true;paint()}).catch(()=>{if(!disposed&&audio===el)status('Could not start this song. Check the file and sound settings.')});return}
  stop();loadedIndex=order[position];audio=new Audio(new URL(t.src,document.baseURI).href);audio.preload='metadata';audio.volume=Number($('[data-cassette-volume]').value)/100;audio.muted=isMediaMuted();
  host.dispatchEvent(new CustomEvent('maha:cassette-play',{bubbles:true}));
  takeMedia(audio);
  const el=audio;
  el.addEventListener('timeupdate',()=>{if(!disposed&&audio===el&&Number.isFinite(el.duration)&&el.duration>0){$('[data-cassette-seek]').value=String(Math.round(el.currentTime/el.duration*1000));$('[data-elapsed]').textContent=format(el.currentTime);$('[data-duration]').textContent=format(el.duration)}});
  el.addEventListener('ended',()=>{if(disposed||audio!==el)return;if(repeat){el.currentTime=0;el.play().catch(()=>{});}else advance(1,true)});
  el.addEventListener('error',()=>{if(disposed||audio!==el)return;status('This song could not be played. Please try another.');stop();paint()});
  el.play().then(()=>{if(disposed||audio!==el)return;playing=true;status('Now playing · '+t.title);paint()}).catch(()=>{if(disposed||audio!==el)return;status('Could not play '+t.title+'. Try another song or unmute.');stop();paint()});
 }
 function advance(n,auto=false){if(!tracks.length)return;stop();position=(position+n+order.length)%order.length;$('[data-cassette-seek]').value='0';$('[data-elapsed]').textContent='0:00';$('[data-duration]').textContent='0:00';paint();if(auto)play()}
 function reorder(){
  const selected=current()?.id;order=tracks.map((_,i)=>i);
  const sort=$('[data-song-sort]')?.value||'featured';
  if(!shuffle&&sort==='za')order.sort((a,b)=>tracks[b].title.localeCompare(tracks[a].title,undefined,{sensitivity:'base'}));
  else if(!shuffle&&sort==='az')order.sort((a,b)=>tracks[a].title.localeCompare(tracks[b].title,undefined,{sensitivity:'base'}));
  else if(!shuffle&&sort==='featured')order.sort((a,b)=>Number(Boolean(tracks[b].featured))-Number(Boolean(tracks[a].featured)));
  if(shuffle){for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}}
  position=Math.max(0,order.findIndex(i=>tracks[i].id===selected));paint();paintLibrary();
 }
 function paintLibrary(){
  if(disposed)return;
  const list=$('[data-cassette-list]');if(!list)return;
  const query=($('[data-song-search]')?.value||'').trim().toLocaleLowerCase();
  const sort=$('[data-song-sort]')?.value||'featured';
  const entries=tracks.map((t,i)=>({t,i})).filter(({t})=>(!query||String(t.title).toLocaleLowerCase().includes(query))&&(!showFavorites||favorites.has(t.src)));
  if(sort==='az')entries.sort((a,b)=>a.t.title.localeCompare(b.t.title,undefined,{sensitivity:'base'}));
  else if(sort==='za')entries.sort((a,b)=>b.t.title.localeCompare(a.t.title,undefined,{sensitivity:'base'}));
  else if(sort==='featured')entries.sort((a,b)=>Number(Boolean(b.t.featured))-Number(Boolean(a.t.featured)));
  list.innerHTML=entries.map(({t,i})=>'<div class="cassette-song-row"><button type="button" class="cassette-song-play" data-track="'+i+'" aria-current="'+(i===order[position])+'"><strong>'+esc(t.title)+'</strong><small>▶</small></button><button type="button" class="cassette-favorite" data-favorite-track="'+i+'" aria-pressed="'+favorites.has(t.src)+'" aria-label="'+(favorites.has(t.src)?'Remove ':'Add ')+esc(t.title)+(favorites.has(t.src)?' from favorites':' to favorites')+'" title="'+(favorites.has(t.src)?'Remove from favorites':'Add to favorites')+'">'+(favorites.has(t.src)?'♥':'♡')+'</button></div>').join('');
  const only=$('[data-favorites-only]');if(only)only.setAttribute('aria-pressed',String(showFavorites));
  const all=$('[data-view-all]');if(all)all.setAttribute('aria-pressed',String(!showFavorites));
  
  const empty=$('[data-no-results]');if(empty){empty.hidden=entries.length>0;empty.textContent=showFavorites&&!query?'No favorites yet. Tap ♡ beside a song in All songs to save it here.':'No songs match that search, Habibiii.';}
 }
 function click(e){const b=e.target.closest('button');if(!b||!host.contains(b))return;
  if(b.matches('[data-cassette-play]')){if(playing){audio?.pause();playing=false;paint()}else play()}
  else if(b.matches('[data-cassette-next]')){const was=playing;advance(1,was)}
  else if(b.matches('[data-cassette-prev]')){const was=playing;advance(-1,was)}
  else if(b.matches('[data-cassette-shuffle]')){shuffle=!shuffle;store.set('cassetteShuffle',shuffle);reorder()}
  else if(b.matches('[data-cassette-repeat]')){repeat=!repeat;paint()}
  else if(b.matches('[data-view-all]')){showFavorites=false;paintLibrary()}
  else if(b.matches('[data-favorites-only]')){showFavorites=true;paintLibrary()}
  else if(b.matches('[data-favorite-track]')){const t=tracks[Number(b.dataset.favoriteTrack)];if(!t)return;if(favorites.has(t.src))favorites.delete(t.src);else favorites.add(t.src);store.set('cassetteFavorites',[...favorites]);paintLibrary()}
  else if(b.matches('[data-track]')){const selected=order.indexOf(Number(b.dataset.track));if(selected<0)return;stop();position=selected;paint();play()}
 }
 const input=e=>{if(e.target.matches('[data-cassette-volume]')&&audio)audio.volume=Number(e.target.value)/100;if(e.target.matches('[data-cassette-seek]')&&audio&&Number.isFinite(audio.duration))audio.currentTime=audio.duration*Number(e.target.value)/1000;if(e.target.matches('[data-song-sort]'))reorder();else if(e.target.matches('[data-song-search]'))paintLibrary()};
 const mute=()=>{if(audio)audio.muted=isMediaMuted()};
 const pauseForRadio=()=>{if(audio){audio.pause();releaseMedia(audio);playing=false;paint();}};
 const sleepStop=()=>{stop();paint();status('Goodnight, Habibiii. The music is resting too.');};
 host.addEventListener('click',click);host.addEventListener('input',input);document.addEventListener('maha:mutechange',mute);host.addEventListener('maha:radio-play',pauseForRadio);host.addEventListener('maha:radio-sleep',sleepStop);
 // GitHub Pages cannot enumerate a folder itself. Read the public repository
 // music directory to discover additions automatically, with the manifest as
 // a reliable fallback if GitHub's API is temporarily unavailable.
 const manifest=fetch('./content/mixtape.json?updated='+Date.now())
  .then(r=>{if(!r.ok)throw Error('Track list unavailable');return r.json()});
 const directory=fetch('https://api.github.com/repos/onetripteam-com/Maha-s-world/contents/assets/music?ref=main',
  {headers:{Accept:'application/vnd.github+json'}})
  .then(r=>{if(!r.ok)throw Error('Music directory unavailable');return r.json()})
  .catch(()=>null);
 Promise.allSettled([manifest,directory]).then(([manifestResult,directoryResult])=>{
  if(manifestResult.status!=='fulfilled')throw Error('Track manifest unavailable');
  const data=manifestResult.value,files=directoryResult.status==='fulfilled'?directoryResult.value:[];
  if(disposed)return;
  const valid=t=>t&&typeof t.src==='string'&&t.src.startsWith('./assets/music/')&&/\.(mp3|m4a|ogg|wav)$/i.test(t.src)&&!t.src.includes('../');
  tracks=(data.tracks||[]).filter(valid);
  if(Array.isArray(files)){
   const seen=new Set(tracks.map(t=>decodeURIComponent(t.src.slice('./assets/music/'.length)).toLocaleLowerCase()));
   for(const file of files){
    if(file.type!=='file'||!/\.(mp3|m4a|ogg|wav)$/i.test(file.name)||seen.has(file.name.toLocaleLowerCase()))continue;
    tracks.push({id:'github-'+file.sha,title:file.name.replace(/\.[^.]+$/,''),artist:"Maha's mixtape",
     src:'./assets/music/'+encodeURIComponent(file.name)});
    seen.add(file.name.toLocaleLowerCase());
   }
  }
  order=tracks.map((_,i)=>i);reorder();
  paintLibrary();
  paint();status(isMediaMuted()?'Songs are loaded. Unmute the site using the music note above, then press Play.':'Your mixtape is ready. Press play whenever you like.');
 }).catch(()=>status('The cassette track list could not be loaded.'));
 return ()=>{disposed=true;stop();host.removeEventListener('click',click);host.removeEventListener('input',input);document.removeEventListener('maha:mutechange',mute);host.removeEventListener('maha:radio-play',pauseForRadio);host.removeEventListener('maha:radio-sleep',sleepStop);host.innerHTML=''};
}
