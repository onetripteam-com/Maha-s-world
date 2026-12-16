/** The postbox calendar uses Kuwait dates, the same rules as sealed letters.
 * No timer, external calls or date guessing.
 */
import {occasionDates,dayNumber,kuwaitDay} from './letter-unlocks.js';
const shortDate=ymd=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(ymd+'T12:00:00Z'));
const occasionNames={christmas:'Christmas',easter:'Easter',birthday:"Maha's birthday",onam:'Onam',newyear:'New Year',
 mothersday:'Mother’s Day',palmsunday:'Palm Sunday',maundythursday:'Maundy Thursday',goodfriday:'Good Friday',pentecost:'Pentecost'};
// Surface today's letters first, including coincident dates, then the next openings.
export function calendarShelf(letters,now=new Date()){
 const today=dayNumber(kuwaitDay(now));
 return letters.filter(l=>l.section==='occasion').map(letter=>{
  const dates=occasionDates(letter.unlock,now);
  const date=dates.find(d=>dayNumber(d)>=today-10);
  const delta=date?dayNumber(date)-today:Infinity;
  const ready=delta<=0;
  return {letter,date,delta,ready,name:occasionNames[letter.occasion]||letter.title,
   when:date?shortDate(date):'Date pending'};
 }).sort((a,b)=>Number(b.ready)-Number(a.ready)||(a.ready?b.delta-a.delta:a.delta-b.delta));
}
export function postboxCalendarHighlight(letters,now=new Date()){
 const events=calendarShelf(Array.isArray(letters)?letters:[],now).filter(e=>e.date);
 const first=events[0];
 if(!first)return null;
 const {letter,name,when,ready,delta}=first;
 const same=events.filter(e=>e.date===first.date);
 const names=same.map(e=>e.name).join(' and ');
 if(ready){
  const title=delta===0?(same.length>1?'Two letters for you today.':'Today has its own little envelope.'):'A letter is still waiting.';
  const description=delta===0?'Today in Kuwait · '+names+'.':name+' was on '+when+'. You can still read this letter.';
  return {id:letter.id,title,description,name,when,ready,days:0,choices:same.map(e=>({id:e.letter.id,name:e.name}))};
 }
 return {id:letter.id,title:'A letter to look forward to.',name,when,
  description:names+' '+(same.length>1?'are':'is')+' '+(delta===1?'tomorrow':'in '+delta+' days')+'. No need to count down with me.',
  ready:false,days:delta};
}
