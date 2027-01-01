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
