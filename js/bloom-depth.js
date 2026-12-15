/** Restrained back-petal geometry to complete silhouettes of small selected
 * flowers when they are composited over an existing photographic bouquet.
 * Original botanical.js remains the detailed foreground and source of truth.
 * No extra photographed image or ceramic is painted over the real room.
 */
const ellipse=(cx,cy,rx,ry,angle,fill,stroke='#382d2530')=>
 `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${angle} ${cx} ${cy})" fill="${fill}" stroke="${stroke}" stroke-width=".65"/>`;
const ring=(n,r,cx,cy,rx,ry,fill)=>Array.from({length:n},(_,i)=>{
 const a=2*Math.PI*i/n;
 const x=cx+Math.sin(a)*r,y=cy-Math.cos(a)*r;
 return ellipse(x.toFixed(2),y.toFixed(2),rx,ry,180*i*2/n,typeof fill==='function'?fill(i):fill);
}).join('');
export function completeBloomSilhouette(id){
 switch(id){
 case 'orchid':
  // Orchids have three sepals, two broad petals and a small lip.
  return '<g class="bloom-depth bloom-depth-orchid" opacity=".88">'
   +ellipse(-13,-5,12,8,-27,'#c49ac6')+ellipse(13,-5,12,8,27,'#c49ac6')
   +ellipse(-10,12,7,11,-34,'#d1b3d4')+ellipse(10,12,7,11,34,'#d1b3d4')
   +ellipse(0,-15,9,13,0,'#e0c9df')
   +'<path d="M-8 3Q0 14 8 3Q6 17 0 21Q-6 17-8 3Z" fill="#b56a9e" stroke="#7f507c" stroke-width=".65"/>'
   +'</g>';
 case 'lily':
  return '<g class="bloom-depth bloom-depth-lily" opacity=".78">'
   +Array.from({length:6},(_,i)=>`<path d="M-3.5 -3Q-10 -19 0 -29Q10 -19 3.5 -3Z" transform="rotate(${i*60})" fill="${i%2?'#f8e9db':'#fff5e5'}" stroke="#b4947e" stroke-width=".7"/>`).join('')
   +'</g>';
 case 'peony':
  return '<g class="bloom-depth bloom-depth-peony" opacity=".8">'
   +ring(9,12,0,0,9,14,i=>i%2?'#f0b4b9':'#f6ced0')
   +ring(7,5,0,0,7,9,i=>i%2?'#d891a2':'#edafbd')+'</g>';
 case 'tulip':
  return '<g class="bloom-depth bloom-depth-tulip" opacity=".82">'
   +'<path d="M-17 5Q-19 -11 -13 -23Q-7 -17 0 -15Q10 -20 14 -25Q20 -12 17 5Q10 18 0 18Q-11 18-17 5Z" fill="#d67e79" stroke="#894d56" stroke-width=".85"/>'
   +'<path d="M-9 5Q-12 -11 0 -25Q12 -13 9 5Q6 17 0 18Q-8 14-9 5Z" fill="#f1aaa0" opacity=".85"/>'
   +'</g>';
 case 'daisy':case 'daisies':
  return '<g class="bloom-depth bloom-depth-daisy" opacity=".85">'+ring(13,12,0,0,4,10,i=>i%3?'#faf8eb':'#f0ebdc')+'</g>';
 case 'frangipani':
  return '<g class="bloom-depth bloom-depth-frangipani" opacity=".85">'+ring(5,8,0,0,8,12,i=>i%2?'#fff5da':'#f3f0df')+'</g>';
 case 'rose':
  return '<g class="bloom-depth bloom-depth-rose" opacity=".48">'+ring(7,9,0,0,7,9,'#c97884')+'</g>';
 case 'sunflower':case 'sunflowers':
  return '<g class="bloom-depth bloom-depth-sunflower" opacity=".75">'+ring(18,11,0,0,4,11,i=>i%2?'#e8ab45':'#f6cb65')+'</g>';
 default:return '';
 }
}
