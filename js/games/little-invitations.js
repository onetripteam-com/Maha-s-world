import {store} from '../store.js';
const IDEAS=[
 {icon:'☕',title:'Hot chocolate with cream?',detail:'A warm little cup, extra whipped cream, and time with me.'},
 {icon:'🫖',title:'Chai time with me?',detail:'A slow chai break, some stories, and absolutely no rush.'},
 {icon:'🌷',title:'A little walk with me?',detail:'A gentle walk, random conversations, and all the little things we notice.'},
 {icon:'🎬',title:'A cozy movie date?',detail:'You choose the movie. I will bring the snacks.'},
 {icon:'🍦',title:'An ice-cream adventure?',detail:'Two scoops, a little wandering, and a happy afternoon.'},
 {icon:'🌅',title:'A sunset with me?',detail:'Just a lovely view and some unhurried time together.'},
 {icon:'🥐',title:'A tiny café date?',detail:'Pick a cozy corner and let us order something delicious.'}
];
const KEY='arcade:little-invitations';
export function showInvitation(root,{game='arcade',onContinue=()=>{}}={}){
 const host=root.querySelector('.mini-game')||root;
 host.querySelector('.maha-invite')?.remove();
 const history=Array.isArray(store.get(KEY,[]))?store.get(KEY,[]):[];
 const offered=new Set(history.map(v=>v.idea));
 const pool=IDEAS.map((v,i)=>({...v,id:i})).filter(v=>!offered.has(v.id));
 const choice=(pool.length?pool:IDEAS.map((v,i)=>({...v,id:i})))[Math.floor(Math.random()*(pool.length||IDEAS.length))];
 const panel=document.createElement('section');
 panel.className='maha-invite';
 panel.setAttribute('aria-label','A little invitation from me');
 panel.innerHTML=`<div class="maha-invite-icon" aria-hidden="true">${choice.icon}</div><span class="maha-invite-eyebrow">YOU UNLOCKED A LITTLE MOMENT ♡</span><h3>${choice.title}</h3><p>${choice.detail}</p><div class="maha-invite-actions"><button type="button" data-answer="yes">Yesss, let's go! 💗</button><button type="button" data-answer="no">Nooo, never! 😂</button></div><p class="maha-invite-reply" data-reply role="status" aria-live="polite"></p><button type="button" class="maha-invite-continue" data-continue hidden>Continue my adventure →</button>`;
 host.append(panel);
 panel.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 let chosen=false;
 panel.addEventListener('click',e=>{
  const answer=e.target.closest('[data-answer]');
  if(answer&&!chosen){
   chosen=true;const yes=answer.dataset.answer==='yes';
   const updated=[...history,{game,idea:choice.id,response:yes?'yes':'no',at:new Date().toISOString()}].slice(-40);
   store.set(KEY,updated);
   panel.querySelector('[data-reply]').textContent=yes?'Awww, it’s a date! 💕 We’ll plan it together.':'Hahaha, okay okay! 😂 The invitation stays open for another day.';
   panel.querySelectorAll('[data-answer]').forEach(b=>{b.disabled=true;b.classList.toggle('is-chosen',b===answer)});
   panel.querySelector('[data-continue]').hidden=false;
  }
  if(e.target.closest('[data-continue]')){panel.remove();onContinue()}
 });
 return panel;
}
