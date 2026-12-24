import {mountExploreTrail} from './explore-trail.js';
import {store} from './store.js';
import {kuwaitParts} from './time.js';
import {noteForReturn,dailyPeriod} from './daily-notes.js';
import {specialRoomDay,specialRoomImage} from './special-days.js';
import {copyForRoom,sceneMoment,LIGHT_CHOICES,automaticLight} from './room-moments.js';
import {makePortalSystem} from './portal.js?v=11';
import {mountAtelierLife} from './atelier-life.js';
import {mountCinematicHome} from './cinematic-home.js';
import {mountPocketPeek} from './pocket-peek.js';
import {mountOriginalRoomArt} from './original-room-art.js';
import {mountLivingRoomPhoto} from './room-photo-stage.js';
import {physicalObjectMarkup,bouquetObjectMarkup} from './physical-room-objects.js';
import {mountMemoryTools} from './memory.js';
import {mountKitchen} from './kitchen-corner.js';
// Short welcome lines adapted from the existing letters, not generic slogans.
const welcomeWhispers=[
 'A little corner as comfortable as this one. ♡',
 'Somewhere you can wander in without explanation. ♡',
 'A little laugh, and lots of affection. ♡',
 'I hope there was one little thing worth keeping. ♡',
 'You deserve a quiet five minutes, Habibiii. ♡',
 'A little beauty, just where you might find it. ♡',
 'You can come and go, Magaa. The welcome stays. ♡',
 'A warm cup, a soft corner, and no rush. ♡'
];
const welcomeWhisper=(visits,date)=>welcomeWhispers[(Math.max(1,Number(visits)||1)+Number(kuwaitParts(date).date.replaceAll('-','')))%welcomeWhispers.length];
// Living welcome: rotate independently of visits, including on phones.
// Each greeting has a distinct, deliberately paired follow-up.
const welcomeMoments={
 "morning": [
  [
   "Morning, Habibiii. Finally awake?",
   "I nearly asked the sun to come back later. Madam has her own timings, apparently."
  ],
  [
   "Mahaa ji, good morning.",
   "Did you sleep well, or did you negotiate with your alarm again?"
  ],
  [
   "Hey, Magaa. Come here a second.",
   "Before the day starts asking things of you, how are you doing?"
  ],
  [
   "Good morning, Doctor.",
   "Today's first appointment: you, a cup of chai, and absolutely no paperwork."
  ],
  [
   "Oh, look who decided to join the morning!",
   "I told the flowers to behave. They've been showing off ever since."
  ],
  [
   "Morning, Maha.",
   "I hope you woke up feeling lighter. And if not, we can start slowly."
  ],
  [
   "Habibiii, I've got a serious question.",
   "Breakfast first, or are we pretending coffee counts as a complete plan?"
  ],
  [
   "Hey, sleepyhead.",
   "I kept the nicest bit of sunshine for you. Don't ask how I managed that."
  ],
  [
   "Magaa, you know what?",
   "I like these ordinary mornings. Especially the part where you turn up."
  ],
  [
   "Good morning, you.",
   "No grand plans from me. Tell me what kind of day you want and we'll start there."
  ]
 ],
 "afternoon": [
  [
   "Ah, there you are, Magaa.",
   "Come sit. Tell me everything, or tell me absolutely nothing. Both are fine."
  ],
  [
   "Habibiii, have you eaten?",
   "Yes, I'm asking. And yes, I'll ask again if you dodge the question."
  ],
  [
   "Doctor, quick check-up.",
   "Have you smiled today? No? Right, I'll have to be extra ridiculous."
  ],
  [
   "Maha, how's the day treating you?",
   "Should I be nice to it, or do we have complaints to file?"
  ],
  [
   "Mahaa ji, permission to interrupt?",
   "Just checking whether you've remembered to take a break."
  ],
  [
   "Hey, you made it back.",
   "I was saving a silly story for you. It has absolutely no useful ending."
  ],
  [
   "Magaa, important afternoon business.",
   "Tea, music, or a five-minute escape? You get the deciding vote."
  ],
  [
   "Habibiii, don't give me that look.",
   "I know you have things to do. I'm only stealing one tiny smile."
  ],
  [
   "Hello, Maha.",
   "If today has been a lot, you don't have to make it sound easier here."
  ],
  [
   "Oi, busy person.",
   "The world can borrow you again in a minute. I want to hear how you're doing."
  ]
 ],
 "dusk": [
  [
   "Hey, Maha. You're back.",
   "Come see the sky. It's being dramatic again, and I need your opinion."
  ],
  [
   "Evening, Habibiii.",
   "How was your day? Start with the funniest part. Or the annoying part. I'm listening."
  ],
  [
   "Magaa, look at the time.",
   "Even the sun has clocked out. You're allowed to stop being productive too."
  ],
  [
   "Mahaa ji, welcome home.",
   "I left the lights warm. It just felt nicer that way."
  ],
  [
   "There you are, Doctor.",
   "Long day? I'll make the imaginary chai. You handle the storytelling."
  ],
  [
   "Hey, you.",
   "No need to be cheerful for me. Just come in as you are."
  ],
  [
   "Habibiii, quick question.",
   "Do we put on music, or do we sit and judge the sunset like experts?"
  ],
  [
   "Maha, I saved you this moment.",
   "Nothing extraordinary. Just a quiet evening I thought you'd like."
  ],
  [
   "Magaa, the cushions missed you.",
   "I told them not to be dramatic. They clearly didn't listen."
  ],
  [
   "Oh, good. You're here.",
   "Now this evening feels a little more like itself. What shall we do?"
  ]
 ],
 "night": [
  [
   "Still awake, Habibiii?",
   "I was going to tell you to sleep, but look who's talking."
  ],
  [
   "Good night, Mahaa ji.",
   "Whatever today was, you've done enough for one day. Come rest."
  ],
  [
   "Magaa, one last question.",
   "Did anything make you laugh today? I want to hear about it."
  ],
  [
   "Hey, Maha.",
   "If your mind is still busy, you can leave some of those thoughts here for a while."
  ],
  [
   "Doctor, your night shift is cancelled.",
   "Official orders: get comfortable and stop arguing with your pillow."
  ],
  [
   "Habibiii, don't stay up too late.",
   "And before you say anything, yes, I know I'm being annoying."
  ],
  [
   "Maha, look outside.",
   "The whole world seems quieter now. We don't have to fill the silence."
  ],
  [
   "Hey, night owl.",
   "Want one more song before bed? I'll pretend this is the last one."
  ],
  [
   "Magaa, come in.",
   "You don't owe this room a good mood. I just like having you here."
  ],
  [
   "Good night, you.",
   "Sleep when you're ready. This place will still be here tomorrow."
  ]
 ]
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const worlds=[['story','Kuwait'],['kerala','Kerala'],['bengaluru','Bangalore']];
const objects=[['letters','Letters','A little post for any day'],['music','Habibii FM','Find your frequency'],['movies','Cinema','One seat. All yours.'],['travel','Travel','Where shall we go?'],['games','Arcade','Highly unserious business'],['garden','Word garden','Let a thought grow'],['rest','Rest','No plans required']];
export function mountRoom(root,{chosen,visits,lastVisit,onReplay,onNewBouquet,flowers}){
 let specialDay=specialRoomDay(),lastKuwaitDate=kuwaitParts().date;
 let theme=specialDay?'special':store.get('roomTheme','story');
 if(theme!=='special'&&!worlds.some(w=>w[0]===theme)){theme=theme==='monsoon'?'kerala':'story';store.set('roomTheme',theme)}
 if(theme==='special'&&!specialDay)theme='story';
 const context=copyForRoom(visits);
 let currentNote=noteForReturn(flowers?.today);
 let noteSlot=kuwaitParts().date+':'+dailyPeriod(kuwaitParts().hour);
 const todayNote=()=>{
  const parts=kuwaitParts(),slot=parts.date+':'+dailyPeriod(parts.hour);
  if(slot!==noteSlot){noteSlot=slot;currentNote=noteForReturn(flowers?.today);}
  return currentNote;
 };
 let light=store.get('roomLight','auto');if(!LIGHT_CHOICES.some(x=>x.id===light))light='auto';
 const effectiveLight=()=>light==='auto'?automaticLight(kuwaitParts().hour):light;
 const flowerWhispers=['A few flowers, just because.','A little colour for today.','Some days simply need flowers.','No occasion necessary.','A fresh bunch, a fresh little moment.'];
 const flowerWhisper=flowerWhispers[(Math.max(1,visits)-1)%flowerWhispers.length];
 root.innerHTML=`<section class="scene room-scene new-home remembering-home atelier-home cinematic-room" data-theme="${theme}" data-light="${effectiveLight()}" aria-label="Maha’s home"><div class="home-shell"><header class="room-heading simple-welcome"><div><h1 id="room-welcome">${esc(context.heading)}</h1><p class="room-welcome-whisper" id="room-welcome-copy">${esc(welcomeWhisper(visits))}</p></div></header>
 <div class="room-top-controls" role="group" aria-label="Room atmosphere"><button id="theme-trigger" type="button" aria-haspopup="dialog" aria-label="Choose a room scene" title="Scenes"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="8.5" cy="9" r="1.5"/><path d="m5.5 17 5-5 3.2 3.1 2.8-2.6 3 3.5"/></svg></button><button id="room-light-trigger" type="button" aria-haspopup="dialog" aria-label="Adjust room lighting" title="Lighting"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 18h6m-5 3h4M8.1 14.9A6.5 6.5 0 1 1 15.9 15c-.9.7-1.4 1.7-1.5 2.4h-4.8c-.1-.8-.6-1.7-1.5-2.5Z"/><path d="M12 2v1M3.4 11H2M22 11h-1.4M5.1 4.5l1 1M18.9 4.5l-1 1"/></svg></button></div>
 <div class="inhabited-room"><div id="home-art" hidden aria-hidden="true"></div><div class="cinematic-photo" aria-hidden="true"></div><div class="cinematic-lens" aria-hidden="true"></div><div class="cinematic-grain" aria-hidden="true"></div><button type="button" id="room-window" class="window-whisper" aria-label="Change the view through the window" title="Try the window"><span>↺ the sky</span></button><nav class="room-pan-controls" aria-label="Explore the room"><button type="button" id="room-pan-left" aria-label="Look left">←</button><span id="room-pan-caption" aria-live="polite">SWIPE TO EXPLORE</span><button type="button" id="room-pan-right" aria-label="Look right">→</button></nav><span class="room-address">MAHA’S PLACE · <span id="clock-value">${kuwaitParts().clock}</span> KUWAIT TIME · <span id="room-scene-label">KUWAIT</span></span>
 ${objects.map(([id,name,sub])=>`<button type="button" class="room-object living-object object-${id}" data-place="${id}" data-door="${id}" aria-label="${name}: ${sub}"><span class="object-drawing">${physicalObjectMarkup(id)}</span><span class="object-label">${name} <i>↗</i></span></button>`).join('')}
 <button id="room-bouquet" class="table-bouquet" aria-label="Change your seven flowers">${bouquetObjectMarkup(chosen)}<span>${esc(flowerWhisper)}</span></button><div id="room-traces" class="room-traces" aria-live="polite"></div><span class="atelier-inscription" aria-hidden="true">Small things, kept close.</span><div class="cinematic-note" aria-live="polite"><b id="room-aside-label">A LITTLE NOTE FOR THIS HOUR</b><span id="room-aside-copy">${esc(context.aside)}</span></div><div class="cinematic-discovery" aria-hidden="true">TAP WHAT YOU SEE<br>THIS ROOM HAS STORIES</div><span class="cinematic-issue" aria-hidden="true">A little place. Always here.</span></div>
 <div class="room-dock"><span class="room-invitation">A little escape. Pick anything.</span><button type="button" id="take-me-anywhere" class="serendipity">Pick for me ✦</button><button id="revisit-hug" type="button" aria-label="Open your letter and virtual hug again">A little hug ♡</button><button id="home-menu-trigger" aria-haspopup="dialog">Explore ☰</button></div></div><dialog id="home-menu" class="home-picker home-menu"><form method="dialog"><button class="picker-close" aria-label="Close home menu">✕</button></form><span class="room-eyebrow">MAKE YOURSELF AT HOME</span><h2>Where would you like to go?</h2><nav class="room-shortcuts" aria-label="Explore Maha’s home">${objects.map(([id,name])=>`<button data-visit="${id}">${name} ↗</button>`).join('')}</nav>
 <section class="room-margin"><span class="room-eyebrow">HOW SHALL WE SPEND A MOMENT?</span><div class="mood-actions"><button data-mood="games" data-line="No talent required. A little silliness will do.">Make me smile</button><button data-mood="rest" data-line="You can put everything down for a minute.">A softer moment</button><button data-mood="travel" data-line="A small detour? No packing required.">Somewhere else</button></div><p id="mood-line" role="status">No right order. No catching up. This place is yours.</p></section>
 <footer class="room-footer"><p>Same little home.<br><em>Whatever kind of day.</em></p><div><button id="little-wall-trigger" type="button">Memory Wall ✧</button><button id="little-escapes-trigger" type="button">Little escapes ☾</button><button id="little-jar-trigger" type="button">The Little Jar ♡</button><button id="memory-trigger">Your keepsakes & backups ↗</button><button id="replay-opening">Replay the beginning ↶</button><small>Saved on this browser. No account, no sending.</small></div></footer></dialog>
 <dialog id="room-light-overlay" class="home-picker room-light-picker"><form method="dialog"><button class="picker-close" aria-label="Close lighting menu">✕</button></form><span class="room-eyebrow">SET THE FEELING</span><h2>How should the light fall?</h2><div class="room-light-options" role="group" aria-label="Room lighting">${LIGHT_CHOICES.map(x=>`<button type="button" data-light-option="${x.id}" aria-pressed="${light===x.id}"><i aria-hidden="true"></i><strong>${x.name}</strong><small>${x.hint}</small></button>`).join('')}</div><p>These are lighting moods, not screen brightness controls.</p></dialog>
 <dialog id="home-world-overlay" class="home-picker"><form method="dialog"><button class="picker-close" aria-label="Close scenery selection">✕</button></form><span class="room-eyebrow">FAMILIAR THINGS. A DIFFERENT VIEW.</span><h2>Where are we today?</h2><div class="home-world-choices">${worlds.map(([id,name])=>`<button data-world="${id}" aria-pressed="${id===theme}"><span data-theme="${id}" class="theme-preview-art" aria-hidden="true"></span><strong>${name}</strong></button>`).join('')}<button type="button" data-world="special" aria-pressed="${theme==='special'}" ${specialDay?'':'disabled aria-disabled="true"'} style="${specialDay?'--special-day-photo:url(\''+specialRoomImage(specialDay)+'\')':''}"><span data-theme="special" class="theme-preview-art" aria-hidden="true"></span><strong>Special Day</strong><small>${specialDay?esc(specialDay.name):'Sealed until its day'}</small></button></div></dialog></section>`;
 const room=root.querySelector('.new-home');
 const menu=root.querySelector('#home-menu');root.querySelector('#home-menu-trigger').onclick=()=>menu.showModal();
 const jar=document.createElement('dialog');
 jar.className='home-picker little-jar-picker';
 jar.setAttribute('aria-labelledby','little-jar-title');
 jar.innerHTML='<form method="dialog"><button class="picker-close" aria-label="Close the Little Jar">✕</button></form><span class="room-eyebrow">A LITTLE GOOD FOR TODAY</span><h2 id="little-jar-title">The Little Jar</h2><div class="little-jar-art" aria-hidden="true"></div><p data-jar-note role="status">Something lovely is waiting inside.</p><div class="mood-actions"><button type="button" data-jar-pick>Pick a little note ♡</button></div><p>No occasion. No daily limit. Just a little joy.</p>';
 room.append(jar);
 const jarTrigger=root.querySelector('#little-jar-trigger');
 const jarNotes=["Ordinary days are beautiful too.","May your chai be perfect and your problems mildly inconvenient.","Buy yourself flowers. No occasion necessary.","Some days are for adventures. Some days are for blankets.","May you find people who make being yourself feel easy.","There are still so many beautiful places to discover.","Your happiness doesn't need an explanation.","Please eat something delicious today. Very serious instructions.","A little progress is still progress.","You can change your plans and your favourite ice cream.","May something unexpectedly lovely happen today.","The sofa officially approves of taking a break.","A cup of chai is a perfectly respectable plan.","May your next playlist have no skips.","A tiny adventure is still an adventure.","The best seat in the house is wherever you feel comfortable.","May your socks always find their partners.","There is no deadline for discovering something wonderful.","Take the scenic route when you can.","A good snack can improve a very ordinary afternoon.","Some flowers bloom late. They are still flowers.","May your next book be impossible to put down.","A quiet evening is a complete evening.","May the traffic lights be unusually cooperative.","If the day feels too loud, the imaginary kettle is quietly on.","A secret rule of this room: snacks are always welcome.","Your next favourite street may be one wrong turn away.","Some days you only want music and a window. Excellent choice.","Tiny joys do not need a reason.","May your next bus arrive before your playlist ends.","Not everything beautiful needs to be captured.","A little mess is proof that life happened.","The flowers have formed a committee. No minutes have been taken.","May your pillow be cool on both sides.","You are allowed to decline invitations from your own to-do list.","There is a postcard for the place you haven't found yet.","May your chai be strong and the queues weak.","Some days are a very good excuse for another book.","If the rain has an opinion, it can put it in writing.","Your own pace is a perfectly good pace.","The moon is spectacularly bad at keeping office hours.","A slow day is not a wasted day.","Please compliment a good cloud. They're working hard.","Your tiny wins deserve enormous hats.","The imaginary neighbour has left an extra biscuit.","A good playlist is cheaper than a plane ticket.","May you find a new favourite corner of your city.","A blanket is a valid weekend itinerary.","In this room, daydreaming counts as travel.","No one is checking attendance at the flower shop.","The stars have not read your calendar.","May your coffee be warm when you remember it.","A garden is just a collection of very patient friends.","You can be proud of things nobody saw.","Take the scenic route through an ordinary day.","A good laugh is a perfectly acceptable plot twist.","Your future favourite book is still waiting for you.","May the next difficult thing be unexpectedly manageable.","Somewhere, jasmine is preparing for evening.","The sofa recommends a five-minute rebellion.","There is beauty in having no plans.","Today's official activity: absolutely unofficial.","May the playlist shuffle treat you kindly.","The world can wait while you finish this chapter.","May every annoying notification arrive after your nap.","There are postcards you haven't written yet.","You have permission to change your mind.","The reading nook has no overdue fines.","May you notice a beautiful door on a boring street.","Some days are quiet. Quiet is a whole mood.","A plant somewhere thinks you're doing great.","Try being unreasonably pleased about a small thing.","May your toast land butter-side up.","A little curiosity is enough to open a door.","The imaginary cat has stolen the warmest chair.","Being silly is a respectable skill.","No trophies for finishing the day exhausted.","Your plans may change. Your worth doesn't.","May your snacks be perfectly timed.","Sometimes the right adventure is staying home.","A nice pen can make even a grocery list feel important.","The window says the sky is showing off again.","There's no need to make this moment productive.","May the next song surprise you pleasantly.","A cup of chaaya deserves a proper moment.","Someone has hidden a joke in the flower vase.","The passport does not expire in your imagination.","May the evening find you somewhere comfortable.","You don't have to earn a little delight.","The best story may be the one you haven't planned.","The lamp is doing its best work after sunset.","May your next wrong turn reveal something lovely.","A fresh page is an invitation, not an assignment.","Nothing urgent is happening in this imaginary room.","May your future self be glad you enjoyed this minute.","The garden is very impressed by your ability to do nothing.","You are allowed to be a work in progress and still take breaks.","It's okay to have a favourite ordinary Tuesday.","The little things count even when nobody counts them."];
 let remaining=[];
 jar.querySelector('[data-jar-pick]').onclick=()=>{if(!remaining.length)remaining=jarNotes.slice();const i=Math.floor(Math.random()*remaining.length);jar.querySelector('[data-jar-note]').textContent=remaining.splice(i,1)[0];};
 jarTrigger.onclick=()=>{menu.close();jar.showModal();};
 jar.addEventListener('close',()=>root.querySelector('#home-menu-trigger')?.focus());
 const makeExtra=(id,title,subtitle,markup)=>{
 const d=document.createElement('dialog');d.className='home-picker';d.setAttribute('aria-labelledby',id+'-title');
 d.classList.add(id+'-picker');d.innerHTML='<form method="dialog"><button class="picker-close" aria-label="Close">✕</button></form><span class="room-eyebrow">'+subtitle+'</span><h2 id="'+id+'-title">'+title+'</h2>'+markup;
 room.append(d);root.querySelector('#'+id+'-trigger').onclick=()=>{menu.close();d.showModal();};d.addEventListener('close',()=>root.querySelector('#home-menu-trigger')?.focus());return d;
 };
 const wall=makeExtra('little-wall','A wall of little things','YOUR OWN LITTLE COLLECTION','<p>Pin a tiny victory, a dream, a lovely thought or something worth remembering. No photographs needed.</p><form data-wall-form><label>A little memory <input name="memory" maxlength="160" required placeholder="Something worth keeping…" style="width:100%;font:inherit;padding:.6em"></label><label>Kind <select name="kind"><option>✿ Flower</option><option>✈ Dream</option><option>★ Little victory</option><option>☕ Ordinary joy</option></select></label><button type="submit">Pin it</button></form><p data-wall-status role="status"></p><div data-wall-list></div><p>Stored only in this browser; included in keepsake backups.</p>');
 let memories=store.get('littleWall',[]);if(!Array.isArray(memories))memories=[];memories=memories.filter(x=>x&&typeof x.text==='string'&&x.text.length<=160&&typeof x.kind==='string').slice(0,80);
 const wallStatus=wall.querySelector('[data-wall-status]');
 const saveWall=next=>{const ok=store.set('littleWall',next);memories=next;wallStatus.textContent=ok?'Your wall is updated.':'Browser storage unavailable; changes may not survive a reload.';renderWall();};
 const renderWall=()=>{const list=wall.querySelector('[data-wall-list]');list.replaceChildren();if(!memories.length){list.textContent='A lovely blank wall, waiting for your own little things.';return;}memories.forEach((m,i)=>{const item=document.createElement('article');item.className='little-wall-note';const label=document.createElement('small');label.textContent=m.kind;const p=document.createElement('p');p.textContent=m.text;const b=document.createElement('button');b.type='button';b.textContent='Unpin';b.setAttribute('aria-label','Unpin '+m.text);b.onclick=()=>saveWall(memories.filter((_,j)=>i!==j));item.append(label,p,b);list.append(item);});};
 wall.querySelector('[data-wall-form]').onsubmit=e=>{e.preventDefault();const data=new FormData(e.currentTarget),value=String(data.get('memory')||'').trim();if(!value)return;if(memories.length>=80){wallStatus.textContent='Your wall is full. Unpin something to make room.';return;}saveWall([...memories,{text:value,kind:String(data.get('kind'))}]);e.currentTarget.reset();};renderWall();
 const escapes=makeExtra('little-escapes','Somewhere quiet','THREE LITTLE DETOURS','<p class="little-escapes-lead">Three more corners of the same home. Nothing to unlock and nowhere to rush.</p><div class="mood-actions little-escape-tabs" role="group" aria-label="Choose a little escape"><button type="button" data-escape="roof" aria-pressed="true">Rooftop ☾</button><button type="button" data-escape="library" aria-pressed="false">Reading nook ▤</button><button type="button" data-escape="garden" aria-pressed="false">Midnight garden ✿</button></div><div class="little-escape-scene" data-escape-scene="roof" role="group" aria-label="Explore the photographed escape"><div data-escape-hotspots></div><div data-escape-art aria-hidden="true">☾ ✧ ⋆</div></div><small class="little-escape-clock">KUWAIT TIME · <span data-escape-clock></span> · FIND THE LITTLE GLIMMERS</small><h3 data-escape-title>Above the city</h3><p data-escape-copy role="status">The sky is wide. Nothing needs to happen for a while.</p><button type="button" data-escape-detail>Notice something small</button><p data-escape-extra role="status"></p>');
 const escapeScenes={
  roof:['☾ ✧ ⋆','Above the city','The sky is wide. Nothing needs to happen for a while.','A tiny star is doing its best impression of a diamond.'],
  library:['▤ ☕ ✧','The reading nook','A soft chair, a book and absolutely no reading targets.','A bookmark says: snacks count as a literary activity.'],
  garden:['✿ ☾ ❀','The midnight garden','The flowers are quiet company under the moon.','A little moth has appointed itself garden manager.']
 };
 const escapeTreasures={
  roof:[
   {name:'the city lights',x:81,y:33,note:'The city is busy. You are allowed to be wonderfully unbusy.'},
   {name:'the warm lantern',x:65,y:79,note:'This lantern has been promoted to Chief of Soft Evenings.'},
   {name:'the sofa',x:22,y:66,note:'An extremely important appointment with the most comfortable seat.'}
  ],
  library:[
   {name:'the bookshelf',x:72,y:19,note:'So many stories. Not a single reading deadline.'},
   {name:'the open book',x:46,y:83,note:'You can absolutely judge a book by how cosy the chair is.'},
   {name:'the cup of tea',x:14,y:77,note:'A tiny tea break counts as an accomplishment.'}
  ],
  garden:[
   {name:'the jasmine',x:20,y:28,note:'The flowers have decided that tonight is a good night.'},
   {name:'the garden path',x:48,y:76,note:'Every little path counts as an adventure.'},
   {name:'the garden bench',x:78,y:54,note:'A bench with zero questions and excellent listening skills.'}
  ]
 };
 let escapeScene='roof';
 const escapePhoto=escapes.querySelector('.little-escape-scene');
 const drawEscape=id=>{
  if(!escapeScenes[id])return;
  escapeScene=id;
  const [art,title,copy]=escapeScenes[id];
  escapePhoto.dataset.escapeScene=id;
  escapes.querySelector('[data-escape-art]').textContent=art;
  escapes.querySelector('[data-escape-title]').textContent=title;
  escapes.querySelector('[data-escape-copy]').textContent=copy;
  escapes.querySelector('[data-escape-extra]').textContent='';
  escapes.querySelector('[data-escape-clock]').textContent=kuwaitParts().clock;
  escapes.querySelectorAll('[data-escape]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.escape===id)));
  const spots=escapes.querySelector('[data-escape-hotspots]');spots.replaceChildren();
  for(const treasure of escapeTreasures[id]){
   const b=document.createElement('button');b.type='button';b.className='little-escape-hotspot';
   b.style.left=treasure.x+'%';b.style.top=treasure.y+'%';
   b.setAttribute('aria-label','Notice '+treasure.name);b.title=treasure.name;
   b.textContent='✦';
   b.onclick=()=>{b.classList.add('noticed');escapes.querySelector('[data-escape-extra]').textContent=treasure.note;};
   spots.append(b);
  }
 };
 escapes.querySelectorAll('[data-escape]').forEach(b=>b.onclick=()=>drawEscape(b.dataset.escape));
 escapes.querySelector('[data-escape-detail]').onclick=()=>{escapes.querySelector('[data-escape-extra]').textContent=escapeScenes[escapeScene][3];};
 drawEscape('roof');
 mountExploreTrail(root);
 const openFromMenu=(id,source,line)=>{menu.close();portal.open(id,root.querySelector('#home-menu-trigger'),line)};
 const refresh=()=>{const kept=store.get('keptLetters',[]),dreams=store.get('dreamPins',[]),wins=store.get('gameCompletions',{});
 const travelNote=room.querySelector('.object-travel .object-label small');
 if(travelNote)travelNote.textContent=store.get('postcardPinned')
   ? 'That postcard made it onto the wall. Open it again.'
   : 'Every postcard has somewhere to take you.';
root.querySelector('#room-traces').innerHTML=`${store.get('postcardPinned')?'<button class="trace-postcard" data-trace="travel">See the postcard you pinned ↗</button>':''}${Array.isArray(kept)&&kept.length?`<button class="trace-letter" data-trace="letters">${kept.length} kept ${kept.length===1?'letter':'letters'} ✉</button>`:''}${Array.isArray(dreams)&&dreams.length?`<button class="trace-tag" data-trace="travel">Next someday: ${esc(dreams.at(-1).name)}</button>`:''}${Object.values(wins||{}).some(Boolean)?'<button class="trace-star" data-trace="games" aria-label="Your arcade souvenir">✷</button>':''}`;root.querySelectorAll('[data-trace]').forEach(b=>b.onclick=()=>portal.open(b.dataset.trace,b));};
 const portal=makePortalSystem({room,frame:document.querySelector('#app'),visits,lastVisit,onReturn:refresh});refresh();
 root.querySelectorAll('[data-door]').forEach(b=>b.onclick=()=>portal.open(b.dataset.door,b));
 root.querySelector('#take-me-anywhere').onclick=()=>{
   // A meaningful suggestion for this hour rather than a random roulette.
   const p=copyForRoom(visits).period;
   const picks={morning:'garden',afternoon:'games',dusk:'music',night:'rest'};
   const id=picks[p]||'letters';
   const door=root.querySelector('[data-door="'+id+'"]');
   if(door)portal.open(id,door);
 };
 // A small tactile delight: the window changes its imaginary weather.
 // No geolocation, API, tracking or stored user data is involved.
 const skyModes=['natural','rain','night'];let skyIndex=0;
 const windowButton=root.querySelector('#room-window');
 windowButton.onclick=()=>{skyIndex=(skyIndex+1)%skyModes.length;room.dataset.sky=skyModes[skyIndex];windowButton.setAttribute('aria-label','Window view: '+skyModes[skyIndex]+'. Tap to change.');};
 root.querySelectorAll('[data-visit]').forEach(b=>b.onclick=()=>openFromMenu(b.dataset.visit,b));
 root.querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>{root.querySelector('#mood-line').textContent=b.dataset.line;openFromMenu(b.dataset.mood,b,b.dataset.line)});
 root.querySelector('#room-bouquet').onclick=onNewBouquet;root.querySelector('#replay-opening').onclick=()=>{menu.close();onReplay()};root.querySelector('#revisit-hug').onclick=onReplay;
 const lighting=root.querySelector('#room-light-overlay');
 const lightButton=root.querySelector('#room-light-trigger');
 lightButton.onclick=()=>lighting.showModal();
 const updateLight=()=>{room.dataset.light=effectiveLight();lightButton.setAttribute('aria-label','Room lighting: '+(LIGHT_CHOICES.find(x=>x.id===light)?.name||light)+'. Change lighting');root.querySelectorAll('[data-light-option]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.lightOption===light)));};
 root.querySelectorAll('[data-light-option]').forEach(b=>b.onclick=()=>{light=b.dataset.lightOption;store.set('roomLight',light);updateLight();lighting.close()});
 updateLight();
 let welcomePeriod=copyForRoom(visits).period;
 let welcomeDate=kuwaitParts().date;
 let welcomeIndex=0;
 const makeWelcomeOrder=()=>{
  const list=welcomeMoments[welcomePeriod];
  const day=Number(welcomeDate.replaceAll('-',''));
  const offset=(day+Math.max(1,visits))%list.length;
  // Step of 3 is coprime to ten: each message appears once per cycle.
  return list.map((_,i)=>list[(offset+i*3)%list.length]);
 };
 let welcomeSequence=makeWelcomeOrder();
 const paintWelcome=()=>{
  const [greeting,tagline]=welcomeSequence[welcomeIndex%welcomeSequence.length];
  const heading=root.querySelector('#room-welcome'),copy=root.querySelector('#room-welcome-copy');
  if(heading)heading.textContent=greeting;
  if(copy)copy.textContent=tagline;
 };
 paintWelcome();
 const welcomeTimer=setInterval(()=>{
  const nextPeriod=copyForRoom(visits).period;
  const nextDate=kuwaitParts().date;
  if(nextPeriod!==welcomePeriod||nextDate!==welcomeDate){
   welcomePeriod=nextPeriod;welcomeDate=nextDate;welcomeIndex=0;welcomeSequence=makeWelcomeOrder();
  }else welcomeIndex++;
  paintWelcome();
 },18000);
 const refreshMoments=()=>{
   const month=Number(kuwaitParts().date.slice(5,7));
   room.dataset.season=month>=6&&month<=9?'monsoon':month===12||month<=2?'winter':month<=5?'spring':'autumn';
   const now=copyForRoom(visits);
   const moment=sceneMoment(now.period,theme);
   root.querySelector('.room-invitation').textContent=moment.invitation;
   root.querySelector('.cinematic-issue').textContent=moment.placeLine;
   root.querySelector('#room-scene-label').textContent=theme==='special'?(specialDay?.name.toUpperCase()||'KUWAIT'):({story:'KUWAIT',kerala:'KERALA',bengaluru:'BENGALURU'})[theme]||'KUWAIT';
   if(now.period!==welcomePeriod){welcomePeriod=now.period;welcomeDate=kuwaitParts().date;welcomeIndex=0;welcomeSequence=makeWelcomeOrder();paintWelcome();}
   root.querySelector('#room-aside-copy').textContent=now.aside;
   if(light==='auto')updateLight();
 };
 refreshMoments();
 const picker=root.querySelector('#home-world-overlay');root.querySelector('#theme-trigger').onclick=()=>picker.showModal();
 root.querySelectorAll('[data-world]').forEach(b=>b.onclick=()=>{theme=b.dataset.world;if(theme==='special'&&!specialRoomDay())return;if(theme!=='special')store.set('roomTheme',theme);room.dataset.theme=theme;refreshMoments();/* Update in place without resetting the bouquet. */root.querySelectorAll('[data-world]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));picker.close()});
 // Group the scene and lighting controls beside Sound in the real header.
 const appHeader=document.querySelector(".app-header");
 const roomToolbar=room.querySelector(".room-top-controls");
 const soundButton=appHeader?.querySelector("#sound-toggle");
 if(appHeader&&roomToolbar&&soundButton)appHeader.insertBefore(roomToolbar,soundButton);
 const disposeKitchen=mountKitchen(root);const disposeLivingPhoto=mountLivingRoomPhoto(room,chosen);const disposeLife=mountAtelierLife(room);const disposeCinema=mountCinematicHome(room);const disposePeek=mountPocketPeek(room);const disposeOriginalArt=mountOriginalRoomArt(room);const disposeMemory=mountMemoryTools(root);const timer=setInterval(()=>{
 const currentDay=kuwaitParts().date;
 if(currentDay!==lastKuwaitDate){
  lastKuwaitDate=currentDay;const next=specialRoomDay();
  if(theme==='special'&&!next)theme=store.get('roomTheme','story');
  else if(next)theme='special';
  specialDay=next;
  room.dataset.theme=theme;
  const option=root.querySelector('[data-world="special"]');
  if(option){option.disabled=!next;option.setAttribute('aria-disabled',String(!next));
   option.style.setProperty('--special-day-photo',next?'url("'+specialRoomImage(next)+'")':'none');
   const label=option.querySelector('small');if(label)label.textContent=next?next.name:'Sealed until its day';
  }
  root.querySelectorAll('[data-world]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.world===theme)));
 }
 root.querySelector('#clock-value').textContent=kuwaitParts().clock;refreshMoments();
},60000);
 return ()=>{clearInterval(welcomeTimer);clearInterval(timer);roomToolbar?.remove();disposeLivingPhoto();disposeOriginalArt();disposePeek();disposeCinema();disposeLife();disposeMemory();disposeKitchen();portal.destroy()};
}
