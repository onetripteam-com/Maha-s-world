import {startSound,soundEffect} from './audio.js';
import {store} from './store.js';
import {hugMoment,deliveryReceipts} from './hug-moments.js';

/** An actual little ritual, not a forced sequence: always respects decline.
 * New arrivals get the first envelope; 'A little hug' offers a new playful
 * conversation each time without repeating the same three rejection lines.
 */
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const select=(root,selector)=>root.querySelector(selector);
export function mountHug(root,data,onDone,{revisit=false}={}){
 const previous=Number(store.get('hugVisits',0));
 const visit=Math.min(100000,Math.max(revisit?2:1,Math.max(0,Number.isFinite(previous)?Math.trunc(previous):0)+1));
 store.set('hugVisits',visit);
 const script=hugMoment(visit);
 if(script.first&&data&&typeof data==='object'){
  const opening=Array.isArray(data.opening)?data.opening:[];
  if(typeof opening[0]==='string'&&opening[0].trim())script.opening=opening[0].slice(0,500);
  if(typeof opening[1]==='string'&&opening[1].trim())script.second=opening[1].slice(0,500);
  if(typeof opening[2]==='string'&&opening[2].trim())script.third=opening[2].slice(0,500);
  if(typeof data.actionQuestion==='string'&&data.actionQuestion.trim())script.question=data.actionQuestion.slice(0,400);
  if(typeof data.yesButton==='string'&&data.yesButton.trim())script.yes=data.yesButton.slice(0,100);
  if(typeof data.yes==='string'&&data.yes.trim())script.accepted=data.yes.slice(0,500);
 }

 let disposed=false,finished=false,opened=revisit||visit>1,receiptIndex=0;
 const first=script.first&&!revisit;
 const responseButtons=script.refusals.map((label,index)=>`<button type="button" class="hug-decline" data-hug-no="${['no','never','not-at-all'][index]}">${escapeHTML(label)}</button>`).join('');
 const contents=first?`<details class="hug-delivery-inspection"><summary>What else came in the parcel? ✦</summary><ul>${script.contents.map(item=>'<li>'+escapeHTML(item)+'</li>').join('')}</ul><p class="hug-postnote">I hope you find a little thing that makes you smile. That's all. ♡</p></details>`:'';
 root.innerHTML=`<section class="scene new-hug" data-hug-visit="${visit}" aria-label="A small letter for Maha">
  <div class="hug-night-sky" aria-hidden="true"></div>
  <div class="hug-live-stars" aria-hidden="true"></div>
  <div class="hug-stage">
   <div class="hug-overline">${first?'A LITTLE LETTER · FOR HABIBIII':'ANOTHER LITTLE NOTE · JUST FOR YOU'}</div>
   <h1>${first?'A little place, <em>with your name on it.</em>':escapeHTML(script.title)}</h1>
   <div class="hug-postbird" aria-hidden="true"><img class="hug-whale" src="./assets/whale-courier.svg" alt="" draggable="false"><div class="hug-butterflies"><img class="flutter flutter-1" src="./assets/butterfly-courier.svg" alt=""><img class="flutter flutter-2" src="./assets/butterfly-courier.svg" alt=""><img class="flutter flutter-3" src="./assets/butterfly-courier.svg" alt=""><img class="flutter flutter-4" src="./assets/butterfly-courier.svg" alt=""></div><div class="hug-delivery-thread"></div></div>
   <button type="button" class="hug-envelope" id="hug-open" aria-expanded="${opened}" aria-controls="hug-letter" ${opened?'hidden':''}>
    <span class="hug-envelope-flap"></span><span class="hug-envelope-wax">M</span><span class="hug-envelope-address">TO MAHA · PRIVATE LITTLE PARCEL</span>
    <span class="hug-open-instruction">Tap to break the seal ↗</span>
   </button>
   <div class="hug-letter ${opened?'is-revealed':''}" id="hug-letter" ${opened?'':'hidden'}>
    <span class="hug-letter-stamp">${first?'I WROTE THIS FOR YOU · ♡':'ONE MORE NOTE · JUST BECAUSE'}</span>
    <p>${escapeHTML(script.opening)}</p>
    <p>${escapeHTML(first?script.second:script.note)}</p>
    ${first&&script.third?`<p class="hug-gift-note">${escapeHTML(script.third)}</p>`:script.postscript?`<p class="hug-gift-note">${escapeHTML(script.postscript)}</p>`:''}
    <p><em>${escapeHTML(script.question)}</em></p>
    ${contents}
    <div class="hug-gentle-guide" aria-hidden="true"><img class="hug-guide-wing hug-guide-wing-left" src="./assets/butterfly-courier.svg" alt="" draggable="false"><span>There's a little hug here, if you feel like one. ♡</span><img class="hug-guide-wing hug-guide-wing-right" src="./assets/butterfly-courier.svg" alt="" draggable="false"></div>
    <div class="hug-response">
     <button type="button" class="hug-accept" id="hug-yes">${escapeHTML(script.yes)}</button>
     <div class="hug-no-choices" role="group" aria-label="Decline the virtual hug">${responseButtons}</div>
    </div>
    <small class="hug-consent-note">No pressure, Habibiii. The flowers are yours either way. ♡</small>
   </div>
   <div id="hug-result" class="hug-result" hidden aria-live="polite" data-outcome="yes">
    <div class="hug-heart-burst" aria-hidden="true">♡</div>
    <h2 id="hug-result-title">Consider yourself <em>hugged.</em></h2>
    <p id="hug-result-copy">A tiny delivery has arrived.</p>
    <button type="button" id="hug-one-more" class="hug-receipt" hidden>One little P.S. from me ✦</button>
    <button type="button" id="next-flowers" class="hug-accept">${first?'There are flowers waiting →':'Back to my room →'}</button>
   </div>
   <button type="button" id="hug-skip" class="hug-skip">${first?'Straight to the flowers, please →':'Back to my room, please →'}</button>
  </div>
 </section>`;
 const envelope=select(root,'#hug-open');
 const letter=select(root,'#hug-letter');
 const result=select(root,'#hug-result');
 const skip=select(root,'#hug-skip');
 const receipt=select(root,'#hug-one-more');
 const next=select(root,'#next-flowers');
 const yes=select(root,'#hug-yes');
 const gentleGuide=select(root,'.hug-gentle-guide');
 const syncGuide=()=>{if(disposed||!gentleGuide)return;const distance=Math.max(0,letter.scrollHeight-letter.clientHeight);const progress=distance>0?Math.max(0,Math.min(1,letter.scrollTop/distance)):1;gentleGuide.style.setProperty('--hug-rise',(-12*(1-progress)).toFixed(1)+'px');};
 letter.addEventListener('scroll',syncGuide,{passive:true});
 const showLetter=()=>{
  if(disposed||opened)return;
  opened=true;startSound();soundEffect('paper');
  envelope.classList.add('is-open');envelope.setAttribute('aria-expanded','true');
  envelope.hidden=true;letter.hidden=false;letter.classList.add('is-revealed');
  skip.textContent='Flowers without the hug, please →';
  syncGuide();yes.focus({preventScroll:true});
 };
 envelope.addEventListener('click',showLetter);
 const leave=()=>{if(disposed)return;disposed=true;onDone();};
 const finish=(outcome,message,title)=>{
  if(disposed||finished)return;
  finished=true;letter.hidden=true;envelope.hidden=true;skip.hidden=true;
  result.hidden=false;result.dataset.outcome=outcome;
  select(root,'#hug-result-title').innerHTML=title;
  select(root,'#hug-result-copy').textContent=message;
  select(root,'.hug-heart-burst').textContent=outcome==='yes'?'♡':'✿';
  receipt.hidden=outcome!=='yes';
  if(outcome==='yes'){startSound();soundEffect('complete');}else soundEffect('tap');
  next.textContent=first?'See your flowers →':'Back to my room →';
  next.focus({preventScroll:true});
 };
 yes.addEventListener('click',()=>finish('yes',script.accepted,'A little hug, <em>just for you.</em>'));
 const labels=['no','never','not-at-all'];
 root.querySelectorAll('[data-hug-no]').forEach(button=>{
  button.addEventListener('click',()=>{
   const i=labels.indexOf(button.dataset.hugNo);
   finish('no',script.declined[i<0?0:i],['All right, <em>no hug.</em>','The flowers <em>are still yours.</em>','As you wish, <em>Habibiii.</em>'][i<0?0:i]);
  });
 });
 receipt.addEventListener('click',()=>{
  if(disposed||!finished||result.dataset.outcome!=='yes')return;
  select(root,'#hug-result-copy').textContent=deliveryReceipts[receiptIndex%deliveryReceipts.length];
  receiptIndex++;receipt.textContent='Another little P.S.? ✦';soundEffect('paper');
 });
 next.addEventListener('click',leave);
 skip.addEventListener('click',leave);
 if(opened){syncGuide();yes.focus({preventScroll:true});}
 return ()=>{disposed=true;};
}
