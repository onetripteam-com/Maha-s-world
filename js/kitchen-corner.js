/** A kitchen corner for ordinary days. No account, network requests or streaks. */
import {store} from './store.js';
import {kuwaitParts} from './time.js';

const drinks = {
  karak: {
    label: 'Karak', color: 'caramel',
    lines: [
      'One karak, extra comfort. The tea committee unanimously approves.',
      'A little Kuwait warmth, poured into the smallest cup with the biggest attitude.',
      'Karak is ready. The biscuits are pretending they had nothing to do with it.',
      'Strong tea, soft landing. An excellent combination, madam.'
    ]
  },
  chaaya: {
    label: 'Kerala chaaya', color: 'rose',
    lines: [
      'Chaaya is served. Somewhere, the rain is practising its background music.',
      'A little bit of Kerala in a cup. The imaginary veranda has saved you a seat.',
      'Careful, the chaaya is hot. The gossip from the kettle is hotter.',
      'The kettle insists this counts as a tiny trip home. It may have a point.'
    ]
  },
  coffee: {
    label: 'Bengaluru coffee', color: 'coffee',
    lines: [
      'Bengaluru coffee, minus the traffic. Finally, an improvement on reality.',
      'Coffee is ready. No meetings, no rush, absolutely no slides.',
      'A strong little coffee for a person with approximately seventeen tabs open.',
      'The coffee says you are allowed to change your mind about today.'
    ]
  },
  water: {
    label: 'Just water', color: 'sky',
    lines: [
      'A glass of water. The most underrated plot twist of the afternoon.',
      'Hydration for the main character. Even legends need a water break.',
      'No fancy order required. Just a cool glass and a moment to yourself.',
      'Water is served. The kitchen would like credit for its excellent service.'
    ]
  }
};
const biscuitLines = [
  'Biscuit security report: one (1) biscuit has mysteriously disappeared.',
  'The kettle saw everything. The kettle is not a snitch.',
  'A second biscuit? The imaginary nutrition committee has resigned.',
  'The last crumb has requested legal representation.'
];

