/** MAHA · The Little Hideaways. No scores, pressure or remote dependencies. */
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cards=[
 {id:'rooftop',title:'The Rooftop',subtitle:'Sit beneath a thousand little stars',icon:'✦',photo:'./assets/escapes/rooftop.webp'},
 {id:'bedroom',title:'The Cozy Bedroom',subtitle:'A soft window, rain and a little lamp',icon:'☾',photo:'./assets/escapes/reading-nook.webp'},
 {id:'midnight',title:'The Midnight Garden',subtitle:'Follow fireflies through moonlit flowers',icon:'❀',photo:'./assets/escapes/midnight-garden.webp'}
];
const wishes={
 rooftop:[
 'May every star you look up at remind you how much wonder is still waiting for you.',
 'May the wishes you keep quietly in your heart find their own beautiful way into the world.',
 'May the sky always give you a little hope, especially on the days you need it most.',
 'May something you have been dreaming about surprise you in the loveliest way.',
 'May your next chapter feel as limitless and bright as this night sky.',
 'May the right moments find you, without you having to chase every single one.'
 ],
 bedroom:[
 'May you have nights so peaceful that tomorrow feels a little lighter.',
 'May every worry grow quieter with the rain, and every dream feel a little closer.',
 'May you always have a warm place to return to, even after the longest day.',
 'May the things you cannot solve tonight become easier in the morning.',
 'May you be surrounded by small comforts, gentle people, and unhurried moments.',
 'May your heart get the rest it deserves, and wake up ready for beautiful things.'
 ],
 midnight:[
 'May your life keep blooming in ways you never thought to wish for.',
 'May you find magic in ordinary moments and courage in every new beginning.',
 'May every little hope you plant grow into something wonderful in its own time.',
 'May the people and places you love always make room for you to flourish.',
 'May beautiful surprises find you like butterflies finding their way to flowers.',
 'May you never lose the part of you that notices the smallest beautiful things.'
 ]
};
// Approximate synodic moon phase, with a known new moon on 2000-01-06 18:14 UTC.
// An artistic phase indicator, not an ephemeris or live astronomical observation.
function moonPhase(date){
 const age=((date.getTime()-Date.UTC(2000,0,6,18,14))/86400000%29.53058867+29.53058867)%29.53058867;
 return {age,lit:(1-Math.cos(age/29.53058867*Math.PI*2))/2,waning:age>14.7653};
}
function moonLabel(age){return age<1.85?'New moon':age<5.54?'Waxing crescent':age<9.23?'First quarter':age<12.92?'Waxing gibbous':age<16.61?'Full moon':age<20.30?'Waning gibbous':age<23.99?'Last quarter':age<27.68?'Waning crescent':'New moon'}
function skyMood(month){return month>=2&&month<=4?'Spring sky':month>=5&&month<=7?'Summer night':month>=8&&month<=10?'Autumn sky':'Winter stars'}
function rand(i,salt=0){let n=Math.sin((i+1)*127.1+salt*311.7)*43758.5453;return n-Math.floor(n)}
export function mountRest(host){
 let disposed=false,cleanup=[],raf=0,canvas=null,ctx=null,scene='lobby',noise=null,audio=null,gain=null,rainOn=false,shoots=[],lastShooting=0,stars=[],fireflies=[],drops=[],tickAt=0,night=0,paused=false,starCount=0,resizeObserver=null,sceneCleanup=[],lightsOn=true,wishCounts={rooftop:0,bedroom:0,midnight:0},butterflies=[];
 const on=(el,event,fn,opts)=>{el?.addEventListener(event,fn,opts);cleanup.push(()=>el?.removeEventListener(event,fn,opts))};
 host.classList.add('hideaways-host');
 host.innerHTML=`<section class="hideaways"><header class="hideaways-heading"><span>MAHA’S LITTLE HIDEAWAYS · A PLACE TO SIMPLY BE</span><h1>A softer place to <em>disappear into.</em></h1><p>Three little worlds. No levels, no hurry, nothing to finish.</p></header><div class="hideaways-grid">${cards.map((c,i)=>`<button type="button" class="hideaway-card hideaway-${c.id}" data-open="${c.id}"><span class="hideaway-card-image" ${c.photo?`style="background-image:url('${c.photo}')"`:''} aria-hidden="true"><span>${c.icon}</span></span><span class="hideaway-card-copy"><small>0${i+1} / A LITTLE ESCAPE</small><strong>${c.title}</strong><span>${c.subtitle}</span></span><span class="hideaway-card-arrow" aria-hidden="true">↗</span></button>`).join('')}</div><p class="hideaways-footer">Just a little space for you, whenever you need one. ♡</p></section>`;
 const lobby=host.querySelector('.hideaways');
 let stage=null,canvasBox=null,headline=null,caption=null,moonEl=null,skyStatus=null;
 function stopScene(){
  sceneCleanup.forEach(fn=>fn());sceneCleanup=[];
  cancelAnimationFrame(raf);raf=0;resizeObserver?.disconnect();resizeObserver=null;
  if(noise){try{noise.stop();noise.disconnect()}catch{}noise=null}if(gain){try{gain.disconnect()}catch{}gain=null}
  if(audio){audio.close().catch(()=>{});audio=null}rainOn=false;
  if(stage){stage.remove();stage=null}lobby.hidden=false;scene='lobby';
 }
 function paint(now){
  if(disposed||!canvas||!ctx||!stage)return;
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h){raf=requestAnimationFrame(paint);return}
  const d=reduce()||paused?0:Math.min(48,Math.max(0,now-tickAt||16));tickAt=now;night+=d;
  ctx.clearRect(0,0,w,h);
  if(scene==='rooftop'){
   const halo=ctx.createRadialGradient(w*.76,h*.22,2,w*.76,h*.22,w*.45);halo.addColorStop(0,'#b2a7f322');halo.addColorStop(1,'#292a6100');ctx.fillStyle=halo;ctx.fillRect(0,0,w,h);
   for(let i=0;i<stars.length;i++){const s=stars[i],a=reduce()?.66:(.40+.45*Math.sin(night*.00065+s.p));ctx.globalAlpha=clamp(a,.12,1);ctx.fillStyle=i%11===0?'#ffdcad':'#eef2ff';ctx.beginPath();ctx.arc(s.x*w,s.y*h,s.r,0,Math.PI*2);ctx.fill();if(i%19===0){ctx.strokeStyle='#ffffff66';ctx.lineWidth=.55;ctx.beginPath();ctx.moveTo(s.x*w-4,s.y*h);ctx.lineTo(s.x*w+4,s.y*h);ctx.moveTo(s.x*w,s.y*h-4);ctx.lineTo(s.x*w,s.y*h+4);ctx.stroke()}}ctx.globalAlpha=1;
   // Thin, slowly travelling cloud wisps and one quiet satellite give depth.
   for(let i=0;i<4;i++){
    const drift=reduce()?0:night*(.000003+i*.0000008);
    const x=((rand(i,18)+drift)%1.5-.25)*w,y=h*(.12+i*.115);
    ctx.fillStyle=i%2?'#b9c0df0b':'#d6c7e513';
    ctx.beginPath();ctx.ellipse(x,y,w*(.10+i*.024),h*.026,-.07,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(x+w*.06,y+4,w*.10,h*.017,.03,0,Math.PI*2);ctx.fill();
   }
   if(!reduce()){
    const satelliteX=((night*.000008+.06)%1.25)*w;
    const satelliteY=h*(.15+.025*Math.sin(night*.00011));
    ctx.fillStyle='#d9e7ffb8';ctx.beginPath();ctx.arc(satelliteX,satelliteY,1.3,0,Math.PI*2);ctx.fill();
   }
   if(!reduce()&&!paused&&now-lastShooting>2600+rand(Math.floor(now/7000),9)*2900){lastShooting=now;shoots.push({x:.1+rand(now|0,2)*.75,y:.04+rand(now|0,4)*.35,life:0,speed:.00034+rand(now|0,6)*.0002})}
   shoots=shoots.filter(s=>s.life<1);
   for(const s of shoots){s.life+=d*s.speed;const x=(s.x+s.life*.28)*w,y=(s.y+s.life*.22)*h;const tail=ctx.createLinearGradient(x-110,y-65,x,y);tail.addColorStop(0,'#fff9db00');tail.addColorStop(1,'#fff9dbdf');ctx.strokeStyle=tail;ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(x-110,y-65);ctx.lineTo(x,y);ctx.stroke();ctx.fillStyle='#fff8dc';ctx.beginPath();ctx.arc(x,y,2.4,0,Math.PI*2);ctx.fill()}
  }else if(scene==='bedroom'){
   // Rain is clipped to the bedroom's glass panes, never the bed or furniture.
   // The existing illustrated window occupies approximately the right-hand 48%.
   const panes=[{x:.505,y:.035,w:.215,h:.49},{x:.733,y:.035,w:.22,h:.49}];
   ctx.save();ctx.beginPath();for(const p of panes)ctx.rect(p.x*w,p.y*h,p.w*w,p.h*h);ctx.clip();
   ctx.strokeStyle='#dcecff8a';ctx.lineCap='round';
   for(const r of drops){r.y+=d*r.speed;if(r.y>h*.55)r.y=-20;ctx.lineWidth=r.size;ctx.beginPath();ctx.moveTo(r.x*w,r.y);ctx.lineTo(r.x*w-2,r.y+13);ctx.stroke()}
   ctx.restore();
  }else if(scene==='midnight'){
   for(const s of stars.slice(0,100)){ctx.fillStyle='#fff2d9a8';ctx.beginPath();ctx.arc(s.x*w,s.y*h*.72,s.r*.7,0,Math.PI*2);ctx.fill()}
   // Each butterfly travels independently, circles flowers and flaps both wings.
   for(const b of butterflies){
    if(!paused&&!reduce()){b.x+=d*b.speed;b.y+=Math.sin(night*.0011+b.phase)*d*.000018;if(b.x>1.08)b.x=-.08;if(b.y>.84)b.y=.22;if(b.y<.17)b.y=.78}
    const x=b.x*w,y=b.y*h,flap=reduce()?.55:(.25+.75*Math.abs(Math.sin(night*.014+b.phase)));
    const wing=(4+b.size*5)*flap;
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(night*.001+b.phase)*.24);
    ctx.shadowColor=b.color;ctx.shadowBlur=8;ctx.fillStyle=b.color;
    ctx.beginPath();ctx.ellipse(-wing*.7,-3,Math.max(1,wing*.8),5+b.size*3,-.45,0,Math.PI*2);ctx.ellipse(wing*.7,-3,Math.max(1,wing*.8),5+b.size*3,.45,0,Math.PI*2);ctx.fill();
    ctx.shadowBlur=0;ctx.fillStyle='#f5e5d6';ctx.fillRect(-.8,-4,1.6,8);ctx.restore();
   }
   for(const f of fireflies){if(!paused&&!reduce()){f.x=(f.x+Math.sin(night*.0007+f.p)*.000014*d+1)%1;f.y=(f.y+Math.cos(night*.0009+f.p)*.000012*d+1)%1}const x=f.x*w,y=f.y*h;const a=reduce()?.6:(.4+.5*Math.sin(night*.002+f.p));ctx.fillStyle='rgba(252,236,156,'+clamp(a,0,1)+')';ctx.shadowColor='#ffe59c';ctx.shadowBlur=16;ctx.beginPath();ctx.arc(x,y,2.4,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0}
  }
  raf=requestAnimationFrame(paint);
 }
 function resize(){
  if(!canvas||!canvasBox)return;
  const rect=canvasBox.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.max(1,Math.round(rect.width*dpr));canvas.height=Math.max(1,Math.round(rect.height*dpr));
  canvas.style.width=rect.width+'px';canvas.style.height=rect.height+'px';ctx.setTransform(dpr,0,0,dpr,0,0);
 }
 function stopRain(){if(noise){try{noise.stop();noise.disconnect()}catch{}noise=null}if(gain){gain.disconnect();gain=null}rainOn=false;stage?.querySelector('[data-sound]')?.setAttribute('aria-pressed','false');}
 function toggleRain(){
  if(rainOn){stopRain();return}try{
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;audio=audio||new AC();
   const buf=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate),data=buf.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.35;
   const src=audio.createBufferSource(),low=audio.createBiquadFilter(),high=audio.createBiquadFilter(),vol=audio.createGain();
   low.type='lowpass';low.frequency.value=1250;high.type='highpass';high.frequency.value=160;vol.gain.value=.075;
   src.buffer=buf;src.loop=true;src.connect(low).connect(high).connect(vol).connect(audio.destination);src.start();
   noise=src;gain=vol;rainOn=true;stage.querySelector('[data-sound]')?.setAttribute('aria-pressed','true');
  }catch{stopRain()}
 }
 const sceneOn=(el,event,fn,opts)=>{el?.addEventListener(event,fn,opts);sceneCleanup.push(()=>el?.removeEventListener(event,fn,opts))};
 function openScene(id){
  if(disposed||!cards.some(c=>c.id===id))return;
  stopScene();scene=id;lobby.hidden=true;paused=false;lightsOn=true;night=0;lastShooting=0;shoots=[];
  const now=new Date(),moon=moonPhase(now),month=now.getMonth();
  stage=document.createElement('section');stage.className='hideaway-world hideaway-world-'+id;
  const title=cards.find(c=>c.id===id).title;
  const sub=id==='rooftop'?'The stars have been waiting for you.':id==='bedroom'?'Rain at the window, a warm light beside you.':id==='midnight'?'Follow the small lights between the flowers.':'A quiet corner to dream in.';
  stage.innerHTML=`<header class="hideaway-world-header"><button type="button" data-back aria-label="Return to the hideaways">← All hideaways</button><div><small>A LITTLE PLACE TO STAY</small><h2>${title}</h2><p>${sub}</p></div></header>${`<div class="hideaway-scene" data-scene><canvas aria-label="${title} animated illustrated environment"></canvas><div class="hideaway-moon" aria-hidden="true"><span></span></div><div class="hideaway-scene-note" data-note></div></div><div class="hideaway-scene-actions"><button type="button" data-light aria-pressed="true">✧ Warm lights: on</button><button type="button" data-pause aria-pressed="false">Ⅱ Pause movement</button><button type="button" data-moment>✦ Make a little wish</button>${id==='bedroom'?'<button type="button" data-sound aria-pressed="false">☂ Rain sound: off</button>':''}</div><p class="hideaway-fact" data-fact></p>`}`;
  host.append(stage);
  sceneOn(stage.querySelector('[data-back]'),'click',stopScene);
  
  canvasBox=stage.querySelector('[data-scene]');canvas=stage.querySelector('canvas');ctx=canvas.getContext('2d');
  stars=Array.from({length:360},(_,i)=>({x:rand(i,1),y:rand(i,2)*.79,r:.5+rand(i,3)*1.55,p:rand(i,4)*Math.PI*2}));
  drops=Array.from({length:150},(_,i)=>({x:rand(i,8),y:rand(i,9)*700,speed:.12+rand(i,10)*.37,size:.6+rand(i,11)}));
  butterflies=Array.from({length:42},(_,i)=>({x:rand(i,22),y:.22+rand(i,23)*.58,speed:.000004+rand(i,24)*.000012,phase:rand(i,25)*Math.PI*2,size:.5+rand(i,26),color:['#f3bde7cc','#b9d5ffdd','#ffe0a7cc','#d2c0ffcc'][i%4]}));
  fireflies=Array.from({length:35},(_,i)=>({x:rand(i,12),y:.23+rand(i,13)*.64,p:rand(i,14)*Math.PI*2}));
  const moonDiv=stage.querySelector('.hideaway-moon');
  if(id==='rooftop'||id==='midnight'){
   const angle=moon.age/29.53058867*Math.PI*2;
   const k=1,control=50;
   const outline=moon.waning?'M50 0 A50 50 0 0 0 50 100':'M50 0 A50 50 0 0 1 50 100';
   moonDiv.innerHTML='<svg viewBox="0 0 100 100" role="img" aria-label="A beautiful full moon"><circle cx="50" cy="50" r="49" fill="#fff0cc"/><circle cx="29" cy="35" r="8" fill="#dccba8" opacity=".35"/><circle cx="67" cy="59" r="11" fill="#dccba8" opacity=".26"/><circle cx="54" cy="23" r="5" fill="#dccba8" opacity=".3"/></svg>';
   moonDiv.dataset.phase=moon.waning?'waning':'waxing';
   stage.querySelector('[data-fact]').textContent=`${skyMood(month)} · A dreamy full moon · Look up and stay a while.`;
  }else{moonDiv.hidden=true;stage.querySelector('[data-fact]').textContent='A soft rain sound is optional. It starts only if you tap the sound button.'}
  const note=stage.querySelector('[data-note]');
  note.textContent=id==='rooftop'?'Tap the sky to send a wish with a shooting star.':id==='bedroom'?'Rain belongs at the window. A wish belongs wherever your heart feels safe.':'Follow the butterflies, and leave a little wish among the flowers.';
  function makeWish(){
   const options=wishes[id],previous=wishCounts[id]++;
   const index=(Math.floor(Date.now()/86400000)+previous)%options.length;
   note.textContent=options[index];
   if(id==='rooftop'&&!reduce())shoots.push({x:.12+Math.random()*.48,y:.04+Math.random()*.22,life:0,speed:.0006});
   if(id==='midnight'&&!reduce())for(const b of butterflies)b.phase+=.3;
  }
  if(id==='rooftop')sceneOn(canvasBox,'pointerdown',e=>{if(paused)return;const rect=canvasBox.getBoundingClientRect(),x=clamp((e.clientX-rect.left)/rect.width,.05,.70),y=clamp((e.clientY-rect.top)/rect.height,.02,.52);if(!reduce())shoots.push({x,y,life:0,speed:.0006});makeWish()});
  sceneOn(stage.querySelector('[data-moment]'),'click',makeWish);
  sceneOn(stage.querySelector('[data-light]'),'click',e=>{lightsOn=!lightsOn;stage.classList.toggle('hideaway-lights-dim',!lightsOn);e.currentTarget.setAttribute('aria-pressed',String(lightsOn));e.currentTarget.textContent=lightsOn?'✧ Warm lights: on':'✧ Warm lights: off'});
  sceneOn(stage.querySelector('[data-pause]'),'click',e=>{paused=!paused;e.currentTarget.setAttribute('aria-pressed',String(paused));e.currentTarget.textContent=paused?'▶ Resume movement':'Ⅱ Pause movement'});
  if(id==='bedroom')sceneOn(stage.querySelector('[data-sound]'),'click',e=>{toggleRain();e.currentTarget.textContent=rainOn?'☂ Rain sound: on':'☂ Rain sound: off'});
  const vis=()=>{if(document.hidden){paused=true;stopRain();stage?.querySelector('[data-pause]')?.setAttribute('aria-pressed','true')}};
  sceneOn(document,'visibilitychange',vis);
  resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvasBox);resize();tickAt=performance.now();raf=requestAnimationFrame(paint);
 }
 on(lobby,'click',e=>{const b=e.target.closest('[data-open]');if(b)openScene(b.dataset.open)});
 return ()=>{disposed=true;stopScene();cleanup.forEach(fn=>fn());host.classList.remove('hideaways-host');};
}
