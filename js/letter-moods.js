/** Maha chooses how the day feels before a letter is suggested.
 * No mood is guessed or saved. Every choice maps to a fixed, compatible note.
 * A personal "Do you miss me?" letter is NEVER offered automatically.
 */
export const MOOD_CHOICES=Object.freeze([
 {id:'rough',label:'It has been a rough day',hint:'Something soft. No cheering required.',symbol:'☁',letterId:'when-tired'},
 {id:'home',label:'I am missing home',hint:'A little Kerala warmth.',symbol:'⌂',letterId:'when-miss-home'},
 {id:'thoughts',label:'My head is too full',hint:'A quieter page for busy thoughts.',symbol:'⋯',letterId:'when-overthinking'},
 {id:'nervous',label:'I am nervous about something',hint:'A steady thought, no big speech.',symbol:'✧',letterId:'when-nervous'},
 {id:'awake',label:'I cannot sleep',hint:'A note for the midnight thinker.',symbol:'☾',letterId:'when-cant-sleep'},
 {id:'mum',label:'Am I doing enough as a mum?',hint:'A few words for you, Amma.',symbol:'♡',letterId:'when-mum'},
 {id:'lonely',label:'I could use some company',hint:'Stay a little longer.',symbol:'☾',letterId:'when-lonely'},
 {id:'prayer',label:'Say a prayer for me',hint:'You can borrow my words.',symbol:'✧',letterId:'when-prayer'},
 {id:'laugh',label:'Please make me laugh',hint:'Absolute nonsense. You have been warned.',symbol:'✳',letterId:'when-laugh'},
 {id:'good',label:'Something good happened!',hint:'The imaginary confetti is ready.',symbol:'✦',letterId:'when-great-news'},
 {id:'wander',label:'I just want a little escape',hint:'No mood to explain. Let us wander.',symbol:'↗',letterId:'when-change-scene'}
]);
export function letterForMood(mood,letters=[]){
 const option=MOOD_CHOICES.find(o=>o.id===mood);
 if(!option)return null;
 return letters.find(l=>l.id===option.letterId&&l.section==='openWhen'&&l.unlock?.type==='always')||null;
}
