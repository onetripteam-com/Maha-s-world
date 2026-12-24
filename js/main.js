import {store,beginVisit} from './store.js';
import {mountHug} from './hug.js?v=3';
import {initFlowerWhispers} from './flower-whispers.js?v=3';
import {mountFlowers} from './flowers.js?v=6';
import {mountRoom} from './new-home.js?v=27';
import {initAudioUI,startSound} from './audio.js';
import {move} from './animation.js';
const root=document.querySelector('#scene-root'),frame=document.querySelector('#app');
let unmount=()=>{};
const getJSON=async(path)=>{const r=await fetch(new URL(path,import.meta.url));if(!r.ok)throw new Error(`${path}: HTTP ${r.status}`);return r.json();};
async function init(){
 initAudioUI();
 initFlowerWhispers(root);
 // GSAP is optional progressive enhancement. CSS/Web Animations stay functional offline.
 const [hug,flowerList,todayLines]=await Promise.all([
  getJSON('../content/hug.json?v=2'),getJSON('../content/flowers.json'),getJSON('../content/today.json').catch(error=>{console.warn('Optional daily notes are unavailable:',error.message);return [];})]);
 const visits=beginVisit();const previousVisit=store.get('lastVisit');
 const catalogue={hug,flowerList,todayLines};
 function transition(type,render){unmount();frame.dataset.scene=type;root.innerHTML='';render();}
 function sceneHug(revisit=false){transition('hug',()=>{unmount=mountHug(root,hug,revisit?()=>sceneRoom(store.get('flowers',[])):sceneFlowers,{revisit});});}
 function sceneFlowers(){transition('flowers',()=>{unmount=mountFlowers(root,flowerList,(chosen,arrivalNote)=>{
  store.set('flowers',chosen);store.set('completed',true);sceneRoom(chosen,arrivalNote);
 },()=>{const previous=store.get('flowers',[]);if(Array.isArray(previous)&&previous.length===7)sceneRoom(previous)});});}
 function sceneRoom(chosen,arrivalNote=''){
  transition('room',()=>{unmount=mountRoom(root,{flowers:{today:todayLines},chosen,lastVisit:previousVisit,visits,onReplay:()=>sceneHug(true),onNewBouquet:sceneFlowers});});
  if(arrivalNote){
   const room=root.querySelector('.cinematic-room')||root.querySelector('.scene')||root;
   const note=document.createElement('aside');
   note.className='bouquet-home-note';
   note.setAttribute('role','status');
   note.setAttribute('aria-label','Your flowers are home');
   const words=document.createElement('p');
   words.className='bouquet-home-note-text';
   words.textContent=arrivalNote;
   const close=document.createElement('button');
   close.type='button';
   close.className='bouquet-home-note-close';
   close.textContent='×';
   close.setAttribute('aria-label','Close flower note');
   close.addEventListener('click',()=>note.remove());
   note.append(words,close);
   room.append(note);
  }
  store.set('lastVisit',Date.now());
 }
 // The MAHA signature is a proper Home control, even while a portal is open.
 // If the welcome flowers have not been picked, the room remains explorable
 // with an empty vase; she can still build a bouquet whenever she likes.
 document.querySelector('#brand-home')?.addEventListener('click',event=>{
  event.preventDefault();
  const inRoom=frame.dataset.scene==='room';
  const portalOpen=Boolean(frame.querySelector('#portal-screen:not([hidden])'));
  if(inRoom&&!portalOpen){
   frame.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());
   root.querySelector('.room-heading')?.scrollIntoView({block:'start',behavior:'auto'});
   return;
  }
  const saved=store.get('flowers',[]);
  sceneRoom(Array.isArray(saved)?saved:[]);
 });
 // Keep existing local bouquets intact after the removed mislabelled bloom.
 const storedFlowers=store.get('flowers',[]);
 const flowers=Array.isArray(storedFlowers)?storedFlowers.map(id=>id==='marigold'?'frangipani':id):storedFlowers;
 if(Array.isArray(storedFlowers)&&flowers.some((id,i)=>id!==storedFlowers[i]))store.set('flowers',flowers);
 const valid=Array.isArray(flowers)&&flowers.length===7&&flowers.every(id=>flowerList.some(f=>f.id===id));
 if(store.get('completed')&&valid){sceneRoom(flowers);}else{sceneHug();}
 // User gesture only: never start audio from page load, visibility or SW.
 document.addEventListener('pointerdown',event=>{if(event.isTrusted)startSound();},{once:true,passive:true});
 // The private Codespaces/localhost preview must not precache 130+ files
 // or revalidate every script and stylesheet through its service worker.
 if(false && 'serviceWorker' in navigator && location.protocol.startsWith('http') && !window.__MAHA_PRIVATE_PREVIEW__){
   const registerOfflineShell=()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(error=>{
     console.warn('MAHA offline shell is unavailable:',error?.message||error);
   });
   // Initialization may finish AFTER window.load, especially on very fast pages.
   if(document.readyState==='complete')registerOfflineShell();
   else window.addEventListener('load',registerOfflineShell,{once:true});
 }
}
function start(){
 init().catch(err=>{
 console.error('MAHA could not initialize:',err);
 frame.dataset.scene='error';root.innerHTML=`<section class="scene" style="padding:25%;text-align:center"><h1 style="font:32px Georgia">Oops, a page went missing.</h1><p style="line-height:1.5">Open this site from GitHub Pages, Cloudflare Pages, or a local HTTP server. It won’t run directly from a file.</p><button class="button button-primary" onclick="location.reload()">Try again</button></section>`;
 });
}

