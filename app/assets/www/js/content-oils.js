// The Oils section: essential oils and carrier oils for the ingredient list, skin limits, recipes, and the guide.
const OIL_KINDS = ['Protection', 'Cleansing', 'Love', 'Luck & Money', 'Healing & Comfort', 'Peace & Sleep', 'Dreams & Divination', 'Banishing', 'Courage & Success', 'Home & Blessing', 'Moon & Seasons', 'Elements', 'Ancestors', 'Other'];

// name | plant picture | most of it that is safe on skin, in percent (blank: no special limit) | s sun, i irritates, p avoid when pregnant, z avoid with epilepsy, k keep from small children | element | planet | uses | purposes, by number in OIL_KINDS | substitutes
const ESSENTIALS = `
Lavender|Lavender|||Air|Mercury|Peace, sleep, love, cleansing|1 2 4 5 6 10|Chamomile, Marjoram
Rosemary|Rosemary||z|Fire|Sun|Memory, protection, cleansing, clear thinking|0 1 8 9 12|Eucalyptus, Bay leaf
Peppermint|Mint|5.4|k|Air|Mercury|Clear thinking, travel, money, waking up|1 3 8 11|Eucalyptus, Rosemary
Frankincense|Frankincense|||Fire|Sun|Blessing, meditation, raising the mood of a room|0 1 6 9 12|Myrrh, Sandalwood
Myrrh|Myrrh||p|Water|Moon|Blessing, protection, grief, spirit work|0 4 9 12|Frankincense, Sandalwood
Sandalwood|Sandalwood|2||Water|Moon|Blessing, calm, moon work, wishes|5 6 9 10 12|Cedar, Frankincense
Cedar|Cedar|||Fire|Sun|Protection, strength, steady money|0 3 8 9 11 12|Cypress, Pine
Patchouli|Patchouli|||Earth|Saturn|Money, grounding, desire|2 3 11|Vetiver, Cedar
Vetiver||||Earth|Venus|Grounding, breaking bad luck, protection|0 5 7 11|Patchouli, Cedar
Rose|Rose|0.6|p|Water|Venus|Love, kindness, grief, beauty|2 4 9 11|Geranium, Jasmine
Geranium|||  |Water|Venus|Love, balance, protection, mending|0 2 4 10|Rose, Lavender
Jasmine|Jasmine|0.7|p|Water|Moon|Dreams, love, moon work|2 6 10|Ylang ylang, Rose
Ylang ylang||0.8|i|Water|Venus|Romance, ease, confidence|2 5|Jasmine, Geranium
Chamomile|Chamomile|||Water|Sun|Peace, sleep, luck|3 4 5 10|Lavender, Marjoram
Marjoram|Marjoram|||Air|Mercury|Comfort, family, peace|4 5 9|Lavender, Chamomile
Basil|Basil|3.3|p|Fire|Mars|Money, courage, harmony at home|3 8 9|Rosemary, Peppermint
Bay leaf|Bay leaf|0.5|i|Fire|Sun|Wishes, victory, second sight|6 8 3|Rosemary, Clove
Cinnamon leaf|Cinnamon|0.5|ip|Fire|Sun|Success, speed, money, heat|3 8 11|Clove, Ginger
Clove|Clove|0.5|i|Fire|Jupiter|Protection, money, stopping gossip|0 3 7 10|Cinnamon leaf, Black pepper
Ginger|Ginger|||Fire|Mars|Courage, speed, passion|2 8 11|Black pepper, Cardamom
Black pepper|Black pepper|||Fire|Mars|Protection, banishing, courage|0 7 8|Ginger, Juniper
Cardamom|Cardamom|||Water|Venus|Warmth, romance, eloquence|2 8|Ginger, Orange
Nutmeg|Nutmeg|0.8||Fire|Jupiter|Luck, money, dreams|3 6 10|Cardamom, Clove
Orange|||  |Fire|Sun|Joy, luck, friendship|2 3 4 9 10|Grapefruit, Lemon
Lemon|Lemon|2|s|Water|Moon|Cleansing, clarity, friendship|1 8 10 11|Orange, Lemongrass
Bergamot||0.4|s|Air|Mercury|Success, money, lifting the mood|3 4 8|Orange, Grapefruit
Grapefruit||4|s|Fire|Sun|Cleansing, energy, fresh starts|1 8 10|Orange, Lemon
Lemongrass|Lemongrass|0.7|i|Air|Mercury|Clearing bad luck, opening the way|1 3 7|Lemon, Grapefruit
Eucalyptus|Eucalyptus|20|zk|Air|Moon|Cleansing, easing a heavy room|1 4 11|Peppermint, Tea tree
Tea tree||15||Air|Mercury|Deep cleansing, clearing|1 7|Eucalyptus, Pine
Juniper|Juniper||p|Fire|Sun|Protection, cleansing, banishing|0 1 7 12|Cypress, Pine
Pine|Pine||i|Air|Mars|Cleansing, strength, winter|0 1 7 10|Juniper, Cypress
Cypress|||p|Earth|Saturn|Endings, grief, letting go, protection|4 7 11 12|Juniper, Cedar
Lemon balm|Lemon balm|0.9|i|Water|Moon|Peace, love, lifting sadness|2 4 5|Lavender, Chamomile`.trim().split('\n').map(l => { const [name, plant, max, flags, element, planet, uses, goods, swap] = l.split('|'); return { name, plant, max: +max || 0, flags: flags.trim(), element, planet, uses, kinds: goods.split(' ').map(n => OIL_KINDS[n]), swap }; });
// An old recipe that only says "cinnamon" may mean the bark, which is the stronger one.
const OIL_LIMITS = Object.fromEntries([...ESSENTIALS, { name: 'Cinnamon', max: .07, flags: 'ip' }, { name: 'Cinnamon bark', max: .07, flags: 'ip' }, { name: 'Oregano', max: 1.1, flags: 'ip' }, { name: 'Lime', max: .7, flags: 's' }, { name: 'Cedarwood', max: 0, flags: '' }, { name: 'Melissa', max: .9, flags: '' }, { name: 'Fennel', max: 2.5, flags: 'pz' }, { name: 'Garden sage', max: .4, flags: 'pz' }, { name: 'Sage', max: .4, flags: 'pz' }, { name: 'Hyssop', max: .3, flags: 'pz' }, { name: 'Angelica', max: .8, flags: 's' }].map(o => [o.name.toLowerCase(), o]));

