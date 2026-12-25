/** One-day room surprises. The display date is ALWAYS the current day in Kuwait.
 * This deliberately does not reuse the letter shelf's 10-day grace period. */
import {kuwaitDay,occasionDate} from './letter-unlocks.js';
export const SPECIAL_ROOM_DAYS=Object.freeze([
 {id:'newyear',name:'New Year',rule:{type:'annual',month:1,day:1},image:'new-year.avif'},
 {id:'womensday',name:'Women’s Day',rule:{type:'annual',month:3,day:8},image:'womens-day.avif'},
 {id:'palmsunday',name:'Palm Sunday',rule:{type:'festival',name:'palmsunday'},image:'palm-sunday.avif'},
 {id:'easter',name:'Easter Sunday',rule:{type:'festival',name:'easter'},image:'easter.avif'},
 {id:'birthday',name:'Maha’s Birthday',rule:{type:'annual',month:7,day:7},image:'birthday.avif'},
 {id:'onam',name:'Onam',rule:{type:'festival',name:'onam'},image:'onam.avif'},
 {id:'christmas',name:'Christmas',rule:{type:'festival',name:'christmas'},image:'christmas.avif'}
]);
export function specialRoomDay(now=new Date()){
 const today=kuwaitDay(now),year=Number(today.slice(0,4));
 return SPECIAL_ROOM_DAYS.find(day=>occasionDate(day.rule,year)===today)||null;
}
export function specialRoomImage(day){return day?'./assets/special-days/'+day.image:null;}
/** Always show a working room if seasonal artwork has not been published yet. */
export const SPECIAL_ROOM_FALLBACK='./assets/rooms/maha-kuwait.webp';
export function preloadSpecialRoomImage(day){
 const src=specialRoomImage(day);
 if(!src)return Promise.resolve(SPECIAL_ROOM_FALLBACK);
 if(typeof Image==='undefined')return Promise.resolve(src);
 return new Promise(resolve=>{const image=new Image();image.onload=()=>resolve(src);image.onerror=()=>resolve(SPECIAL_ROOM_FALLBACK);image.src=src;});
}
