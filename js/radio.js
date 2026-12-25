/** Habibiii FM · two listening rooms, one media lifecycle. */
import {store} from './store.js';
import {startSound,soundEffect,radioStatic} from './audio.js';
import {isMediaMuted} from './media-control.js';
import {makeRadioAtmosphere} from './radio-ambience.js';
import {mountCassette} from './cassette.js?v=5';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const moods={rain:'☂',stream:'≈',forest:'♧',ocean:'◌',breeze:'❋'};
export function mountRadio(host){
 let disposed=false,stations=[],stationIndex=0,activeTab='moods',sleepTimer=null,sleepEnd=null,request=0;
 const atmosphere=makeRadioAtmosphere();
 host.classList.add('radio-host','hfm-host');
 host.tabIndex=0; // Allow keyboard scrolling inside the desktop FM viewport.
 host.innerHTML='<div class="hfm-shell"><header class="hfm-hero"><div class="hfm-hero-top"><span class="hfm-kicker">A LITTLE PLACE TO LISTEN</span><span class="hfm-onair"><i></i> HABIBIII FM</span></div><div class="hfm-intro-mark" aria-hidden="true">✳ &nbsp; a little pause, just for you &nbsp; ✳</div><h1>What shall we <em>listen to?</em></h1><p>Habibiii, some days you want a song you love. Other days you just want the sound of rain and a little peace. So I made room for both. Pick what you feel like hearing, get comfortable, and stay as long as you like. ♡</p><div class="hfm-bands" aria-label="Choose listening experience"><button type="button" data-radio-tab="moods" aria-pressed="true"><span>01 / SLOW THINGS DOWN</span><strong>☂ Mood stations</strong><small>Nature sounds for a calmer moment</small></button><button type="button" data-radio-tab="mixtape" aria-pressed="false"><span>02 / PRESS PLAY</span><strong>♫ Your cassette</strong><small>46 songs, all here when you want them</small></button></div></header><section class="hfm-panel hfm-moods-panel" data-radio-panel="moods" aria-label="Relaxing mood stations"><div class="hfm-moods-intro"><span class="hfm-panel-label">THE QUIET SIDE OF FM</span><h2>Find a little <em>calm.</em></h2><p>A few gentle sounds from nature, made for when the world feels too loud. Choose a sound, settle in, and let it play. No songs or talking here, just a soft background to your moment.</p><p class="hfm-science-note">Nature sounds may help some people unwind. These are original, browser-generated soundscapes rather than field recordings, so pick what feels good to you.</p></div><div class="hfm-stations" data-station-list role="group" aria-label="Nature sound stations"></div><div class="hfm-receiver" data-receiver><div class="hfm-receiver-top"><span>HABIBIII · FM</span><span>A QUIET LITTLE FREQUENCY ♡</span></div><div class="hfm-receiver-body"><div class="hfm-receiver-screen"><small>YOU ARE TUNED TO</small><strong data-frequency>70.1 <i>FM</i></strong><span data-station-name>Gentle Rain</span><div class="hfm-levels" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div><div class="hfm-receiver-knob" aria-hidden="true"><span>✳</span></div></div><div class="hfm-tuning"><button type="button" data-station-prev aria-label="Previous FM frequency">←</button><label><span>CHOOSE YOUR SOUND</span><input type="range" min="0" max="4" step="1" value="0" data-station-range aria-label="Tune FM station"></label><button type="button" data-station-next aria-label="Next FM frequency">→</button></div></div><div class="hfm-mood-letter"><div><span class="hfm-panel-label">A LITTLE BREATHING ROOM</span><h3 data-mood-tagline></h3><p data-mood-caption></p></div><button type="button" class="hfm-play-mood" data-play-mood aria-pressed="false">▶ Play this sound</button></div><p class="hfm-radio-status" data-radio-status role="status">Choose a soundscape, then press play.</p></section><section class="hfm-panel hfm-mixtape-panel" data-radio-panel="mixtape" aria-label="Maha’s 46-song cassette" hidden><div class="hfm-panel-eyebrow"><span>THE SONG SIDE OF FM</span><span>46 SONGS ♡</span></div><div class="radio-cassette-mount" data-cassette-host></div></section><footer class="hfm-footer"><div><span>✳ REST FOR AS LONG AS YOU LIKE</span><strong>Sleep timer</strong><p>Automatically stop the mood station or cassette.</p></div><div class="hfm-sleep"><div role="group" aria-label="Stop audio in"><button type="button" data-sleep="0" aria-pressed="true">Off</button><button type="button" data-sleep="10">10m</button><button type="button" data-sleep="20">20m</button><button type="button" data-sleep="30">30m</button></div><small data-sleep-status>Keep listening as long as you like.</small></div></footer><p class="hfm-signoff">A LITTLE PEACE, A LITTLE MUSIC, JUST FOR YOU ♡</p></div>';
 const $=sel=>host.querySelector(sel);
 const cassetteHost=$('[data-cassette-host]');
 let unmountCassette=()=>{};
 const stopMood=()=>{request++;atmosphere.stop();const button=$('[data-play-mood]');if(button)button.disabled=false;refreshMoodButton()};
 function refreshMoodButton(){
  const button=$('[data-play-mood]');
  if(button){button.textContent=atmosphere.active?'Ⅱ Pause the sound':'▶ Play this sound';button.setAttribute('aria-pressed',String(atmosphere.active));}
  $('[data-receiver]')?.classList.toggle('is-on-air',atmosphere.active);
 }
 const updateSleep=()=>{
  host.querySelectorAll('[data-sleep]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.sleep)===(sleepEnd?Number(host.dataset.sleepMinutes):0))));
  const status=$('[data-sleep-status]');
  if(status)status.textContent=sleepEnd?'Sounds stop in about '+Math.max(1,Math.ceil((sleepEnd-Date.now())/60000))+' minutes.':'Keep listening as long as you like.';
 };
 const setSleep=minutes=>{
  if(sleepTimer!==null)clearTimeout(sleepTimer);
  sleepTimer=null;sleepEnd=minutes?Date.now()+minutes*60000:null;
  host.dataset.sleepMinutes=String(minutes);
  if(minutes)sleepTimer=setTimeout(()=>{
   sleepTimer=null;sleepEnd=null;host.dataset.sleepMinutes='0';
   stopMood();cassetteHost.dispatchEvent(new CustomEvent('maha:radio-sleep'));updateSleep();
   const status=$('[data-radio-status]');if(status)status.textContent='Goodnight, Habibiii. Everything is quiet now.';
  },minutes*60000);
  updateSleep();
 };
 const selectTab=tab=>{
  activeTab=tab==='mixtape'?'mixtape':'moods';
  host.querySelectorAll('[data-radio-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.radioTab===activeTab)));
  host.querySelectorAll('[data-radio-panel]').forEach(p=>{p.hidden=p.dataset.radioPanel!==activeTab;});
  if(activeTab==='mixtape')stopMood();
 };
 const paintStation=()=>{
  const s=stations[stationIndex];if(!s)return;
  $('[data-frequency]').innerHTML=esc(s.frequency)+' <i>FM</i>';
  $('[data-station-name]').textContent=s.name;
  $('[data-mood-tagline]').textContent=s.tagline;
  $('[data-mood-caption]').textContent=s.introCaption;
  const range=$('[data-station-range]');if(range){range.max=String(stations.length-1);range.value=String(stationIndex);}
  host.querySelectorAll('[data-station]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.station)===stationIndex)));
  refreshMoodButton();
 };
 const tune=n=>{
  if(!stations.length)return;
  stopMood();stationIndex=(n+stations.length)%stations.length;
  store.set('radioLastStation',stations[stationIndex].id);
  startSound();radioStatic();soundEffect('tap');
  paintStation();$('[data-radio-status]').textContent='Tuned to '+stations[stationIndex].frequency+' FM · '+stations[stationIndex].name+'.';
 };
 const playMood=async()=>{
  if(atmosphere.active){stopMood();$('[data-radio-status]').textContent='The station has gone quiet.';return;}
  if(!stations.length)return;
  if(isMediaMuted()){$('[data-radio-status]').textContent='Unmute with the music-note button above to hear the station.';return;}
  const ticket=++request;
  cassetteHost.dispatchEvent(new CustomEvent('maha:radio-play'));
  const button=$('[data-play-mood]');if(button)button.disabled=true;
  const ok=await atmosphere.start(stations[stationIndex].id);
  if(disposed||ticket!==request)return;
  if(button)button.disabled=false;
  refreshMoodButton();
  $('[data-radio-status]').textContent=ok?'On air · '+stations[stationIndex].name+'.':'This browser could not start the soundscape.';
 };
 const onCassettePlay=()=>{stopMood();};
 const onMute=()=>{if(isMediaMuted())stopMood();};
 function click(e){
  const b=e.target.closest('button');if(!b||!host.contains(b))return;
  if(b.matches('[data-radio-tab]'))selectTab(b.dataset.radioTab);
  else if(b.matches('[data-station]'))tune(Number(b.dataset.station));
  else if(b.matches('[data-station-prev]'))tune(stationIndex-1);
  else if(b.matches('[data-station-next]'))tune(stationIndex+1);
  else if(b.matches('[data-play-mood]'))void playMood();
  else if(b.matches('[data-sleep]'))setSleep(Number(b.dataset.sleep)||0);
 }
 const change=e=>{if(e.target.matches('[data-station-range]'))tune(Number(e.target.value));};
 host.addEventListener('click',click);host.addEventListener('change',change);
 host.addEventListener('maha:cassette-play',onCassettePlay);
 document.addEventListener('maha:mutechange',onMute);
 unmountCassette=mountCassette(cassetteHost);
 fetch('./content/radio.json?v=5').then(r=>{if(!r.ok)throw Error('Station data unavailable');return r.json()}).then(data=>{
  if(disposed)return;
  stations=Array.isArray(data.stations)?data.stations:[];
  const saved=stations.findIndex(s=>s.id===store.get('radioLastStation'));stationIndex=saved<0?0:saved;
  $('[data-station-list]').innerHTML=stations.map((s,i)=>'<button type="button" data-station="'+i+'" aria-pressed="false"><small>'+esc(s.frequency)+' FM</small><span aria-hidden="true">'+(moods[s.id]||'✳')+'</span><strong>'+esc(s.name)+'</strong></button>').join('');
  paintStation();
 }).catch(err=>{if(!disposed){console.warn('FM stations unavailable',err);$('[data-radio-status]').textContent='Stations could not load. Your cassette is still available.';}});
 return ()=>{
  disposed=true;stopMood();if(sleepTimer!==null)clearTimeout(sleepTimer);
  try{unmountCassette();}catch(error){console.error('Cassette cleanup',error);}
  host.removeEventListener('click',click);host.removeEventListener('change',change);
  host.removeEventListener('maha:cassette-play',onCassettePlay);
  document.removeEventListener('maha:mutechange',onMute);
  host.classList.remove('radio-host','hfm-host');host.removeAttribute('tabindex');host.innerHTML='';
 };
}