// name | element | planet | uses | how | safety | substitutes
const CARRIERS = `
Jojoba oil|Water|Moon|Long-lasting blends for every purpose|A good first choice for oils you wear. It is really a liquid wax, so it keeps for a year or more.|Turns thick in the cold. Warm the bottle in your hands.|Sweet almond oil, Grapeseed oil
Sweet almond oil|Air|Mercury|Love, money and healing blends|Light and soft, and good for anointing and massage.|Comes from a tree nut. Do not use it if anyone who touches it has a nut allergy.|Jojoba oil, Sunflower oil
Sunflower oil|Fire|Sun|Success, joy and summer blends|A low-cost oil from the kitchen. Make small bottles, as it goes off sooner than jojoba.|Throw it away if it smells stale.|Olive oil, Grapeseed oil
Grapeseed oil|Water|Moon|Abundance, and blends that should not feel greasy|Very light, with almost no smell of its own.|Goes off within about six months. Keep it cool and dark.|Sunflower oil, Jojoba oil
Castor oil|Earth|Saturn|Protection and banishing blends|Very thick. Mix one part with three parts of a lighter oil to help a candle hold its dressing.|Not for swallowing. Wipe up spills, as they are slippery.|Olive oil, Jojoba oil`.trim().split('\n').map(l => l.split('|'));

