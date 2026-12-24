import {kuwaitParts} from './time.js';
export const DAILY_PERIODS=['morning','afternoon','evening','night','anytime'];
export function dailyPeriod(hour){return hour<5||hour>=21?'night':hour<12?'morning':hour<17?'afternoon':'evening';}
export function validateDailyNotes(data){
 if(!data||Array.isArray(data)||typeof data!=='object'||data.schemaVersion!==2||data.timeZone!=='Asia/Kuwait')throw Error('Expected time-aware daily notes (schemaVersion 2, Asia/Kuwait).');
 for(const key of DAILY_PERIODS)if(!Array.isArray(data[key])||!data[key].length||data[key].length>500||data[key].some(s=>typeof s!=='string'||!s.trim()||s.length>12000))throw Error('Invalid or empty daily notes category: '+key);
 return true;
}
export function noteForTime(data,date=new Date()){
 if(!data)return null;
 const time=kuwaitParts(date),period=dailyPeriod(time.hour);
 const pool=Array.isArray(data)?data:(Array.isArray(data[period])&&data[period].length?data[period]:data.anytime);
 if(!Array.isArray(pool)||!pool.length)return null;
 const day=Number(time.date.replaceAll('-',''));
 const index=(day+({morning:0,afternoon:1,evening:2,night:3}[period]||0))%pool.length;
 return {text:pool[index],period,date:time.date};
}
