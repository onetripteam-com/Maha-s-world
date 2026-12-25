/** Original, offline, nature-inspired ambient textures for Habibiii FM.
 * Generated on demand using Web Audio, not sampled field recordings.
 * Each station has a distinct sound profile; no automatic playback.
 */
const P={
 forest:{low:140,high:2600,gain:.17,mod:.17,depth:.10},
 ocean:{low:60,high:1700,gain:.40,mod:.115,depth:.8},
 night:{low:95,high:850,gain:.17,mod:.08,depth:.4},
 birds:{low:180,high:2500,gain:.09,mod:.17,depth:.08},
 rain:{low:280,high:4200,gain:.29,mod:.13,depth:.12}
};
export function makeRadioAtmosphere(){
 let context=null,nodes=[],activeStation=null,version=0,recording=null;
 const stop=()=>{
  version++;
  const old=context;
  if(recording){recording.pause();recording.removeAttribute('src');recording.load();recording=null;}
  context=null;activeStation=null;
  for(const n of nodes){try{n.stop?.()}catch{}try{n.disconnect()}catch{}}
  nodes=[];
  if(old)old.close().catch(()=>{});
 };
 const start=async(station,audioUrl=null)=>{
  stop();
  const ticket=version;
  // When real ambience is supplied later, use it before synthesized fallback.
  if(typeof audioUrl==='string'&&/^\.\/assets\/fm\/[a-z0-9-]+\.(mp3|wav|ogg|m4a)$/i.test(audioUrl)){
   const player=new Audio(new URL(audioUrl,document.baseURI).href);
   recording=player;player.loop=true;player.volume=.65;player.preload='auto';
   try{
    await player.play();
    if(ticket!==version){player.pause();return false}
    activeStation=station;return true;
   }catch(error){
    if(ticket!==version)return false;
    player.pause();recording=null;
    console.warn('Using synthesized fallback soundscape',error);
   }
  }
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return false;
  const p=P[station]||P.rain;
  try{
   const ac=new AC();context=ac;await ac.resume();
   if(ticket!==version){ac.close().catch(()=>{});return false}
   const bus=ac.createGain();bus.gain.value=0;bus.connect(ac.destination);nodes.push(bus);
   // Continuous stochastic texture, crossfade-free long loop with a short tapered edge.
   const length=ac.sampleRate*12,buffer=ac.createBuffer(1,length,ac.sampleRate);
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
   if(station==='rain'||station==='forest'||station==='birds'||station==='night'){
    // Small events are written into a looping buffer, so they continue for as long
    // as the station is playing rather than stopping after a few seconds.
    const events=ac.createBuffer(1,length,ac.sampleRate),v=events.getChannelData(0);
    const spacing=station==='rain'?.11:station==='night'?.95:station==='birds'?.40:1.25;
    const count=Math.floor(12/spacing);
    for(let j=0;j<count;j++){
     const t=j*spacing+(Math.random()-.5)*spacing*.65;
     const begin=Math.max(0,Math.round(t*ac.sampleRate));
     const dur=station==='rain'?.055:station==='night'?.48:.26;
     const n=Math.min(v.length-begin,Math.round(dur*ac.sampleRate));
     const f=station==='night'?2200+Math.random()*500:station==='birds'?950+Math.random()*1050:station==='forest'?680+Math.random()*480:1400+Math.random()*1200;
     for(let k=0;k<n;k++){
      const sec=k/ac.sampleRate;
      const env=Math.pow(Math.sin(Math.PI*k/n),2);
      const sound=station==='rain'?(Math.random()*2-1)*Math.exp(-sec*90):
       station==='night'?Math.sin(2*Math.PI*f*sec)*Math.sin(2*Math.PI*23*sec)*env:
       Math.sin(2*Math.PI*(f*sec+(station==='birds'?270:120)*sec*sec))*env;
      v[begin+k]+=sound*(station==='rain'?.24:station==='night'?.015:station==='birds'?.085:.045);
     }
    }
    const accents=ac.createBufferSource(),accentGain=ac.createGain();
    accents.buffer=events;accents.loop=true;accentGain.gain.value=.85;
    accents.connect(accentGain).connect(bus);accents.start();
    nodes.push(accents,accentGain);
   }
   if(station==='ocean'||station==='night'){
    // A gentle rise and fall, slow for surf, a little lighter for wind.
    const lfo=ac.createOscillator(),amount=ac.createGain();
    lfo.type='sine';lfo.frequency.value=p.mod;amount.gain.value=p.depth*p.gain*.45;
    lfo.connect(amount).connect(noiseGain.gain);lfo.start();nodes.push(lfo,amount);
    noiseGain.gain.value=p.gain*(1-p.depth*.5);
   }
   bus.gain.setTargetAtTime(.68,ac.currentTime,.55);
   activeStation=station;
   return true;
  }catch(error){if(ticket===version)stop();console.warn('Soundscape unavailable',error);return false}
 };
 return {start,stop,get active(){return activeStation!==null},get station(){return activeStation}};
}
