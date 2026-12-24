/** Tiny flower-picker encouragements — playful, never a countdown pressure.
 * The flower catalogue emits an event only after a selection is accepted.
 * User progress is never sent to a server. */
const whispers=[
 'Go on, Magaa. I want to see which one you reach for first.',
 'Ah, that one! I had a feeling you might like it.',
 'Two already? Right, I see you have a plan. Or a very good lack of one.',
 'Three flowers in. I am trying not to interfere with your artistic decisions.',
 'Four! Should I be taking notes, or are you keeping your method a secret?',
 'Five now, Habibiii. I think these flowers are getting along rather well.',
 'Six. One last choice, Maha. No pressure; the vase is being patient.',
 'Seven! There it is, Magaa. You made this bunch yours. Let me wrap it properly.'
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
  node.hidden=true;current.querySelector('.f2-status-note')?.append(node);
 };
 const observer=new MutationObserver(find);
 observer.observe(root,{childList:true,subtree:true});find();
 const onFlower=event=>{
  find();if(!node)return;
  const number=Math.max(0,Math.min(7,Math.trunc(Number(event.detail?.count)||0)));
  node.textContent=whispers[number];node.hidden=false;
  node.classList.remove('is-visible');void node.offsetWidth;node.classList.add('is-visible');
  if(hideTimer)clearTimeout(hideTimer);
  hideTimer=setTimeout(()=>{if(node){node.hidden=true;node.classList.remove('is-visible');}},number===7?4500:3200);
 };
 document.addEventListener('maha:flower-added',onFlower);
 return ()=>{observer.disconnect();document.removeEventListener('maha:flower-added',onFlower);if(hideTimer)clearTimeout(hideTimer);};
}
