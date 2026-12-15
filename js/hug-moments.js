/** Story seeds for Maha's tiny delivery service.
 * Every return has its own question and yes/no banter.
 * Consent never becomes a game of moving buttons or escalating pressure.
 */
const moments = [
  {
    title:'The whale has questions.',
    note:'He has flown all this way to ask a one-sentence question. His sense of direction is still a mystery.',
    question:'Habibiii, may a very tiny hug land here, or should he take the scenic route back?',
    yes:'Fine. One little hug ♡',
    refusals:['Nope. Off you swim.','Dream on, sea boy 😂','Not even a splash.'],
    accepted:'Delivered! The whale tried to high-five a cloud and missed. Spectacularly.',
    declined:['Noted. The whale is now practising flower arranging.','The cloud is laughing too. He will recover.','Perfectly fair. The whale has collected his dignity. Most of it.']
  },
  {
    title:'An extremely unofficial update.',
    note:'The butterflies filed a report: one hug in storage, zero people required to accept it.',
    question:'Should they release the tiny hug, or stamp this parcel RETURN TO OCEAN?',
    yes:'Release the tiny parcel ♡',
    refusals:['Return to ocean.','Not on your wings!','Parcel rejected, madam.'],
    accepted:'Shipment complete. The butterflies are now demanding biscuits as overtime pay.',
    declined:['Ocean it is. Nobody has to explain their answer.','The butterflies have formed a very dramatic queue for lunch.','Stamped and settled. Even the envelope said “fair enough.”']
  },
  {
    title:'Doctor, we have a situation.',
    note:'A whale has diagnosed himself with an incurable urge to be ridiculously cute. The butterflies disagree.',
    question:'Prescription: one imaginary hug, taken only with your permission. Approved?',
    yes:'Approved. Very small dose.',
    refusals:['Prescription denied.','Absolutely contraindicated 😂','Ask the fish. Not me.'],
    accepted:'The patient is celebrating. Please remind him the prescription was for you, not him.',
    declined:['Doctor’s orders. The patient has been sent home with a flower.','Your clinical judgement is final. The whale requests a second opinion from a seahorse.','The fish declined to comment. Case safely closed.']
  },
  {
    title:'A message from the sofa.',
    note:'The sofa claims it has never seen such an overqualified hug delivery team.',
    question:'One little hug before the cushions steal the spotlight?',
    yes:'Okay, cushions can wait.',
    refusals:['The sofa can keep it.','No. Cushions win.','Not even for cushions.'],
    accepted:'The cushions are applauding. They have no hands, but the enthusiasm is unmistakable.',
    declined:['The sofa has won fair and square.','The whale is learning that comfort comes in many shapes.','The cushions are now officially in charge.']
  },
  {
    title:'The tiniest weather report.',
    note:'The forecast says: occasional stars, a 40% chance of giggles and one very stubborn whale-shaped cloud.',
    question:'Can the cloud deliver a pocket-sized hug, Habibiii?',
    yes:'One cloud-sized hug ♡',
    refusals:['Clouds are cancelled.','Nice forecast, nope.','Zero percent chance.'],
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
 opening:'Hey, Habibiii. Before you accuse this of being dramatic, hear me out.',
 second:'A tiny whale crossed a ridiculously big distance with a little envelope. He was told to deliver it gently, and not to make a fuss. So naturally, he brought butterflies.',
 question:'Inside is one pocket-sized virtual hug. No big speech, no catch, and no need to say yes. Should I let him deliver it?',
 yes:'Hmm… okay, just one ♡',
 refusals:['Nice try, mister.','In your dreams 😂','Absolutely not, chief.'],
 accepted:'Delivered: one tiny hug, a handful of butterflies, and a whale who is far too proud of himself.',
 declined:['The whale salutes. The hug goes home, and the flowers are still yours.','In his dreams, he is an excellent florist. In real life, he is learning.','That is a complete answer, chief. Your room is still right here.'],
 contents:['One tiny hug (only with permission)','Seven flowers to choose yourself','A little place to call your own']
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