const cap = s => s[0].toUpperCase() + s.slice(1);
const OIL_FLAGS = {
  s: n => `${cap(n)} can make skin burn in the sun. Cover skin that has it on, or stay out of the sun, for a day.`,
  i: n => `${cap(n)} can irritate skin. Do not add more, and keep this off your face.`,
  p: n => `Avoid ${n} if you are pregnant or nursing.`,
  z: n => `Avoid ${n} if you have epilepsy.`,
  k: n => `Keep ${n} away from the faces of small children, because it can affect breathing.`,
};
// Added to the ingredient list after everything that was there before. Only ever add to the end.
const OIL_INGR = [
  ...ESSENTIALS.map(o => [o.name + ' essential oil', 'Essential Oil', o.element, o.planet, o.uses, 'Count it in drops and always mix it into a carrier oil first. Two or three drops on a tissue or in a diffuser also scent a room.',
    [o.max ? `Keep it to ${o.max}% of a blend for skin, which is ${Math.floor(o.max * 6 + 1e-9) || 'less than 1'} ${Math.floor(o.max * 6 + 1e-9) > 1 ? 'drops' : 'drop'} in 2 tablespoons of oil.` : 'Keep the drops in a blend for skin to about 2% in all, which is 12 drops in 2 tablespoons of oil.', ...[...o.flags].map(f => OIL_FLAGS[f](o.name.toLowerCase())), 'Do not swallow it, and keep it away from pets, children and open flames.'].join(' '), o.swap.split(', ').map(s => s + ' essential oil').join(', ')]),
  ...CARRIERS.map(([title, element, planet, uses, how, safety, swap]) => [title, 'Resin & Oil', element, planet, uses, how, safety, swap]),
];

Object.assign(SWAPS, Object.fromEntries(OIL_INGR.map(r => [r[0], r[7]])));

