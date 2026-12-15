/** A little personal note after Maha chooses all seven flowers.
 * The note is deterministic for her bouquet, private, and never implies an obligation.
 */
export function bouquetPresentation(selected=[]){
 const picks=Array.isArray(selected)?selected.slice(0,7).filter(x=>typeof x==='string'):[];
 const distinct=new Set(picks);
 if(picks.length!==7)return {title:'Seven little flowers, when you feel like it.',message:'Take your time. You get to choose every one.',arrival:'The vase is waiting, whenever you like.'};
 if(distinct.size===1)return {
  title:'Seven of a kind. I see you, Habibiii. ♡',
  message:'You found a favourite and committed to it. I love that. I hope these little blooms make an ordinary day feel a bit prettier.',
  arrival:'All seven made it home. The vase is looking suspiciously proud of your very decisive taste. ♡'
 };
 if(picks.includes('orchid'))return {
  title:'Seven flowers. One rather smug orchid. ♡',
  message:'You picked every petal; I just found some paper to wrap them in. I hope the little bunch makes you smile when you least expect it, Habibiii.',
  arrival:'Your seven flowers have arrived, Habibiii. The orchid is behaving like royalty; the others are being very patient. ♡'
 };
 if(picks.includes('sunflower'))return {
  title:'Seven flowers. A little sunshine for you. ♡',
  message:'Seven small choices, one lovely bunch. I hope the sunflower remembers to share the attention with the rest, Habibiii.',
  arrival:'Seven flowers, all home. The sunflower is already taking credit for making this corner brighter. ♡'
 };
 return {
  title:'Seven flowers, one little smile, I hope. ♡',
  message:'You chose every flower, Habibiii. I just wanted there to be somewhere lovely for them to land, on whichever kind of day this is.',
  arrival:'Seven flowers, safely home. If the vase looks extra happy, I may have told it who chose them. ♡'
 };
}
