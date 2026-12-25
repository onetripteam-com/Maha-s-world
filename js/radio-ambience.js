/** Original, offline, nature-inspired ambient textures for Habibiii FM.
 * Generated on demand using Web Audio, not sampled field recordings.
 * Each station has a distinct sound profile; no automatic playback.
 */
const P={
 rain:{low:280,high:4500,gain:.21,mod:.13,depth:.13},
 stream:{low:180,high:2450,gain:.19,mod:.55,depth:.10},
 forest:{low:250,high:3100,gain:.075,mod:.17,depth:.12},
 ocean:{low:75,high:1350,gain:.30,mod:.105,depth:.8},
 breeze:{low:90,high:900,gain:.13,mod:.085,depth:.65}
};
export function makeRadioAtmosphere(){
 let context=null,nodes=[],activeStation=null,version=0;
 const stop=()=>{
  version++;
  const old=context;
  context=null;activeStation=null;
  for(const n of nodes){try{n.stop?.()}catch{}try{n.disconnect()}catch{}}
  nodes=[];
  if(old)old.close().catch(()=>{});
 };
 const start=async station=>{
  stop();
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return false;
  const ticket=version,p=P[station]||P.rain;
  try{
   const ac=new AC();context=ac;await ac.resume();
   if(ticket!==version){ac.close().catch(()=>{});return false}
   const bus=ac.createGain();bus.gain.value=0;bus.connect(ac.destination);nodes.push(bus);
   // Continuous stochastic texture, crossfade-free long loop with a short tapered edge.
   const length=ac.sampleRate*8,buffer=ac.createBuffer(1,length,ac.sampleRate);
   const arr=buffer.getChannelData(0);let seed=731+station.length*233;
   for(let i=0;i<length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const fade=Math.min(1,i/1800,(length-i-1)/1800);
    arr[i]=((seed/4294967295)*2-1)*Math.max(0,fade);
   }
   const src=ac.createBufferSource();src.buffer=buffer;src.loop=true;
   const hp=ac.createBiquadFilter();hp.type='highpass';hp.frequency.value=p.low;
   const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=p.high;
   const noiseGain=ac.createGain();noiseGain.gain.value=p.gain;
   src.connect(hp).connect(lp).connect(noiseGain).connect(bus);
   src.start();nodes.push(src,hp,lp,noiseGain);
   const osc=(freq,type,gain,startAt=ac.currentTime,seconds=null)=>{
    const o=ac.createOscillator(),g=ac.createGain();
    o.type=type;o.frequency.value=freq;g.gain.value=gain;
    o.connect(g).connect(bus);o.start(startAt);
    if(seconds)o.stop(startAt+seconds);
    nodes.push(o,g);return {o,g};
   };
   if(station==='rain'){
    // Fine rainfall with sparse, very quiet individual drops.
    const drops=ac.createBuffer(1,Math.round(ac.sampleRate*.12),ac.sampleRate);
    const d=drops.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*.014));
    for(let j=0;j<70;j++){
     const t=ac.currentTime+.15+j*.17+Math.random()*.15;
     const drop=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
     drop.buffer=drops;f.type='bandpass';f.frequency.value=800+Math.random()*2600;f.Q.value=1.3;
     g.gain.value=.018+Math.random()*.014;drop.connect(f).connect(g).connect(bus);
     drop.start(t);nodes.push(drop,f,g);
    }
   }
   if(station==='stream'){
    // A few gentle, irregular water-like bubbling tones over moving water.
    for(let j=0;j<65;j++){
     const t=ac.currentTime+.2+j*.19+Math.random()*.19;
     const f=290+Math.random()*510;
     const {o,g}=osc(f,'sine',0,t,.10+Math.random()*.13);
     o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.58,t+.10);
     g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.013,t+.015);
     g.gain.exponentialRampToValueAtTime(.0001,t+.115);
    }
   }
   if(station==='forest'){
    // Intermittent chirps over light leafy wind.
    for(let j=0;j<34;j++){
     const t=ac.currentTime+.4+j*.38+Math.random()*.6,f=930+Math.random()*1050;
     const {o,g}=osc(f,'sine',0,t,.18);
     o.frequency.setValueAtTime(f,t);o.frequency.linearRampToValueAtTime(f*1.27,t+.07);
     o.frequency.linearRampToValueAtTime(f*.94,t+.15);
     g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.025,t+.025);
     g.gain.exponentialRampToValueAtTime(.0001,t+.17);
    }
   }
   if(station==='ocean'||station==='breeze'){
    // A gentle rise and fall, slow for surf, a little lighter for wind.
    const lfo=ac.createOscillator(),amount=ac.createGain();
    lfo.type='sine';lfo.frequency.value=p.mod;amount.gain.value=p.depth*p.gain*.45;
    lfo.connect(amount).connect(noiseGain.gain);lfo.start();nodes.push(lfo,amount);
    noiseGain.gain.value=p.gain*(1-p.depth*.5);
   }
   bus.gain.setTargetAtTime(.25,ac.currentTime,.65);
   activeStation=station;
   return true;
  }catch(error){if(ticket===version)stop();console.warn('Soundscape unavailable',error);return false}
 };
 return {start,stop,get active(){return activeStation!==null},get station(){return activeStation}};
}
