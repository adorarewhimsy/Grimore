// The 78 cards: id | name | keywords | upright | reversed
const TAROT = `
m00|The Fool|beginnings, trust, leap|A fresh start taken with an open heart. You do not need the whole map to take the first step.|Hesitation, or recklessness dressed up as freedom. Look where you are stepping.
m01|The Magician|will, skill, manifestation|You already have the tools on the table. Focus your will and begin.|Scattered energy, tricks, or talent going unused. Ask who is fooling whom.
m02|The High Priestess|intuition, mystery, stillness|The answer is known quietly, beneath words. Wait, listen and keep your own counsel.|You are ignoring your inner voice, or a secret is being kept from you.
m03|The Empress|abundance, nurture, creation|Growth, comfort and creativity. Tend what you love and it will flourish.|Giving until you are empty, or creative work that is blocked. Mother yourself first.
m04|The Emperor|structure, authority, stability|Build a firm foundation. Clear rules and steady leadership serve you now.|Control for its own sake, or a lack of discipline. Loosen or tighten your grip.
m05|The Hierophant|tradition, teaching, belief|Learn from a teacher, a lineage or an established practice.|Question the rules you inherited. Your own path may be the truer one.
m06|The Lovers|union, values, choice|A deep bond, or a choice that must match what you truly value.|Disharmony, or a decision made against your own heart.
m07|The Chariot|drive, control, victory|Hold opposing forces on one road and keep moving. Determination wins.|Lost direction, or pushing with force where steering is needed.
m08|Strength|courage, patience, compassion|Gentle power. You tame the lion with kindness, not with chains.|Self-doubt or a short temper. Your strength is resting, not gone.
m09|The Hermit|solitude, inner guidance, search|Withdraw for a while. The lamp you need is the one you carry.|Isolation that has gone on too long, or refusing to look within.
m10|Wheel of Fortune|cycles, luck, turning point|The wheel is turning, often in your favor. Move with the change.|A downswing or a repeated pattern. It will turn again.
m11|Justice|truth, fairness, consequence|Cause meets effect. Be honest and weigh things evenly.|Unfairness, or accountability being avoided. Check your own scales.
m12|The Hanged Man|pause, surrender, new view|Stop struggling and see it upside down. The delay has a gift in it.|Stalling, or a sacrifice that serves nobody.
m13|Death|ending, transformation, release|One chapter closes so another can open. It rarely means physical death.|Clinging to what is already over. Resistance makes it slower.
m14|Temperance|balance, blending, patience|Mix a little of each. Moderation and time make the medicine.|Excess, haste, or parts of life that will not blend yet.
m15|The Devil|attachment, temptation, shadow|Look at what holds you. The chains are looser than they seem.|Breaking free, or beginning to see a habit clearly.
m16|The Tower|upheaval, revelation, release|Something built on a false base falls. What remains is real.|A collapse delayed, or a change you are fighting inside.
m17|The Star|hope, healing, renewal|After the storm, calm water. Trust that you are being restored.|Faith running low. Look for one small light.
m18|The Moon|dreams, illusion, the unconscious|Not everything is as it looks. Walk slowly and note your dreams.|Confusion lifting, a fear named, or a deception found.
m19|The Sun|joy, vitality, success|Warmth, clarity and simple happiness. Let yourself be seen.|Joy behind a cloud. It is delayed, not denied.
m20|Judgement|awakening, calling, reckoning|You are being called. Review the past, forgive it and rise.|Harsh self-judgement, or a call you keep ignoring.
m21|The World|completion, wholeness, arrival|A cycle is complete. Celebrate before you begin again.|Loose ends. One last step remains.
w01|Ace of Wands|spark, inspiration, potential|A burst of creative fire. Act on the idea while it is hot.|A false start, or a spark with no fuel.
w02|Two of Wands|planning, vision, decision|You hold the world in your hand. Choose where to go.|Fear of leaving what is familiar.
w03|Three of Wands|expansion, foresight, progress|Your ships are on the water. Look further ahead.|Delays, or plans that were too small.
w04|Four of Wands|celebration, home, milestone|Joy shared with your people. Mark the moment.|Tension at home, or a celebration postponed.
w05|Five of Wands|conflict, competition, sparring|Many voices at once. Friction can sharpen you.|Avoiding conflict, or an argument ending.
w06|Six of Wands|victory, recognition, pride|Public success. Accept the praise you earned.|Private doubt, or recognition that did not come.
w07|Seven of Wands|defence, conviction, stance|Hold your ground. You have the higher position.|Feeling overwhelmed, or defending a lost point.
w08|Eight of Wands|speed, messages, movement|Things move quickly. News is on the way.|Delay, haste or crossed wires.
w09|Nine of Wands|resilience, boundaries, last stand|Tired but standing. One more push.|Exhaustion or walls built too high.
w10|Ten of Wands|burden, duty, overload|You are carrying too much. The end is near, but set some down.|Letting go of a load, or collapsing beneath it.
w11|Page of Wands|curiosity, enthusiasm, news|A spark of adventure. Explore freely.|Big ideas with little follow-through.
w12|Knight of Wands|passion, action, adventure|Charge ahead with confidence.|Impatience and burning bridges.
w13|Queen of Wands|confidence, warmth, magnetism|Own the room. Your fire warms others.|Jealousy, or confidence that has been dimmed.
w14|King of Wands|leadership, vision, boldness|Lead with a clear vision and let others help.|Domineering ways, or promises too large to keep.
c01|Ace of Cups|love, compassion, new feeling|The heart overflows. Receive it.|Emotion held back, or an empty cup.
c02|Two of Cups|partnership, attraction, mutual respect|Two hearts meet as equals.|Imbalance or a bond that needs repair.
c03|Three of Cups|friendship, celebration, community|Raise a glass with those who love you.|Gossip, overindulgence or feeling left out.
c04|Four of Cups|apathy, reflection, missed offer|Bored with what is before you. Notice the cup being offered.|Renewed interest and a readiness to engage.
c05|Five of Cups|grief, loss, regret|Mourn what spilled. Two cups still stand behind you.|Acceptance, and moving forward again.
c06|Six of Cups|nostalgia, innocence, memory|A gift from the past, or a kind reunion.|Living in the past instead of now.
c07|Seven of Cups|fantasy, choices, wishes|Many glittering options. Not all are real.|The fog clears and you can choose.
c08|Eight of Cups|leaving, seeking, withdrawal|Walk away from what no longer feeds you.|Fear of leaving, or coming back.
c09|Nine of Cups|contentment, wish fulfilled, pleasure|The wish card. Enjoy what you have.|Smugness, or getting a wish and finding it hollow.
c10|Ten of Cups|harmony, family, lasting joy|Emotional fulfilment shared with others.|A gap between the picture and the reality at home.
c11|Page of Cups|intuition, tenderness, surprise|A sweet message, or an idea from a dream.|Moodiness, or creative feelings ignored.
c12|Knight of Cups|romance, charm, idealism|Follow your heart, with grace.|Pretty words without substance.
c13|Queen of Cups|empathy, care, intuition|Feel deeply without drowning.|Taking on everyone else's emotions.
c14|King of Cups|emotional balance, diplomacy, calm|Steady on a moving sea.|Feelings suppressed or used to manipulate.
s01|Ace of Swords|clarity, truth, breakthrough|A clean cut through confusion. Speak plainly.|Muddled thinking or a harsh word.
s02|Two of Swords|stalemate, avoidance, decision|You are blindfolded by choice. Gather facts and decide.|The truth surfaces and the deadlock breaks.
s03|Three of Swords|heartbreak, sorrow, painful truth|It hurts, and it is honest. Let it rain.|Healing, forgiveness and release.
s04|Four of Swords|rest, recovery, retreat|Lay down the sword. Rest is part of the work.|Burnout, or returning to activity.
s05|Five of Swords|conflict, hollow victory, tension|Winning may cost more than it is worth.|Making amends, or an old grudge.
s06|Six of Swords|transition, moving on, passage|Leave rough water for calmer shores.|Baggage carried along, or a stalled departure.
s07|Seven of Swords|strategy, secrecy, deception|Someone is not telling everything. Be clever, and be honest.|Coming clean, or being found out.
s08|Eight of Swords|restriction, self-doubt, trapped|The bindings are loose. Much of the cage is in the mind.|Freeing yourself and seeing a way out.
s09|Nine of Swords|anxiety, worry, sleeplessness|The fear at 3 AM is larger than it is at noon. Tell someone.|Worry easing, and hope returning.
s10|Ten of Swords|ending, rock bottom, release|It is over. Dawn is already at the horizon.|Slow recovery, or refusing to let it end.
s11|Page of Swords|curiosity, alertness, learning|Ask questions. Keep a sharp mind.|Gossip, or talk without action.
s12|Knight of Swords|ambition, speed, directness|Charge at the goal with a clear head.|Rash words and no plan.
s13|Queen of Swords|honesty, independence, clear boundaries|Truth told with experience behind it.|Coldness or bitterness.
s14|King of Swords|intellect, authority, truth|Judge by reason and fair principle.|Intellect used to control.
p01|Ace of Pentacles|opportunity, prosperity, seed|A solid new beginning in money, work or health.|A missed chance, or poor planning.
p02|Two of Pentacles|balance, juggling, adaptability|Keep things moving and stay flexible.|Too many balls in the air.
p03|Three of Pentacles|teamwork, craft, learning|Skill grows when people build together.|Poor cooperation or rushed work.
p04|Four of Pentacles|security, saving, control|Hold on wisely, not tightly.|Greed, or loosening your grip at last.
p05|Five of Pentacles|hardship, worry, exclusion|A cold stretch. Help is nearer than it looks, so ask.|Recovery, and being let back in.
p06|Six of Pentacles|generosity, giving, receiving|Give fairly, and receive without shame.|Strings attached, or a one-sided exchange.
p07|Seven of Pentacles|patience, assessment, investment|Pause and look at what is growing.|Impatience, or effort in the wrong field.
p08|Eight of Pentacles|practice, diligence, mastery|Repetition makes the master. Keep at it.|Perfectionism, or work without care.
p09|Nine of Pentacles|independence, luxury, self-worth|Enjoy the garden you grew yourself.|Living beyond your means, or undervaluing yourself.
p10|Ten of Pentacles|legacy, family, long-term wealth|Foundations that last beyond you.|Family disputes, or short-term thinking.
p11|Page of Pentacles|study, ambition, new skill|A diligent student with a practical dream.|Procrastination or lack of progress.
p12|Knight of Pentacles|reliability, routine, patience|Slow, steady and certain.|Stuck in a rut, or dull perfection.
p13|Queen of Pentacles|nurture, practicality, comfort|Care made real: food, warmth and a tidy purse.|Neglecting yourself for work or home.
p14|King of Pentacles|abundance, security, discipline|Success built patiently, and shared.|Stubbornness, or wealth valued above all.
`.trim().split('\n').map(l => { const [id, name, keys, up, rev] = l.split('|'); return { id, name, keys, up, rev }; });
const TAROT_BY = Object.fromEntries(TAROT.map(c => [c.id, c]));
const SUITS = { m: ['Major Arcana', 'Life lessons and turning points'], w: ['Wands', 'Fire: will, passion, work'], c: ['Cups', 'Water: feelings, love, intuition'], s: ['Swords', 'Air: thought, truth, conflict'], p: ['Pentacles', 'Earth: body, money, home'] };
const SPREADS = [
  { id: 'one', name: 'One card', hint: 'A daily card, or a quick answer.', pos: ['The message'] },
  { id: 'three', name: 'Past, present, future', hint: 'How a situation is moving.', pos: ['Past', 'Present', 'Future'] },
  { id: 'sao', name: 'Situation, obstacle, advice', hint: 'Good for a problem you want to act on.', pos: ['Situation', 'Obstacle', 'Advice'] },
  { id: 'heart', name: 'Mind, body, spirit', hint: 'A check-in with yourself.', pos: ['Mind', 'Body', 'Spirit'] },
  { id: 'moon', name: 'New moon spread', hint: 'For setting an intention.', pos: ['What to release', 'What to plant', 'What will help', 'What will grow'] },
  { id: 'shoe', name: 'Horseshoe', hint: 'Seven cards for a fuller picture.', pos: ['Past', 'Present', 'Hidden influences', 'Obstacles', 'People around you', 'Advice', 'Likely outcome'], at: [[0, 2], [0, 1], [.5, 0], [1.5, 0], [2.5, 0], [3, 1], [3, 2]] },
  { id: 'celtic', name: 'Celtic Cross', hint: 'The classic ten-card reading.', pos: ['The heart of it', 'What crosses you', 'Foundation', 'Recent past', 'What crowns you', 'Near future', 'You', 'Your surroundings', 'Hopes and fears', 'Outcome'], at: [[1, 1.5], [1, 1.5, 1], [1, 2.5], [0, 1.5], [1, .5], [2, 1.5], [3.2, 3], [3.2, 2], [3.2, 1], [3.2, 0]] },
];
/**
 * More spreads, as: id | name | what it is for | places, split by ; | where each card lies, as column,row (a third number turns it sideways)
 * The id is saved with diary entries, so never change one. A phase or festival after the group name links the spread to that page.
 */
