import {startSound,soundEffect} from './audio.js';
/** The arrival is a little story, not a fake building entrance.
 * Original whale/butterfly artwork is background-only. Text, envelope,
 * choices and letter folding are real DOM and accessible on every device.
 */
const hugEsc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
export function mountHug(root,data,onDone,{revisit=false}={}){
 let finished=false,disposed=false,opened=revisit,receipt=0;
 const opening=Array.isArray(data?.opening)?data.opening:[];
 root.innerHTML=`<section class="scene new-hug" aria-label="A small letter for Maha">
  <div class="hug-night-sky" aria-hidden="true"></div>
  <div class="hug-live-stars" aria-hidden="true"></div>
  <div class="hug-stage">
   <div class="hug-overline">AN UNEXPECTED LITTLE DELIVERY · FOR MAHA</div>
   <h1>A little hello, <em>before you go in.</em></h1>
   <div class="hug-postbird" aria-hidden="true"><img class="hug-whale" src="./assets/whale-courier.svg" alt="" draggable="false"><div class="hug-butterflies" aria-hidden="true"><img class="flutter flutter-1" src="./assets/butterfly-courier.svg" alt=""><img class="flutter flutter-2" src="./assets/butterfly-courier.svg" alt=""><img class="flutter flutter-3" src="./assets/butterfly-courier.svg" alt=""><img class="flutter flutter-4" src="./assets/butterfly-courier.svg" alt=""></div><div class="hug-delivery-thread"></div></div>
   <button type="button" class="hug-envelope" id="hug-open" aria-expanded="false" aria-controls="hug-letter">
    <span class="hug-envelope-flap"></span><span class="hug-envelope-wax">M</span><span class="hug-envelope-address">TO MAHA · OPEN WHENEVER</span>
    <span class="hug-open-instruction">A very unofficial delivery awaits ↗</span>
   </button>
   <div class="hug-letter" id="hug-letter" hidden>
    <span class="hug-letter-stamp">MAHA'S VERY UNOFFICIAL PARCEL</span>
    <p>${hugEsc(opening[0]||'Hey, Maha.')}</p>
    <p>${hugEsc(opening[1]||'The delivery department is a whale and four butterflies. Qualifications are questionable.')}</p>
    <p>${hugEsc(opening[2]||'One tiny virtual hug is waiting in the parcel. No pressure whatsoever.')} <em>${hugEsc(data?.actionQuestion||'Permission to deliver?')}</em></p>
    <div class="hug-response">
     <button type="button" class="hug-accept" id="hug-yes">Okay, one tiny hug ♡</button>
     <div class="hug-no-choices" role="group" aria-label="Decline the virtual hug"><button type="button" class="hug-decline" data-hug-no="no">Nope, delivery boy</button><button type="button" class="hug-decline" data-hug-no="never">Never. Tell the whale 😂</button><button type="button" class="hug-decline" data-hug-no="not-at-all">Not even 1%</button></div>
    </div>
    <small class="hug-consent-note">All answers are correct. The flowers don't take sides.</small>
   </div>
   <div id="hug-result" class="hug-result" hidden aria-live="polite" data-outcome="yes">
    <div class="hug-heart-burst" aria-hidden="true">♡</div>
    <h2 id="hug-result-title">Consider yourself <em>hugged.</em></h2>
    <p id="hug-result-copy">No international shipping. Just a small reminder that you're thought of.</p>
    <button type="button" id="hug-one-more" class="hug-receipt" hidden>Read the official delivery receipt ✦</button>
    <button type="button" id="next-flowers" class="hug-accept">See what's waiting ↗</button>
   </div>
   <button type="button" id="hug-skip" class="hug-skip">I'll take the flowers, please →</button>
  </div>
 </section>`;
 const letter=root.querySelector('#hug-letter');
 const envelope=root.querySelector('#hug-open');
 const result=root.querySelector('#hug-result');
 const skip=root.querySelector('#hug-skip');
 const receiptButton=root.querySelector('#hug-one-more');
 const open=()=>{
  if(disposed||opened)return;
  opened=true;startSound();soundEffect('paper');
  envelope.classList.add('is-open');
  envelope.setAttribute('aria-expanded','true');
  letter.hidden=false;
  letter.classList.add('is-revealed');
  skip.textContent='Not today. Flowers, please →';
  root.querySelector('#hug-yes').focus({preventScroll:true});
 };
 envelope.addEventListener('click',open);
 const leave=()=>{if(disposed)return;disposed=true;onDone()};
 const yes=()=>{
  if(disposed||finished)return;
  finished=true;startSound();soundEffect('complete');
  letter.hidden=true;envelope.hidden=true;result.hidden=false;skip.hidden=true;
  result.dataset.outcome='yes';
  root.querySelector('#hug-result-title').innerHTML='Consider yourself <em>hugged.</em>';
  root.querySelector('#hug-result-copy').textContent='One very tiny, extremely imaginary hug. The whale is celebrating an on-time delivery.';
  receiptButton.hidden=false;
  if(revisit)root.querySelector('#next-flowers').textContent='Back to my room →';
  root.querySelector('#next-flowers').focus({preventScroll:true});
 };
 root.querySelector('#hug-yes').addEventListener('click',yes);
 const noLines={
  no:{title:'Package <em>declined.</em>',copy:'The whale has updated his CV. He now delivers excellent flowers. Decision respected.'},
  never:{title:'NEVER? <em>Message received.</em>',copy:'Very clear feedback. The butterflies have appointed him Head of Flowers. Zero negotiations.'},
  'not-at-all':{title:'Not even <em>one percent?</em>',copy:'No-Hug Certificate issued. Signed by the whale. No fuss, no follow-up, seven flowers still included.'}
 };
 const decline=choice=>{
  if(disposed||finished)return;
  finished=true;soundEffect('tap');
  const line=noLines[choice]||noLines.no;
  result.dataset.outcome='no';
  root.querySelector('#hug-result-title').innerHTML=line.title;
  root.querySelector('#hug-result-copy').textContent=line.copy;
  root.querySelector('#next-flowers').textContent='Fine. Show me the flowers →';
  result.querySelector('.hug-heart-burst').textContent='✿';
  receiptButton.hidden=true;
  if(revisit)root.querySelector('#next-flowers').textContent='Back to my room →';
  letter.hidden=true;envelope.hidden=true;result.hidden=false;skip.hidden=true;
  root.querySelector('#next-flowers').focus({preventScroll:true});
 };
 root.querySelectorAll('[data-hug-no]').forEach(button=>button.addEventListener('click',()=>decline(button.dataset.hugNo)));
 const receipts=[
  'Delivery receipt: one pocket-sized hug. Cost: zero. Customs duty: absolutely nothing.',
  'Tracking update: the whale has requested a five-star rating. The butterflies are investigating.',
  'Courier note: next time the delivery department would like chai and a biscuit.',
  'Final update: the whale has gone to take a very well-deserved nap.'
 ];
 receiptButton.addEventListener('click',()=>{
  if(disposed||result.dataset.outcome!=='yes'||!finished)return;
  root.querySelector('#hug-result-copy').textContent=receipts[receipt%receipts.length];
  receipt++;soundEffect('paper');
  receiptButton.textContent='Another ridiculous receipt? ✦';
 });
 if(revisit){
  envelope.hidden=true;
  letter.hidden=false;letter.classList.add('is-revealed');
  root.querySelector('.hug-overline').textContent='THE WHALE HAS RETURNED · PERMISSION REQUESTED';
  root.querySelector('.new-hug h1').innerHTML='A tiny hug, <em>if you fancy.</em>';
  root.querySelector('.hug-letter-stamp').textContent='RETURN OF THE VERY POLITE WHALE';
  const paragraphs=letter.querySelectorAll('p');
  paragraphs[0].textContent='Oh, hello again, Maha.';
  paragraphs[1].textContent='The whale spotted the hug button and came flying back. Somebody needs to explain office hours to him.';
  paragraphs[2].innerHTML='He has one tiny virtual hug ready. <em>Accept, roast the delivery service, or send him back to the flower shop?</em>';
  skip.textContent='Actually, back to my room →';
  root.querySelector('#hug-yes').textContent='Fine. One tiny hug ♡';
  root.querySelector('#hug-yes').focus({preventScroll:true});
 }
 root.querySelector('#next-flowers').addEventListener('click',leave);
 skip.addEventListener('click',leave);
 return ()=>{disposed=true;};
}
