/** Story seeds for Maha's tiny delivery service.
 * Every return has its own question and yes/no banter.
 * Consent never becomes a game of moving buttons or escalating pressure.
 */
const moments = [
  {
    title:'Oh, hello again, Habibiii.',
    note:'The whale saw you press the hug button again and nearly fell off his cloud. He is trying very hard to look professional.',
    question:'One tiny hug, Habibiii? Or are we going with “nice try, boy” today?',
    yes:'Fine, boy. Just one ♡',
    refusals:['Nice try, boy 🙄','In your dreams, mister 😂','What even is this? 😂'],
    accepted:'Delivered! The whale tried to high-five a cloud and missed. Spectacularly.',
    declined:['Message received. The whale is helping out at the flower shop.','Dreams postponed. He has a lovely day planned anyway.','Extremely fair. Your room is yours, hug or no hug.']
  },
  {
    title:'Mister is trying again. Very brave.',
    note:'The butterflies have written a tiny note: “Mister, please stop making everything a grand entrance.” The whale agrees. Sort of.',
    question:'One cheeky, pocket-sized hug? Or shall we stamp this RETURN TO OCEAN, boy?',
    yes:'Release the tiny parcel ♡',
    refusals:['I don’t like you, boy 🙄','Go away, mister 😂','Return to ocean.'],
    accepted:'Shipment complete. The butterflies are now demanding biscuits as overtime pay.',
    declined:['Ocean it is. Nobody has to explain their answer.','The butterflies have formed a very dramatic queue for lunch.','Stamped and settled. Even the envelope said “fair enough.”']
  },
  {
    title:'Doctor Maha, a very silly case.',
    note:'A whale has diagnosed himself with an incurable urge to be ridiculously cute. The butterflies disagree.',
    question:'Prescription: one imaginary hug, only if Doctor Maha approves. What’s the verdict?',
    yes:'Approved. Very small dose.',
    refusals:['Nice try, boy. Denied.','This is nonsense 😂','Ask the fish. Not me.'],
    accepted:'The patient is celebrating. Please remind him the prescription was for you, not him.',
    declined:['Doctor’s orders. The patient has been sent home with a flower.','Your clinical judgement is final. The whale requests a second opinion from a seahorse.','The fish declined to comment. Case safely closed.']
  },
  {
    title:'The sofa has an allegation.',
    note:'The sofa claims it has never seen such an overqualified hug delivery team.',
    question:'One little hug before the cushions steal the spotlight?',
    yes:'Okay, cushions can wait.',
    refusals:['Not today, boy.','No. Cushions win.','This silly whale 😂'],
    accepted:'The cushions are applauding. They have no hands, but the enthusiasm is unmistakable.',
    declined:['The sofa has won fair and square.','The whale is learning that comfort comes in many shapes.','The cushions are now officially in charge.']
  },
  {
    title:'Breaking news: one very silly boy.',
    note:'The forecast says: occasional stars, a 40% chance of giggles and one very stubborn whale-shaped cloud.',
    question:'Can the cloud deliver a pocket-sized hug, Habibiii?',
    yes:'One cloud-sized hug ♡',
    refusals:['Clouds are cancelled.','I hate this nonsense 😂','Zero percent chance.'],
    accepted:'Forecast updated: 100% successful delivery, with scattered smiles.',
    declined:['The cloud has drifted away peacefully.','Forecast revised: extra flowers, absolutely no hugs.','Zero percent it is. Meteorology respects boundaries.']
  },
  {
    title:'The post office is in chaos.',
    note:'Somebody accidentally stamped the package “FRAGILE: MAY CAUSE SMILING.” The whale blames the butterflies.',
    question:'Shall we open it, or politely confuse the postal service?',
    yes:'Open the silly parcel.',
    refusals:['Confuse them, please.','Return the entire post office.','I ordered flowers!'],
    accepted:'Inside: a tiny hug and a very official sticker reading “Handle with giggles.”',
    declined:['The postal service is confused. Mission accomplished.','The whale has submitted his resignation in glitter.','Flowers it is. Excellent customer service, actually.']
  },
  {
    title:'The chai council has spoken.',
    note:'One biscuit, two teacups and a whale convened an emergency meeting. Nobody took minutes.',
    question:'They’ve voted to offer you a tiny hug. What does the chairperson say?',
    yes:'Motion carried ♡',
    refusals:['Motion rejected.','The council is dismissed.','Bring more chai first.'],
    accepted:'Minutes of meeting: hug approved, biscuits mysteriously vanished.',
    declined:['Minutes of meeting: decision respected; tea still available.','The council has dissolved into very polite chaos.','The whale is brewing imaginary chaaya. No strings attached.']
  },
  {
    title:'A highly suspicious suitcase.',
    note:'Airport security found a suitcase holding one postcard, seven flowers and a little hug with no passport.',
    question:'Shall we let that tiny hug through customs, or send it sightseeing?',
    yes:'Clear customs ♡',
    refusals:['Denied boarding.','Send it on a world tour.','Security says absolutely not.'],
    accepted:'Cleared! The passport photo is a whale blinking. Terrible angle.',
    declined:['Denied boarding. The suitcase remains full of lovely possibilities.','The whale is now an enthusiastic tourist.','Security has spoken; the flowers are allowed through.']
  },
  {
    title:'Case number TEN.',
    note:'The whale has brought his tenth case file: “How to be charming without being annoying.” Progress is ongoing.',
    question:'For the tenth delivery, should the tiny hug get a gold star—or a polite rejection stamp?',
    yes:'Gold star. One hug ♡',
    refusals:['Stamp it NOPE.','Ten times? Dream on 😂','Try being a florist.'],
    accepted:'A gold star! The whale is framing it. The butterflies say it has gone to his head.',
    declined:['Stamped NOPE in excellent handwriting.','Dream on it is. The whale keeps practising his manners.','Florist apprenticeship confirmed. Congratulations to the plants.']
  },
  {
    title:'The midnight committee.',
    note:'The moon and the lamps called a meeting about whether tiny hugs need office hours.',
    question:'One last little hug on the agenda, or shall we adjourn?',
    yes:'One hug, then adjourn.',
    refusals:['Meeting closed.','Tell the moon to behave.','No minutes, no hugs.'],
    accepted:'Meeting closed. The moon gives your decision five stars.',
    declined:['Meeting adjourned with full respect.','The moon has been asked to stop meddling.','No minutes were taken. Perfect.']
  },
  {
    title:'The reading nook objects.',
    note:'The bookshelf says one little hug is a good plot twist. The dictionary demands supporting evidence.',
    question:'Want this chapter to include a tiny hug, or should we turn the page?',
    yes:'One very tiny plot twist.',
    refusals:['Turn the page.','Unsubscribe from hugs.','The book says no.'],
    accepted:'The bookshelf gasped. The dictionary calls that a happy ending.',
    declined:['Page turned. The story stays lovely.','Subscription cancelled with zero questions.','The book wins the argument. Respectfully.']
  },
  {
    title:'A little garden scandal.',
    note:'The jasmine whispered that the whale was hiding a hug behind a leaf. Secrets are clearly not its talent.',
    question:'Shall we let the little secret out, or plant it somewhere else?',
    yes:'Let the secret out ♡',
    refusals:['Plant it elsewhere.','The flowers are snitches!','Absolutely not, jasmine.'],
    accepted:'The jasmine is delighted. The whale is considering a career in botany.',
    declined:['Planted elsewhere. It may bloom as a flower instead.','The flowers have been officially warned about gossip.','The garden offers a peaceful nod.']
  },
  {
    title:'An arcade side quest.',
    note:'Congratulations, Maha! A completely optional side quest has appeared: receive one miniature hug.',
    question:'Accept the side quest, or press skip like a sensible legend?',
    yes:'Accept silly side quest.',
    refusals:['Skip this level.','My controller says NO.','Hard pass, gamer.'],
    accepted:'Quest complete! Reward: exactly one imaginary hug and zero chores.',
    declined:['Level skipped. No points lost.','Your controller is clearly the boss.','Hard pass accepted. Try the flower shop instead.']
  },
  {
    title:'The flower shop has a note.',
    note:'A sunflower tucked a little parcel behind the counter. The rose insists it was not involved.',
    question:'Do we open the little hug parcel, or keep shopping for flowers?',
    yes:'Open it, drama queens.',
    refusals:['Flowers only, please.','Arrest that sunflower.','Not in my bouquet.'],
    accepted:'The sunflower says thank you for shopping small. The rose remains mysteriously quiet.',
    declined:['Flowers only. An excellent selection.','The sunflower has been released for good behaviour.','Not in the bouquet. Your arrangement, your rules.']
  },
  {
    title:'A rooftop visitor.',
    note:'The breeze arrived with a tiny hug and then spent ten minutes being distracted by the city lights.',
    question:'Should it finish the delivery, or take the very scenic route home?',
    yes:'Finish the delivery ♡',
    refusals:['Keep sightseeing.','Go bother a streetlight.','I prefer the skyline.'],
    accepted:'Delivered. The breeze says the skyline has excellent taste.',
    declined:['Sightseeing it is.','The streetlight has agreed to supervise.','The skyline appreciates the compliment.']
  },
  {
    title:'A letter from tomorrow.',
    note:'Tomorrow sent a postcard saying today deserves a soft moment, whether or not it comes with a hug.',
    question:'One little virtual hug, or shall we simply save the postcard?',
    yes:'One soft moment ♡',
    refusals:['Keep the postcard.','Tomorrow can wait.','Postcards are enough.'],
    accepted:'A tiny hug, filed next to a hopeful postcard. Lovely.',
    declined:['Postcard saved. Nothing else required.','Tomorrow has agreed to wait patiently.','Postcards are absolutely enough.']
  },
  {
    title:'The butterfly talent show.',
    note:'Four butterflies have choreographed a delivery dance. The whale does not know the steps.',
    question:'Shall they finish with a little hug, or take a bow and leave?',
    yes:'One tiny finale ♡',
    refusals:['Take a bow, please.','The dancing is enough 😂','The whale needs lessons.'],
    accepted:'Standing ovation! The whale bowed in the wrong direction.',
    declined:['They bowed beautifully and flew away.','The dancing was the gift. Excellent call.','Dance lessons have been scheduled.']
  },
  {
    title:'The candlelit vote.',
    note:'A candle, a cup of chai and a sofa have formed a committee in your honour. Unnecessary, but adorable.',
    question:'Their proposal: one tiny hug. Your vote?',
    yes:'Motion approved ♡',
    refusals:['Voting NO.','I veto this meeting.','You three are ridiculous.'],
    accepted:'Approved! The candle is very pleased with its leadership.',
    declined:['No wins. Democracy functions.','Meeting vetoed without appeal.','Yes, they are ridiculous. They’re also very quiet now.']
  },
  {
    title:'One small universe.',
    note:'A star has been trying to fit one little hug into a constellation. Its measuring tape is hopeless.',
    question:'One pocket-sized star hug, or should it keep sparkling from a distance?',
    yes:'One starlight hug ♡',
    refusals:['Sparkle from there.','No astrophysics today.','Stars, yes. Hugs, no.'],
    accepted:'The constellation looks exactly the same, but the star seems very pleased.',
    declined:['Sparkling from a distance, as requested.','Astrophysics postponed. Good call.','Stars yes, hugs no. Crystal clear.']
  },
  {
    title:'The birthday-free celebration.',
    note:'The whale showed up with imaginary confetti. Nobody knows what occasion it is. Apparently none is required.',
    question:'A tiny celebratory hug, or should we spend all the confetti on the flowers?',
    yes:'One silly celebration ♡',
    refusals:['Flowers get confetti.','No, party whale.','Not my kind of confetti.'],
    accepted:'Confetti everywhere. Somebody will have to clean the imaginary floor.',
    declined:['Flowers win the confetti.','Party whale has been gently escorted to the garden.','Noted. The confetti politely settled.']
  }
];
export const firstDelivery={
 title:'A little something found its way to you.',
 opening:'Hey, Habibiii. I have a tiny surprise. Yes, the whale insisted on delivering it himself.',
 second:'I wanted you to have a little corner for the ordinary days, the big-smile days, and the days when everything feels a bit loud. No special occasion required.',
 third:'So here it is: a room, seven flowers, music, tiny adventures and a very excitable whale. You never have to earn a place here. It is simply yours.',
 question:'The whale has one very tiny hug left in his envelope. Shall I let him deliver it, or will you say “nice try, boy”?',
 yes:'Hmm… okay, just one ♡',
 refusals:['Nice try, boy 🙄','In your dreams, mister 😂','What is this nonsense? 😂'],
 accepted:'One tiny hug, delivered. The whale is celebrating. The butterflies insist that this was a group effort.',
 declined:['Fair enough, Habibiii. The whale will deliver the flowers instead.','In his dreams he is a star courier. Today, he is a very polite florist.','Very fair. The hug goes back in the parcel; your little home stays right here.'],
 contents:['A little home for the ordinary days','Seven flowers to make your own','One very optional whale-delivered hug']
};
export function hugMoment(n){
 const count=Math.max(1,Math.trunc(Number(n)||1));
 if(count===1)return {...firstDelivery,first:true,visit:1};
 const i=(count-2)%moments.length;
 const round=Math.floor((count-2)/moments.length)+1;
 const m=moments[i];
 return {...m,first:false,visit:count,
  // After 20 revisits the stories rotate, but the epilogue stays different.
  note:round>1?m.note+' Little delivery no. '+count+' has found its way here.':m.note
 };
}
export const deliveryReceipts=[
 'Official receipt: one miniature hug. Postage: a ridiculous amount of determination.',
 'Tracking update: the whale has been promoted to Captain of Tiny Surprises.',
 'The butterflies request a five-star review. The whale requests biscuits.',
 'Customs report: no actual arms were shipped across international borders.',
 'Courier recommendation: a cup of chaaya and no unnecessary paperwork.',
 'End of report. The whale has gone to take a well-earned nap.'
];
