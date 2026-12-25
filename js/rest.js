/** MAHA · The Little Hideaways. No scores, pressure or remote dependencies. */
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const cards=[
 {id:'rooftop',title:'The Rooftop',subtitle:'Sit beneath a thousand little stars',icon:'✦',photo:'./assets/escapes/rooftop.webp'},
 {id:'bedroom',title:'The Cozy Bedroom',subtitle:'A soft window, rain and a little lamp',icon:'☾',photo:'./assets/escapes/reading-nook.webp'},
 {id:'midnight',title:'The Midnight Garden',subtitle:'Follow fireflies through moonlit flowers',icon:'❀',photo:'./assets/escapes/midnight-garden.webp'}
];
const littleLines=['The sky is full of small reasons to smile.','Somewhere, a star is making a wish too.','You can stay here as long as you like.','Nothing to chase. Just a little bit of wonder.'];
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
 let disposed=false,cleanup=[],raf=0,canvas=null,ctx=null,scene='lobby',noise=null,audio=null,gain=null,rainOn=false,shoots=[],lastShooting=0,stars=[],fireflies=[],drops=[],tickAt=0,night=0,paused=false,starCount=0,resizeObserver=null,sceneCleanup=[];
 const on=(el,event,fn,opts)=>{el?.addEventListener(event,fn,opts);cleanup.push(()=>el?.removeEventListener(event,fn,opts))};
 host.classList.add('hideaways-host');
 host.innerHTML=`<section class="hideaways"><header class="hideaways-heading"><span>MAHA’S LITTLE HIDEAWAYS · A PLACE TO SIMPLY BE</span><h1>A softer place to <em>disappear into.</em></h1><p>Four tiny worlds. No levels, no hurry, nothing to finish.</p></header><div class="hideaways-grid">${cards.map((c,i)=>`<button type="button" class="hideaway-card hideaway-${c.id}" data-open="${c.id}"><span class="hideaway-card-image" ${c.photo?`style="background-image:url('${c.photo}')"`:''} aria-hidden="true"><span>${c.icon}</span></span><span class="hideaway-card-copy"><small>0${i+1} / A LITTLE ESCAPE</small><strong>${c.title}</strong><span>${c.subtitle}</span></span><span class="hideaway-card-arrow" aria-hidden="true">↗</span></button>`).join('')}</div><p class="hideaways-footer">Just a little space for you, whenever you need one. ♡</p></section>`;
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
   const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#090d28');sky.addColorStop(.53,'#1b2349');sky.addColorStop(1,'#624966');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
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
   // Distant city silhouette and warm windows, with gentle depth parallax.
   ctx.fillStyle='#12182d';for(let i=0;i<30;i++){const x=i*w/29,bh=h*(.10+rand(i,7)*.22);ctx.fillRect(x,h*.78-bh,w/27+2,bh+h*.25);ctx.fillStyle='#eecb8844';for(let j=0;j<3;j++)if(rand(i*13+j,8)>.48)ctx.fillRect(x+5+j*7,h*.78-bh+14,3,5);ctx.fillStyle='#12182d'}
   ctx.fillStyle='#10192a';ctx.fillRect(0,h*.82,w,h*.18);ctx.fillStyle='#8e7a91';ctx.fillRect(0,h*.82,w,4);
   // A cozy seat and planter silhouette, deliberately below the sky interaction.
   ctx.fillStyle='#31293e';ctx.fillRect(w*.17,h*.80,w*.26,h*.055);ctx.fillRect(w*.19,h*.75,w*.22,h*.055);ctx.fillRect(w*.20,h*.84,7,h*.13);ctx.fillRect(w*.39,h*.84,7,h*.13);
   ctx.fillStyle='#d6a66f';for(let i=0;i<9;i++){const x=w*(.08+i*.105);ctx.beginPath();ctx.arc(x,h*.80,2.7,0,Math.PI*2);ctx.fill()}
  }else if(scene==='bedroom'){
   const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2a3558');g.addColorStop(1,'#76677e');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   ctx.fillStyle='#293b4a';for(let i=0;i<17;i++){const x=i*w/16;ctx.fillRect(x,h*(.53+rand(i,4)*.1),w/13,h*.5)}
   ctx.strokeStyle='#e5ecff85';ctx.lineCap='round';for(const r of drops){r.y+=d*r.speed;if(r.y>h+25)r.y=-25;ctx.lineWidth=r.size;ctx.beginPath();ctx.moveTo(r.x*w,r.y);ctx.lineTo(r.x*w-3,r.y+18);ctx.stroke()}
   ctx.fillStyle='#241f36';ctx.fillRect(0,h*.85,w,h*.15);ctx.fillStyle='#d2a475';ctx.fillRect(0,h*.84,w,7);ctx.strokeStyle='#d2a475';ctx.lineWidth=12;ctx.strokeRect(w*.12,h*.08,w*.76,h*.68);ctx.beginPath();ctx.moveTo(w*.50,h*.08);ctx.lineTo(w*.50,h*.76);ctx.stroke();ctx.fillStyle='#f6c786';ctx.shadowColor='#f4bd73';ctx.shadowBlur=35;ctx.fillRect(w*.82,h*.70,15,32);ctx.shadowBlur=0;ctx.fillStyle='#a58da8';ctx.fillRect(w*.02,h*.85,w*.43,h*.13);ctx.fillStyle='#e2b6a7';ctx.fillRect(w*.02,h*.81,w*.16,h*.07);
  }else if(scene==='midnight'){
   const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0b1634');g.addColorStop(1,'#344f4b');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   for(const s of stars.slice(0,100)){ctx.fillStyle='#fff2d9a8';ctx.beginPath();ctx.arc(s.x*w,s.y*h*.72,s.r*.7,0,Math.PI*2);ctx.fill()}
   for(let i=0;i<42;i++){const x=rand(i,5)*w,y=h*(.72+rand(i,6)*.28);ctx.strokeStyle='#638c70';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,h);ctx.quadraticCurveTo(x+18,y,x,y-17);ctx.stroke();ctx.fillStyle=['#c69fc5','#a6bbd4','#e5c4a0'][i%3];for(let j=0;j<5;j++){const a=j*Math.PI*2/5;ctx.beginPath();ctx.ellipse(x+Math.cos(a)*7,y-17+Math.sin(a)*7,5,8,a,0,Math.PI*2);ctx.fill()}ctx.fillStyle='#f9e9a4';ctx.beginPath();ctx.arc(x,y-17,3,0,Math.PI*2);ctx.fill()}
   for(let i=0;i<24;i++){const t=night*.00035+i*1.8;const bx=(rand(i,22)*.8+.1)*w+Math.sin(t)*22,by=(.25+rand(i,23)*.55)*h+Math.cos(t*1.4)*18;const wing=reduce()?8:5+Math.abs(Math.sin(night*.018+i))*8;ctx.save();ctx.translate(bx,by);ctx.rotate(Math.sin(t)*.3);ctx.fillStyle=['#e5b9dbbb','#a9c6ecbb','#f6d2a6cc'][i%3];ctx.beginPath();ctx.ellipse(-wing*.45,-3,wing*.55,7,-.45,0,Math.PI*2);ctx.ellipse(wing*.45,-3,wing*.55,7,.45,0,Math.PI*2);ctx.fill();ctx.fillStyle='#eee5ca';ctx.fillRect(-1,-4,2,10);ctx.restore()}for(const f of fireflies){if(!paused&&!reduce()){f.x=(f.x+Math.sin(night*.0007+f.p)*.000014*d+1)%1;f.y=(f.y+Math.cos(night*.0009+f.p)*.000012*d+1)%1}const x=f.x*w,y=f.y*h;const a=reduce()?.6:(.4+.5*Math.sin(night*.002+f.p));ctx.fillStyle='rgba(252,236,156,'+clamp(a,0,1)+')';ctx.shadowColor='#ffe59c';ctx.shadowBlur=16;ctx.beginPath();ctx.arc(x,y,2.4,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0}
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
  stopScene();scene=id;lobby.hidden=true;paused=false;night=0;lastShooting=0;shoots=[];
  const now=new Date(),moon=moonPhase(now),month=now.getMonth();
  stage=document.createElement('section');stage.className='hideaway-world hideaway-world-'+id;
  const title=cards.find(c=>c.id===id).title;
  const sub=id==='rooftop'?'The stars have been waiting for you.':id==='bedroom'?'Rain at the window, a warm light beside you.':id==='midnight'?'Follow the small lights between the flowers.':'A quiet corner to dream in.';
  stage.innerHTML=`<header class="hideaway-world-header"><button type="button" data-back aria-label="Return to the hideaways">← All hideaways</button><div><small>A LITTLE PLACE TO STAY</small><h2>${title}</h2><p>${sub}</p></div></header>${false?'<div></div>':`<div class="hideaway-scene" data-scene><canvas aria-label="${title} animated illustrated environment"></canvas><div class="hideaway-moon" aria-hidden="true"><span></span></div><div class="hideaway-scene-note" data-note></div></div><div class="hideaway-scene-actions"><button type="button" data-pause aria-pressed="false">Ⅱ Pause movement</button><button type="button" data-moment>✦ Make a little wish</button>${id==='bedroom'?'<button type="button" data-sound aria-pressed="false">☂ Rain sound: off</button>':''}</div><p class="hideaway-fact" data-fact></p>`}`;
  host.append(stage);
  sceneOn(stage.querySelector('[data-back]'),'click',stopScene);
  
  canvasBox=stage.querySelector('[data-scene]');canvas=stage.querySelector('canvas');ctx=canvas.getContext('2d');
  stars=Array.from({length:360},(_,i)=>({x:rand(i,1),y:rand(i,2)*.79,r:.5+rand(i,3)*1.55,p:rand(i,4)*Math.PI*2}));
  drops=Array.from({length:150},(_,i)=>({x:rand(i,8),y:rand(i,9)*700,speed:.12+rand(i,10)*.37,size:.6+rand(i,11)}));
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
  const note=stage.querySelector('[data-note]');note.textContent=id==='rooftop'?'Watch the sky. Shooting stars arrive every few seconds.':id==='bedroom'?'Rain against the window. No need to hurry.':'Fireflies are having their own little party.';
  if(id==='rooftop')sceneOn(canvasBox,'pointerdown',e=>{if(paused||reduce())return;const rect=canvasBox.getBoundingClientRect(),x=clamp((e.clientX-rect.left)/rect.width,.05,.70),y=clamp((e.clientY-rect.top)/rect.height,.02,.52);shoots.push({x,y,life:0,speed:.0006});note.textContent='You caught a little wish in the sky. ✦'});
  sceneOn(stage.querySelector('[data-moment]'),'click',()=>{note.textContent=id==='rooftop'?'Your wish has a little shooting star. ✦':littleLines[Math.floor(Math.random()*littleLines.length)];if(id==='rooftop'&&!reduce())shoots.push({x:.12+Math.random()*.48,y:.04+Math.random()*.22,life:0,speed:.0006})});
  sceneOn(stage.querySelector('[data-pause]'),'click',e=>{paused=!paused;e.currentTarget.setAttribute('aria-pressed',String(paused));e.currentTarget.textContent=paused?'▶ Resume movement':'Ⅱ Pause movement'});
  if(id==='rain')sceneOn(stage.querySelector('[data-sound]'),'click',e=>{toggleRain();e.currentTarget.textContent=rainOn?'☂ Rain sound: on':'☂ Rain sound: off'});
  const vis=()=>{if(document.hidden){paused=true;stopRain();stage?.querySelector('[data-pause]')?.setAttribute('aria-pressed','true')}};
  sceneOn(document,'visibilitychange',vis);
  resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvasBox);resize();tickAt=performance.now();raf=requestAnimationFrame(paint);
 }
 on(lobby,'click',e=>{const b=e.target.closest('[data-open]');if(b)openScene(b.dataset.open)});
 return ()=>{disposed=true;stopScene();cleanup.forEach(fn=>fn());host.classList.remove('hideaways-host');};
}
