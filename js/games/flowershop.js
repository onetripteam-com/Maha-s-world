/** A small, pressure-free flower counter. Everything is fictional and offline. */
const ORDERS=[
 {guest:'The sleepy neighbour',request:'Something sunny for a slow morning.',right:'sunflowers',choices:[['sunflowers','Sunflowers','Golden as breakfast'],['orchids','Orchids','Very fancy'],['lilies','Lilies','Moonlit and quiet']],reply:'A whole armful of sunshine. Excellent choice.'},
 {guest:'The dramatic poet',request:'Flowers that look like a sunset.',right:'roses',choices:[['jasmine','Jasmine','A gentle scent'],['roses','Coral roses','Soft sunset petals'],['daisies','Daisies','Little white smiles']],reply:'Poetry, but make it floral.'},
 {guest:'The garden detective',request:'A little fragrance from a Kerala evening.',right:'jasmine',choices:[['jasmine','Jasmine','Evening fragrance'],['sunflowers','Sunflowers','Summer yellow'],['tulips','Tulips','A tidy bunch']],reply:'The jasmine approves of your detective work.'},
 {guest:'The rainy-day reader',request:'A calm bouquet with soft purple petals.',right:'lavender',choices:[['roses','Roses','Bright coral'],['lavender','Lavender','Lavender hush'],['marigolds','Marigolds','Golden pom-poms']],reply:'The entire library smells imaginary and lovely.'},
 {guest:'The birthday cake inspector',request:'Something playful and colourful for absolutely no reason.',right:'daisies',choices:[['orchids','Orchids','Elegant purple'],['lilies','Lilies','Snow-white'],['daisies','Daisies','Little cheerful faces']],reply:'Correct. Celebrations require no paperwork.'}
];
let active=null;
export function start(host,ctx){
 stop();let round=0,correct=0,done=false;
 const state={stop(){done=true;},result(){return {id:'flowershop',score:correct*200,maxScore:1000,won:correct>=3,description:correct===5?'Officially the most thoughtful florist in the neighbourhood.':correct>=3?'Your little flower shop has excellent taste.':'The flowers loved the visit. They are not keeping score.',duration:0};}};
 active=state;
 host.innerHTML='<section class="mini-game flower-shop-game"><span class="game-kicker">A VERY SMALL BUSINESS · NO ACTUAL MONEY</span><h2>The Little Flower Shop</h2><p class="flower-shop-intro">Make a tiny bouquet for each imaginary visitor. No rush, no wilting, no exams.</p><div class="flower-shop-counter"><span class="flower-shop-order" data-order>Customer 1 of 5</span><strong data-guest></strong><p data-request></p></div><div class="flower-shop-options" data-options></div><p data-message role="status" class="flower-shop-message"></p><button type="button" data-next class="game-big-button" hidden>Next little customer →</button><button type="button" data-finish class="game-inline-button">Close shop for today</button></section>';
 const form=host.querySelector('.flower-shop-game'),status=form.querySelector('[data-message]'),next=form.querySelector('[data-next]');
 const finish=()=>{if(done)return;done=true;ctx.onFinish(state.result());};
 function render(){
  if(done)return;
  if(round>=ORDERS.length){finish();return;}
  const q=ORDERS[round];form.querySelector('[data-order]').textContent='CUSTOMER '+(round+1)+' / '+ORDERS.length;
  form.querySelector('[data-guest]').textContent=q.guest;
  form.querySelector('[data-request]').textContent='“'+q.request+'”';
  form.querySelector('[data-options]').replaceChildren();status.textContent='Choose a bouquet.';
  next.hidden=true;
  q.choices.forEach(([id,name,description])=>{
   const button=document.createElement('button');button.type='button';button.className='flower-shop-choice';
   button.innerHTML='<span class="flower-shop-bloom" aria-hidden="true"></span><strong></strong><small></small>';
   button.querySelector('strong').textContent=name;button.querySelector('small').textContent=description;
   button.dataset.flower=id;
   button.addEventListener('click',()=>pick(id,button));form.querySelector('[data-options]').append(button);
  });
 }
 function pick(id,button){
  if(done||ctx.isPaused()||!next.hidden)return;
  const q=ORDERS[round],right=id===q.right;
  if(right){correct++;ctx.sound('correct');status.textContent=q.reply;}
  else{ctx.sound('tap');status.textContent='A lovely bunch! Their request was '+q.choices.find(([key])=>key===q.right)[1]+'. No flowers were offended.';}
  form.querySelectorAll('[data-flower]').forEach(b=>{b.disabled=true;b.classList.toggle('is-correct',b.dataset.flower===q.right);});
  button.classList.add('is-picked');next.hidden=false;next.textContent=round===ORDERS.length-1?'See today’s flowers →':'Next little customer →';
 }
 next.addEventListener('click',()=>{if(done||ctx.isPaused())return;round++;render();});
 form.querySelector('[data-finish]').addEventListener('click',()=>{if(!ctx.isPaused())finish();});
 render();return state;
}
export function stop(){active?.stop();active=null;}
export function result(){return active?.result()||null;}
