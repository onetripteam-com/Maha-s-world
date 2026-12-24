/** Contextual copy for Maha's room. No network, no personal profiling.
 * Uses local visit count and Kuwait-local time, never random on render.
 */
import {kuwaitParts} from './time.js';
const lines={
 "morning": [
  [
   "Good morning, Mahaa ji.",
   "Come in, sleepyhead. Was the alarm being dramatic again? I've kept a little imaginary chaaya ready while you wake up.",
   "Tell me how you slept. The rest of the day can wait a minute."
  ],
  [
   "Morning, Habibiii.",
   "There she is! I was about to ask the sun why it started without you. Sit with me before you rush anywhere.",
   "Breakfast first, Doctor. Yes, I am going to be annoying about it."
  ],
  [
   "Good morning, Magaa.",
   "If I were there, I'd hand you a warm cup and let you complain about mornings until you smiled.",
   "You can be sleepy here. No need to impress anyone."
  ],
  [
   "Mahaa, look who's awake.",
   "Come here a second. I want to hear the first ridiculous thought you had this morning.",
   "And please don't tell me coffee counts as a complete breakfast."
  ],
  [
   "Morning, my favourite visitor.",
   "I saved you the quietest corner. Take your time getting ready; I'm in no hurry to send you into the world.",
   "Whatever today brings, come back and tell me the story."
  ]
 ],
 "afternoon": [
  [
   "There you are, Dr. Mahaa.",
   "How's the day treating you? And before you answer, did you actually have lunch? I know that look.",
   "Come sit for five minutes. I'm listening."
  ],
  [
   "Afternoon, Habibiii.",
   "Escaped the busy world for a moment? Good. I'll pretend not to notice if you're hiding from your to-do list.",
   "Tell me the funniest thing that's happened so far."
  ],
  [
   "Hey, Magaa. Come in.",
   "You look like you could use a break. I've got imaginary biscuits and very real bad jokes.",
   "No fixing everybody else's problems for the next five minutes, deal?"
  ],
  [
   "Mahaa ji, welcome back.",
   "I was just wondering whether you remembered to drink water. Apparently I've become that person.",
   "Sit. Tell me what your afternoon has been like."
  ],
  [
   "Hello, trouble.",
   "Did the day behave itself, or do we need to have words with it?",
   "Whatever happened, you've got a place to set it down here."
  ]
 ],
 "dusk": [
  [
   "Evening, Mahaa ji.",
   "Come in, leave the long day at the door. If I were there, I'd make chaaya and ask for the full, unedited version of your day.",
   "Start with the part that made you laugh."
  ],
  [
   "Habibiii, you're home.",
   "Shoes off, shoulders down. You don't have to be the responsible one for every single minute.",
   "I'm here for the stories, the complaints, and the comfortable silence."
  ],
  [
   "There she is. Evening, Magaa.",
   "I kept the warmest corner for you. The sky was showing off earlier; I thought you'd have liked it.",
   "Did you get a moment for yourself today?"
  ],
  [
   "Good evening, Doctor.",
   "Your shift might be over, but my extremely important question remains: what are we eating?",
   "Come sit. Nobody needs anything from you in here."
  ],
  [
   "Mahaa, come here.",
   "Tell me one tiny thing about today. Not the impressive part. The ordinary part you'd normally forget.",
   "I like hearing those bits too."
  ]
 ],
 "night": [
  [
   "Still awake, Habibiii?",
   "Come in quietly. The day's finished asking things of you, and I'm not about to start.",
   "Tell me what's on your mind, or don't. We can just sit."
  ],
  [
   "Good night, Mahaa ji.",
   "If I were there, I'd remind you to put the phone down and then probably keep talking for another five minutes. Terrible influence, I know.",
   "Rest well, Magaa. Tomorrow can wait."
  ],
  [
   "Doctor, it's late.",
   "You've looked after enough people today. Let someone fuss over you for a change, even if it's only through these words.",
   "Have some water, find the cool side of the pillow, and sleep."
  ],
  [
   "Hey, night owl.",
   "Is your brain opening seventeen tabs again? Come sit. We don't have to solve any of them tonight.",
   "I'm glad you stopped by before sleeping."
  ],
  [
   "Mahaa, you're here.",
   "No grand speech tonight. Just a quiet place, a little warmth, and me hoping you get the gentlest sleep.",
   "Good night, Habibiii. No reply needed."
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
 const label=n===1?'COME IN, MAHAA ♡':n===2?'LOOK WHO IS BACK ♡':n===3?'I SAVED YOU A PLACE ♡':'ALWAYS HAPPY TO SEE YOU ♡';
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
