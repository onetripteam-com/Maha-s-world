/** HABIBII FM: local oscillator crackle; optional self-recorded AAC files only. */
import {store} from './store.js';
import {startSound,soundEffect,radioStatic} from './audio.js';
import {takeMedia,releaseMedia,isMediaMuted} from './media-control.js';
import {makeRadioAtmosphere} from './radio-ambience.js';
import {mountCassette} from './cassette.js?v=3';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const legalURL=url=>{try{const p=new URL(url);return ['https:','http:'].includes(p.protocol)?p.href:null}catch{return null}};
export function mountRadio(host){
 let stations=[],index=0,audio=null,mode='',disposed=false,sleepTimer=null,sleepUntil=null;
 const atmosphere=makeRadioAtmosphere();
 const cassetteHost=document.createElement('div');cassetteHost.className='radio-cassette-mount';
 let unmountCassette=null;
 host.classList.add('radio-host');
 const stop=()=>{atmosphere.stop();const old=audio;audio=null;mode='';if(old){releaseMedia(old);old.removeAttribute('src');old.remove();}};
 const updateSleep=()=>{const left=sleepUntil?Math.max(1,Math.ceil((sleepUntil-Date.now())/60000)):0;const label=host.querySelector('[data-sleep-state]');if(label)label.textContent=sleepUntil?'Sounds will stop in about '+left+' minutes.':'Sleep timer off. No deadline for listening.';host.querySelectorAll('[data-sleep]').forEach(b=>b.setAttribute('aria-pressed',String((Number(b.dataset.sleep)||0)===(sleepUntil?Number(host.dataset.sleepMinutes||0):0))));};
 const setSleep=minutes=>{if(sleepTimer)clearTimeout(sleepTimer);sleepTimer=null;sleepUntil=minutes>0?Date.now()+minutes*60000:null;host.dataset.sleepMinutes=String(minutes);if(sleepUntil)sleepTimer=setTimeout(()=>{sleepTimer=null;sleepUntil=null;host.dataset.sleepMinutes='0';stop();cassetteHost.dispatchEvent(new CustomEvent('maha:radio-sleep'));updatePlayer();updateSleep();const status=host.querySelector('.radio-audio-state');if(status)status.textContent='The radio has gone quiet, just as you asked.';},minutes*60000);updateSleep();};
 const mute=()=>{if(audio)audio.muted=isMediaMuted();if(isMediaMuted()&&atmosphere.active){atmosphere.stop();mode='';if(!disposed)updatePlayer();}};document.addEventListener('maha:mutechange',mute);
 function playLocal(src,type){if(!src)return;cassetteHost.dispatchEvent(new CustomEvent('maha:radio-play'));stop();const el=new Audio();el.preload='none';el.muted=isMediaMuted();el.src=src;el.loop=type==='ambient';audio=el;mode=type;takeMedia(el);el.play().then(()=>updatePlayer()).catch(()=>{stop();host.querySelector('.radio-audio-state').textContent='Audio unavailable. The voice caption is still here.';updatePlayer()});el.addEventListener('ended',()=>{if(audio===el){releaseMedia(el);audio=null;mode='';updatePlayer()}})}
 function updatePlayer(){const b=host.querySelector('[data-audio]');if(b)b.textContent=audio&&mode==='intro'?'Ⅱ Pause voice intro':(stations[index]?.introAudio?'▶ Hear my introduction':'◌ Voice caption only');const amb=host.querySelector('[data-ambience]');if(amb)amb.textContent=mode==='ambient'?'Ⅱ Stop atmosphere':(stations[index]?.ambientAudio?'▶ Play recorded atmosphere':'▶ Hear this place')}
 const onCassettePlay=()=>{if(mode||atmosphere.active){stop();updatePlayer();const message=host.querySelector('.radio-audio-state');if(message)message.textContent='Cassette playing · the radio is resting.';}};
 host.addEventListener('maha:cassette-play',onCassettePlay);
 function switchStation(n){if(!stations.length)return;stop();index=(n+stations.length)%stations.length;store.set('radioLastStation',stations[index].id);startSound();radioStatic();soundEffect('tap');render()}
 function render(){const s=stations[index];if(!s)return;const angle=-71+index*(142/Math.max(1,stations.length-1));host.innerHTML=`<div class="fm-app" id="fm-mood-dial" style="--fm1:${esc(s.colors[0])};--fm2:${esc(s.colors[1])}"><div class="fm-head"><span>✳ HABIBIII FM</span><span>70.1 — 70.5 · YOUR LITTLE FREQUENCIES</span></div><div class="fm-section-picker" aria-label="Choose a part of Habibiii FM"><button type="button" data-go-radio aria-current="location">✳ Mood radio</button><button type="button" data-go-cassette>♫ Maha’s mixtape</button></div><h1>One dial, <em>many moods.</em></h1><div class="fm-radio portal-entry"><div class="fm-speaker" aria-hidden="true"></div><div class="fm-face"><div class="fm-frequency"><span>FM</span><strong>${esc(s.frequency)}</strong><small>${esc(s.name)}</small></div><div class="fm-dial" style="--needle:${angle}deg" aria-hidden="true"><div class="fm-needle"></div><div class="fm-knob">◉</div></div></div><div class="fm-radio-base">✳ YOU'RE TUNED IN ✳</div></div><div class="fm-tune"><button data-prev type="button" aria-label="Previous station">‹</button><label><span>TURN THE DIAL · 70.${index+1} FM · STATION ${index+1} / ${stations.length}</span><input type="range" min="0" max="${stations.length-1}" step="1" value="${index}" data-slider aria-label="Choose radio station"></label><button data-next type="button" aria-label="Next station">›</button></div><div class="fm-station"><span>ON AIR · ${esc(s.name.toUpperCase())}</span><h2>${esc(s.tagline)}</h2><p class="fm-intro">${esc(s.introCaption)}</p><p class="radio-audio-state" aria-live="polite">${s.introAudio?'Recorded voice is ready.':'A little atmosphere is ready. Press play to hear this place.'}</p></div><div class="fm-audio"><button type="button" data-audio>${s.introAudio?'▶ Hear my introduction':'◌ Voice caption only'}</button><button type="button" data-ambience>${s.ambientAudio?'▶ Play recorded atmosphere':'▶ Hear this place'}</button></div><section class="fm-sleep" aria-label="Radio sleep timer"><strong>Fall asleep to this place</strong><div class="fm-sleep-buttons" role="group" aria-label="Stop sounds after"><button type="button" data-sleep="0" aria-pressed="true">Off</button><button type="button" data-sleep="10">10 min</button><button type="button" data-sleep="20">20 min</button><button type="button" data-sleep="30">30 min</button></div><p data-sleep-state role="status">Sleep timer off.</p></section><div class="fm-links"><a ${legalURL(s.spotify)?`href="${esc(legalURL(s.spotify))}" target="_blank" rel="noopener noreferrer"`:'aria-disabled="true" tabindex="-1"'}>↗ Spotify playlist</a><a ${legalURL(s.youtube)?`href="${esc(legalURL(s.youtube))}" target="_blank" rel="noopener noreferrer"`:'aria-disabled="true" tabindex="-1"'}>↗ YouTube playlist</a></div><p class="fm-credit">No rush. The radio is happy to keep you company.</p></div>`;
  host.append(cassetteHost);
  cassetteHost.id='fm-cassette';
  const scrollRadioTo=target=>{
   const scroller=host.closest('.portal-content');
   if(!target||!scroller)return;
   const top=scroller.scrollTop+target.getBoundingClientRect().top-scroller.getBoundingClientRect().top-14;
   scroller.scrollTo({top:Math.max(0,top),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  };
  host.querySelector('[data-go-radio]')?.addEventListener('click',()=>scrollRadioTo(host.querySelector('#fm-mood-dial')));
  host.querySelector('[data-go-cassette]')?.addEventListener('click',()=>scrollRadioTo(cassetteHost));
  host.querySelector('[data-prev]').addEventListener('click',()=>switchStation(index-1));host.querySelector('[data-next]').addEventListener('click',()=>switchStation(index+1));host.querySelector('[data-slider]').addEventListener('change',e=>{const n=+e.target.value;if(n!==index)switchStation(n)});
  host.querySelectorAll('[data-sleep]').forEach(b=>b.addEventListener('click',()=>setSleep(Number(b.dataset.sleep)||0)));updateSleep();
  host.querySelector('[data-audio]').addEventListener('click',()=>{startSound();if(audio&&mode==='intro'){stop();updatePlayer();return;}if(s.introAudio)playLocal(s.introAudio,'intro')});host.querySelector('[data-ambience]').addEventListener('click',async()=>{
     if(mode==='ambient'){stop();updatePlayer();host.querySelector('.radio-audio-state').textContent='The room is quiet again.';return;}
     if(isMediaMuted()){host.querySelector('.radio-audio-state').textContent='Unmute sound at the top, then press play here.';return;}
     startSound();
     cassetteHost.dispatchEvent(new CustomEvent('maha:radio-play'));
     if(s.ambientAudio){playLocal(s.ambientAudio,'ambient');return;}
     stop();
     const ok=await atmosphere.start(s.id);
     if(disposed){atmosphere.stop();return;}
     mode=ok?'ambient':'';
     host.querySelector('.radio-audio-state').textContent=ok?'A little original ambience, made right here in your browser.':'This browser could not start its sound engine.';
     updatePlayer();
   });
  let startX=null;const radio=host.querySelector('.fm-radio');radio.addEventListener('pointerdown',e=>startX=e.clientX);radio.addEventListener('pointerup',e=>{if(startX===null)return;const diff=e.clientX-startX;startX=null;if(Math.abs(diff)>48)switchStation(index+(diff<0?1:-1))});
 }
 unmountCassette=mountCassette(cassetteHost);
 fetch('./content/radio.json?v=3').then(r=>{if(!r.ok)throw Error('Manifest missing');return r.json()}).then(data=>{if(disposed)return;stations=data.stations||[];const remember=stations.findIndex(s=>s.id===store.get('radioLastStation'));index=remember>=0?remember:0;render()}).catch(()=>{if(!disposed)host.innerHTML='<p class="fm-error">The station list got lost in the static. Please reload.</p>'});
 return ()=>{disposed=true;try{unmountCassette?.();}catch(error){console.error('Cassette cleanup failed',error);}stop();if(sleepTimer)clearTimeout(sleepTimer);document.removeEventListener('maha:mutechange',mute);host.removeEventListener('maha:cassette-play',onCassettePlay);host.classList.remove('radio-host');host.innerHTML=''};
}