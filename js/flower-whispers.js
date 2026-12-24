/** Tiny flower-picker encouragements — playful, never a countdown pressure.
 * The flower catalogue emits an event only after a selection is accepted.
 * User progress is never sent to a server. */
const whispers=[
 'Come on, Magaa. Show me which one you like.',
 'Ahh, that one! Here, I will hold it.',
 'Two already. Are you planning this, or just making it up as you go?',
 'Three. Okay, I am starting to see what you are doing. Maybe.',
 'Four flowers! Wait, let me make some room for that one.',
 'Five? Habibiii, you are making me carry quite a bunch now.',
 'Six, Maha. One more. Take your time, I am not going anywhere.',
 'There! Seven. Let me wrap them before you change your mind again.'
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
  node.hidden=true;current.querySelector('.f2-header')?.append(node);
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
