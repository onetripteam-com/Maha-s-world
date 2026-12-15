/** The postbox calendar uses Kuwait dates, the same rules as sealed letters.
 * No timer, external calls or date guessing.
 */
import {occasionDate,dayNumber,kuwaitDay,unlockStatus} from './letter-unlocks.js';
const shortDate=ymd=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(ymd+'T12:00:00Z'));
const occasionNames={christmas:'Christmas',easter:'Easter',birthday:"Maha's birthday",onam:'Onam',newyear:'New Year'};
export function postboxCalendarHighlight(letters,now=new Date()){
 const today=kuwaitDay(now),year=Number(today.slice(0,4)),todayN=dayNumber(today);
 const options=(Array.isArray(letters)?letters:[]).filter(l=>l.section==='occasion').flatMap(letter=>
  [year-1,year,year+1].map(y=>({letter,date:occasionDate(letter.unlock,y)}))
 ).filter(x=>x.date&&Number.isFinite(dayNumber(x.date)));
 const readable=options.filter(x=>{
  const diff=todayN-dayNumber(x.date);
  return diff>=0&&diff<=10&&unlockStatus(x.letter.unlock,{},now).open;
 }).sort((a,b)=>dayNumber(b.date)-dayNumber(a.date));
 const current=readable[0];
 if(current){
  const diff=todayN-dayNumber(current.date),name=occasionNames[current.letter.occasion]||current.letter.title;
  return {id:current.letter.id,title:diff===0?'Today has its own little envelope.':'A little wish is still waiting.',name,when:shortDate(current.date),
   description:diff===0?`It's ${name} in Kuwait. I saved a few words just for today.`:`That little ${name} note is still here if you feel like reading it.`,
   ready:true,days:0};
 }
 const next=options.filter(x=>dayNumber(x.date)>todayN).sort((a,b)=>dayNumber(a.date)-dayNumber(b.date))[0];
 if(!next)return null;
 const days=dayNumber(next.date)-todayN,name=occasionNames[next.letter.occasion]||next.letter.title;
 return {id:next.letter.id,title:'A little date to look forward to.',name,when:shortDate(next.date),
  description:`${name} is ${days===1?'tomorrow':`in ${days} days`}. I tucked away a wish for that day. No need to count down with me.`,
  ready:false,days};
}
