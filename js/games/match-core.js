/** Pure deterministic-friendly match-three model. No DOM or timers. */
export const SIZE=6, KINDS=5;
export const typeOf=x=>x%KINDS;
export const swap=(a,i,j)=>{const b=a.slice();[b[i],b[j]]=[b[j],b[i]];return b};
export function matches(board){
 const groups=[];
 for(let r=0;r<SIZE;r++){let c=0;while(c<SIZE){let e=c+1;while(e<SIZE&&typeOf(board[r*SIZE+e])===typeOf(board[r*SIZE+c]))e++;if(e-c>=3)groups.push(Array.from({length:e-c},(_,k)=>r*SIZE+c+k));c=e}}
 for(let c=0;c<SIZE;c++){let r=0;while(r<SIZE){let e=r+1;while(e<SIZE&&typeOf(board[e*SIZE+c])===typeOf(board[r*SIZE+c]))e++;if(e-r>=3)groups.push(Array.from({length:e-r},(_,k)=>(r+k)*SIZE+c));r=e}}
 return groups;
}
export const adjacent=(i,j)=>Number.isInteger(i)&&Number.isInteger(j)&&Math.floor(i/SIZE)<SIZE&&Math.floor(j/SIZE)<SIZE&&Math.abs(Math.floor(i/SIZE)-Math.floor(j/SIZE))+Math.abs(i%SIZE-j%SIZE)===1;
export function possible(board){for(let i=0;i<board.length;i++){for(const j of [i+1,i+SIZE])if(j<board.length&&adjacent(i,j)&&(board[i]>=KINDS||board[j]>=KINDS||matches(swap(board,i,j)).length))return [i,j]}return null}
export function createBoard(rng=Math.random){
 for(let attempt=0;attempt<100;attempt++){const b=[];for(let i=0;i<SIZE*SIZE;i++){const valid=[];for(let v=0;v<KINDS;v++){if(i%SIZE>1&&b[i-1]===v&&b[i-2]===v)continue;if(i>=SIZE*2&&b[i-SIZE]===v&&b[i-SIZE*2]===v)continue;valid.push(v)}b[i]=valid[Math.floor(rng()*valid.length)]}if(possible(b))return b}
 throw Error('Could not build legal match board');
}
export function resolve(board,i,j,rng=Math.random){
 if(!adjacent(i,j))return {board:board.slice(),valid:false,collected:0,chains:0};
 let b=swap(board,i,j),groups=matches(b),power=[b[i],b[j]].filter(v=>v>=KINDS);
 if(!groups.length&&!power.length)return {board:board.slice(),valid:false,collected:0,chains:0};
 let collected=0,chains=0,specials=0;
 while(chains++<30){const removed=new Set(groups.flat()),future=new Map();
  if(chains===1){
   for(const k of [i,j]){if(b[k]>=KINDS){const t=b[k];if(t>=10){for(let n=0;n<b.length;n++)if(typeOf(b[n])===typeOf(t))removed.add(n)}else for(let n=Math.floor(k/SIZE)*SIZE;n<Math.floor(k/SIZE)*SIZE+SIZE;n++)removed.add(n)}}
  }
  for(const group of groups){if(group.length>=4){const pivot=chains===1&&group.includes(j)?j:group[Math.floor(group.length/2)];const base=typeOf(b[pivot]);future.set(pivot,group.length>=5?10+base:5+base);removed.delete(pivot);specials++}}
  for(const k of [...removed]){if(b[k]>=KINDS&&b[k]<10){for(let n=Math.floor(k/SIZE)*SIZE;n<Math.floor(k/SIZE)*SIZE+SIZE;n++)removed.add(n)}}
  collected+=removed.size;
  for(const k of removed)b[k]=-1;
  for(const [k,v] of future)b[k]=v;
  for(let c=0;c<SIZE;c++){const keep=[];for(let r=SIZE-1;r>=0;r--)if(b[r*SIZE+c]>=0)keep.push(b[r*SIZE+c]);for(let r=SIZE-1;r>=0;r--)b[r*SIZE+c]=keep[SIZE-1-r]??Math.floor(rng()*KINDS)}
  groups=matches(b);
  if(!groups.length)break;
 }
 if(!possible(b))b=createBoard(rng);
 return {board:b,valid:true,collected,chains,specials};
}
