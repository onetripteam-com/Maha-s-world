/** Tiny flower-picker encouragements — playful, never a countdown pressure.
 * The flower catalogue emits an event only after a selection is accepted.
 * User progress is never sent to a server. */
const whispers=[
 'The flowers are taking this very seriously. You absolutely do not have to.',
 'One flower in. The vase is already feeling important.',
 'Two flowers. This is becoming a suspiciously lovely situation.',
 'Three! The butterflies have started applauding very quietly.',
 'Four little blooms. Nobody tell the empty vase how excited it looks.',
 'Five. The bouquet has officially become a tiny show-off.',
 'Six! Even the sunflower is pretending not to be impressed.',
 'Seven of seven, Habibiii! I think the vase has fallen a little bit in love with this bouquet. ♡'
];
export function initFlowerWhispers(root){
 let scene=null,node=null,hideTimer=0;
 const find=()=>{
  const current=root.querySelector('.f2-scene');
  if(current===scene)return;
  scene=current;node=null;
  if(!current)return;
  node=document.createElement('p');
  node.className='f2-whisper';node.setAttribute('role','status');node.setAttribute('aria-live','polite');
  node.hidden=true;current.append(node);
 };
 const observer=new MutationObserver(find);
 observer.observe(root,{childList:true,subtree:true});find();
 const onFlower=event=>{
  find();if(!node)return;
  const number=Math.max(0,Math.min(7,Math.trunc(Number(event.detail?.count)||0)));
  node.textContent=whispers[number];node.hidden=false;
  node.classList.remove('is-visible');void node.offsetWidth;node.classList.add('is-visible');
  if(hideTimer)clearTimeout(hideTimer);
  hideTimer=setTimeout(()=>{if(node){node.hidden=true;node.classList.remove('is-visible');}},number===7?3400:2200);
 };
 document.addEventListener('maha:flower-added',onFlower);
 return ()=>{observer.disconnect();document.removeEventListener('maha:flower-added',onFlower);if(hideTimer)clearTimeout(hideTimer);};
}
