// Entries that come written. They are copied into the user's own book on first run, so all can be edited or deleted.
const SPELL_CATS = ['Protection', 'Cleansing', 'Love', 'Luck & Money', 'Healing', 'Divination', 'Dreams', 'Banishing', 'Moon', 'Everyday', 'Other'];
const INGR_KINDS = ['Herb', 'Crystal', 'Candle', 'Resin & Oil', 'Kitchen', 'Other'];

const SEED_SPELLS = [
['Salt Threshold Ward', 'Protection', 'Keeps unwanted energy from crossing your door.', 'Any, strongest on a waning moon', 'Salt\nRosemary, dried\nBlack pepper\nSmall bowl',
 'Mix three pinches of salt with one of rosemary and one of pepper, stirring counterclockwise.\nHold your hands over the bowl and picture a line of light forming.\nSprinkle a thin line along the inside of your doorstep while you say the words.\nSweep it up after a full day and throw it away outside your home.\nRepeat monthly, or after a difficult visitor.',
 'Salt and stone, guard this home.\nWhat means me harm shall turn and roam.', 'Salt harms plants, so keep the line indoors. It can also make pets ill, so use a closed jar by the door if you have them.'],
['Witch Jar for Protection', 'Protection', 'A long-lasting ward to hide in your home.', 'Waning or dark moon', 'Small glass jar with lid\nSalt\nRosemary\nBay leaf\nBlack tourmaline\nRusty nails or pins\nBlack candle',
 'Clean the jar and let it dry fully.\nLayer the salt, rosemary and bay leaf, naming what each one guards you from.\nAdd the nails to catch harm and the stone to ground it.\nClose the lid and seal it with drips of wax from the black candle.\nShake it once, say the words and hide it near your front door.',
 'Sealed by wax and watched by flame,\nno ill may enter in my name.', 'If you ever want to end the spell, open the jar, thank it and throw the contents away.'],
['Mirror Ward', 'Protection', 'Sends negativity back where it came from.', 'Full moon', 'Small mirror\nWater\nSalt\nSoft cloth',
 'Dissolve a pinch of salt in a little water.\nWipe the mirror clockwise with the cloth, then dry it well.\nHold it facing away from you and say the words.\nPlace it in a window facing the street.',
 'Glass so bright, reflect from me\nall that is not good for me.', 'Keep the mirror out of direct sun, which can focus light and start a fire.'],
['Cleansing with Smoke', 'Cleansing', 'Clears stale or heavy energy from a room.', 'Waning moon, or any time it feels needed', 'Rosemary or garden sage bundle\nFireproof dish\nMatches',
 'Open a window so there is a way out.\nLight the bundle, let it catch, then gently blow out the flame.\nWalk counterclockwise around the room, wafting smoke into the corners.\nSay the words at each doorway.\nPress the bundle out in the dish until it is fully cold.',
 'Smoke of leaf and breath of air,\nclear this space and leave it fair.', 'Keep pets, especially birds, out of the room. White sage is overharvested and sacred to several Native American peoples, so rosemary or garden sage is a kind alternative.'],
['Sound Cleansing', 'Cleansing', 'A smokeless way to refresh a space.', 'Any', 'Bell, chime, singing bowl, or your own hands',
 'Stand in the center of the room and breathe slowly three times.\nRing or clap in each corner, from low to high.\nListen for the sound to change from dull to clear.\nFinish at the door with one last ring.',
 'Ring and rise, old weight take flight.\nLeave this room in clearer light.', 'Good for shared homes, and for anyone who cannot be around smoke.'],
['Salt Bath Reset', 'Cleansing', 'Washes off a hard day.', 'Waning moon', 'Epsom or sea salt, one cup\nLavender\nWhite candle',
 'Run a warm bath and stir in the salt.\nPut the lavender in a cloth bag so that it does not clog the drain.\nLight the candle somewhere safe and away from towels.\nSoak for up to twenty minutes, picturing the day dissolving.\nPull the plug and say the words as the water leaves.',
 'Down and away, the weight of today.', 'No bath? Stir salt into a bowl of warm water and soak your feet or hands.'],
['Self-Love Mirror Spell', 'Love', 'Grows kindness toward yourself.', 'New to full moon', 'Rose quartz\nPink candle\nMirror\nRose petals',
 'Scatter the petals around the candle, well clear of the flame.\nLight it in front of the mirror and hold the rose quartz to your chest.\nLook yourself in the eye and name three things you value about yourself.\nSay the words three times.\nCarry the stone for seven days.',
 'I am worthy, I am whole.\nLove begins within my soul.', 'The best night is a Friday, the day of Venus.'],
['Open the Way to Love', 'Love', 'Invites new love without aiming at any one person.', 'Waxing moon, on a Friday', 'Pink or red candle\nCinnamon\nRose petals\nPaper and pen',
 'Write the qualities you hope for in a partner, and the ones you offer.\nFold the paper toward you three times.\nPlace it beneath the candle holder and ring it with petals and a pinch of cinnamon.\nLight the candle and say the words.\nLet it burn down safely, then keep the paper under your bed.',
 'Heart that is right and right for me,\nfind your way, so may it be.', 'Name no one. Spells that push a specific person go against their free will.'],
['Friendship Cord', 'Love', 'Strengthens a bond between friends.', 'Waxing moon', 'Three lengths of ribbon or thread',
 'Choose a color for you, one for your friend and one for the friendship.\nKnot them together at the top.\nBraid them while you remember good moments together.\nTie off the end and say the words.\nGive it to your friend, or keep it somewhere safe.',
 'Three in one and one in three,\nsteady may this friendship be.', ''],
['Green Candle Money Spell', 'Luck & Money', 'Draws steady income.', 'Waxing moon, on a Thursday', 'Green candle\nBay leaf\nCinnamon\nA coin\nPen',
 'Carve or write the amount you need on the candle.\nWrite a word for prosperity on the bay leaf.\nDust your palms with cinnamon, then rub them together and smell it.\nSet the coin in front of the candle and light it.\nSay the words and picture bills paid with ease.\nCarry the coin and the bay leaf in your wallet.',
 'Coin to coin and green to green,\nenough for me and room between.', 'Pair it with one practical step, such as sending an application.'],
['Cinnamon Doorway Blow', 'Luck & Money', 'A first-of-the-month habit for abundance.', 'First day of the month', 'Ground cinnamon, half a teaspoon',
 'Stand outside your front door, facing in.\nPlace the cinnamon in your palm and say the words.\nBlow it gently through the doorway.\nLeave it for a day and then sweep it inward.',
 'As this cinnamon I blow,\nabundance here shall come and grow.', 'Close your eyes as you blow, and do not breathe it in.'],
['Lucky Charm Bag', 'Luck & Money', 'A pocket charm for interviews, exams and games.', 'Waxing moon', 'Small green or gold pouch\nClover or chamomile\nCitrine or a coin\nBay leaf',
 'Write your goal on the bay leaf.\nPlace everything into the pouch one at a time, naming its purpose.\nBreathe into the bag to wake it and pull it shut.\nKeep it in a pocket and squeeze it when you need it.',
 'Luck I hold and luck I keep,\nrise for me from roots so deep.', 'Refresh it each full moon.'],
['Healing Candle', 'Healing', 'Sends comfort to yourself or to someone who has agreed.', 'Waxing moon to support recovery, waning to ease pain', 'Blue or white candle\nLavender\nClear quartz',
 'Write the name of the person on paper and put it beneath the candle holder.\nSet the quartz on one side and the lavender on the other.\nLight the candle and picture soft blue light around them.\nSay the words, then sit quietly for a few minutes.\nSnuff the flame and repeat for three nights.',
 'Flame of blue, burn soft and slow.\nEase the ache and let it go.', 'Use this alongside medical care, never in place of it.'],
['Calm Heart Tea', 'Healing', 'A small ritual for an anxious evening.', 'Any', 'Chamomile tea\nHoney\nYour favorite cup',
 'Boil the water and watch the steam rise.\nPour it over the tea and breathe in for four counts, then out for six.\nStir in the honey clockwise, naming one good thing with each turn.\nSay the words and drink slowly.',
 'Warm in hand and warm in heart,\nlet the worry come apart.', 'Skip chamomile if you are allergic to ragweed or daisies, or if you take blood thinners.'],
['Dream Pillow', 'Dreams', 'Encourages restful and memorable dreams.', 'Full moon, on a Monday', 'Small cloth bag\nLavender\nMugwort, a pinch\nAmethyst',
 'Fill the bag with lavender and a pinch of mugwort.\nAdd the amethyst and tie it with three knots.\nHold it to your forehead and ask your question.\nPlace it beside your pillow with your journal close by.\nWrite down what you remember before you get up.',
 'Moon above and mind below,\nshow me what I need to know.', 'Do not use mugwort if you are pregnant or allergic to ragweed.'],
['Nightmare Ward', 'Dreams', 'Guards your sleep.', 'Waning moon', 'Glass of water\nSalt\nBlack tourmaline or amethyst',
 'Stir a pinch of salt into the water.\nPlace the glass and the stone on your bedside table.\nSay the words before you turn out the light.\nPour the water down the drain in the morning. Do not drink it.',
 'Shadows, pass and come not near.\nOnly rest is welcome here.', ''],
['Scrying in Dark Water', 'Divination', 'A beginner way to practice seeing.', 'Full or dark moon', 'Dark bowl\nWater\nOne candle',
 'Dim the lights and fill the bowl.\nPlace the candle behind you so the flame does not reflect.\nRelax your eyes and look through the surface, not at it.\nLet shapes, words and feelings come without judging them.\nAfter ten minutes, write it all down.',
 'Water still and water deep,\nshow the secrets that you keep.', 'Nothing happening is normal at first. Try it for short sessions.'],
['Pendulum Yes and No', 'Divination', 'Learn how your pendulum talks to you.', 'Any', 'Pendulum, or a ring on a thread',
 'Rest your elbow on a table and hold the thread between two fingers.\nAsk it to show you yes, then no, then maybe. Note each movement.\nTest it with questions you already know the answers to.\nAsk your real question plainly.\nThank it and put it away.',
 'Swing and sway and answer true,\nplain and clear in all you do.', 'Do not use it for medical, legal or financial decisions.'],
['Freezer Banishing', 'Banishing', 'Cools down gossip or a harmful situation.', 'Waning moon, on a Saturday', 'Paper and black pen\nWater\nSmall freezer bag',
 'Write down the behavior you want to stop, not a wish for harm.\nFold the paper away from you.\nPlace it in the bag, cover it with water and seal it.\nSay the words and put it at the back of the freezer.\nOnce it is settled, thaw it and throw it away.',
 'Frozen tongue and frozen deed,\nno more harm and no more heed.', ''],
['Burn and Release', 'Banishing', 'Lets go of a habit, a memory or a fear.', 'Full or waning moon', 'Paper and pen\nFireproof bowl\nBlack or white candle\nWater nearby',
 'Write what you are ready to release.\nRead it aloud once.\nLight the paper from the candle and drop it in the bowl.\nSay the words as it burns.\nWhen the ashes are cold, give them to the wind or the earth.',
 'I thank you, I free you, I let you go.', 'Do this by an open window or outside, with water within reach.'],
['Cord Cutting', 'Banishing', 'Ends an old emotional tie.', 'Waning moon', 'Two candles\nNatural cord or string\nFireproof tray',
 'Name one candle for yourself and one for the tie.\nWrap the cord loosely around the base of both and set them on the tray, a hand apart.\nLight both and watch the cord burn through.\nSay the words when it parts.\nThrow the remains away outside your home.',
 'What was bound is now undone.\nWe were two, and I am one.', 'Never leave this spell alone. The cord can flare up.'],
['New Moon Intention', 'Moon', 'Plants a wish for the coming cycle.', 'New moon', 'Paper and pen\nWhite candle\nA seed or small stone',
 'Sit in the dark for a minute before you light the candle.\nWrite one intention as though it is already true.\nHold the seed or stone and breathe the intention into it.\nSay the words.\nPlant the seed, or put the stone where you will see it daily.\nRead your note again at the full moon.',
 'In the dark I plant this seed.\nGrow in light to what I need.', 'The New moon spread in the Tarot window goes well with this.'],
['Full Moon Water', 'Moon', 'Water charged by moonlight, for cleansing and anointing.', 'Full moon', 'Clean jar with lid\nDrinking water\nMoonlight',
 'Fill the jar and close the lid.\nPlace it on a windowsill or outdoors under the moon.\nSay the words with your hands around the jar.\nBring it in before sunrise and label it with the date and the sign the moon is in.',
 'Silver light, fill water clear.\nHold the moon and keep it here.', 'Do not put stones in water you will drink. Many crystals are toxic or dissolve.'],
['Charging Your Tools', 'Moon', 'Wakes up crystals, decks and charms.', 'Full moon', 'Your tools\nSoft cloth\nWindowsill',
 'Cleanse each tool with sound or smoke.\nLay them on the cloth in moonlight.\nTouch each one and name its purpose.\nSay the words and leave them overnight.',
 'By the light that turns the tide,\nlet your purpose wake inside.', 'Selenite dissolves and some stones fade, so keep them dry and out of the sun.'],
['Morning Coffee Spell', 'Everyday', 'Magic you can do half asleep.', 'Any', 'Coffee or tea\nSpoon',
 'Decide on one word for the day.\nStir clockwise and say the word three times to bring it in.\nDraw a small sigil on the surface with the spoon.\nDrink it.',
 'Stir it in and drink it down.', 'Stir counterclockwise instead to send something away.'],
['Shower Ritual', 'Everyday', 'Two minutes of cleansing.', 'Any', 'Your normal shower',
 'Stand beneath the water and take three slow breaths.\nImagine gray washing off your skin and down the drain.\nAs you turn the water off, picture clear light staying with you.',
 'Gray runs down and clear remains.', ''],
['Travel Protection', 'Everyday', 'A charm before a trip.', 'Any, or a Wednesday', 'Black tourmaline or a key\nPinch of rosemary',
 'Hold the stone or key and picture your journey from door to door.\nDraw a pentacle in the air over it, or the Algiz rune.\nSay the words and keep it in your bag.',
 'Road be clear and road be kind.\nSafely there and home, I find.', ''],
// ---- Added in version 1.2 ----
['Four Corners Ward', 'Protection', 'Sets a guard around a whole home or room.', 'Waning moon, or the day you move in', 'Black tourmaline, four small pieces\nSalt\nBlack candle',
 'Light the candle in the middle of the home and hold all four stones.\nTell them plainly what they are to keep out.\nStarting in the east, walk clockwise and place one stone in each corner.\nPut a pinch of salt beside each stone.\nReturn to the center, say the words and snuff the candle.\nDust and thank the stones at every new moon.',
 'Corner one and corner two,\nno harm of mine shall enter through.\nCorner three and corner four,\nsafe are window, wall and door.', 'Four iron nails or four drawn sigils work as well as stones.'],
['Rosemary Door Bundle', 'Protection', 'A green guard to hang by the door.', 'Full moon, or midsummer', 'Rosemary\nSt. John\'s wort\nJuniper\nRed thread',
 'Gather the stems with the cut ends level.\nWind the thread around them, one turn for each person or pet in the home, and name them as you go.\nTie three knots.\nSay the words and hang it above the door, inside.\nReplace it when it turns brittle, and return the old one to the earth.',
 'Leaf and berry, thread of red,\nguard this door and every bed.', 'Juniper and St. John\'s wort are not safe for pets to chew, so hang it high.'],
['Shield of Light', 'Protection', 'A shield you can raise anywhere, with nothing in your hands.', 'Any', 'Clear quartz or nothing at all',
 'Stand with both feet flat and breathe out slowly.\nPicture a small light behind your breastbone.\nLet it grow with each breath until it surrounds you at arm\'s length.\nDecide what may pass through, such as kindness, and what may not.\nSay the words and touch your wrist to seal it.\nTouch your wrist again whenever you need it back.',
 'Light within and light around,\nI am steady, I am sound.', 'Practice at home first, so that it comes quickly when you are out.'],
['Evil Eye Lemon', 'Protection', 'Clears envy and ill wishes.', 'Waning moon, on a Saturday', 'Lemon\nSalt\nClove, nine whole',
 'Cut a slit in the lemon and fill it with salt.\nPress the cloves into the skin one at a time. With each, name something you want taken off you.\nSay the words and leave the lemon on a plate near the door for nine days.\nThrow it away outside your home without looking inside.',
 'Sour to sour and sting to sting,\ntake away this clinging thing.', 'If it dries hard, that is fine. If it grows mold, throw it out early and repeat.'],
['Pet Guardian Charm', 'Protection', 'Looks after an animal you love.', 'Full moon', 'Your pet\'s collar or tag\nWhite candle\nTurquoise',
 'Light the candle out of reach of paws and tails.\nHold the tag and the stone together in your hands.\nPicture your pet coming home safely, over and over.\nSay the words.\nPut the tag back on the collar and keep the stone by their bed, out of reach.',
 'Fur and feather, scale and paw,\ncome home safe to your own door.', 'Keep small stones away from pets, as they can be swallowed. A microchip is a good spell too.'],
['Floor Wash for a Fresh Start', 'Cleansing', 'Cleans the home in both senses.', 'Waning moon, or the last day of the month', 'Lemon\nSalt\nRosemary\nBucket of warm water',
 'Steep the rosemary in hot water for ten minutes, then strain it.\nAdd it to the bucket with the juice of the lemon and a pinch of salt.\nStart at the back of the home and mop toward the front door.\nSay the words at the threshold.\nPour the last of the water down an outside drain.',
 'Out with the old and out with the gray.\nClean is the floor and clear is the day.', 'Test a small spot first. Do not use lemon or salt on marble, natural stone or waxed wood.'],
['Egg Cleansing', 'Cleansing', 'A folk way to draw off heaviness, known in many countries.', 'Any, often a Tuesday or a Friday', 'One fresh egg\nGlass of water\nSalt',
 'Let the egg come to room temperature and hold it while you settle.\nPass it slowly over your body from head to foot, just above the skin.\nPicture it soaking up whatever weighs on you.\nCrack it into the glass of water with a pinch of salt and look at the shapes, if you like.\nSay the words, flush it away and wash your hands.',
 'Shell so thin and shell so white,\ncarry off what is not right.', 'In Mexico and Central America this is part of curanderismo, called a limpia, and is best learned from people who practice it.'],
['Cleansing a Secondhand Find', 'Cleansing', 'Clears an object of its past.', 'Waning moon', 'Your object\nSalt\nFrankincense or a bell',
 'Wipe the object clean with a dry cloth.\nSet it inside a ring of salt and leave it overnight.\nIn the morning, pass it through the smoke three times, or ring the bell over it.\nTell it that it is welcome and what you hope to use it for.\nSay the words.',
 'What you were, now leave behind.\nNew the hand and new the mind.', 'Keep salt off metal and soft stones. Put it around them, not on them.'],
['New Home Blessing', 'Cleansing', 'Welcomes you into a new place.', 'Waxing moon, before you unpack if you can', 'Salt\nBread\nHoney\nWhite candle\nBroom',
 'Sweep from the back of the home to the front door, and out.\nCarry in the bread, salt and honey before anything else.\nLight the candle in the kitchen.\nEat a little bread with honey and say what you hope will happen in each room.\nSay the words and leave a pinch of salt on the windowsill.',
 'Bread that none here hunger know,\nsalt that flavor life may show,\nhoney that the years be sweet.\nBlessed be the hearth we meet.', 'Bread and salt are old housewarming gifts across Europe and the Middle East.'],
['Breath and Bell Reset', 'Cleansing', 'Clears your head between one thing and the next.', 'Any', 'Bell, or a glass and a spoon',
 'Close what you were doing, and say "that is done."\nRing the bell once and follow the sound until you cannot hear it.\nBreathe out for longer than you breathe in, three times.\nRing it again, and say "this is begun."',
 'That is done.\nThis is begun.', 'It works well between work and home.'],
['Honey Jar for Sweet Words', 'Love', 'Softens the way people in a home speak to each other.', 'Waxing moon, on a Friday', 'Honey\nSmall jar with lid\nPaper and pen\nCinnamon\nPink candle',
 'Write "we speak kindly here" on the paper, and the names of those who have agreed to it.\nFold the paper toward you and place it in the jar.\nAdd a pinch of cinnamon and cover it with honey.\nClose the lid, set the candle beside it and say the words.\nLight a candle next to the jar each Friday for a month.',
 'Sweet the tongue and sweet the ear,\nlet only kindness gather here.', 'Burn the candle beside the jar and never on top, as the glass can crack.'],
['Rose Petal Date Bath', 'Love', 'Confidence before you meet someone.', 'Friday, or the evening of the date', 'Rose petals\nVanilla\nRose quartz\nRed candle',
 'Run a warm bath and scatter in the petals, in a cloth bag if you prefer.\nAdd one drop of vanilla extract and light the candle safely nearby.\nSet the stone on the edge of the bath.\nList out loud what you enjoy about your own company.\nSay the words as you step out, and wear something you love.',
 'I go as me, I am enough.\nWarm my heart and bold my blood.', 'Meet somewhere public and tell a friend where you are going.'],
['Mending a Quarrel', 'Love', 'Opens the way to an honest talk.', 'Waning moon to let anger go, waxing to rebuild', 'Blue candle\nRhodonite\nLemon balm tea\nPaper and pen',
 'Write what hurt, without softening it. This page is only for you.\nOn a second page, write what you did and what you wish for now.\nTear up the first page.\nLight the candle, hold the stone and drink the tea slowly.\nSay the words, then reach out using the second page as your guide.',
 'Heat has cooled and storm has passed.\nLet true words be said at last.', 'This is for quarrels between people who are safe with each other. It is not a reason to return to someone who harms you.'],
['Lovers\' Knot', 'Love', 'For two people who already love each other, to do together.', 'Full moon, or an anniversary', 'Red ribbon\nRosemary\nTwo cups of something you both like',
 'Each hold one end of the ribbon.\nTake turns naming a promise you can really keep.\nTie one knot for every promise, with a little rosemary in the last.\nSay the words together and drink to each other.\nKeep the ribbon where you both can see it.',
 'Yours and mine by choice, not chain.\nFreely given, given again.', 'Untie it together if your promises change.'],
['Heart After Heartbreak', 'Love', 'Gentle care for a broken heart.', 'Waning moon', 'Rose quartz\nViolet or lavender\nWhite candle\nBowl of water',
 'Light the candle beside the bowl.\nFloat the flowers on the water, one for each thing you will miss.\nHold the stone and let yourself cry if it comes.\nSay the words and pour the water onto the earth.\nDo one kind thing for yourself before bed.',
 'I loved and it was true.\nI heal and that is too.', 'If the sadness stays heavy for weeks, please also talk to someone you trust or a doctor.'],
['Money Bowl', 'Luck & Money', 'A working altar for steady money.', 'New moon to start, and tend it weekly', 'Small bowl\nRice\nCoins\nBay leaf\nCinnamon\nPyrite or citrine\nGreen candle',
 'Wash and dry the bowl, and fill it halfway with rice.\nPush in the coins as you name what money will do for you.\nAdd the bay leaf, cinnamon and stone on top.\nLight the candle beside the bowl and say the words.\nEach week, add a coin and remove any dust.\nReplace the rice every three months.',
 'Bowl be full and never dry.\nWhat I need, I can supply.', 'Look at your accounts while the candle burns. Magic likes a plan.'],
['Basil Wallet Charm', 'Luck & Money', 'Keeps money from slipping away.', 'Waxing moon, on a Thursday', 'Basil\nA banknote\nGreen thread',
 'Dry one basil leaf between two sheets of paper.\nWrap it in the banknote, folding toward you.\nTie it with the thread and say the words.\nKeep it in your wallet and do not spend that note.\nRenew it when the leaf crumbles, and give the old note to someone who needs it.',
 'Leaf of green and note of green,\nstay with me and stay unseen.', ''],
['Job Interview Spell', 'Luck & Money', 'Calm, clear and memorable.', 'The night before', 'Tiger\'s eye\nYellow candle\nMint\nPaper and pen',
 'Write the name of the job and three true reasons you are right for it.\nLight the candle and read the reasons aloud.\nHold the stone and picture shaking hands at the end.\nSay the words and let the candle burn while you choose your clothes.\nCarry the stone, and drink mint tea or chew a leaf before you go in.',
 'Clear of head and warm of hand,\nwhat I say, they understand.', 'Practice your answers out loud too.'],
['Business Blessing', 'Luck & Money', 'For a shop, a stall or a new venture.', 'Waxing moon, on a Wednesday or a Thursday', 'Green candle\nOlive oil\nCinnamon\nLodestone\nYour business card or its name on paper',
 'Rub a thin layer of oil on the candle, from the ends toward the middle.\nRoll it lightly in cinnamon.\nPut the card beneath the lodestone, beside the candle.\nLight it, say who your work helps and say the words.\nKeep the card and the stone near where you take payment.',
 'Fair the trade and fair the name,\nmay they come and come again.', 'Cinnamon on a candle can spark, so use very little and stay with it.'],
['Lucky Clover Wish', 'Luck & Money', 'A small wish for a stroke of luck.', 'Waxing moon', 'Clover\nGreen aventurine\nPaper and pen',
 'Find a clover, and thank the ground you pick it from.\nWrite one wish on the paper in seven words or fewer.\nFold the clover inside and place the stone on top overnight.\nSay the words in the morning.\nPress the clover in a book until the wish arrives.',
 'Three for hope and four for luck,\nlet this little wish be struck.', 'Three leaves are fine. Four are rare, not required.'],
['Blue Light for a Friend', 'Healing', 'Sends comfort to someone far away who has said yes.', 'Waxing or full moon', 'Blue candle\nClear quartz\nA photo or their name on paper',
 'Ask them first, and agree on a time if you can.\nPlace the photo under the quartz and light the candle.\nPicture them warm, rested and laughing.\nSay the words with their name.\nSnuff the candle and send them a message.',
 'Across the miles, across the night,\nI send you ease, I send you light.', 'The message matters as much as the candle. Healing magic goes alongside medical care, never in place of it.'],
['Sleep Well Sachet', 'Healing', 'For nights when your mind will not stop.', 'Any, renewed at each new moon', 'Lavender\nHops\nHowlite\nSmall cloth bag',
 'Spend five minutes writing down everything on your mind, then close the book.\nFill the bag with the lavender and hops and add the stone.\nTie it shut, breathing out as you pull the knot.\nSay the words and put it beside your pillow.\nSqueeze it if you wake.',
 'Day is done and day is kept.\nAll that needed me has slept.', 'Hops are poisonous to dogs. Use chamomile if a dog sleeps on your bed.'],
['Grounding Stone', 'Healing', 'Brings you back to yourself when everything is too much.', 'Any', 'Hematite or any stone you like',
 'Hold the stone and notice its weight and temperature.\nName five things you can see, four you can touch and three you can hear.\nPress your feet into the floor.\nBreathe out slowly and say the words.\nRepeat until your shoulders drop.',
 'I am here.\nThis is now.\nThe ground holds me.', 'This uses a method that many therapists teach for panic.'],
['Garden Healing Spell', 'Healing', 'Grows strength along with a plant.', 'New to waxing moon', 'A healthy potted plant\nMoss agate\nWater',
 'Choose what you want to recover, such as energy or hope.\nPush the stone into the soil and name it.\nWater the plant and say the words.\nEach time you water it, do one thing that helps you recover.\nWrite down each new leaf in your journal.',
 'Root go down and leaf go high.\nAs you mend, then so do I.', 'If the plant dies, you have not failed. Thank it and choose another.'],
['Ancestor Comfort Candle', 'Healing', 'For grief, on any day it visits.', 'Any, and especially Samhain or an anniversary', 'White candle\nA photo or keepsake\nA cup of something they loved\nRosemary',
 'Set the photo, the cup and the rosemary together.\nLight the candle and say their name.\nTell them about your week, or tell a story about them.\nSay the words.\nSit as long as you like, then snuff the candle and pour the drink on the earth.',
 'Gone from sight and not from me.\nRosemary for memory.', 'Grief has no schedule. Repeat it as often as you need to.'],
['Three-Card Morning', 'Divination', 'A quick reading to shape the day.', 'Any', 'Your tarot deck, or the Tarot window\nAmethyst',
 'Hold the stone and take one slow breath.\nAsk what today needs from you.\nDraw one card for the day, one for what helps and one for what to watch.\nWrite one sentence for each.\nRead it again in the evening.',
 'Morning bright, I ask of you\nwhat to keep and what to do.', 'The evening look back is where most of the learning happens.'],
['Apple Peel Divination', 'Divination', 'An old Halloween game to glimpse a letter.', 'Samhain, or a full moon', 'Apple\nSharp knife or peeler',
 'Peel the apple in one long strip while you think about your question.\nSay the words and toss the peel over your left shoulder.\nLook for a letter or shape where it lands.\nEat the apple and write down what you saw.',
 'Round and round and let it fall.\nShow me something, large or small.', 'Traditionally it showed the initial of a future love.'],
['Ask for a Dream', 'Dreams', 'Dream incubation, for one clear question.', 'Waxing or full moon', 'Paper and pen\nMugwort or jasmine\nMoonstone',
 'Write one short question and read it aloud three times.\nPut the paper, the herb in a cloth bag and the stone beside your pillow.\nAs you fall asleep, repeat the question.\nOn waking, stay still and gather the dream before you move.\nWrite all of it down, even the nonsense.',
 'Door of sleep, swing open wide.\nShow the answer on your side.', 'Ancient Greeks slept in temples of Asclepius for the same reason. Avoid mugwort in pregnancy.'],
['Closing the Door', 'Banishing', 'Ends unwanted contact, in spirit and in practice.', 'Waning moon, on a Saturday', 'Black candle\nBlack pepper\nAn old key\nSalt',
 'Block, mute or return what you need to first.\nLight the candle and hold the key.\nTurn it in the air as if locking a door, and say the words.\nSprinkle a little salt and pepper on your outside step and sweep it away from the home.\nKeep the key somewhere closed.',
 'Turned is the key and shut is the door.\nYou shall not trouble me any more.', 'If someone is threatening or following you, please tell people you trust and the police as well.'],
['Worry Jar', 'Banishing', 'Takes worries out of your head and puts a lid on them.', 'Any, emptied at the dark moon', 'Jar with lid\nPaper and pen\nSmoky quartz',
 'Write one worry on each slip of paper.\nAsk of each one whether there is something you can do. If so, write the first step on the back.\nDrop them in and set the stone on the lid.\nSay the words.\nAt the dark moon, read them, recycle those that passed and keep only those that still matter.',
 'In you go and there you stay.\nI will look another day.', ''],
['Eclipse Pause', 'Moon', 'A quiet way to mark an eclipse.', 'Lunar or solar eclipse', 'Journal\nBlack candle and white candle',
 'Light the black candle and write what is ending.\nSit without doing anything for as long as you can manage.\nLight the white candle from the black one.\nWrite what you hope is beginning.\nSay the words and snuff the black candle first.',
 'Shadow come and shadow go.\nWhat must change, I let it so.', 'Many witches rest during eclipses and do not cast. Never look at a solar eclipse without proper eclipse glasses.'],
['Kitchen Blessing Soup', 'Everyday', 'Magic that ends with dinner.', 'Any', 'Garlic\nThyme\nBay leaf\nSalt\nWhatever vegetables you have',
 'Chop each ingredient and name what it brings: garlic to guard, thyme for courage, bay for success, salt to steady.\nStir clockwise and say the words.\nDraw a symbol or a letter in the soup with the spoon.\nTake out the bay leaf and share it with someone, or freeze some for a harder day.',
 'Stir it slow and stir it well,\nevery spoonful is a spell.', 'Check for allergies before you serve it to others.'],
['Blessing a New Tool', 'Other', 'Welcomes a wand, a knife, a cup or a deck.', 'Full moon', 'Your tool\nSalt\nFrankincense\nRed candle\nBowl of water',
 'Pass the tool over the salt for earth.\nPass it through the smoke for air.\nPass it quickly above the flame for fire.\nTouch it with a drop of water for water.\nBreathe on it, tell it your name and say the words.\nSleep with it near you for one night.',
 'Earth and air and fire and sea,\nwake and work in hand with me.', 'Keep paper cards away from the water and the flame. Passing them nearby is enough.'],
];

