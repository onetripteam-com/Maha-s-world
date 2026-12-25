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
   if(station==='rain'||station==='stream'||station==='forest'){
    // Small events are written into a looping buffer, so they continue for as long
    // as the station is playing rather than stopping after a few seconds.
    const events=ac.createBuffer(1,length,ac.sampleRate),v=events.getChannelData(0);
    const spacing=station==='rain'?.11:station==='stream'?.27:.64;
    const count=Math.floor(8/spacing);
    for(let j=0;j<count;j++){
     const t=j*spacing+(Math.random()-.5)*spacing*.65;
     const begin=Math.max(0,Math.round(t*ac.sampleRate));
     const dur=station==='rain'?.055:station==='stream'?.16:.23;
     const n=Math.min(v.length-begin,Math.round(dur*ac.sampleRate));
     const f=station==='forest'?950+Math.random()*900:station==='stream'?260+Math.random()*360:1100+Math.random()*1600;
     for(let k=0;k<n;k++){
      const sec=k/ac.sampleRate;
      const env=Math.pow(Math.sin(Math.PI*k/n),2);
      const sound=station==='rain'?(Math.random()*2-1)*Math.exp(-sec*90):
       Math.sin(2*Math.PI*(f*sec+(station==='forest'?230: -170)*sec*sec))*env;
      v[begin+k]+=sound*(station==='rain'?.30:station==='stream'?.065:.058);
     }
    }
    const accents=ac.createBufferSource(),accentGain=ac.createGain();
    accents.buffer=events;accents.loop=true;accentGain.gain.value=.85;
    accents.connect(accentGain).connect(bus);accents.start();
    nodes.push(accents,accentGain);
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
