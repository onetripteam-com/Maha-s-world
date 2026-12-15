/** A miniature treasure-hunt woven into the existing Explore menu.
 * No new routes, tracking, unlock gates or asset dependencies. */
const hints=[
 {door:'letters',glyph:'✉',title:'Psst… the letter box knows something.',clue:'Look toward the writing desk. Even the envelopes are trying to look mysterious.',cta:'Open the letter box'},
 {door:'music',glyph:'♫',title:'The radio has opinions.',clue:'That lovely old radio on the right is hiding a station for nearly every mood.',cta:'Tune the radio'},
 {door:'travel',glyph:'✈',title:'A little suitcase wants to leave.',clue:'Follow the postcards on the wall. One tiny map can turn into a whole adventure.',cta:'Find a destination'},
 {door:'movies',glyph:'▣',title:'One seat. A whole universe.',clue:'The picture screen is pretending to be ordinary. It definitely is not.',cta:'Sneak into the cinema'},
 {door:'garden',glyph:'❀',title:'Some words prefer to grow.',clue:'That big leafy plant is keeping more secrets than its roots can handle.',cta:'Visit the word garden'},
 {door:'games',glyph:'♢',title:'The game console is suspiciously quiet.',clue:'On the little table, the handheld console is waiting to cause harmless chaos.',cta:'Play something ridiculous'},
 {door:'rest',glyph:'☕',title:'The sofa has made a reservation.',clue:'Its guest of honour is Maha. The dress code is blankets and zero deadlines.',cta:'Take the softest seat'}
];
export function mountExploreTrail(root){
 const menu=root.querySelector('#home-menu'),heading=menu?.querySelector('h2');
 if(!heading)return ()=>{};
 const section=document.createElement('section');
 section.className='explore-treasure';
 section.setAttribute('aria-label','Little clues for exploring the room');
 section.innerHTML='<span class="explore-treasure-kicker">A LITTLE HUNT, IF YOU FANCY</span><p class="explore-treasure-intro">This is not a list of tasks. Tap an object in the living room—or follow one of these ridiculous clues.</p><div class="explore-treasure-card"><span class="explore-treasure-glyph" aria-hidden="true">✉</span><div class="explore-treasure-words"><strong data-treasure-title></strong><p data-treasure-clue role="status"></p></div><div class="explore-treasure-actions"><button type="button" data-treasure-go></button><button type="button" data-treasure-next>Another clue ✧</button></div></div><p class="explore-room-tip">Tip: the radio, projector, postcards, flower vase and even the sofa are touchable. Go on, be a little nosy.</p>';
 heading.after(section);
 let position=0;
 const title=section.querySelector('[data-treasure-title]');
 const clue=section.querySelector('[data-treasure-clue]');
 const go=section.querySelector('[data-treasure-go]');
 const next=section.querySelector('[data-treasure-next]');
 const render=()=>{
  const item=hints[position];title.textContent=item.title;clue.textContent=item.clue;
  go.textContent=item.cta+' →';section.querySelector('.explore-treasure-glyph').textContent=item.glyph;
  go.dataset.targetDoor=item.door;
 };
 go.addEventListener('click',()=>{
  const target=root.querySelector('#home-menu [data-visit="'+go.dataset.targetDoor+'"]');
  if(target)target.click();
 });
 next.addEventListener('click',()=>{position=(position+1)%hints.length;render();});
 render();
 return ()=>section.remove();
}
