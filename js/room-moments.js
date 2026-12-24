/** Contextual copy for Maha's room. No network, no personal profiling.
 * Uses local visit count and Kuwait-local time, never random on render.
 */
import {kuwaitParts} from './time.js';
const lines={
 "morning": [
  [
   "Good morning, trouble.",
   "The sun has clocked in. The blanket has filed a formal complaint.",
   "A little chai, a little sunshine, and zero urgent decisions."
  ],
  [
   "Morning, Dr. Maha.",
   "The plants are all standing to attention. Nobody told them this isn't an exam.",
   "The day looks better with a slow start, doesn't it?"
  ],
  [
   "Ah, the morning edition.",
   "The kettle and the flowers are gossiping again. Don't ask for the minutes.",
   "Today comes with your very own tiny plot twist."
  ],
  [
   "Look who's awake.",
   "The curtains are showing off. You don't have to compete with them.",
   "A perfectly ordinary morning, behaving rather beautifully."
  ],
  [
   "Hey, sunshine. Don't roll your eyes.",
   "The whole room has been practising its good-morning face.",
   "Official forecast: possible chai and entirely unnecessary happiness."
  ]
 ],
 "afternoon": [
  [
   "Afternoon, madam.",
   "The sofa has prepared a very convincing argument for taking a break.",
   "The clock votes for responsibilities. This room votes for chai."
  ],
  [
   "Is that Dr. Maha escaping her duties?",
   "We saw absolutely nothing. Even the plants signed an NDA.",
   "Your afternoon deserves a tiny, ridiculous subplot."
  ],
  [
   "Emergency chai meeting?",
   "The radio and the flower vase are fighting for your attention. Such drama.",
   "Minutes of today's meeting: relax for a moment."
  ],
  [
   "Hello, beautiful chaos.",
   "Your ordinary afternoon has been upgraded to 'potentially delightful'.",
   "No admission fee. The imaginary biscuits are on the house."
  ],
  [
   "Another day. Another tiny rebellion.",
   "You are officially permitted to enjoy five gloriously unproductive minutes.",
   "The whole room insists it's an excellent plan."
  ]
 ],
 "dusk": [
  [
   "Ah, golden-hour Maha.",
   "The sky put on its prettiest colours. Honestly, a bit of a show-off.",
   "The lamps are getting ready to take over."
  ],
  [
   "Evening, explorer.",
   "The cushions called a meeting. The outcome was: come sit down.",
   "No deadlines. Just a room full of little possibilities."
  ],
  [
   "The sky is being dramatic again.",
   "Meanwhile, the radio is auditioning to become your evening soundtrack.",
   "There might even be a tiny surprise behind a door."
  ],
  [
   "Well, hello, evening star.",
   "The house has switched on its warmest lights. Very fancy behaviour.",
   "Let the day loosen its shoelaces for a while."
  ],
  [
   "Maha, your evening has arrived.",
   "It brought golden light, a suspiciously cosy sofa, and no agenda whatsoever.",
   "One small detour before the night gets serious."
  ]
 ],
 "night": [
  [
   "Up late, night owl?",
   "The moon is conducting a surprise inspection. Your blanket passed.",
   "The lamps have saved you the cosiest corner."
  ],
  [
   "Hello from the tiny night shift.",
   "Only the lamps are working overtime. Everyone else is excused.",
   "Quiet hours. A little mischief is still allowed."
  ],
  [
   "Maha, the moon called.",
   "It suggested an early bedtime. Bold advice from somebody awake all night.",
   "Meanwhile, the room has kept a little light on."
  ],
  [
   "Still awake, madam?",
   "The city can carry on being busy. Your sofa has other plans.",
   "A soft landing for whichever kind of day this was."
  ],
  [
   "The stars are doing overtime.",
   "They have absolutely no idea what your schedule looks like. Lucky them.",
   "One quiet thing, one tiny smile, and then whatever you like."
  ]
 ]
};
export function copyForRoom(visits,date=new Date()){
 const {hour,minute}=kuwaitParts(date);
 const period=hour<5||hour>=21?'night':hour<12?'morning':hour<17?'afternoon':'dusk';
 const day=Number(kuwaitParts(date).date.replaceAll('-',''));
 const n=Math.max(1,Math.trunc(Number(visits)||1));
 const choices=lines[period];
 // First, second, third visits are deliberately different. Following visits
 // rotate by visit and local day so the room does not go stale for years.
 const ix=n<=3?n-1:((n+day)%choices.length+choices.length)%choices.length;
 const [heading,body,aside]=choices[ix];
 const label=n===1?'A LITTLE PLACE WITH YOUR NAME ON IT':n===2?'LOOK WHO KNOWS THE WAY':n===3?'THIRD VISIT · ZERO PAPERWORK':'ANOTHER DAY · A TINY PLOT TWIST';
 return {period,heading,body,aside,label,clock:{hour,minute}};
}
export const LIGHT_CHOICES=[
 {id:'auto',name:'Kuwait time',hint:'Follow the day'},
 {id:'daylight',name:'Daylight',hint:'Clear and airy'},
 {id:'golden',name:'Golden hour',hint:'Warm and gentle'},
 {id:'evening',name:'Evening',hint:'Soft light'},
 {id:'night',name:'Night',hint:'Low and cosy'},
 {id:'lamplight',name:'Lamplight',hint:'Just the warm corners'}
];
export function automaticLight(hour){
 return hour<5||hour>=21?'night':hour<7?'golden':hour<16?'daylight':hour<18?'golden':'evening';
}

/** Kuwait-local time changes the welcome; each scene keeps its own character. */
export function sceneMoment(period,scene){
 const invitation={
  morning:'The kettle is imaginary. The welcome is absolutely real.',
  afternoon:'Five minutes off duty, Doctor? The plants promise not to tell.',
  dusk:'The lamps are on. The sofa has called dibs on your company.',
  night:'The night shift has one rule: no pressure, only soft landings.'
 }[period]||'A little place for whichever kind of day this is.';
 const scenes={
  story:{
   morning:"Kuwait's skyline is showing off again. Typical.",
   afternoon:'Outside: a busy city. Inside: absolutely no attendance register.',
   dusk:'The Gulf has borrowed all the golden paint for the evening.',
   night:'The city twinkles. This corner stays wonderfully unbothered.'
  },
  kerala:{
   morning:'Kerala woke up wearing a fresh shade of green.',
   afternoon:'The monsoon has booked the window seat. Naturally.',
   dusk:'The palms are whispering. Very poor at keeping secrets.',
   night:'Jasmine, rain and the sort of quiet that feels like home.'
  },
  bengaluru:{
   morning:'Bengaluru has brought coffee, green trees and opinions.',
   afternoon:'Good news: the traffic cannot follow you into this room.',
   dusk:'The city lights are putting on their own little concert.',
   night:'Bengaluru is still awake. Your cosy corner has no curfew.'
  }
 };
 return {invitation,placeLine:scenes[scene]?.[period]||'A little place. Always here.'};
}