export function kitchenMessage(drink, day) {
  const item=drinks[drink] || drinks.karak;
  const stamp=String(day || '2026-01-01');
  let seed=0;
  for (const char of stamp) seed=(seed*31+char.charCodeAt(0))>>>0;
  return item.lines[seed % item.lines.length];
}
export function noteReady(note, day) {
  return Boolean(note && typeof note.text==='string' &&
    note.text.trim() && typeof note.day==='string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(note.day) && note.day < day);
}
const dateLabel=()=>new Intl.DateTimeFormat('en-GB',{
  timeZone:'Asia/Kuwait',weekday:'long',day:'numeric',month:'long'
}).format(new Date());

export function mountKitchen(root) {
  const room=root.querySelector('.new-home');
  const menu=root.querySelector('#home-menu');
  if(!room || !menu) return ()=>{};

  const invite=document.createElement('section');
  invite.className='mk-invitation';
  invite.innerHTML=[
    '<div class="mk-invite-icon" aria-hidden="true">☕</div>',
    '<div class="mk-invite-copy"><span class="room-eyebrow">A LITTLE EVERYDAY RITUAL</span>',
    '<h3>The kitchen light is on.</h3><p>Something warm, a stolen biscuit, and a little room to be yourself.</p></div>',
    '<button type="button" class="mk-enter">Come in <span aria-hidden="true">↗</span></button>'
  ].join('');
  const moodSection=menu.querySelector('.room-margin');
  if(moodSection) moodSection.before(invite);
  else menu.append(invite);

  const dialog=document.createElement('dialog');
  dialog.className='home-picker maha-kitchen';
  dialog.setAttribute('aria-labelledby','mk-title');
  dialog.setAttribute('aria-describedby','mk-intro');
  dialog.innerHTML=[
    '<form method="dialog" class="mk-close"><button class="picker-close" type="submit" aria-label="Close the kitchen">✕</button></form>',
    '<div class="mk-body"><div class="mk-visual" aria-hidden="true">',
    '<div class="mk-arch"><span class="mk-moon">✺</span><span class="mk-palm mk-palm-one">✳</span><span class="mk-palm mk-palm-two">✳</span></div>',
    '<div class="mk-shelf"><span>✿</span><span>◌</span><span>✿</span></div>',
    '<div class="mk-kettle"><i></i></div>',
    '<div class="mk-cup" data-drink="karak"><span class="mk-steam">〰</span><span class="mk-cup-body"></span><span class="mk-saucer"></span></div>',
    '<span class="mk-napkin">made for an ordinary day</span>',
    '</div><div class="mk-story">',
    '<span class="room-eyebrow">MAHA’S LITTLE KITCHEN · <span data-mk-date></span></span>',
    '<h2 id="mk-title">The kettle was <em>already on.</em></h2>',
    '<p id="mk-intro">No questions about your day. Come in for a minute, stay for a while, or simply take the biscuit.</p>',
    '<span class="mk-section-label">WHAT SOUNDS GOOD?</span>',
    '<div class="mk-drinks" role="group" aria-label="Pick a drink">',
    '<button type="button" data-mk-drink="karak">Karak <small>Kuwait warmth</small></button>',
    '<button type="button" data-mk-drink="chaaya">Chaaya <small>Kerala comfort</small></button>',
    '<button type="button" data-mk-drink="coffee">Coffee <small>Bengaluru energy</small></button>',
    '<button type="button" data-mk-drink="water">Water <small>Just because</small></button>',
    '</div>',
    '<p class="mk-response" data-mk-response role="status" aria-live="polite">Your seat is ready. No order necessary.</p>',
    '<button class="mk-biscuit" type="button"><span aria-hidden="true">◉</span> Steal a biscuit <small>(the kitchen will deny everything)</small></button>',
    '</div></div>',
    '<section class="mk-tomorrow"><div><span class="room-eyebrow">A NOTE TO ANOTHER-DAY YOU</span>',
    '<h3>A little word, tucked in a drawer.</h3>',
    '<p>Leave yourself something for a different day. No deadlines, reminders, or grand speeches.</p></div>',
    '<form data-mk-note-form><label for="mk-note-text">A note from you, to you</label>',
    '<textarea id="mk-note-text" maxlength="220" rows="2" placeholder="A little thing worth remembering…" required></textarea>',
    '<button type="submit" class="mk-save">Fold it away ✉</button></form>',
    '<div class="mk-folded" data-mk-folded hidden><p data-mk-folded-caption></p>',
    '<button type="button" data-mk-read>Open my folded note ↗</button>',
    '<blockquote data-mk-note-text hidden></blockquote>',
    '<button type="button" data-mk-clear>Put this note away for good</button></div>',
    '<p class="mk-note-status" data-mk-note-status role="status" aria-live="polite"></p>',
    '<small class="mk-privacy">Notes are saved only in this browser, not sent anywhere. Anyone using this browser could read them.</small></section>',
    '<p class="mk-last-line">Whatever kind of day. The kitchen is open. ♡</p>'
  ].join('');
  room.append(dialog);

  const drinkReply=dialog.querySelector('[data-mk-response]');
  const cup=dialog.querySelector('.mk-cup');
  const noteForm=dialog.querySelector('[data-mk-note-form]');
  const noteText=dialog.querySelector('#mk-note-text');
  const folded=dialog.querySelector('[data-mk-folded]');
  const foldedCaption=dialog.querySelector('[data-mk-folded-caption]');
  const openNote=dialog.querySelector('[data-mk-read]');
  const noteContent=dialog.querySelector('[data-mk-note-text]');
  const noteStatus=dialog.querySelector('[data-mk-note-status]');
  let biscuitCount=0, lastFocus=null;
  const today=()=>kuwaitParts().date;

  function showDrink(drink,announce) {
    const kind=drinks[drink]?drink:'karak';
    cup.dataset.drink=kind;
    dialog.querySelectorAll('[data-mk-drink]').forEach(button=>
      button.setAttribute('aria-pressed',String(button.dataset.mkDrink===kind)));
    drinkReply.textContent=announce
      ?kitchenMessage(kind,today())
      :'A cosy cup is ready. Change your mind whenever you like.';
  }
  function refreshNote() {
    const saved=store.get('kitchenFutureNote',null),day=today();
    const ready=noteReady(saved,day);
    folded.hidden=!ready;
    noteForm.hidden=ready;
    noteContent.hidden=true;
    openNote.textContent='Open my folded note ↗';
    noteContent.textContent='';
    foldedCaption.textContent=ready?'Something from an earlier day is waiting for you.': '';
    noteStatus.textContent=ready?'':saved && saved.day===day
      ?'Your note is folded away. It will be here on another day. You can replace it below.'
      :'';
  }
  function openKitchen(from) {
    lastFocus=from;
    menu.close();
    dialog.querySelector('[data-mk-date]').textContent=dateLabel();
    const saved=store.get('kitchenCup',null);
    const current=saved && saved.day===today() && drinks[saved.drink] ? saved.drink : 'karak';
    showDrink(current,false);
    refreshNote();
    dialog.showModal();
  }
  invite.querySelector('.mk-enter').addEventListener('click',e=>openKitchen(e.currentTarget));
  dialog.querySelectorAll('[data-mk-drink]').forEach(button=>{
    button.addEventListener('click',()=>{
      const drink=button.dataset.mkDrink;
      store.set('kitchenCup',{day:today(),drink});
      showDrink(drink,true);
    });
  });
  dialog.querySelector('.mk-biscuit').addEventListener('click',()=>{
    drinkReply.textContent=biscuitLines[Math.min(biscuitCount,biscuitLines.length-1)];
    biscuitCount=(biscuitCount+1)%biscuitLines.length;
  });
  noteForm.addEventListener('submit',e=>{
    e.preventDefault();
    const text=noteText.value.trim();
    if(!text)return;
    const saved=store.set('kitchenFutureNote',{day:today(),text:text.slice(0,220)});
    noteText.value='';
    refreshNote();
    noteStatus.textContent=saved
      ?'Folded safely. It will be waiting when another day comes.'
      :'Saved for this visit, but private browsing may clear the note.';
  });
  openNote.addEventListener('click',()=>{
    const saved=store.get('kitchenFutureNote',null);
    if(!noteReady(saved,today())){refreshNote();return;}
    noteContent.textContent=saved.text;
    noteContent.hidden=!noteContent.hidden;
    openNote.textContent=noteContent.hidden?'Open my folded note ↗':'Fold it closed ↶';
  });
  dialog.querySelector('[data-mk-clear]').addEventListener('click',()=>{
    store.remove('kitchenFutureNote');
    refreshNote();
    noteStatus.textContent='The drawer is clear. Your next note can begin whenever you like.';
  });
  dialog.addEventListener('close',()=>{if(lastFocus?.isConnected)lastFocus.focus();else menu.querySelector('.picker-close')?.focus();});
  return ()=>{dialog.close();dialog.remove();invite.remove();};
}