// Only ever add new lines at the END of this list. Each line's position is its permanent id on people's phones.
// name | kind | element | planet | magical uses | how to use | care and safety
const SEED_INGR = `
Rosemary|Herb|Fire|Sun|Protection, cleansing, memory, love|Burn as a smoke cleanser, add to jars, or use in place of almost any herb.|Food amounts are fine. Avoid large amounts in pregnancy.
Lavender|Herb|Air|Mercury|Sleep, peace, love, purification|Dream pillows, baths, sachets and calming tea.|The concentrated oil is toxic to cats and dogs.
Mugwort|Herb|Earth|Moon|Dreams, divination, astral work|A pinch in a dream pillow, or burned before reading cards.|Avoid in pregnancy or with a ragweed allergy.
Bay leaf|Herb|Fire|Sun|Wishes, success, protection, money|Write a wish on a leaf, then burn it or carry it.|Do not swallow whole leaves. Burn in a fireproof dish.
Cinnamon|Herb|Fire|Sun|Money, passion, speed, success|Dust on candles, or blow through your doorway.|Irritates skin and lungs. Do not breathe in the powder.
Chamomile|Herb|Water|Sun|Calm, luck, sleep, money|Tea, baths, or a hand wash before games of chance.|Avoid with a ragweed allergy or blood thinners.
Garden sage|Herb|Air|Jupiter|Wisdom, cleansing, long life|Burn to cleanse, or cook with intention.|A good alternative to overharvested white sage.
Thyme|Herb|Water|Venus|Courage, health, restful sleep|Carry for courage, or add to a bath.|Food amounts are fine.
Basil|Herb|Fire|Mars|Money, love, protection|Keep a plant by the door, or a leaf in your wallet.|Food amounts are fine.
Mint|Herb|Air|Mercury|Money, travel, focus, healing|A leaf in your wallet, or tea for a clear head.|The concentrated oil is not safe for small children or cats.
Rose|Herb|Water|Venus|Love, beauty, healing the heart|Petals in baths, jars and around candles.|Use unsprayed petals on skin or in tea.
Jasmine|Herb|Water|Moon|Love, prophetic dreams, moon work|Burn or place near the bed.|True jasmine is fine, but plants sold as false jasmine are poisonous.
Yarrow|Herb|Water|Venus|Courage, divination, lasting love|Carry for courage, or hang over the bed.|Avoid in pregnancy. Toxic to pets.
Vervain|Herb|Earth|Venus|Protection, blessing, inspiration|Sprinkle around your space, or add to ritual baths.|Avoid taking it in pregnancy.
Dandelion|Herb|Air|Jupiter|Wishes, divination, messages|Blow the seeds for a wish, or roast the root for tea.|Pick it only from unsprayed ground.
Clove|Herb|Fire|Jupiter|Stops gossip, protection, money|Stud an orange, or add to a jar.|The oil can burn skin. Toxic to pets.
Patchouli|Herb|Earth|Saturn|Money, grounding, attraction|In money charms, or as incense.|The oil can irritate skin.
Nettle|Herb|Fire|Mars|Protection, breaking hexes, courage|Dried in jars, or sprinkled at boundaries.|Fresh leaves sting. Wear gloves.
Elderberry and elder flower|Herb|Water|Venus|Protection, blessing, the spirit world|Hang near a door. Ask the tree before you take any.|Raw berries, leaves and bark are poisonous. Cook the berries.
Rue|Herb|Fire|Mars|Breaking hexes, the evil eye, clarity|Dried in a charm bag.|Blisters skin in the sun. Do not take it, and never in pregnancy.
Wormwood|Herb|Fire|Mars|Spirit work, divination, protection|Burn a small amount with a window open.|Toxic if taken. Avoid in pregnancy.
Clear quartz|Crystal|All|Sun|Amplifies any intention, clarity|Use in place of any stone, or to boost a spell.|Safe in water. Keep out of strong sun, as it can focus light.
Amethyst|Crystal|Water|Jupiter|Intuition, peace, dreams, sobriety|Under a pillow or beside a tarot deck.|Fades in strong sun.
Rose quartz|Crystal|Water|Venus|Self-love, friendship, gentle healing|Hold to the heart, or set by the mirror.|Fades in strong sun.
Black tourmaline|Crystal|Earth|Saturn|Protection, grounding, absorbing negativity|By the front door or in a pocket.|Keep dry. Cleanse it often.
Obsidian|Crystal|Fire|Saturn|Truth, shadow work, shielding|Scrying mirrors and deep meditation.|It is volcanic glass, so broken edges are razor sharp.
Selenite|Crystal|Water|Moon|Cleansing, clarity, moon work|Rest other stones on it to refresh them.|Dissolves in water. Keep it dry.
Moonstone|Crystal|Water|Moon|Intuition, cycles, new beginnings|Wear on full and new moons.|Scratches easily.
Citrine|Crystal|Fire|Sun|Money, confidence, joy|In your wallet or where you work.|Much of it is heat-treated amethyst. Fades in sun.
Tiger's eye|Crystal|Fire|Sun|Courage, focus, luck|Carry to interviews and exams.|Do not cut or grind it, as the dust is harmful.
Labradorite|Crystal|Water|Moon|Magic, change, psychic protection|Hold during divination.|Keep out of salt water.
Lapis lazuli|Crystal|Water|Jupiter|Truth, wisdom, inner sight|At the brow in meditation.|Keep dry. Contains pyrite.
Carnelian|Crystal|Fire|Mars|Creativity, passion, motivation|Keep it where you make things.|Safe to rinse.
Green aventurine|Crystal|Earth|Venus|Luck, opportunity, growth|In a pocket for games and new ventures.|Safe to rinse.
Hematite|Crystal|Earth|Mars|Grounding, focus, strength|Hold after ritual to come back to earth.|Rusts in water.
Malachite|Crystal|Earth|Venus|Transformation, protection, the heart|Near the bed or on an altar.|Contains copper. Never put it in water, and wash your hands after.
White candle|Candle|All|Moon|Cleansing, peace, stands in for any color|Use when you do not have the right color.|Never leave a candle alone.
Black candle|Candle|Earth|Saturn|Banishing, protection, absorbing|On the waning moon, for endings.|Never leave a candle alone.
Red candle|Candle|Fire|Mars|Passion, courage, strength|When you need heat and drive.|Never leave a candle alone.
Pink candle|Candle|Water|Venus|Self-love, friendship, romance|Fridays, on a waxing moon.|Never leave a candle alone.
Orange candle|Candle|Fire|Sun|Creativity, success, attraction|Before a creative project or an interview.|Never leave a candle alone.
Yellow candle|Candle|Air|Mercury|Study, communication, confidence|Wednesdays, for exams and conversations.|Never leave a candle alone.
Green candle|Candle|Earth|Venus|Money, growth, luck, health|Waxing moon, for anything you want to grow.|Never leave a candle alone.
Blue candle|Candle|Water|Jupiter|Healing, truth, calm|For peace at home and honest talks.|Never leave a candle alone.
Purple candle|Candle|Air|Jupiter|Psychic power, wisdom, spirit|With tarot and meditation.|Never leave a candle alone.
Frankincense|Resin & Oil|Fire|Sun|Blessing, purification, meditation|Burn on a charcoal disc to open a ritual.|Burn with a window open and on a heatproof base.
Myrrh|Resin & Oil|Water|Moon|Healing, protection, honoring the dead|Burn with frankincense to balance it.|Avoid in pregnancy.
Dragon's blood|Resin & Oil|Fire|Mars|Power, protection, strengthens spells|Add a little to any incense, or to ink for sigils.|Stains badly. Do not take it.
Sandalwood|Resin & Oil|Water|Moon|Spirituality, wishes, protection|Incense for meditation.|Choose a sustainable source, as some species are threatened.
Cedar|Resin & Oil|Fire|Sun|Purification, money, grounding|Chips in a drawer, or as incense.|The oil is toxic if taken.
Olive oil|Resin & Oil|Fire|Sun|Anointing, blessing, peace|Base for your own anointing oils. Dress a candle toward you to draw in, away to send off.|Use a thin layer on candles, as oil feeds the flame.
Salt|Kitchen|Earth|Earth|Protection, cleansing, grounding|Lines, circles, baths and jars.|Kills plants. Can poison pets in quantity.
Black pepper|Kitchen|Fire|Mars|Banishing, protection, courage|In wards and freezer spells.|Irritates eyes and lungs.
Garlic|Kitchen|Fire|Mars|Protection, healing, banishing|Hang a braid in the kitchen.|Toxic to cats and dogs.
Honey|Kitchen|Water|Sun|Sweetening, love, kind words|Honey jars, or stirred into tea.|Never give it to babies under one year old.
Lemon|Kitchen|Water|Moon|Cleansing, friendship, fresh starts|Clean floors or tools with lemon water.|Juice on skin can burn in the sun.
Eggshell|Kitchen|Earth|Moon|Protection, boundaries|Wash, bake dry and grind to a powder for lines and jars.|Grind it gently and do not breathe in the dust.
Apple|Kitchen|Water|Venus|Love, the dead, wisdom|Cut it crosswise to find the star inside. A common Samhain offering.|The seeds are toxic in quantity.
Moon water|Other|Water|Moon|Cleansing, anointing, moon energy|Anoint candles or wipe down your altar.|Label it, and keep stones out of water you will drink.
Feather|Other|Air|Mercury|Air element, messages, wafting smoke|To move smoke, or to stand for air on an altar.|Many wild bird feathers are illegal to keep, so check your local law.
Iron nail|Other|Fire|Mars|Protection, breaking enchantment|In witch jars, or beneath a doorstep.|Sharp. Keep away from children and pets.
Graveyard dirt|Other|Earth|Saturn|Ancestor work, protection, endings|Ask first, leave an offering and take very little.|Follow the cemetery's rules. Wash your hands after.
Calendula|Herb|Fire|Sun|Joy, legal matters, protection, healing|Petals in baths and around candles, or a garland over the door.|Avoid taking it in pregnancy or with a ragweed allergy.
Lemon balm|Herb|Water|Moon|Calm, love, easing sadness|Tea before bed, or a sachet beneath the pillow.|It can cause drowsiness. Ask a doctor first if you take thyroid medicine.
St. John's wort|Herb|Fire|Sun|Banishing gloom, protection, strength|Hang a dried bunch over a door or window at midsummer.|Do not take it with medicines. It weakens many, including birth control and antidepressants.
Hyssop|Herb|Fire|Jupiter|Purification, blessing, clearing guilt|Add to a cleansing bath, or brush a bundle around the room.|The oil can cause seizures. Avoid in pregnancy.
Angelica|Herb|Fire|Sun|Protection, blessing, calling on guardians|Keep the dried root in a charm bag.|Avoid in pregnancy. Never pick it wild, as it looks like deadly hemlock.
Valerian|Herb|Water|Venus|Sleep, peace after arguments, protection|A little dried root in a sachet.|It smells strong and attracts cats. Do not mix with sleeping pills or alcohol.
Passionflower|Herb|Water|Venus|Peace, sleep, friendship|Dried in a dream pillow, or placed where people argue.|It can cause drowsiness. Avoid in pregnancy.
Hops|Herb|Air|Mars|Sleep, healing, calm|Stuff a small pillow with the dried cones.|Poisonous to dogs.
Juniper|Herb|Fire|Sun|Protection from theft, cleansing, health|Burn a few berries or hang a sprig by the door.|Some kinds are poisonous. Avoid taking it in pregnancy or with kidney disease.
Pine|Herb|Air|Mars|Cleansing, prosperity, renewal|Needles in a floor wash, or cones on a Yule altar.|Sap burns fiercely, so keep dried branches away from candles.
Fennel|Herb|Fire|Mercury|Courage, protection, clear speech|Hang it at the window, or carry the seeds.|Food amounts are fine.
Dill|Herb|Fire|Mercury|Money, luck, protecting children|Hang it over a doorway, or add seeds to a money jar.|Food amounts are fine.
Parsley|Herb|Air|Mercury|Purification, luck, honoring the dead|Use in a cleansing bath, or as an offering.|Food amounts are fine. Avoid large amounts in pregnancy.
Coriander|Herb|Fire|Mars|Love, health, peace at home|Add seeds to a love sachet.|Food amounts are fine.
Marjoram|Herb|Air|Mercury|Happiness, love, easing grief|A little in each room, or in a grief sachet.|Food amounts are fine.
Oregano|Herb|Air|Venus|Joy, strength, letting go|Cook with intention, or plant it by the home.|Food amounts are fine. Toxic to cats and dogs in quantity.
Ginger|Herb|Fire|Mars|Power, passion, speeding a spell up|Add a pinch to any charm to give it heat.|Large amounts can thin the blood.
Turmeric|Herb|Fire|Mars|Purification, strength, protection|Mix with salt and water to mark a boundary outdoors.|Stains skin, cloth and counters.
Nutmeg|Herb|Fire|Jupiter|Luck, money, travel|Carry a whole nut as a lucky charm.|Poisonous in large amounts, to people and pets.
Cardamom|Herb|Water|Venus|Love, warmth, sweet words|Add to coffee or wine shared with someone dear.|Food amounts are fine.
Star anise|Herb|Air|Jupiter|Psychic power, luck, warding the evil eye|Place one at each corner of an altar.|Buy it as food. The Japanese kind looks the same and is poisonous.
Allspice|Herb|Fire|Mars|Money, luck, determination|Burn a little, or add berries to a money jar.|Food amounts are fine.
Vanilla|Herb|Water|Venus|Love, comfort, sweetness|Keep a pod in the sugar bowl, or dab extract on a candle holder.|Extract contains alcohol, so keep it away from flames.
Hibiscus|Herb|Water|Venus|Love, passion, divination|Petals in a bowl of water for scrying, or as tea.|It can lower blood pressure. Avoid in pregnancy.
Violet|Herb|Water|Venus|Love, peace, protection from harm|Wear or carry the flowers.|Do not confuse it with African violet, which is not for eating.
Honeysuckle|Herb|Earth|Jupiter|Money, memory, sweet luck|Ring a green candle with the flowers.|The berries are poisonous.
Lilac|Herb|Water|Venus|Clearing spirits, memory, new love|Fresh flowers in the home for a few days in spring.|Flowers fade fast, so replace them when they wilt.
Hawthorn|Herb|Fire|Mars|Protection, the heart, fairy lore|Hang a sprig at Beltane. By old custom it stays outdoors.|Has sharp thorns. Do not take it with heart medicine.
Willow|Herb|Water|Moon|Moon magic, grief, healing|Use a fallen twig as a wand, or bind a besom with it.|Do not take the bark if you cannot have aspirin.
Oak|Herb|Fire|Sun|Strength, endurance, luck|Carry an acorn, or set one on the windowsill.|Acorns and leaves are toxic to dogs and horses.
Ivy|Herb|Water|Saturn|Loyalty, protection, binding|Let it grow on a wall, or wind it around a wreath.|Poisonous to eat, and the sap can irritate skin.
Holly|Herb|Fire|Mars|Protection, luck, midwinter|Hang it over the door at Yule.|The berries are poisonous to people and pets.
Clover|Herb|Air|Mercury|Luck, money, protection|Press one in this grimoire or in your wallet.|Pick it only from unsprayed ground.
Plantain leaf|Herb|Earth|Venus|Protection, healing, strength|Tie a leaf in red thread and carry it.|This is the lawn weed, not the banana. Pick it from unsprayed ground.
Burdock|Herb|Water|Venus|Warding, cleansing, grounding|Cut dried root into beads and string them.|The burrs irritate skin. Never dig it wild, as the root looks like belladonna.
Mullein|Herb|Fire|Saturn|Courage, protection from nightmares, spirit work|A leaf beneath the pillow. Dried stalks were once dipped in wax as torches.|The fine hairs irritate skin and throat.
Skullcap|Herb|Water|Saturn|Faithfulness, peace, relaxation|Add to a sachet for a calm home.|Avoid in pregnancy or with liver disease.
Eucalyptus|Herb|Water|Moon|Healing, cleansing, protection|Hang a bunch in the shower, out of the spray.|The oil is poisonous if swallowed. Toxic to pets.
Lemongrass|Herb|Air|Mercury|Clearing the way, psychic power, luck|Add to a floor wash, or burn dried.|Avoid large amounts in pregnancy.
Blessed thistle|Herb|Fire|Mars|Breaking hexes, strength, purification|Keep a bowl of it in a room to lift the mood.|Avoid in pregnancy or with a ragweed allergy.
Mandrake|Herb|Fire|Mercury|Protection, power, the classic witch's root|Use a picture or a carved root in its place.|Deadly poisonous. Never eat, burn or brew it.
Belladonna|Herb|Water|Saturn|Old flying lore, endings, the underworld|Know it from stories, and work with a drawing of it.|Deadly poisonous, even to touch for long. Never eat, burn or brew it.
Smoky quartz|Crystal|Earth|Saturn|Grounding, release, easing fear|Hold it at the end of a hard day.|Fades in strong sun.
Rutilated quartz|Crystal|Fire|Sun|Energy, clarity, moving past a block|Keep it beside a stalled project.|Safe to rinse.
Ametrine|Crystal|Air|Mercury|Balance, focus, ending a habit|Hold while choosing between two paths.|Fades in strong sun.
Fluorite|Crystal|Air|Mercury|Focus, study, mental order|On your desk while you learn.|Soft and easily chipped. Keep it dry.
Pyrite|Crystal|Fire|Sun|Wealth, willpower, confidence|In a money bowl or where you work.|Rusts when wet and can make acid. Never put it in water you will drink.
Jade|Crystal|Earth|Venus|Luck, long life, harmony|Wear it daily as a charm.|Many cheap pieces are dyed, and dye can run in water.
Red jasper|Crystal|Fire|Mars|Strength, stamina, courage|Carry it when you need to keep going.|Safe to rinse.
Ocean jasper|Crystal|Water|Moon|Joy, patience, letting go|Hold it and breathe with the pattern.|Safe to rinse.
Moss agate|Crystal|Earth|Venus|Growth, gardens, new beginnings|Bury one in a plant pot.|Safe to rinse.
Blue lace agate|Crystal|Air|Mercury|Calm speech, peace, comfort|Hold before a hard conversation.|Fades in strong sun.
Bloodstone|Crystal|Fire|Mars|Courage, vitality, protection|Carry into a challenge.|Contains iron, so do not soak it.
Black onyx|Crystal|Earth|Saturn|Self-control, protection, endings|Wear when you need firm boundaries.|Often dyed, so keep it out of water.
Snowflake obsidian|Crystal|Earth|Saturn|Balance, seeing patterns, patience|Hold during shadow work.|It is volcanic glass, so broken edges are razor sharp.
Garnet|Crystal|Fire|Mars|Passion, commitment, energy|Wear it near the heart.|Safe to rinse. Cutting or grinding makes harmful dust.
Ruby|Crystal|Fire|Sun|Vitality, love, power|Wear to feel bold.|Many are filled with glass, so wash them gently.
Emerald|Crystal|Earth|Venus|Love, truth, abundance|Wear on a Friday.|Usually oiled, so avoid hot water and soap.
Sapphire|Crystal|Water|Saturn|Wisdom, loyalty, promises|Hold when you give your word.|Safe to rinse.
Aquamarine|Crystal|Water|Moon|Courage, calm seas, clear speech|Carry when you travel over water.|Fades in strong sun.
Turquoise|Crystal|Earth|Venus|Protection, travel, friendship|Give one to a friend, as a gift is luckiest.|Absorbs oil and water, and contains copper. Keep it dry.
Amazonite|Crystal|Water|Mercury|Truth, hope, soothing nerves|Hold while you write what you mean to say.|May contain traces of copper and lead. Keep it out of water you will drink.
Sodalite|Crystal|Water|Moon|Logic, truth, intuition working together|On your desk or by your tarot deck.|Salt water damages it. Keep it dry.
Celestite|Crystal|Air|Venus|Peace, dreams, angelic contact|In the bedroom, out of the sun.|Very soft, and fades in light. Keep it dry.
Angelite|Crystal|Air|Venus|Comfort, kindness, guides|Hold in meditation.|Water damages it. Keep it dry.
Howlite|Crystal|Air|Moon|Patience, sleep, calming anger|Beneath the pillow.|Soaks up liquid. Often dyed to pass as turquoise.
Lepidolite|Crystal|Water|Jupiter|Calm, change, easing worry|On the bedside table.|Flakes easily and contains lithium. Keep it dry, and wash your hands after.
Kyanite|Crystal|Air|Mercury|Alignment, clear speech, cutting ties|Sweep a blade of it around you to clear old cords.|Splinters easily. Keep it dry.
Rhodonite|Crystal|Fire|Venus|Forgiveness, self-worth, mending|Hold after an argument.|Keep it dry, as it can tarnish.
Rhodochrosite|Crystal|Fire|Venus|Self-love, old wounds, tenderness|At the heart in meditation.|Very soft. Keep it away from water and acid.
Sunstone|Crystal|Fire|Sun|Joy, luck, leadership|Carry on gray days.|Keep it away from hot water.
Peridot|Crystal|Earth|Venus|Renewal, releasing envy, warmth|Wear in spring and summer.|Acid and sudden heat damage it.
Opal|Crystal|Water|Moon|Emotion, creativity, mystery|Wear when you make art.|Cracks if it dries out or heats up quickly.
Iolite|Crystal|Water|Saturn|Vision, finding your way, journeys|Hold before divination.|Chips easily along its grain.
Unakite|Crystal|Earth|Venus|Healing, balance, partnership|Keep one in the home you share.|Safe to rinse.
Apatite|Crystal|Air|Mercury|Motivation, learning, clear goals|Beside your to-do list.|Soft. Keep it away from acid.
Chrysocolla|Crystal|Water|Venus|Gentle speech, peace, wisdom|Hold before you teach or comfort.|Contains copper. Never put it in water, and wash your hands after.
Azurite|Crystal|Water|Jupiter|Insight, the third eye, study|Look at it before meditation.|Contains copper, and is soft. Never put it in water, and wash your hands after.
Shungite|Crystal|Earth|Saturn|Cleansing, grounding, shielding|By the door or beside your desk.|Leaves black marks. Do not drink water it has sat in.
Jet|Crystal|Earth|Saturn|Mourning, protection, absorbing grief|Wear to honor the dead.|It is fossil wood, so it scratches and can burn.
Amber|Crystal|Fire|Sun|Warmth, healing, ancient wisdom|Wear against the skin.|It is fossil resin, so it melts and burns. Beads are a choking risk for babies.
Lodestone|Crystal|Earth|Venus|Attraction, drawing love or money|Keep a pair in a charm bag and name what you draw in.|A natural magnet. Keep it away from pacemakers and bank cards.
Moldavite|Crystal|Fire|Sun|Rapid change, transformation|Hold for short sessions only.|Most sold online is fake green glass. Chips easily.
Pearl|Crystal|Water|Moon|Purity, moon magic, wisdom from hardship|Wear on a Monday.|Perfume, sweat and acid damage it.
`.trim().split('\n').map(l => l.split('|'));

