/** The Post Office: paper envelopes, data-driven letters, and device-only keepsakes. */
import {store} from './store.js';
import {soundEffect,startSound} from './audio.js';
import {unlockStatus,unlocks,newlyUnlocked,quietLetterState,kuwaitDay,occasionVisible} from './letter-unlocks.js';
import {calendarShelf,postboxCalendarHighlight,seasonalGreeting} from './postroom-calendar.js';
import {MOOD_CHOICES,letterForMood} from './letter-moods.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const byId=(letters,id)=>letters.find(l=>l.id===id);
const niceDate=value=>{try{return new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kuwait'}).format(new Date(`${value}T12:00:00Z`));}catch{return value||'';}};
function quietVariant(letters,config,now){
 const quiet=quietLetterState(config.quietLetterDate,now);
 return letters.filter(l=>l.section!=='quiet'||quiet.visible).map(l=>l.section==='quiet'?{...l,section:quiet.section}:l);
}
function paragraphs(lines){return (Array.isArray(lines)?lines:[lines]).map(s=>`<p>${esc(s)}</p>`).join('');}
function bookmark(state,id){return Array.isArray(state)&&state.includes(id);}
function renderAvatar(){return `<span class="sender-avatar" aria-hidden="true"><svg viewBox="0 0 42 42"><circle cx="21" cy="21" r="20" fill="#f0d4a8" stroke="#b97d5b"/><path d="M9 28Q13 20 18 25M24 25Q30 21 34 29" fill="none" stroke="#754c3c" stroke-width="1.8"/><path d="M13 16q2-3 6 0m6 0q2-3 5 0" stroke="#754c3c" stroke-width="2" fill="none"/><path d="M17 24q4 5 9-1" fill="none" stroke="#a9644e" stroke-width="2"/><path d="M6 11q8-15 25-6M10 5q15-6 26 6" fill="none" stroke="#7e8b67" stroke-width="2.4" stroke-linecap="round"/></svg></span>`;}
function envelopeIcon(sealed){return `<span class="mail-envelope ${sealed?'with-seal':''}" aria-hidden="true"><span class="mail-flap"></span><span class="mail-insert"></span><span class="mail-front"></span>${sealed?'<span class="mail-wax">✶</span>':''}</span>`;}
const moodNames={prayer:'A prayer',tired:'Running on empty','miss-home':'Missing home','great-news':'Something wonderful','nervous':'A big day ahead','cant-sleep':'Wide awake',overthinking:'Too many thoughts',laugh:'Need a laugh',stuck:'Feeling stuck','finished-big':'You did the thing',raining:'Rainy day','change-scene':'A different view','first-vlog':'Your first vlog','forgot-yourself':'A little unsure'};
/* Letters have three distinct moods so the postbox feels curated,
   with the quieter pages kept separate from the playful ones. */
const personalLetters=['when-missing-me','when-angry-with-me','when-dont-like-me','when-best-friend','when-tell-me','when-pickup-lines','when-what-i-meant'];
const playfulLetters=new Set(['hello-from-here','five-visits','when-great-news','when-laugh','when-pickup-lines','when-finished-big','when-first-vlog','when-birthday']);
const quietLetters=new Set(['when-prayer',...personalLetters,'handwritten-thirty','when-tired','when-miss-home','when-nervous','when-cant-sleep','when-overthinking','when-stuck','when-forgot-yourself','for-a-big-day']);
const letterVoice=l=>playfulLetters.has(l.id)?'smile':quietLetters.has(l.id)?'soft':'wander';

export function mountLetters(host,{visits=1,lastVisit=null,onPlay=()=>{},onKeep=()=>{},onExit=()=>{}}={}){
 let disposed=false,activeTab=store.get('lettersTab','inbox'),current=null,page=0,asText=false,zoom=1,letters=[],config={senderName:'Your friend',senderEmail:null,quietLetterDate:null};
 const tabScroll={inbox:0,openWhen:0,specialDays:0,keepsakes:0};
 if(!['inbox','openWhen','specialDays','keepsakes'].includes(activeTab))activeTab='inbox';
 const asState=()=>({visits,firstVisitAt:store.get('firstVisitAt',null),games:store.get('gameCompletions',{})});
 const now=()=>new Date();
 let dateTimer;
 function watchCalendar(){
  clearTimeout(dateTimer);
  if(activeTab!=='specialDays'||disposed)return;
  // Kuwait is UTC+3 year round. Renew an open shelf just after local midnight.
  const day=86400000;
  dateTimer=setTimeout(()=>{
   if(!disposed&&!current&&activeTab==='specialDays'){
    tabScroll.specialDays=host.querySelector('#mail-scroll')?.scrollTop||0;
    renderList();
   }
  },day-(Date.now()+3*3600000)%day+50);
 }
 host.innerHTML=`<div class="mail-loading" role="status">Sorting very important stationery…</div>`;
 const list=()=>quietVariant(letters,config,now());
 const allKept=()=>store.get('keptLetters',[]);
 // Only a page index is stored, never copied text. It remains private here.
 const keptLines=()=>{const value=store.get('keptLetterLines',{});return value&&typeof value==='object'&&!Array.isArray(value)?value:{};};
 // Old saves stored one numeric index. New saves can hold several little letters.
 const pinPages=(pins,id)=>{
  const value=pins[id];
  return (Array.isArray(value)?value:[value]).filter(v=>Number.isInteger(v)&&v>=0&&v<7);
 };
 const writePinPages=(pins,id,indices)=>{
  const unique=[...new Set(indices)].sort((a,b)=>a-b);
  if(!unique.length)delete pins[id];
  else pins[id]=unique.length===1?unique[0]:unique;
 };
 const isPinned=(letter,index,pins=keptLines())=>pinPages(pins,letter.id).some(saved=>letter.section==='occasion'||saved===index);
 const pinnedSnippets=()=>{
  const pins=keptLines();
  return list().flatMap(l=>{
   const indices=pinPages(pins,l.id).map(index=>l.section==='occasion'?0:index);
   return [...new Set(indices)].filter(index=>index<(l.pages?.length||0)).map(index=>({
    letter:l,page:index,quote:l.pages[index].slice(0,200)+(l.pages[index].length>200?'…':'')
   }));
  });
 };

 function postIcon(kind){
  const d={
   letters:'M4 7.5 12 12l8-4.5M4 7.5 12 13l8-5.5M5 6h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Z',
   when:'M12 2.8v2.2m0 14v2.2M2.8 12H5m14 0h2.2M5.4 5.4 7 7m10 10 1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6M12 8.5v4.1l2.5 1.5M12 8a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z',
   saved:'M6.5 4h11v16l-5.5-3.6L6.5 20V4',
   day:'M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z M8 13h3m3 0h2m-8 4h3'
  }[kind]||'';
  return `<svg class="postroom-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
 }
 function courier(){
  return `<span class="post-courier" aria-hidden="true"><img src="./assets/letters/maha-pigeon.webp" alt="" width="1312" height="432"><video muted playsinline preload="none" tabindex="-1" aria-hidden="true"></video></span>`;
 }
 function deliver(){
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(reduced.matches)return;
  const small=window.matchMedia('(max-width:759px)').matches;
  const video=host.querySelector(small?'.postroom-pocket-scene video':'.postroom-side-art video');
  if(!video||!video.canPlayType('video/webm; codecs="vp9"'))return;
  // WebKit can decode VP9 without preserving its alpha channel. Use the illustrated frame sequence there.
  if(/AppleWebKit/.test(navigator.userAgent)&&!/(Chrome|Chromium)\//.test(navigator.userAgent))return;
  video.muted=true;
  const minimumFlightMs=10000;
  let flightStartedAt=0;
  const rest=()=>video.parentElement?.classList.remove('in-flight');
  video.addEventListener('playing',()=>{
   if(!flightStartedAt)flightStartedAt=performance.now();
   video.parentElement?.classList.add('in-flight');
  });
  video.addEventListener('error',rest);
  video.addEventListener('ended',()=>{
   if(performance.now()-flightStartedAt>=minimumFlightMs||reduced.matches||!video.isConnected){rest();return;}
   video.play().catch(rest);
  });
  video.src='./assets/letters/maha-pigeon.webm';
  video.playbackRate=.86;
  video.play().catch(rest);
 }
 function header(){
  return `<header class="mail-heading"><div class="mail-postmark"><span class="postroom-mark" aria-hidden="true">✳</span> THINGS I WANTED TO TELL YOU</div>
   <div class="mail-header-row">
    <span class="postroom-pocket-scene" aria-hidden="true">${courier()}</span>
    <div class="postroom-title-copy"><h1>Maha, <em>you’ve got post.</em></h1><p>Some things are easier to say when I imagine you sitting across from me.</p></div>
    <img class="love-stamp" alt="To Maha, with love" src="./assets/letters/maha-seal.webp" width="412" height="412">
   </div></header>`;
 }
 function tabs(){
  const saved=list().filter(l=>bookmark(allKept(),l.id)).length;
  const options=[['inbox','Letters',null,'letters'],['openWhen','Open when…',null,'when'],['specialDays','Special days',null,'day'],['keepsakes','Saved',null,'saved']];
  return `<nav class="mail-tabs" aria-label="Choose a letter shelf">${options.map(([id,label,count,icon])=>`<button type="button" data-tab="${id}" ${activeTab===id?'aria-current="page"':''} aria-label="${esc(label)}${count===null?'':', '+count}">${postIcon(icon)}<span class="postroom-tab-name">${label}</span>${count===null?'':`<span class="postroom-tab-count" aria-hidden="true">${count}</span>`}</button>`).join('')}</nav>`;
 }
 function itemMarkup(l){
  const state=asState(),read=store.get('readLetter:'+l.id,false)&&(!['christmas','newyear'].includes(l.occasion)||store.get('lastGreeting:'+l.id,null)===seasonalGreeting(l,now())?.date),isKept=bookmark(allKept(),l.id);const status=(l.section==='occasion'&&(isKept||Object.hasOwn(keptLines(),l.id)))?{open:true,label:'Ready to open'}:unlockStatus(l.unlock,state,now()),open=status.open;
  const number=String(Math.max(1,list().findIndex(x=>x.id===l.id)+1)).padStart(2,'0');
  const label=open?(read?'Read':'New'):'Sealed';const volume=l.section==='occasion'?'FOR THIS DAY':'FROM ME TO YOU';
  const mood=l.section==='openWhen'?moodNames[l.id.replace('when-','')]:null;
  return `<button class="mail-row postroom-letter ${open?'is-available':'is-sealed'} ${read?'is-read':''}" data-letter-voice="${letterVoice(l)}" data-open-letter="${esc(l.id)}" type="button" aria-label="${esc(l.title)}. ${open?(read?'Already read':'Ready to open'):status.label}">
    <span class="postroom-letter-index" aria-hidden="true">NO. ${number}</span>
    ${envelopeIcon(!open)}
    <span class="mail-row-words"><span class="mail-sender">${l.section==='occasion'?'A SMALL WISH FOR THE DAY':personalLetters.includes(l.id)?'BETWEEN YOU AND ME':mood?'FOR A DAY LIKE THIS':'A LITTLE NOTE, JUST FOR YOU'} · ${volume}</span>
      <strong class="mail-subject">${esc(l.title)}</strong><span class="mail-preview">${esc(l.preview||'A little note, just for you.')}</span>
      <span class="mail-status ${open?read?'status-read':'status-new':'status-locked'}">${open?(read?'Opened before':'<i class="marigold-dot"></i> Ready to open'):'<span aria-hidden="true">✳</span> '+esc(status.label)}</span>
    </span><span class="mail-row-edge" aria-hidden="true">${isKept?'SAVED':'↗'}</span>
  </button>`;
 }
 function awayShelf(){
  const unlocked=newlyUnlocked(list(),asState(),lastVisit,now());
  const gone=lastVisit&&now().getTime()-Number(lastVisit)>=30*86400000;
  if(!gone)return '';
  const line=unlocked.length?`These seals broke while you were away: ${unlocked.map(x=>x.title).join(' · ')}`:'The envelopes waited. No new seals yet, but the kettle is on.';
  return `<aside class="away-shelf" aria-label="While you were away"><span class="away-shelf-icon" aria-hidden="true">✉</span><div><strong>While you were away…</strong><p>${esc(line)}</p></div></aside>`;
 }

 function inbox(){
  const items=list().filter(l=>l.section==='inbox');
  return `<section class="mail-inbox-list" aria-label="Letters waiting for Maha">${awayShelf()}<div class="mail-section-caption"><div><span class="postroom-section-kicker">THE LETTER SHELF / 01</span><h2>A little post, <em>just for you.</em></h2><p>Silly stories, ordinary days, and a few things I never want you to forget.</p></div><span class="postroom-section-count">${items.length} letters</span></div><div class="postroom-letter-grid">${items.map(itemMarkup).join('')}</div></section>`;
 }
 function specialDays(){
  const notes=list().filter(l=>l.section==='occasion');
  const date=now(),events=calendarShelf(notes,date),next=postboxCalendarHighlight(notes,date);
  const spotlight=next?`<aside class="postroom-date-spotlight ${next.ready?'is-ready':'is-waiting'}" aria-label="A date worth remembering">
    <span class="postroom-spotlight-seal" aria-hidden="true"><i>✳</i><small>${esc(next.when)}</small></span>
    <div class="postroom-spotlight-words"><span class="postroom-section-kicker">KUWAIT TIME</span><h3>${esc(next.title)}</h3><p>${esc(next.description)}</p></div>
    ${next.ready?`<div class="occasion-actions">${next.choices.map(c=>`<button type="button" data-open-occasion="${esc(c.id)}">Open ${esc(c.name)} ↗</button>`).join('')}</div>`:`<span class="postroom-spotlight-wait">✉ Sealed for ${esc(next.when)}</span>`}
   </aside>`:'';
  return `<section class="mail-inbox-list postroom-special-days" aria-label="Letters for special days">
   <div class="mail-section-caption"><div><span class="postroom-section-kicker">SPECIAL DAYS</span><h2>Days worth <em>remembering.</em></h2><p>Birthdays, celebrations, and quiet blessings. Each letter opens on its day, in Kuwait time.</p></div></div>
   ${spotlight}<div class="postroom-special-date-grid">
   ${events.map(({letter:l,name,when,date:opening})=>`<div class="postroom-special-wrap ${occasionVisible(l.unlock,date)?'is-near':''}" data-occasion="${esc(l.occasion)}">
    <span class="postroom-special-date">${esc(name)} · ${esc(when)}${opening?' '+esc(opening.slice(0,4)):''}</span>${itemMarkup(l)}</div>`).join('')}
   </div></section>`;
 }
 function openWhen(){
  const items=list().filter(l=>l.section==='openWhen');
  // Personal letters are opened deliberately and stay outside the mood picker.
  const shelves=[
   {name:'When the day feels heavy',hint:'Come sit down, Habibiii. Nothing to prove and nothing to finish.',ids:['when-tired','when-miss-home','when-prayer','when-nervous','when-cant-sleep','when-overthinking','when-stuck','when-forgot-yourself']},
   {name:"When you've got a story",hint:'Good news, ridiculous moments, rainy afternoons—I want every detail.',ids:['when-great-news','when-finished-big','when-raining','when-change-scene','when-first-vlog','when-laugh']},
   {name:'When you think of me',hint:'When you miss me, when you are upset with me, or when you simply wonder what is in my heart. These letters are always your choice.',ids:personalLetters}
  ];
  const used=new Set(shelves.flatMap(s=>s.ids));
  shelves[0].ids.push(...items.filter(l=>!used.has(l.id)).map(l=>l.id));
  const section=(name,hint,group)=>`<section class="when-shelf" aria-label="${esc(name)}"><div class="when-shelf-heading"><div><h3>${esc(name)}</h3><p>${esc(hint)}</p></div><span class="when-shelf-flourish" aria-hidden="true">✳</span></div><div class="when-bundle">${group.map((l,i)=>`<div class="when-clip"><span class="when-symbol" aria-hidden="true">${String(i+1).padStart(2,'0')}</span>${itemMarkup(l)}</div>`).join('')}</div></section>`;
  return `<section class="when-collection" aria-label="Letters for different moments"><div class="mail-section-caption"><div><span class="postroom-section-kicker">OPEN WHEN…</span><h2>Whatever kind of <em>day it is.</em></h2><p>Some days need a laugh. Some days need quiet. Choose your kind of company.</p></div></div><div class="postroom-surprise"><span><b>What kind of day is it, Habibiii?</b> Choose a feeling and I'll find you a letter. The personal ones are yours to open deliberately.</span><button type="button" data-pick-letter>Pick one for me ✳</button></div>${shelves.map(s=>section(s.name,s.hint,s.ids.map(id=>items.find(l=>l.id===id)).filter(Boolean))).join('')}<p class="mail-draft-note">These are yours to open whenever you like.</p></section>`;
 }
 function keepsakes(){
  const selected=list().filter(l=>bookmark(allKept(),l.id));
  const pinned=pinnedSnippets();
  const savedLines=pinned.length?`<section class="postroom-kept-lines" aria-label="Favourite passages"><div class="postroom-shelf-intro"><span class="postroom-section-kicker">THE LITTLE LINES YOU KEPT</span><h3>Some words <em>are nice to find again.</em></h3><p>The little letters you chose. Saved privately on this device.</p></div><div class="postroom-kept-line-grid">${pinned.map(({letter,page,quote})=>`<article class="postroom-kept-line" data-pinned-letter="${esc(letter.id)}"><span class="postroom-kept-source">${esc(letter.title)} · LETTER ${page+1}</span><blockquote>${esc(quote)}</blockquote><div class="postroom-kept-actions"><button type="button" data-open-pinned="${esc(letter.id)}" data-open-pinned-index="${page}">Read this letter ↗</button><button type="button" data-remove-pinned="${esc(letter.id)}" data-remove-pinned-index="${page}" aria-label="Remove this saved little letter from ${esc(letter.title)}">Remove</button></div></article>`).join('')}</div></section>`:'';
  return `<section class="mail-keepsakes" aria-label="Your saved letters"><div class="mail-section-caption"><div><span class="postroom-section-kicker">SAVED FOR LATER</span><h2>The ones <em>you kept.</em></h2><p>Saved here on this device, for another day.</p></div><span class="postroom-section-count">${selected.length} letters · ${pinned.length} passages</span></div>
   <div class="postroom-letter-grid">${selected.length?selected.map(itemMarkup).join(''):pinned.length?'<div class="mail-keepsake-empty"><span aria-hidden="true">✳</span><h3>Whole letters can live here, too.</h3><p>Open any letter and tap Save whenever one feels worth keeping.</p></div>':'<div class="mail-keepsake-empty"><span aria-hidden="true">✳</span><h3>A little space for your favourites.</h3><p>When a letter feels worth keeping, open it and tap Save. It will be here.</p></div>'}</div>${savedLines}
   <div class="future-note"><span class="future-note-pin" aria-hidden="true">✳</span><span class="postroom-section-kicker">ONE FROM YOU, TO YOU</span><h2>A note for another day</h2><p>Write anything you want future Maha to remember. Only this device keeps it.</p><label class="sr-only" for="future-note-text">A private note to future Maha</label><textarea id="future-note-text" rows="4" placeholder="Dear future Maha, remember…">${esc(store.get('futureNote',''))}</textarea><span class="future-save-indicator" role="status">Automatically saved on this device</span></div></section>`;
 }
 // Hide unfinished email settings; enable the button only when there is a real address.
 function footer(){
  const active=Boolean(config.senderEmail&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.senderEmail));
  return active?`<div class="mail-footer"><button type="button" class="mail-writeback" data-writeback>✍ Write back ↗</button></div>`:'';
 }

 function renderList(){
  current=null;
  const savedPosition=tabScroll[activeTab]||0;
  host.innerHTML=`<div class="letterbox-app postroom" data-shelf="${activeTab}">
   <aside class="postroom-side" aria-hidden="true"><div class="postroom-side-top"><span class="postroom-side-num">A LITTLE ESCAPE</span><span class="postroom-side-spark">✳</span></div><div class="postroom-side-art"><span class="postroom-side-halo"></span>${courier()}</div><div class="postroom-side-bottom"><span class="postroom-side-title">A small pile of<br><i>things I wanted to tell you.</i></span><p>For chai days, tired days, big laughs, tiny wins, and the ordinary things I didn’t want to forget.</p><span class="postroom-side-rule"></span><span class="postroom-side-foot">TO MAHA</span></div></aside>
   <section class="postroom-library" aria-label="Maha's letters">${header()}${tabs()}<div class="mail-scroll" id="mail-scroll">${activeTab==='inbox'?inbox():activeTab==='openWhen'?openWhen():activeTab==='specialDays'?specialDays():keepsakes()}</div>${footer()}</section>
  </div>`;
  bindList();
  watchCalendar();
  deliver();
  const scroll=host.querySelector('#mail-scroll');if(scroll)scroll.scrollTop=savedPosition;
 }
 function openPersonalCaution(trigger){
  // No personal letter opens until she explicitly chooses it. Nothing is remembered.
  if(current||disposed)return;
  const modal=document.createElement('dialog');
  modal.className='postroom-mood-dialog';
  modal.setAttribute('aria-labelledby','postroom-personal-title');
  modal.setAttribute('aria-describedby','postroom-personal-description');
  modal.innerHTML=`<div class="postroom-mood-inner">
   <div class="postroom-mood-top"><span class="postroom-section-kicker">A TINY HEADS-UP FROM THIS BOY</span><button type="button" data-close-personal aria-label="Close this note">×</button></div>
   <h2 id="postroom-personal-title">Habibiii, one second. ♡</h2>
   <p id="postroom-personal-description">You've found the slightly-too-personal corner. You know this boy: sometimes the heart starts talking and forgets where the full stop goes. Some letters are sweet, some are silly, and a few might bring up feelings you weren't expecting.</p>
   <p>Not in the mood for all that? Fair enough, Maha jiii! There are plenty of other letters waiting with laughs, encouragement, little celebrations, and reminders of how proud I am of you.</p>
   <p>No test, no hidden question, no need to read a single word here. Pick what feels good for you today. Even if that means closing this and going somewhere happier, that's a perfectly lovely choice.</p>
   <div class="postroom-personal-actions"><button type="button" data-close-personal>Maybe another time ♡</button><button type="button" data-continue-personal>Okay, show me the letter</button></div>
  </div>`;
  host.append(modal);
  modal.addEventListener('close',()=>{modal.remove();if(trigger.isConnected)trigger.focus({preventScroll:true});},{once:true});
  modal.querySelectorAll('[data-close-personal]').forEach(button=>button.addEventListener('click',()=>modal.close()));
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
  modal.querySelector('[data-continue-personal]').addEventListener('click',()=>{
   modal.close();
   if(!disposed&&trigger.isConnected)openEnvelope(trigger.dataset.openLetter,trigger);
  });
  modal.showModal();
  modal.querySelector('.postroom-personal-actions [data-close-personal]')?.focus({preventScroll:true});
 }
 function openMoodPicker(trigger){
  // She chooses the feeling herself. The answer is neither predicted nor saved.
  const modal=document.createElement('dialog');
  modal.className='postroom-mood-dialog';
  modal.setAttribute('aria-labelledby','postroom-mood-title');
  modal.setAttribute('aria-describedby','postroom-mood-description');
  modal.innerHTML=`<div class="postroom-mood-inner">
    <div class="postroom-mood-top"><span class="postroom-section-kicker">A LITTLE LETTER, CHOSEN BY YOU</span><button type="button" data-close-moods aria-label="Close mood choices">×</button></div>
    <h2 id="postroom-mood-title">How is your day feeling, Habibiii?</h2>
    <p id="postroom-mood-description">Pick whichever comes closest. You don't have to explain anything to me, or to this little postbox.</p>
    <div class="postroom-mood-choices">${MOOD_CHOICES.map(m=>`<button type="button" data-choose-mood="${esc(m.id)}"><span class="postroom-mood-symbol" aria-hidden="true">${esc(m.symbol)}</span><span class="postroom-mood-words"><strong>${esc(m.label)}</strong><small>${esc(m.hint)}</small></span></button>`).join('')}</div>
    <p class="postroom-mood-footer">Not in the mood to choose? Close this and open any envelope yourself. ♡</p>
   </div>`;
  host.append(modal);
  modal.addEventListener('close',()=>{modal.remove();if(trigger.isConnected)trigger.focus({preventScroll:true});},{once:true});
  modal.querySelector('[data-close-moods]').addEventListener('click',()=>modal.close());
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close();});
  modal.querySelectorAll('[data-choose-mood]').forEach(button=>button.addEventListener('click',()=>{
   const picked=letterForMood(button.dataset.chooseMood,list());
   modal.close();
   if(!picked)return;
   // Explicit, one-to-one mapping: rough days can never become celebration notes.
   host.querySelector('[data-open-letter="'+picked.id+'"]')?.click();
  }));
  modal.showModal();
  modal.querySelector('[data-choose-mood]')?.focus({preventScroll:true});
 }
 function bindList(){
  host.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.tab===activeTab)return;tabScroll[activeTab]=host.querySelector('#mail-scroll')?.scrollTop||0;activeTab=b.dataset.tab;store.set('lettersTab',activeTab);soundEffect('paper');renderList();}));
  host.querySelectorAll('[data-open-letter]').forEach(b=>b.addEventListener('click',()=>{if(personalLetters.includes(b.dataset.openLetter))openPersonalCaution(b);else openEnvelope(b.dataset.openLetter,b);}));
  host.querySelector('[data-pick-letter]')?.addEventListener('click',e=>openMoodPicker(e.currentTarget));
  host.querySelectorAll('[data-open-occasion]').forEach(b=>b.addEventListener('click',e=>{
   host.querySelector('[data-open-letter="'+e.currentTarget.dataset.openOccasion+'"]')?.click();
  }));
  host.querySelectorAll('[data-open-pinned]').forEach(button=>button.addEventListener('click',()=>{
   const id=button.dataset.openPinned,where=Number(button.dataset.openPinnedIndex);
   if(Number.isInteger(where)&&where>=0)store.set('letterPage:'+id,where);
   openEnvelope(id,button);
  }));
  host.querySelectorAll('[data-remove-pinned]').forEach(button=>button.addEventListener('click',()=>{
   const pins={...keptLines()},id=button.dataset.removePinned,selected=Number(button.dataset.removePinnedIndex);
   const letter=byId(list(),id);
   const remaining=pinPages(pins,id).filter(index=>(letter?.section==='occasion'?0:index)!==selected);
   writePinPages(pins,id,remaining);store.set('keptLetterLines',pins);
   soundEffect('paper');renderList();
  }));
  host.querySelector('[data-go-play]')?.addEventListener('click',onPlay);
  host.querySelector('[data-writeback]')?.addEventListener('click',writeBack);
  host.querySelector('#future-note-text')?.addEventListener('input',e=>{store.set('futureNote',e.currentTarget.value);});
 }
 function writeBack(){
  if(!config.senderEmail||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.senderEmail)){
   const note=host.querySelector('.mail-footer span');if(note)note.textContent='Add senderEmail in content/config.json first.';return;
  }
  const subject=encodeURIComponent(config.writeBackSubject||'A little letter back from Maha');
  window.location.href=`mailto:${encodeURIComponent(config.senderEmail)}?subject=${subject}`;
 }
 async function openEnvelope(id,button){
  const original=byId(list(),id);if(!original)return;
  const greeting=seasonalGreeting(original,now());
  const l=greeting?{...original,...greeting}:original;
  const status=(l.section==='occasion'&&(bookmark(allKept(),l.id)||Object.hasOwn(keptLines(),l.id)))?{open:true}:unlockStatus(l.unlock,asState(),now());
  if(!status.open){
   button.classList.remove('mail-shake');void button.offsetWidth;button.classList.add('mail-shake');
   const el=button.querySelector('.mail-status');if(el)el.setAttribute('aria-live','polite');soundEffect('undo');return;
  }
  if(current||disposed)return;
  tabScroll[activeTab]=host.querySelector('#mail-scroll')?.scrollTop||0;
  if(greeting&&store.get('lastGreeting:'+id,null)!==greeting.date){
   if(!button.hasAttribute('data-open-pinned'))store.set('letterPage:'+id,0);
   store.set('lastGreeting:'+id,greeting.date);
  }
  current=l;page=Math.max(0,Math.min((l.kind==='handwritten'?(l.images?.length||1):(l.pages?.length||1))-1,Number(store.get('letterPage:'+l.id,0))||0));asText=false;zoom=1;store.set('readLetter:'+l.id,true);soundEffect('paper');
  button.classList.add('mail-opening');
  await new Promise(r=>setTimeout(r,window.matchMedia('(prefers-reduced-motion: reduce)').matches?65:590));
  if(disposed||current!==l)return;renderReader();
 }
 function totalPages(){return current?.kind==='handwritten'?(asText?(current.transcriptionPages?.length||1):(current.images?.length||1)):(current?.pages?.length||1);}
 function handwrittenPage(){
  const src=current.images?.[page];
  return `<div class="handwritten-sheet"><div class="handwritten-controls"><button type="button" data-toggle-transcript aria-pressed="${asText}">${asText?'View handwriting':'Read as text'}</button><span>${asText?'Typed transcription':'Pinch or double tap to zoom'}</span></div>
    ${asText?`<div class="handwritten-transcript letter-verse">${paragraphs([current.transcriptionPages?.[page]||'[ADD YOUR TRANSCRIPTION HERE.]'])}</div>`:`<div class="handwriting-viewport" id="handwriting-viewport"><img src="${esc(src||'')}" alt="Handwritten page ${page+1}: ${esc(current.title)}" loading="lazy" decoding="async" class="handwriting-image"/><div class="handwriting-fallback" hidden>Paper page not found. Put the scan in <code>assets/letters/</code>, or choose Read as text.</div></div><div class="handwriting-zoom"><button data-zoom-out type="button" aria-label="Zoom out">−</button><button data-zoom-reset type="button" aria-label="Reset zoom">Reset</button><button data-zoom-in type="button" aria-label="Zoom in">+</button></div>`}
   </div>`;
 }
 function readerPage(){return current.kind==='handwritten'?handwrittenPage():`<article class="letter-verse">${paragraphs([current.pages?.[page]||''])}</article>`;}
 function notePicker(){
  if(current.kind==='handwritten'||totalPages()<=1)return '';
  return `<section class="reader-note-picker" aria-label="Choose an individual letter"><p>PICK A PAGE · STAY A WHILE</p><nav aria-label="Choose a complete little letter">${current.pages.map((_,i)=>`<button type="button" data-select-note="${i}" aria-current="${i===page?'true':'false'}" aria-label="Letter ${i+1}: ${esc(current.noteTitles?.[i]||'A little note')}"><span>${String(i+1).padStart(2,'0')}</span><small>${esc(current.noteTitles?.[i]||'A little note')}</small></button>`).join('')}</nav></section>`;
 }
 function readerFoot(){if(totalPages()===1)return `<div class="reader-pagination reader-one-letter"><span>One complete little letter, just for today. ♡</span></div>`;const last=page===totalPages()-1;return `<div class="reader-pagination"><button data-prev-page type="button" ${page===0?'disabled':''} aria-label="Previous little letter">← Another letter</button><span class="reader-page-index">${page+1} of ${totalPages()}</span><button data-next-page type="button" ${last?'disabled':''} aria-label="Next little letter">Another letter →</button></div>`;}
 function readerProgress(){if(totalPages()===1)return '';return `<div class="reader-progress" role="progressbar" aria-label="Selected little letter" aria-valuemin="1" aria-valuemax="${totalPages()}" aria-valuenow="${page+1}"><span class="reader-progress-label">LETTER ${String(page+1).padStart(2,'0')} / ${String(totalPages()).padStart(2,'0')}</span><span class="reader-progress-bars" aria-hidden="true">${Array.from({length:totalPages()},(_,i)=>`<i class="${i===page?'is-read':''}"></i>`).join('')}</span></div>`;}

 function renderReader(){
  if(!current)return;
  const kept=bookmark(allKept(),current.id),last=page===totalPages()-1,notePostscript=current.notePostscripts?.[page]||current.ps;
  const savedLabel=totalPages()>1?(kept?'Envelope saved':'Save envelope'):(kept?'Saved':'Save letter');
  // Every reveal stays local and resets on page turn.
  const missSecret=current.id==='when-missing-me'?(last?current.secret:current.pageSecrets?.[page]):null;
  host.innerHTML=`<div class="letter-reader postroom-reader" data-letter-id="${esc(current.id)}" data-letter-voice="${letterVoice(current)}" data-first-page="${page===0}" data-last-page="${last}">
   <div class="reader-navigation"><button type="button" data-back-letters aria-label="Back to letters" title="Back to letters"><span aria-hidden="true">←</span></button><span class="reader-privacy">A NOTE, ONLY FOR MAHA <span aria-hidden="true">✳</span></span></div>
   <div class="postroom-reader-stage"><div class="postroom-paper-shadow" aria-hidden="true"></div>
   <div class="reader-paper" tabindex="0" aria-label="Letter paper. Use left and right arrow keys to choose another little letter."><span class="reader-tape" aria-hidden="true"></span><span class="reader-wax-stamp" aria-hidden="true">M</span>
    <div class="reader-intro"><span class="reader-dateline">${current.date?esc(niceDate(current.date))+' · ':''}${totalPages()>1?'A NOTE, FOR YOU':'A SPECIAL DAY WISH FOR MAHA'}</span><h1>${esc(current.title)}</h1>${totalPages()>1?`<h2 class="reader-note-title">${esc(current.noteTitles?.[page]||`Little letter ${page+1}`)}</h2>`:''}<p class="reader-deck">${esc(current.preview||'A little note from me to you.')}</p>${current.draft?'<span class="reader-draft">A LETTER STILL BEING WRITTEN</span>':''}</div>
    ${notePicker()}${readerProgress()}<div class="reader-page" id="reader-page" aria-live="polite" aria-label="${totalPages()>1?'Complete little letter '+(page+1)+' of '+totalPages():'A complete special-day letter'}">${readerPage()}</div>
    ${missSecret?`<section class="reader-miss-secret" aria-label="P.S. secret note for page ${page+1}, only if you want one">
      <span class="reader-miss-seal" aria-hidden="true">♡</span>
      <span class="reader-miss-kicker">P.S. · JUST BETWEEN US</span>
      <p class="reader-miss-prompt">${esc(missSecret.prompt)}</p>
      <div class="reader-miss-actions">
       <button type="button" data-miss-choice="yes" aria-pressed="false" aria-controls="reader-miss-reveal">${esc(missSecret.yesLabel)}</button>
       <button type="button" data-miss-choice="curious" aria-pressed="false" aria-controls="reader-miss-reveal">${esc(missSecret.curiousLabel)}</button>
      </div>
      <div class="reader-miss-reveal" id="reader-miss-reveal" role="status" aria-live="polite" hidden></div>
     </section>`:''}
    ${current.kind!=='handwritten'?(last&&current.malayalam?`<p class="reader-malayalam">${esc(current.malayalam)}</p>`:'')+(notePostscript?`<p class="reader-postscript"><strong>P.S.</strong> ${esc(notePostscript)}</p>`:''):''}
    ${current.kind==='handwritten'?'':`<div class="reader-little-line"><span>Keep this little letter for another day.</span><button type="button" data-keep-line aria-pressed="${isPinned(current,page)}">${isPinned(current,page)?'✳ Saved to your shelf':'♡ Keep this letter'}</button></div>`}
    <div class="postroom-reader-signoff" aria-hidden="true"><span>✳</span> ${last?'WITH A LITTLE SMILE, FOR MAHA':'A COMPLETE LITTLE LETTER, FOR MAHA'}</div>
   </div></div>
   <div class="reader-bottom">${readerFoot()}<button class="reader-heart ${kept?'is-kept':''}" data-keep-letter type="button" aria-pressed="${kept}"><span class="postroom-bookmark-icon" aria-hidden="true">${postIcon('saved')}</span><span class="postroom-save-label">${savedLabel}</span></button></div>
  </div>`;
  bindReader(missSecret);
 }
 function bindReader(missSecret){
  // This answer stays entirely on the page; it is never inferred, tracked or saved.
  host.querySelectorAll('[data-miss-choice]').forEach(button=>button.addEventListener('click',()=>{
   const selected=button.dataset.missChoice;
   const words=selected==='yes'?missSecret?.yesLines:missSecret?.curiousLines;
   const area=host.querySelector('.reader-miss-reveal');
   if(!area||!Array.isArray(words))return;
   area.replaceChildren(...words.map(line=>{
    const p=document.createElement('p');p.textContent=line;return p;
   }));
   area.hidden=false;
   host.querySelectorAll('[data-miss-choice]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   soundEffect('paper');
  }));
  host.querySelector('[data-back-letters]')?.addEventListener('click',()=>{if(current)store.set('letterPage:'+current.id,page);soundEffect('paper');renderList();});
  host.querySelector('[data-keep-letter]')?.addEventListener('click',()=>{
   const kept=allKept();const next=kept.includes(current.id)?kept.filter(x=>x!==current.id):[...kept,current.id];store.set('keptLetters',next);store.set('keptLetter',next.length>0);onKeep();soundEffect('pick');
   const b=host.querySelector('[data-keep-letter]');b.classList.toggle('is-kept',next.includes(current.id));b.setAttribute('aria-pressed',String(next.includes(current.id)));const label=b.querySelector('.postroom-save-label');if(label)label.textContent=totalPages()>1?(next.includes(current.id)?'Envelope saved':'Save envelope'):(next.includes(current.id)?'Saved':'Save letter');
  });
  host.querySelector('[data-keep-line]')?.addEventListener('click',e=>{
   const pins={...keptLines()},selected=pinPages(pins,current.id),already=isPinned(current,page,pins);
   const next=already?selected.filter(index=>current.section==='occasion'?false:index!==page):[...selected,page];
   writePinPages(pins,current.id,next);
   store.set('keptLetterLines',pins);
   const marked=!already,b=e.currentTarget;
   b.setAttribute('aria-pressed',String(marked));
   b.textContent=marked?'✳ Saved to your shelf':'♡ Keep this letter';
   soundEffect(marked?'pick':'paper');
  });
  host.querySelectorAll('[data-select-note]').forEach(button=>button.addEventListener('click',()=>{const selected=Number(button.dataset.selectNote);if(!Number.isInteger(selected)||selected<0||selected>=totalPages()||selected===page)return;page=selected;store.set('letterPage:'+current.id,page);soundEffect('paper');renderReader();}));
  host.querySelector('[data-prev-page]')?.addEventListener('click',()=>pageTurn(-1));
  host.querySelector('[data-next-page]')?.addEventListener('click',()=>pageTurn(1));
  // Horizontal swipes turn the pages; vertical reading scroll is untouched.
  const paper=host.querySelector('.reader-paper');let swipeX=null,swipeY=null;
  // Arrow keys turn a focused letter page. Reading, scrolling and all
  // other controls work normally, and no global listeners are left behind.
  paper?.addEventListener('keydown',e=>{
   if(e.target!==paper||e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.key==='ArrowRight'&&page<totalPages()-1){e.preventDefault();pageTurn(1);}
   if(e.key==='ArrowLeft'&&page>0){e.preventDefault();pageTurn(-1);}
  });
  paper?.addEventListener('touchstart',e=>{if(e.touches.length!==1){swipeX=swipeY=null;return;}swipeX=e.touches[0].clientX;swipeY=e.touches[0].clientY;},{passive:true});
  paper?.addEventListener('touchend',e=>{if(swipeX===null||!e.changedTouches.length)return;
   const dx=e.changedTouches[0].clientX-swipeX,dy=e.changedTouches[0].clientY-swipeY;swipeX=swipeY=null;
   if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.35)pageTurn(dx<0?1:-1);
  },{passive:true});
  host.querySelector('[data-toggle-transcript]')?.addEventListener('click',()=>{asText=!asText;page=0;zoom=1;renderReader();});
  const image=host.querySelector('.handwriting-image'),viewport=host.querySelector('.handwriting-viewport');
  image?.addEventListener('error',()=>{image.hidden=true;const fallback=host.querySelector('.handwriting-fallback');if(fallback)fallback.hidden=false;});
  const applyZoom=()=>{if(image)image.style.transform=`scale(${zoom})`;};
  host.querySelector('[data-zoom-in]')?.addEventListener('click',()=>{zoom=Math.min(4,zoom+.5);applyZoom();});
  host.querySelector('[data-zoom-out]')?.addEventListener('click',()=>{zoom=Math.max(1,zoom-.5);applyZoom();});
  host.querySelector('[data-zoom-reset]')?.addEventListener('click',()=>{zoom=1;applyZoom();});
  image?.addEventListener('dblclick',()=>{zoom=zoom===1?2:1;applyZoom();});
  if(viewport){let distance=0,initialZoom=1;const measure=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
   viewport.addEventListener('touchstart',e=>{if(e.touches.length===2){distance=measure(e.touches);initialZoom=zoom;}},{passive:true});
   viewport.addEventListener('touchmove',e=>{if(e.touches.length===2&&distance){e.preventDefault();zoom=Math.max(1,Math.min(4,initialZoom*measure(e.touches)/distance));applyZoom();}},{passive:false});
   viewport.addEventListener('touchend',e=>{if(e.touches.length<2)distance=0;},{passive:true});
  }
 }
 function pageTurn(direction){if(!current)return;const next=page+direction;if(next<0||next>=totalPages())return;soundEffect('paper');const turn=host.querySelector('.reader-paper');turn?.classList.add(direction>0?'page-turn-forward':'page-turn-back');setTimeout(()=>{if(disposed||!current)return;page=next;store.set('letterPage:'+current.id,page);renderReader();},window.matchMedia('(prefers-reduced-motion: reduce)').matches?20:185);}
 // Only the letters file is essential; a missing optional config must not block the postbox.
 const loadMail=async()=>{
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),14000);
  try {
   const response=await fetch(new URL('../content/letters.json?v=19',import.meta.url),{cache:'no-store',signal:controller.signal});
   if(!response.ok)throw new Error('Letters file returned HTTP '+response.status);
   const payload=await response.json();
   if(!Array.isArray(payload?.letters)||!payload.letters.length)throw new Error('Letters file has no envelopes');
   letters=payload.letters;
   // The birthday envelope stays the same; only its message changes each July 7.
   // Keep the original letter if the optional 70-year collection cannot load.
   try{
    const birthdayResponse=await fetch(new URL('../content/birthday-70-years.json?v=1',import.meta.url),{cache:'no-store',signal:controller.signal});
    if(birthdayResponse.ok){
     const collection=await birthdayResponse.json();
     const year=Number(kuwaitDay(new Date()).slice(0,4));
     const annual=Array.isArray(collection.letters)?collection.letters.find(entry=>entry.year===year):null;
     const envelope=letters.find(letter=>letter.id==='when-birthday');
     if(envelope&&typeof annual?.text==='string'&&annual.text.length>100){
      envelope.pages=[annual.text];
      envelope.noteTitles=[annual.title];
      envelope.preview='A new birthday letter, written just for this July 7. ♡';
     }
    }
   }catch(error){if(error?.name!=='AbortError')console.warn('Using original birthday letter',error);}

  } finally {clearTimeout(timeout);}
  try {
   const response=await fetch(new URL('../content/config.json',import.meta.url),{cache:'no-store'});
   if(response.ok)config={...config,...await response.json()};
  } catch(error){console.warn('Optional postbox settings unavailable',error);}
  if(disposed)return;
  renderList();
 };
 const showMailError=error=>{
  if(disposed)return;
  console.error('Post office loading error',error);
  host.innerHTML='<section class="mail-loading" role="alert" style="padding:28px 22px;line-height:1.5"><h2 style="margin:0 0 10px;font:28px Georgia,serif">The letters are still here, Magaa.</h2><p style="margin:0 0 15px">They did not open properly this time. Check your connection and try once more.</p><button type="button" class="button button-primary" data-retry-letters>Try opening letters</button><p style="font-size:12px;opacity:.7;margin:12px 0 0" id="mail-error-code"></p></section>';
  host.querySelector('#mail-error-code').textContent=error?.message||'Unexpected loading error';
  host.querySelector('[data-retry-letters]')?.addEventListener('click',()=>{
   host.innerHTML='<div class="mail-loading" role="status">Opening your letters…</div>';
   loadMail().catch(showMailError);
  });
 };
 loadMail().catch(showMailError);
 return ()=>{disposed=true;clearTimeout(dateTimer);};
}
