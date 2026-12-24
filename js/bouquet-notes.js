/** A small conversation about the seven flowers Maha actually chose. */
const names={rose:'rose',daisy:'daisy',sunflower:'sunflower',tulip:'tulip',peony:'peony',lily:'lily',orchid:'orchid',lavender:'lavender',jasmine:'jasmine',frangipani:'frangipani',hibiscus:'hibiscus',iris:'iris',lotus:'lotus'};
const asPlural=(name,count)=>count===1?name:(name==='daisy'?'daisies':name==='lily'?'lilies':name==='hibiscus'?'hibiscuses':name+'s');
const aside={
 rose:'And that rose? I knew you would notice it.',
 daisy:'That little daisy looks so pleased with itself.',
 sunflower:'The sunflower is taking up all the attention. Typical.',
 tulip:'I like the tulip right there. Leave it, leave it.',
 peony:'The peony is being a bit dramatic, no?',
 lily:'That lily looks lovely beside the others.',
 orchid:'Oh, the orchid is definitely showing off.',
 lavender:'I like how the lavender softens everything.',
 jasmine:'That jasmine is tiny. I am glad you spotted it.',
 frangipani:'That frangipani makes me think of a warm afternoon.',
 hibiscus:"The hibiscus is impossible to ignore, isn't it?",
 iris:'I would not have guessed the iris. Nice choice.',
 lotus:'The lotus looks so calm in the middle of all this.'
};
export function bouquetPresentation(selected=[]){
 const picks=Array.isArray(selected)?selected.slice(0,7).filter(id=>Object.hasOwn(names,id)):[];
 if(picks.length!==7)return {title:'Come, pick your flowers.',message:'You choose, Magaa. I will hold them for you.',arrival:'Whenever you are ready, we can put them in the room.'};
 const counts=new Map();for(const id of picks)counts.set(id,(counts.get(id)||0)+1);
 const distinct=[...counts.keys()],first=names[picks[0]],last=names[picks[6]];
 const [favourite,amount]=[...counts].sort((a,b)=>b[1]-a[1])[0];
 const same=distinct.length===1,allDifferent=distinct.length===7;
 const title=same?'Seven '+asPlural(first,7)+', Magaa?':
  allDifferent?'Not one repeat. Look at you!':
  amount>=3?'You really like the '+names[favourite]+', huh?':
  'There. Look what you made.';
 const intro=same?
  'I was going to show you the other flowers, but clearly you have made up your mind. Fine, fine. I will stop interfering.':
  allDifferent?
  'You gave every flower a chance. I was watching you decide, and I honestly could not guess what you would pick next.':
  amount>=3?
  'You went back for the '+names[favourite]+' '+amount+' times. Yes, I counted. No, I am not making fun of you. Well... maybe a little.':
  'You started with a '+first+' and ended with a '+last+'. I like that you just went with whatever caught your eye.';
 const observation=aside[distinct[(distinct.length+2)%distinct.length]];
 return {
  title,
  message:intro+' '+observation+' Wait, let me straighten the wrapping. There. Now it looks like yours.',
  arrival:same?'Magaa, I put your '+asPlural(first,7)+' right here. Yes, all seven. Come look.':
   'Hey, Maha. I found a spot for your flowers. I kept the '+last+' just where you wanted it. Come see.'
 };
}
