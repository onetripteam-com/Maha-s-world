import {kuwaitParts} from './time.js';
export const DAILY_PERIODS=['morning','afternoon','evening','night','anytime'];
export const EXTRA_TAGS=['morning','afternoon','evening','night','universal'];
export const VISIT_GAP_MS=15*60*1000;
export function dailyPeriod(hour){return hour<5||hour>=21?'night':hour<12?'morning':hour<17?'afternoon':'evening';}
export function validateDailyNotes(data){
 if(!data||Array.isArray(data)||typeof data!=='object'||data.schemaVersion!==3||data.timeZone!=='Asia/Kuwait')throw Error('Expected categorized daily notes (schemaVersion 3, Asia/Kuwait).');
 for(const key of DAILY_PERIODS)if(!Array.isArray(data[key])||!data[key].length||data[key].length>500||data[key].some(s=>typeof s!=='string'||!s.trim()||s.length>12000))throw Error('Invalid or empty daily notes category: '+key);
 if(!Array.isArray(data.anytimeTags)||data.anytimeTags.length!==data.anytime.length||data.anytimeTags.some(tag=>!EXTRA_TAGS.includes(tag)))throw Error('Every Anytime note needs a matching time tag.');
 return true;
}
const dateNumber=date=>Math.floor(Date.parse(date+'T00:00:00Z')/86400000);
export function noteForVisit(data,date=new Date(),visit=1,used=[]){
 if(!data)return null;
 const time=kuwaitParts(date),period=dailyPeriod(time.hour),day=dateNumber(time.date);
 const first=Array.isArray(data)?data:data[period];
 if(!Array.isArray(first)||!first.length)return null;
 if(visit<=1||!Array.isArray(data.anytime)||!data.anytime.length)
  return {text:first[((day%first.length)+first.length)%first.length],period,date:time.date,kind:'primary',visit:1};
 const eligible=data.anytime.map((text,i)=>({text,i,tag:data.anytimeTags?.[i]||'universal'}))
  .filter(item=>item.tag===period||item.tag==='universal');
 const specific=eligible.filter(item=>item.tag===period),universal=eligible.filter(item=>item.tag==='universal');
 const ordered=[...specific,...universal];
 if(!ordered.length)return {text:first[day%first.length],period,date:time.date,kind:'primary',visit};
 const unused=ordered.filter(item=>!used.includes(item.i));
 const pool=unused.length?unused:ordered;
 const item=pool[(day+visit-2)%pool.length];
 return {text:item.text,period,date:time.date,kind:'anytime',tag:item.tag,index:item.i,visit};
}
export function noteForTime(data,date=new Date()){return noteForVisit(data,date,1);}
const KEY='maha.daily.visit.v3';
export function noteForReturn(data,date=new Date(),storage=globalThis.localStorage){
 const time=kuwaitParts(date),period=dailyPeriod(time.hour),now=date.getTime(),slot=time.date+':'+period;
 let state={slot:'',lastSeen:0,visit:0,used:[],day:time.date,note:null};
 try{const saved=JSON.parse(storage?.getItem(KEY)||'null');if(saved&&typeof saved==='object')state={...state,...saved};}catch{}
 if(state.day!==time.date)state={slot:'',lastSeen:0,visit:0,used:[],day:time.date,note:null};
 const same=state.slot===slot;
 const quickReturn=same&&now-state.lastSeen<VISIT_GAP_MS&&now>=state.lastSeen;
 if(quickReturn&&state.note){
  try{storage?.setItem(KEY,JSON.stringify({...state,lastSeen:now}));}catch{}
  return state.note;
 }
 const visit=(same?state.visit:0)+1;
 const used=Array.isArray(state.used)?[...state.used]:[];
 const result=noteForVisit(data,date,visit,used);
 if(result?.kind==='anytime'&&!used.includes(result.index))used.push(result.index);
 try{storage?.setItem(KEY,JSON.stringify({slot,day:time.date,lastSeen:now,visit,used,note:result}));}catch{}
 return result;
}