// name | purpose | what it is for | oil to start with | what goes in | best time | what to say as you close it | how to use it | extra care | notes
const OIL_RECIPES = `
Front Door Oil|Protection|Keeps trouble on the far side of the door.|2 tablespoons olive oil|Rosemary, 4 drops;Juniper, 4 drops;Black pepper, 3 drops;Salt, a pinch|Saturday, or any waning moon|This door knows who belongs|Draw a small mark above the door and on the inside of the handle. Renew it each new moon.|Try it on a hidden spot first, because oil stains paint and bare wood.|
Quiet Shield Oil|Protection|For days when other people's moods stick to you.|2 tablespoons jojoba oil|Frankincense, 5 drops;Cedar, 4 drops;Lavender, 3 drops|Any morning|What is mine stays, what is not slides off|Dab some on your wrists before you go out, and picture a cloak closing around you.||
Safe Road Oil|Protection|For travel and for anyone you love who is travelling.|2 tablespoons sunflower oil|Peppermint, 4 drops;Rosemary, 3 drops;Cedar, 4 drops|Wednesday|Out and back, whole and well|Touch a little to a luggage tag or a key ring.|Keep it off the steering wheel and pedals, because oil is slippery.|
Watchful Eye Oil|Protection|Turns away envy and the evil eye.|2 tablespoons olive oil|Geranium, 5 drops;Myrrh, 3 drops;Black pepper, 2 drops;Salt, a pinch|Tuesday, or a waning moon|Look elsewhere|Dress a blue or white candle, or rub a little on a protective charm.||Fear of the evil eye, and olive oil used against it, is very old around the Mediterranean. This blend is new.
Strong Roots Oil|Protection|Steadies you when everything moves at once.|2 tablespoons olive oil|Vetiver, 4 drops;Cedar, 5 drops;Patchouli, 2 drops|Saturday|I stand here|Rub a little on the soles of your feet before bed, then put on socks.|Oily feet slip, so stay off hard floors without socks.|
Clean Slate Oil|Cleansing|Clears a room or a mood after an argument.|2 tablespoons sunflower oil|Lemon, 6 drops;Rosemary, 3 drops;Lavender, 3 drops|Waning moon, or the morning after|Gone with the old air|Open the windows, then dress a white candle and let it burn while you tidy.||
Tool Wash Oil|Cleansing|Clears wands, wooden boxes and candle holders before use.|2 tablespoons olive oil|Frankincense, 4 drops;Juniper, 4 drops;Pine, 2 drops|Full or new moon|Empty and ready|Wipe a thin layer on with a cloth, then buff it dry.|Do not use it on crystals, cards or anything painted.|
After the Crowd Oil|Cleansing|Washes off a long day with people.|2 tablespoons jojoba oil|Grapefruit, 6 drops;Lavender, 4 drops;Tea tree, 1 drop|Any evening|I put it all down|Rub a little between your hands, sweep them down your arms without touching, then wash them.||
Moon-Washed Oil|Cleansing|A gentle blend for cleansing before ritual.|2 tablespoons jojoba oil|Sandalwood, 5 drops;Chamomile, 3 drops;Lemon, 3 drops|Full moon|Clean as moonlight|Leave the closed bottle on a windowsill for the night of the full moon. Dab some on your wrists before you begin.|Bring the bottle in before the sun reaches it.|
Own Heart Oil|Love|For being kinder to yourself.|2 tablespoons sweet almond oil|Rose, 2 drops;Geranium, 4 drops;Orange, 4 drops;Rose petals, dried, a pinch|Friday, waxing moon|I am good company|Rub some on your hands and over your heart when you get up, and say one thing you like about yourself.||
Open Heart Oil|Love|Makes room for new love without naming anyone.|2 tablespoons sweet almond oil|Geranium, 5 drops;Jasmine, 2 drops;Cardamom, 3 drops|Friday, waxing moon|The door is open to someone kind|Dress a pink candle from the ends to the middle, or wear it when you go somewhere new.||A love blend works on your own openness. It should not be aimed at a person who has not agreed.
Warm Evening Oil|Love|For romance between people who already chose each other.|2 tablespoons sweet almond oil|Ylang ylang, 3 drops;Orange, 4 drops;Patchouli, 2 drops;Ginger, 1 drop|Friday night|Here, and now, and us|Warm some in your hands for a back or shoulder rub.|Oil damages latex condoms, and this one is for outside skin only.|
Mending Oil|Love|For making peace with a friend, partner or relative.|2 tablespoons sunflower oil|Lemon balm, 3 drops;Lavender, 4 drops;Geranium, 3 drops|Waxing moon, after the anger has cooled|Let us both put it down|Dress a light blue candle and write what you are sorry for before you call them.||
Steady Money Oil|Luck & Money|For bills paid on time and money that stays.|2 tablespoons olive oil|Patchouli, 4 drops;Basil, 4 drops;Cedar, 3 drops;Bay leaf, dried, one piece|Thursday, waxing moon|Enough comes, and enough stays|Touch a little to the corner of a green candle or the inside of your wallet.|Oil marks leather and paper, so use very little.|
New Work Oil|Luck & Money|For finding a job or new customers.|2 tablespoons sunflower oil|Bergamot, 2 drops;Ginger, 3 drops;Cinnamon leaf, 2 drops;Rosemary, 3 drops|Thursday or Sunday, waxing moon|The right door knows my name|Dress a green or orange candle before you send an application.||
Lucky Day Oil|Luck & Money|A small push of luck for games, tests and chances.|2 tablespoons sunflower oil|Orange, 6 drops;Nutmeg, 2 drops;Chamomile, 3 drops|Thursday|Today tips my way|Dab some on a coin and carry it in your pocket.|Use nutmeg oil only as a few drops in a blend, and never swallow it.|
Van Van Style Oil|Luck & Money|Clears bad luck, then opens the way for good.|2 tablespoons olive oil|Lemongrass, 4 drops;Rosemary, 4 drops;Cinnamon leaf, 1 drop|New moon, or first thing Monday|Bad luck out, good luck in|Dress a charm, a doorstep or a white candle.||Van Van comes from African American hoodoo in New Orleans. A 1910 notebook in the New Orleans Pharmacy Museum lists oils of cinnamon, lemongrass and rosemary in alcohol. This is a milder version in olive oil. Hoodoo is a living tradition, so learn from the people who keep it.
Market Stall Oil|Luck & Money|For selling things you made.|2 tablespoons sweet almond oil|Basil, 4 drops;Orange, 5 drops;Clove, 1 drop|Wednesday or Thursday|Fair work, fair price|Dress a green candle on the night before you open, or touch a little to your cash box.||
Warm Blanket Oil|Healing & Comfort|Comfort for sad or tired days.|2 tablespoons sweet almond oil|Orange, 5 drops;Marjoram, 3 drops;Chamomile, 3 drops|Any time|I am allowed to rest|Rub some on your shoulders or hands, slowly.||This is for comfort, and it does not replace a doctor or a counselor.
Gentle Recovery Oil|Healing & Comfort|Sends good wishes to someone who is ill.|2 tablespoons olive oil|Lavender, 5 drops;Eucalyptus, 3 drops;Frankincense, 3 drops|Sunday, waxing moon|Stronger each morning|Dress a blue or white candle and say their name. Ask before you put oil on anyone who is ill.||This is a wish and not a treatment.
Soft Grief Oil|Healing & Comfort|For heavy days after a loss.|2 tablespoons jojoba oil|Cypress, 4 drops;Rose, 2 drops;Frankincense, 4 drops|Whenever it is needed|Love does not leave|Hold a little in your palms and breathe slowly before you cry, talk or sleep.||
Tired Hands Oil|Healing & Comfort|For hands and feet after hard work.|2 tablespoons sunflower oil|Lavender, 5 drops;Marjoram, 4 drops;Black pepper, 2 drops|Any evening|Thank you, hands|Rub it in, and thank your body for one thing it did today.|Do not put it on broken skin.|
Still Water Oil|Peace & Sleep|Calms a busy head.|2 tablespoons jojoba oil|Lavender, 6 drops;Sandalwood, 4 drops|Monday, or any evening|Settle|Dab some on your wrists and count ten slow breaths.||
Goodnight Oil|Peace & Sleep|Part of a slow bedtime.|2 tablespoons sweet almond oil|Lavender, 5 drops;Chamomile, 3 drops;Marjoram, 3 drops;Lavender flowers, dried, a pinch|Waning moon|The day is done with me|Rub some on your feet, or put a drop on a tissue beside the pillow.|Leave out chamomile if you are allergic to ragweed.|
Peace at the Table Oil|Peace & Sleep|For a house where everyone is on edge.|2 tablespoons sunflower oil|Basil, 3 drops;Lavender, 4 drops;Orange, 4 drops|Friday|Soft words only|Dress a light blue candle before people arrive, and put it where no sleeve will reach.||
No More Nightmares Oil|Peace & Sleep|Guards the bed.|2 tablespoons jojoba oil|Cedar, 4 drops;Lavender, 5 drops;Vetiver, 2 drops|Dark moon|Nothing enters here|Draw a small mark on each bedpost or under the bed frame.|For adults' beds. Do not use it on a child's or a pet's bed.|
Second Sight Oil|Dreams & Divination|For tarot, scrying and pendulum work.|2 tablespoons jojoba oil|Sandalwood, 5 drops;Frankincense, 4 drops;Bay leaf, 1 drop;Mugwort, dried, a pinch|Full or dark moon|Let me see it plainly|Dab some on your wrists, wait a minute, then begin.|Leave out the mugwort if you are pregnant or allergic to ragweed. Wipe your hands before you touch cards.|
Dream Gate Oil|Dreams & Divination|For dreams you want to remember.|2 tablespoons jojoba oil|Jasmine, 3 drops;Lavender, 4 drops;Sandalwood, 4 drops|Monday, or a full moon|I will remember|Dab some on your wrists and put your journal beside the bed.||
Candle Gazing Oil|Dreams & Divination|For looking into a flame, water or a dark mirror.|2 tablespoons olive oil|Frankincense, 5 drops;Nutmeg, 2 drops;Myrrh, 3 drops|Dark moon|Show me slowly|Dress a purple or black candle thinly and let your eyes rest just beside the flame.||
Clear Question Oil|Dreams & Divination|For when you cannot say what you want to ask.|2 tablespoons sunflower oil|Lemon, 4 drops;Rosemary, 4 drops;Frankincense, 3 drops|Wednesday|One true question|Touch some to the top of the page, then write until the question is clear.||
Cut the Cord Oil|Banishing|Ends a tie that has run its course.|2 tablespoons olive oil|Cypress, 4 drops;Black pepper, 3 drops;Lemongrass, 2 drops|Waning or dark moon|This is where it ends|Dress a black candle from the middle to the ends, away from you.||
Return the Post Oil|Banishing|Sends harm back where it came from, and no further.|2 tablespoons castor oil and olive oil|Juniper, 4 drops;Vetiver, 3 drops;Clove, 1 drop|Saturday, waning moon|Not mine, not accepted|Draw a small circle with it on a mirror tile, facing out of a window, for one night.|Bring the mirror in before daylight, because a mirror in the sun can start a fire.|Use half a tablespoon of castor oil and one and a half of olive oil.
Habit Breaker Oil|Banishing|For letting go of something you keep doing.|2 tablespoons sunflower oil|Pine, 3 drops;Grapefruit, 4 drops;Cypress, 3 drops|Waning moon|I am done with this one|Smell it when the wish comes back, and wait five minutes.||If a habit harms you, get help from a doctor too. That counts as magic well used.
Hush Oil|Banishing|Quiets gossip.|2 tablespoons olive oil|Clove, 2 drops;Patchouli, 3 drops;Black pepper, 3 drops|Waning moon|Speak of something else|Write "gossip" on paper, draw a line of oil across it, fold it away from you and throw it out.|Do not burn the oily paper, because it flares up.|
Lion Heart Oil|Courage & Success|For interviews, speeches and hard talks.|2 tablespoons sunflower oil|Ginger, 4 drops;Cedar, 4 drops;Orange, 3 drops|Tuesday or Sunday|My voice holds|Dab some on your wrists and stand tall for a full minute.||
Crown of Bay Oil|Courage & Success|For winning fairly.|2 tablespoons olive oil|Bay leaf, 2 drops;Frankincense, 5 drops;Orange, 3 drops|Sunday, waxing moon|I have done the work|Dress a gold or yellow candle on the night before.||Greek and Roman victors wore laurel crowns. The blend is new.
Study Oil|Courage & Success|For learning and remembering.|2 tablespoons jojoba oil|Rosemary, 5 drops;Lemon, 3 drops;Peppermint, 2 drops|Wednesday|It stays with me|Smell it while you study, then again just before the test.||
Just Outcome Oil|Courage & Success|For fairness in court, at work or in a dispute.|2 tablespoons olive oil|Cedar, 5 drops;Bergamot, 2 drops;Cinnamon leaf, 1 drop|Thursday|Let it be weighed fairly|Dress a blue or brown candle and read your papers aloud beside it.|Keep the papers away from the flame.|
Everyday Blessing Oil|Home & Blessing|One oil for anything you want to bless.|2 tablespoons olive oil|Frankincense, 6 drops;Myrrh, 3 drops|Sunday, or a full moon|Be blessed, and be well used|Use it on candles, tools, thresholds and your own hands.||
Altar Oil|Home & Blessing|For dressing the altar and its candles.|2 tablespoons olive oil|Sandalwood, 4 drops;Cedar, 4 drops;Rose, 2 drops|Full moon|This place is set apart|Touch a little to each corner of the altar.|Use a dish or cloth under it on good wood.|
New Home Oil|Home & Blessing|For moving in.|2 tablespoons olive oil|Basil, 4 drops;Orange, 4 drops;Rosemary, 3 drops;Salt, a pinch|New or waxing moon|We live here now|Mark the front door, then each room, and name one thing you want to happen there.|Try it on a hidden spot first.|
Spice and Myrrh Anointing Oil|Home & Blessing|A solemn oil for rare occasions.|2 tablespoons olive oil|Myrrh, 6 drops;Cinnamon leaf, 3 drops;Ginger, 2 drops|Sunday, after a day of quiet|Set apart|Touch a little to the top of your hands, or to a candle.||Modeled on two old recipes. Exodus 30 describes an anointing oil of myrrh, cinnamon, calamus and cassia in olive oil, and the Abramelin oil of Western magic copies it. Jewish law forbids making the Exodus oil for yourself, so this is a different blend. Recipes that use mostly cinnamon oil can burn skin.
New Moon Oil|Moon & Seasons|For beginnings and wishes.|2 tablespoons jojoba oil|Lemon, 4 drops;Jasmine, 2 drops;Sandalwood, 4 drops|New moon|I begin|Dress a small white candle and write one wish under it.||
Full Moon Oil|Moon & Seasons|For charging, thanks and bright nights.|2 tablespoons jojoba oil|Sandalwood, 5 drops;Jasmine, 3 drops;Chamomile, 3 drops|Full moon|Full, and grateful|Dab some on your wrists before you step outside.||
Waning Moon Oil|Moon & Seasons|For rest and release.|2 tablespoons olive oil|Lavender, 5 drops;Cypress, 4 drops;Geranium, 2 drops|Waning moon|Less, and lighter|Dress a dark blue or grey candle and name one thing to put down.||
Spring Oil|Moon & Seasons|For Imbolc, Ostara and Beltane.|2 tablespoons sunflower oil|Geranium, 4 drops;Lemon, 4 drops;Lavender, 3 drops|Waxing moon in spring|Wake up, green world|Dress a green or yellow candle, or wear it to a spring walk in the evening.||
Summer Oil|Moon & Seasons|For Litha and Lughnasadh.|2 tablespoons sunflower oil|Orange, 6 drops;Chamomile, 3 drops;Frankincense, 3 drops|Midday, near the solstice|Long light, stay a while|Dress a gold candle, or touch some to the door at sunrise.||
Autumn Oil|Moon & Seasons|For Mabon and Samhain.|2 tablespoons olive oil|Clove, 2 drops;Orange, 5 drops;Myrrh, 3 drops|Waning moon in autumn|I keep what matters|Dress an orange or black candle for the ancestor table.||
Winter Oil|Moon & Seasons|For Yule and the long nights.|2 tablespoons olive oil|Pine, 4 drops;Frankincense, 4 drops;Clove, 1 drop;Orange, 3 drops|The longest night|The light comes back|Dress the Yule candle, or a log you will keep and not burn.||
Earth Oil|Elements|Calls earth: body, home, patience.|2 tablespoons olive oil|Patchouli, 4 drops;Vetiver, 3 drops;Cypress, 4 drops|North side of the circle, or midnight|Hold me up|Dress a green or brown candle and set it in the north.||
Air Oil|Elements|Calls air: thought, words, news.|2 tablespoons sunflower oil|Peppermint, 4 drops;Lavender, 4 drops;Eucalyptus, 2 drops|East side of the circle, or dawn|Clear the way|Dress a yellow candle and set it in the east.||
Fire Oil|Elements|Calls fire: will, change, courage.|2 tablespoons sunflower oil|Ginger, 4 drops;Cinnamon leaf, 2 drops;Frankincense, 4 drops|South side of the circle, or noon|Burn bright, burn true|Dress a red candle and set it in the south.||
Water Oil|Elements|Calls water: feeling, dreams, healing.|2 tablespoons jojoba oil|Rose, 2 drops;Sandalwood, 4 drops;Chamomile, 3 drops|West side of the circle, or dusk|Carry me gently|Dress a blue candle and set it in the west.||`;