const SEED_JOURNAL = ['Welcome to your grimoire', `This page is yours to change or delete.

Everything you write here stays on this phone. The app has no internet access at all, so nothing can leave it unless you make a backup yourself.

Some ways to begin:
• Write down today's moon and how you feel under it.
• Draw one tarot card each morning.
• Choose a small intention and turn it into a sigil.
• Record a voice note when your hands are busy.`];

const PHASES = {
  'New Moon': ['Beginnings, intentions, rest', 'The sky is dark and the slate is clean. Set one intention, plan, and do quiet work.', 'Intention setting, divination, shadow work'],
  'Waxing Crescent': ['Hope, courage, first steps', 'The first light returns. Take one small action toward your intention.', 'Attraction, luck, new projects'],
  'First Quarter': ['Decision, effort, momentum', 'Half light, half dark. Push through whatever is in your way.', 'Courage, strength, motivation'],
  'Waxing Gibbous': ['Refinement, patience, trust', 'Nearly there. Adjust, polish and keep the faith.', 'Growth, health, success'],
  'Full Moon': ['Power, clarity, celebration', 'The peak of the cycle. Charge your tools, give thanks and see clearly.', 'Any spell, charging, divination, moon water'],
  'Waning Gibbous': ['Gratitude, sharing, wisdom', 'The light begins to soften. Share what you learned.', 'Gratitude, cleansing, breaking habits'],
  'Last Quarter': ['Release, forgiveness, balance', 'Let go of what did not work, without blame.', 'Banishing, cord cutting, forgiveness'],
  'Waning Crescent': ['Rest, surrender, reflection', 'The last sliver. Rest before the cycle starts again.', 'Banishing, rest, dream work'],
};
const SIGNS = [
  ['Aries', '♈', 'Bold starts, courage and quick action.'], ['Taurus', '♉', 'Comfort, money, beauty and lasting work.'],
  ['Gemini', '♊', 'Communication, study and short trips.'], ['Cancer', '♋', 'Home, family and emotional healing.'],
  ['Leo', '♌', 'Confidence, creativity and romance.'], ['Virgo', '♍', 'Health, order and careful work.'],
  ['Libra', '♎', 'Balance, partnership and justice.'], ['Scorpio', '♏', 'Deep change, secrets and shadow work.'],
  ['Sagittarius', '♐', 'Travel, truth and luck.'], ['Capricorn', '♑', 'Career, discipline and structure.'],
  ['Aquarius', '♒', 'Friendship, freedom and new ideas.'], ['Pisces', '♓', 'Dreams, intuition and compassion.'],
];
// The four solar festivals move with the sun. The other four use their traditional dates.
const SABBATS = {
  Samhain: ['Honoring the dead and the witch\'s new year', 'Set a place for your ancestors, read cards, and carve a lantern.', 'Apples, pumpkins, black and orange candles'],
  Yule: ['Winter solstice, the return of the light', 'Light a candle for the longest night, and decorate with evergreen.', 'Pine, cinnamon, gold and green candles'],
  Imbolc: ['First stirrings of spring, and Brigid', 'Clean your home, bless your tools, and light every lamp for a moment.', 'Milk, snowdrops, white candles'],
  Ostara: ['Spring equinox, balance and new life', 'Plant seeds and decorate eggs with sigils.', 'Eggs, flowers, pastel candles'],
  Beltane: ['Fire, fertility and joy', 'Wear flowers, dance and make a wish by a flame.', 'Hawthorn, honey, red and white candles'],
  Litha: ['Summer solstice, the height of the sun', 'Watch the sunrise and gather herbs at noon.', 'Sunflowers, chamomile, gold candles'],
  Lughnasadh: ['First harvest, skill and bread', 'Bake bread and give thanks for your skills.', 'Grain, blackberries, yellow candles'],
  Mabon: ['Autumn equinox, balance and gratitude', 'Share a meal and list what you have gathered this year.', 'Apples, leaves, brown and orange candles'],
};
