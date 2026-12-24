/** A note written for the exact bouquet Maha put together, not a generic greeting. */
const names={rose:'rose',daisy:'daisy',sunflower:'sunflower',tulip:'tulip',peony:'peony',lily:'lily',orchid:'orchid',lavender:'lavender',jasmine:'jasmine',frangipani:'frangipani',hibiscus:'hibiscus',iris:'iris',lotus:'lotus'};
const observations={
 rose:'That rose has a bit of attitude. I wonder where it gets that from.',
 daisy:'The daisy is making everything look wonderfully unbothered.',
 sunflower:'The sunflower has appointed itself head of the entire arrangement.',
 tulip:'That tulip looks as though it knows a secret and will not tell us.',
 peony:'The peony arrived dressed for an occasion nobody announced.',
 lily:'The lily is quietly making the rest of them stand up straighter.',
 orchid:'The orchid is acting like it owns the wrapping paper.',
 lavender:'The lavender makes me want to put the kettle on and slow down.',
 jasmine:'The jasmine is small, but I noticed it straight away.',
 frangipani:'The frangipani has brought a little Kerala afternoon along.',
 hibiscus:'The hibiscus clearly did not come here to blend in.',
 iris:'The iris looks like it has an interesting story to tell.',
 lotus:'The lotus is reminding the others that there is no need to hurry.'
};
export function bouquetPresentation(selected=[]){
 const picks=Array.isArray(selected)?selected.slice(0,7).filter(id=>Object.hasOwn(names,id)):[];
 if(picks.length!==7)return {title:'Your flowers, your way.',message:'Take your time, Magaa. I am right here while you choose.',arrival:'There is room in the vase whenever you feel like picking flowers.'};
 const counts=new Map();for(const id of picks)counts.set(id,(counts.get(id)||0)+1);
 const distinct=[...counts.keys()];
 const first=names[picks[0]],last=names[picks[6]];
 const favourite=[...counts].sort((a,b)=>b[1]-a[1])[0];
 const allSame=distinct.length===1;
 const repeats=favourite[1]>1;
 const title=allSame?'Seven '+first+'s? Oh, you were very sure, Magaa.':
  distinct.length===7?'Seven different flowers. Of course you did, Maha.':
  repeats?'I see you went back for the '+names[favourite[0]]+', Habibiii.':
  'There. Your seven flowers, Maha.';
 const detail=allSame?
  'I was going to suggest some variety, but you looked so pleased with your choice that I kept quiet. For once.':
  distinct.length===7?
  'Not a single repeat. You really gave everyone a place in this bunch. I like how you put it together.':
  repeats?
  'You chose that one '+favourite[1]+' times. I noticed. I promise I am only teasing a little.':
  'You started with the '+first+' and finished with the '+last+'. I rather like the way this little bunch turned out.';
 const observed=observations[distinct[(picks.length+distinct.length)%distinct.length]];
 const message=detail+' '+observed+' I will wrap these up; you just tell me where we should put them.';
 const arrival=allSame?
  'Your seven '+first+'s made it home, Magaa. Yes, I arranged every single one.':
  'Your bouquet is home, Habibiii. I put the '+last+' in carefully, just as you picked it.';
 return {title,message,arrival};
}