async function welcome(){
 if(store.get('welcomeAnswered')===true||store.get('completed')===true){start();return;}
 frame.dataset.scene='welcome';
 const fallback={"heading":"Ahem. Who's there? ♡","description":"This little door has been waiting for someone. Behind it? A few things I made, a few things I couldn't help writing… and possibly a boy who's a little too excited.","nameLabel":"Tell me who's at the door","button":"Knock, knock ♡","success":"Habibiii! There you are. I was trying to act normal about this. Come in, Maha jiii. ♡","wrongHint":"Oho, a mystery visitor? I was expecting someone I call by a very special name. Try again? ♡"};
 // Fetch the greeting content before rendering so the Studio can edit all
 // visible copy without touching the accepted nicknames or login behaviour.
 let words=fallback;
 try{const content=await getJSON('../content/welcome.json?v=5');words={...fallback,...content};}
 catch(error){console.warn('Using built-in welcome copy:',error?.message||error);}
 // Every value is inserted as text, never interpreted as HTML.
 const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 root.innerHTML=`<section class="maha-welcome" aria-labelledby="welcome-title">
  <div class="welcome-atmosphere" aria-hidden="true"><span class="welcome-star welcome-star-one">✳</span><span class="welcome-star welcome-star-two">✦</span><span class="welcome-star welcome-star-three">✳</span></div>
  <div class="welcome-stage">
   <div class="welcome-door-scene" aria-hidden="true">
    <span class="welcome-door-arch"><span class="welcome-door"><span class="welcome-door-flower">✿</span><span class="welcome-door-knob"></span><span class="welcome-door-bottom">a little world inside</span></span></span>
    <span class="welcome-door-mat">MADE WITH ♡</span>
   </div>
   <form class="maha-welcome-card">
    <p class="welcome-eyebrow">A LITTLE SURPRISE, FOR ONE VERY SPECIAL GIRL</p>
    <h1 id="welcome-title">${safe(words.heading)}</h1>
    <p class="welcome-description">${safe(words.description)}</p>
    <label for="welcome-name">${safe(words.nameLabel)}</label>
    <input id="welcome-name" type="text" autocomplete="off" autocapitalize="words" spellcheck="false" maxlength="40" placeholder="Your name, please…" required aria-describedby="welcome-reply">
    <button class="button button-primary" type="submit"><span class="welcome-button-icon" aria-hidden="true">✳</span> ${safe(words.button)}</button>
    <p id="welcome-reply" role="status" aria-live="polite"></p>
    <p class="welcome-footnote">One little knock, then the adventure begins.</p>
   </form>
  </div>
 </section>`;
 const form=root.querySelector('form'),input=form.querySelector('input'),reply=form.querySelector('[role="status"]');
 const heading=root.querySelector('#welcome-title'),description=root.querySelector('.welcome-description');
 const label=form.querySelector('label[for="welcome-name"]'),submit=form.querySelector('button[type="submit"]');
 const footnote=form.querySelector('.welcome-footnote');
 let checkingMaha=false;
 const openDoor=()=>{
  store.set('welcomeAnswered',true);
  submit.disabled=true;input.disabled=true;
  reply.textContent=words.success;
  root.querySelector('.maha-welcome')?.classList.add('is-opening');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.setTimeout(start,reduced?150:1150);
 };
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const answer=input.value.trim().toLowerCase().replace(/[\s.♡♥!]+/g,'');
  if(/^habibi+$/.test(answer)){openDoor();return;}
  if(answer==='maha'&&!checkingMaha){
   checkingMaha=true;
   heading.textContent=words.mahaChallengeHeading||'Maha, you say? Hmm… ♡';
   description.textContent=words.mahaChallengeDescription||"That's exactly what someone pretending to be Maha would say. One more tiny question.";
   label.textContent=words.mahaChallengeLabel||"What does this boy call you when he's being extra affectionate?";
   submit.lastChild.textContent=' '+(words.mahaChallengeButton||'Okay, now open up ♡');
   footnote.textContent=words.mahaChallengeFootnote||'The door is very dramatic. The boy behind it is worse.';
   input.value='';input.placeholder='Your secret nickname…';
   reply.textContent='';
   root.querySelector('.maha-welcome')?.classList.add('is-checking');
   input.focus();return;
  }
  if(answer==='maha'&&checkingMaha){
   reply.textContent=words.mahaChallengeWrong||'Almost! Try the nickname I always use for you. ♡';
  }else{
   reply.textContent=checkingMaha?(words.mahaChallengeWrong||words.wrongHint):words.wrongHint;
  }
  input.focus();input.select();
 });

}
welcome();