/** The steps are the same for every blend, so they are put together from what is in it. */
function recipeRow(l) {
  const [title, kind, purpose, base, things, moon, say, use, care, notes] = l.split('|'), dry = things.split(';').filter(t => !/\d drops?$/.test(t)).map(t => t.split(',')[0].toLowerCase());
  const steps = [dry.length ? `Make sure the ${dry.join(' and ')} ${dry.length > 1 ? 'are' : 'is'} completely dry, and put ${dry.length > 1 ? 'them' : 'it'} in a clean, dry bottle.` : 'Start with a clean, dry bottle, in dark glass if you have it.', `Add the drops, then the ${base.replace(/^.*?tablespoons? /, '')}.`, `Close it and roll it between your hands. Say "${say}."`, 'Write the name and date on it, and leave it for a day before you use it.'];
  return [title, kind, purpose, base, things, steps.join(';'), use, care, notes, moon];
}

const OIL_GUIDE = [
  ['What you need', 'A carrier oil, such as olive or jojoba, makes up almost all of a blend. Essential oils are very strong plant extracts, and only a few drops go in.;Use small dark glass bottles with tight lids, a dropper and labels.;Fragrance oils are made for scent alone. Use them for candles or a charm, and not on skin.'],
  ['How strong to make it', 'One tablespoon is about 15 ml, and 20 drops are about 1 ml. Drop sizes differ, so treat every number here as close and not exact.;On skin, 2 tablespoons of oil can take 6 drops for a 1% blend, 12 drops for 2%, and 18 drops for 3%.;Use 1% on your face or if your skin is sensitive, and about 2% elsewhere. Keep 3% for small spots and short use.;Some oils have a lower limit of their own. Clove stops at 0.5%, which is 3 drops in 2 tablespoons. Grimore checks these for you on every recipe and in the mixer.'],
  ['Infusing herbs', 'Fill a dry jar halfway with dried herbs and cover them fully with oil.;Keep it somewhere dark for two to four weeks and shake it every day or two.;Strain it through a cloth and label it.;Use only dried herbs. Fresh ones carry water, and water lets mold and bacteria grow. Do not eat oils made this way.'],
  ['Dressing a candle', 'Use a thin layer on an unlit candle, and keep the wick dry.;To draw something in, rub from the ends to the middle. To send something away, rub from the middle to the ends.;This is modern custom, and some people do it the other way around. Pick one and keep to it.;Wipe your hands before you light a match. Oil feeds a flame, so stand the candle on something that cannot burn, and never leave it alone. Do not roll it in loose herbs.'],
  ['Anointing', 'Touch a little to your wrists, the palms of your hands or over your heart.;Mark tools, charms and doorways with a fingertip.;Keep oil off cards, photos, silk and painted things.'],
  ['In the bath', 'Oil and water do not mix, so never drop essential oils straight into a bath. They float and can burn skin.;Stir one tablespoon of a finished, skin-strength blend into the water instead. Step in and out carefully, because the tub will be slippery.'],
  ['When to make them', 'Blend on the waxing moon to draw in, on the waning moon to send away, and on the full moon for blessing.;Many people also choose a day: Sunday for success, Monday for dreams, Tuesday for courage, Wednesday for words, Thursday for money, Friday for love and Saturday for protection.'],
  ['Keeping them', 'Keep bottles cool, dark and tightly closed. Most blends are best within six months.;Throw out any oil that smells sharp or stale. Old citrus and pine oils irritate skin more than fresh ones.;Oily rags can heat up and catch fire on their own. Wash them or dry them flat outside.'],
  ['Staying safe', 'Test a new blend on your inner arm and wait a day.;Never swallow essential oils. If someone does, call poison control and do not make them vomit.;If skin reacts, stop, wipe it with plain carrier oil, then wash with soap. If oil gets in an eye, rinse it with cool water for several minutes and get help if it still hurts.;Keep all of them away from children and pets. Cats and birds are in the most danger. Tea tree, cinnamon and pennyroyal oils have poisoned pets, so keep animals out of a room with a diffuser running.;Ask a doctor first if you are pregnant or nursing, take medicine, or have asthma or epilepsy.;Never use these at all: pennyroyal, rue, wormwood and hyssop essential oils.'],
  ['Old and new', 'Scented oils are ancient. People in Egypt, Israel, Greece and Rome used them for worship, bodies and healing, and made them by soaking plants in warm oil.;Blends named for a purpose, such as money or love oils, were sold widely from the early 1900s, above all by American hoodoo drugstores such as the Cracker Jack in New Orleans.;Most recipes here were written for this app. Where one follows an older recipe, its notes say so.'],
  ['Where this comes from', 'Skin limits and sun warnings follow the Tisserand Institute and published dilution lists. Where they disagree, Grimore uses the lower number. Oils differ between makers, so check the label on your bottle too.;General safety follows the National Association for Holistic Aromatherapy (NAHA) and the International Federation of Aromatherapists.;Pet safety follows the Merck Veterinary Manual.;History comes from 64 Parishes, on the Cracker Jack drugstore, and the texts of Exodus 30 and the Abramelin book.'],
];