const MORE_SPREADS = {
  Everyday: `
yesno|Yes, no, or wait|A quick look at a plain question. Upright leans yes and reversed leans no.|Leans towards;What speaks against it;What to do next|0,0 1,0 2,0
morning|Morning and evening|Pull the first two when you wake and the last two before bed.|What today brings;How to meet it;What today taught me;What to leave behind|0,0 1,0 0,1 1,1
week|The week ahead|One card for each day, with the theme of the week in the middle.|Theme of the week;Monday;Tuesday;Wednesday;Thursday;Friday;Saturday;Sunday|1.5,1 0,0 1,0 2,0 3,0 .5,2 1.5,2 2.5,2
choice|Two roads|For choosing between two things.|Where I stand;The first road;Where the first road leads;The second road;Where the second road leads;What I am not seeing|1,2 0,1 0,0 2,1 2,0 1,.5
elements|Four elements|Checks the balance in your life.|Earth: body, home and money;Air: thoughts and words;Fire: will and passion;Water: feelings;Spirit: what joins them|0,1 1,0 2,1 1,2 1,1
star|Five-pointed star|One card on each point of the pentagram, and one in the middle.|Spirit;Water;Fire;Earth;Air;The heart of it|2,0 3.6,1 3,2.6 1,2.6 .4,1 2,1.4`,
  'Love, work and healing': `
bond|Between two people|For love, friendship or family.|Me;You;What joins us;What stands between us;What we both need;Where this is going|0,1 2,1 1,1 1,0 1,2 3,1
newlove|Open to love|For when you are ready to meet someone.|What I bring;What I am still carrying;What to let go;What I truly need;What to watch for|0,1 1,1 2,1 .5,0 1.5,0
work|Work and money|For jobs, projects and bills.|Where things stand;My strength here;What holds me back;A chance to take;What to be careful with;Where it can lead|0,1 1,1 2,1 .5,0 1.5,0 3,.5
healing|Gentle healing|For a hard time. Go slowly.|The wound;What it needs;What helps me heal;What to forgive;What is growing back|1,2 0,1 2,1 1,1 1,0
shadow|Shadow work|For looking at what you keep hidden.|The mask I wear;What it hides;Where it began;How it shows itself;The gift inside it;How to welcome it|1,0 1,1 0,2 2,2 1,2 1,3`,
  'Magic and spirit': `
spell|Before a spell|Ask before you cast.|Is now the time;My true reason;What to add;What to be careful of;What the spell may bring|0,1 1,1 2,1 3,1 1.5,0
deity|A message from a deity|For listening to a god, goddess, saint, angel or guide.|Who is near;What they want me to know;What they ask of me;What they offer;How to honor them|1,0 0,1 1,1 2,1 1,2
dream|Understanding a dream|Do it while the dream is fresh.|What the dream is about;The feeling beneath it;What it warns of;What it asks me to do|0,0 1,0 0,1 1,1
deck|Meeting a new deck|An interview with a deck you have just brought home.|Who are you;What are your strengths;What are your limits;What will you teach me;How do we work together|0,0 1,0 2,0 .5,1 1.5,1`,
  Ancestors: `
ancestor|Ancestors|For speaking with those who came before.|Who is speaking;The gift I carry from them;The burden I carry from them;What to heal;Their advice|1,0 0,1 2,1 1,1 1,2
atable|The family table|Like sitting down to supper with them.|Who sits at the head;What they bring to the table;What is not being said;What they want to know;What to pass to the next one|1.5,0 0,1 1,1 2,1 3,1
alines|Two family lines|One line on each side, and you where they meet.|Strength from my mother's line;Lesson from my mother's line;Strength from my father's line;Lesson from my father's line;What they make in me;What I do with it|0,0 0,1 2,0 2,1 1,1 1,2
agift|The gift and the knot|For a pattern that runs in the family.|The knot in the line;Who first tied it;How it shows in me;How to untie it;The gift beneath it|0,0 1,0 2,0 .5,1 1.5,1
aunknown|The unknown one|For an ancestor whose name is lost.|Who you were;What your life was like;What you loved;Why you are close to me;How to remember you|1,0 0,1 2,1 1,1 1,2
aday|Birthday or anniversary|For the day you remember somebody.|How you are now;What you see in my life;What you would tell me today;What to do in your memory|0,0 1,0 2,0 3,0
apet|An animal companion|For a pet who has died.|What you gave me;What I gave you;What you want me to know;How you are still near|0,0 1,0 0,1 1,1`,
  'Moon phases': `
mcres|Waxing crescent spread|New Moon is behind you. Take the first step.|The seed I planted;The first step;What makes me doubt;Who or what helps|0,1 1,1 2,1 1,0|Waxing Crescent
mfirst|First quarter spread|For the push that comes halfway to full.|What I am building;What is in the way;What to decide;Where my strength is;The next move|0,1 1,1 2,1 .5,0 1.5,0|First Quarter
mgibb|Waxing gibbous spread|For fixing the small things before the full moon.|What is nearly ready;What to adjust;What to be patient with;What to trust|0,0 1,0 2,0 3,0|Waxing Gibbous
mfull|Full moon spread|For seeing clearly and giving thanks.|What is now in full light;What I have gained;What I feel most;What to be thankful for;What to release;How to release it|1.5,1 .5,0 2.5,0 0,1 3,1 1.5,2|Full Moon
mdiss|Waning gibbous spread|For taking in what the full moon showed you.|What I learned;What to share;What to stop giving energy to;Where to rest|0,0 1,0 2,0 3,0|Waning Gibbous
mlast|Last quarter spread|For letting go and forgiving.|What no longer fits;Why I keep it;What to forgive;How to cut the cord;What the space is for|0,0 1,0 2,0 .5,1 1.5,1|Last Quarter
mdark|Dark moon spread|For the waning crescent, when the moon is almost gone. Rest and listen.|What is ending;What hides in the dark;What my soul needs;What waits for the new moon|1,0 0,1 2,1 1,2|Waning Crescent
mcycle|The whole moon|One card for each phase of the month ahead.|New Moon: begin;Waxing Crescent: step;First Quarter: push;Waxing Gibbous: refine;Full Moon: see;Waning Gibbous: share;Last Quarter: release;Waning Crescent: rest|2,0 3.3,.3 4,1.5 3.3,2.7 2,3 .7,2.7 0,1.5 .7,.3
mblue|Blue moon spread|For the rare second full moon in a month, or any eclipse.|The rare chance;What must change;What fate asks;What I may wish for|1,0 0,1 2,1 1,1`,
  'Wheel of the Year': `
wyear|The whole wheel|One card for each festival, with the year's lesson in the middle. Good at Samhain, Yule or your birthday.|The lesson of the year;Yule: rebirth;Imbolc: first light;Ostara: balance and growth;Beltane: passion;Litha: power;Lughnasadh: first harvest;Mabon: thanks;Samhain: endings|2,1.5 2,0 3.4,.3 4,1.5 3.4,2.7 2,3 .6,2.7 0,1.5 .6,.3
wmonths|Twelve months|One card for each month, starting with this one.|Month 1;Month 2;Month 3;Month 4;Month 5;Month 6;Month 7;Month 8;Month 9;Month 10;Month 11;Month 12|.5,0 1.5,0 2.5,0 3.5,0 4,1 4,2 3.5,3 2.5,3 1.5,3 .5,3 0,2 0,1
wany|Any festival|Fits every festival on the four wheels.|What the season brings;What to honor;What to let go;What to celebrate;What to carry to the next festival|1,1 1,0 0,1 2,1 1,2
wyule|Yule spread|For the longest night and the returning sun.|What the long night taught me;What to leave in the dark;The spark I keep;What is reborn;A gift to give;A gift to receive|1,2 0,1 1,1 1,0 2,1 2,2|yule
wimbolc|Imbolc spread|For first light, cleansing and Brigid's flame.|What is stirring;What to clean away;What to inspire;What needs tending;The promise of spring|1,2 0,1 2,1 1,1 1,0|imbolc
wostara|Ostara spread|For equal day and night, and new growth.|What is in balance;What is out of balance;The seed to plant;What feeds it;What hatches|0,1 2,1 1,1 1,2 1,0|ostara
wbeltane|Beltane spread|For fire, love and joy.|What sets me alight;What I desire;What holds me back from joy;What wants to join together;What will bloom;How to celebrate|1,2 0,1 2,1 1,1 1,0 2,0|beltane
wlitha|Litha spread|For the longest day.|My sun at its height;What shines on me;What casts a shadow;What to enjoy now;What to store for darker days|1,1 1,0 2,1 0,1 1,2|litha
wlugh|Lughnasadh spread|For the first harvest and the work of your hands.|What I have sown;The first fruits;What it cost me;A skill to sharpen;What to share|0,1 1,1 2,1 .5,0 1.5,0|lughnasadh
wmabon|Mabon spread|For the second harvest, balance and thanks.|What I have gathered;What I am thankful for;What to give away;What to balance;What to prepare for winter|0,1 2,1 1,1 1,0 1,2|mabon
wsamhain|Samhain spread|For the thin veil, the ancestors and the witch's new year.|What has died this year;Who speaks from beyond;Their message;What I still grieve;What to release into the fire;What the new year holds|1,2 0,1 1,1 2,1 .5,0 1.5,0|samhain`,
};
for (const s of SPREADS) s.group = s.id === 'moon' ? 'Moon phases' : 'Classic';
Object.assign(SPREADS.find(s => s.id === 'moon'), { forPage: 'New Moon' });
for (const [group, text] of Object.entries(MORE_SPREADS)) for (const l of text.trim().split('\n')) { const [id, name, hint, pos, at, forPage] = l.split('|'); SPREADS.push({ id, name, hint, group, forPage, pos: pos.split(';'), at: at.split(' ').map(a => a.split(',').map(Number)) }); }
const SPREAD_GROUPS = ['Classic', ...Object.keys(MORE_SPREADS)];
