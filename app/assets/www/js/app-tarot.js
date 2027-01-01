// Tarot and Oracle: a diary of cards pulled from real decks. Decks, spreads and patterns are in app-decks.js.
const KINDS = { tarot: ['Tarot', 'tarot'], oracle: ['Oracle', 'oracle'] };
const cardImg = id => `tarot/${id}.webp`;
const kindOf = r => r.kind || 'tarot'; // readings saved before version 1.4 are all tarot
const readingsOf = kind => Store.live('readings').filter(r => kindOf(r) === kind).sort((a, b) => readingWhen(b) - readingWhen(a));
const readingWhen = r => r.when || r.created;
const readingCards = r => r.cards.filter(c => c.id);
/** The spread list for a menu, in groups, with the person's own first. */
function spreadChoices() { const o = s => [s.id, `${s.name} (${s.pos.length})`], mine = Store.live('layouts'); return [mine.length && { group: 'My spreads', items: mine.map(o) }, ...SPREAD_GROUPS.map(g => ({ group: g, items: SPREADS.filter(s => s.group === g).map(o) }))].filter(Boolean); }
/** A button that starts an entry with the spread made for a moon phase or festival. */
const spreadButton = (page, when) => { const s = SPREADS.find(x => x.forPage === page) || SPREADS.find(x => x.id === 'wany'); return h('button', { class: 'btn', onclick: e => menu(Object.entries(KINDS).map(([k, [name, ic]]) => ({ icon: ic, label: name + ' cards', do: () => { const r = newReading(k); if (when) r.when = when; applySpread(r, s.id); openReading(r, true); } })), ...under(e)) }, s.name); };
const spreadOf = r => r.spread ? SPREADS.find(s => s.id === r.spread) || Store.get('layouts', r.spread) || { name: r.spreadName || 'My spread', pos: [] } : null;
const placeOf = (r, i) => r.cards[i].pos || (spreadOf(r) && spreadOf(r).pos[i]) || `Card ${i + 1}`;
const deckOf = r => r.deckId ? Store.get('decks', r.deckId) : null;
/** Everything known about one card: the built-in card if it is one, and what the person wrote about it in this deck. */
function cardInfo(c, deck) {
  const base = TAROT_BY[c.id], own = deck && deck.cards.find(x => x.id === c.id), p = own && (own.attach || []).find(a => a.t === 'photos' && attached(a));
  return { id: c.id, base, own, name: (own && own.name) || (base ? base.name : c.name) || 'Unnamed card', photo: p && attached(p) };
}
const cardName = (r, c) => cardInfo(c, deckOf(r)).name;
const cardSays = (r, c) => cardName(r, c) + (c.rev ? ' (reversed)' : '');
/** The picture of a card: the person's own photo, else the built-in one, else its name on a plain card. */
function face(info, rev, large) {
  const turn = rev ? 'transform:rotate(180deg)' : null;
  if (info.photo) return h('img', { class: 'cface', src: media(info.photo.files[large ? 0 : 1]), alt: '', loading: 'lazy', style: turn });
  return info.base ? h('img', { class: 'cface', src: cardImg(info.id), alt: '', loading: 'lazy', style: turn }) : h('span', { class: 'cface plain', style: turn }, h('span', {}, info.name));
}
function readingTitle(r) { const c = readingCards(r); return r.question || (spreadOf(r) ? spreadOf(r).name : c.length ? c.slice(0, 2).map(x => cardName(r, x)).join(', ') + (c.length > 2 ? ` and ${c.length - 2} more` : '') : `${KINDS[kindOf(r)][0]} entry`); }
const deckName = r => (deckOf(r) || {}).name || r.deck || '';
const readingText = r => [readingTitle(r), r.notes, r.later, r.mood, deckName(r), fmtDate(readingWhen(r)), ...r.cards.flatMap((c, i) => [c.id && cardSays(r, c), c.note, placeOf(r, i)])].join(' ').toLowerCase();
function newReading(kind = 'tarot') { const d = Store.get('decks', (Store.settings.lastDeck || {})[kind]); return { id: uid(), created: Date.now(), updated: Date.now(), when: Date.now(), kind, spread: '', question: '', mood: '', deckId: d && !d.deleted ? d.id : '', deck: d && !d.deleted ? d.name : '', cards: [], notes: '', later: '', attach: [], isNew: true }; }

const openTarot = tab => openCards('tarot', tab), openOracle = tab => openCards('oracle', tab);
function openCards(kind, tab) {
  const [title, ic] = KINDS[kind];
  WM.open({ id: kind, title, icon: ic, w: 46, h: 46, again: w => tab && w.tabs.show(tab), build: win => {
    const put = (k, make) => () => { const p = make(kind); win.redraw = p.redraw; return p; };
    win.tabs = tabs([['diary', 'My diary', put('diary', diaryTab)], kind === 'tarot' && ['cards', 'Cards', put('cards', cardsTab)], ['patterns', 'Patterns', put('patterns', patternsTab)], ['decks', 'My decks', put('decks', decksTab)], ['spreads', 'Spreads', put('spreads', spreadsTab)]].filter(Boolean), tab);
    const f = () => win.redraw && win.redraw(); Store.listeners.add(f); win.cleanups.push(() => Store.listeners.delete(f));
    return win.tabs;
  } });
}
const diaryFind = {};
function diaryTab(kind) {
  const box = h('div', { class: 'scroll' }), status = h('div', { class: 'status' }), ic = KINDS[kind][1], start = () => openReading(newReading(kind), true);
  const draw = () => {
    const all = readingsOf(kind), find = (diaryFind[kind] || '').trim(), hit = all.filter(r => readingText(r).includes(find.toLowerCase())); let last = '';
    fill(box, hit.length ? hit.map(r => {
      const g = fmtDate(readingWhen(r), { month: 'long', year: 'numeric' }), cards = readingCards(r), head = g !== last && h('div', { class: 'group' }, last = g);
      return [head, h('button', { class: 'row', onclick: () => openReading(r) }, h('span', { class: 'fan' }, cards.length ? cards.slice(0, 3).map(c => face(cardInfo(c, deckOf(r)), c.rev)) : pic(ic, 32)), h('div', {}, h('b', {}, readingTitle(r)), h('small', {}, [fmtDate(readingWhen(r), { weekday: 'short', day: 'numeric', month: 'short' }), plural(cards.length, 'card'), deckName(r)].filter(Boolean).join(', ')), r.notes && h('small', {}, r.notes.replace(/\s+/g, ' ').slice(0, 90))))];
    }) : find ? empty('search', `Nothing in this diary matches "${find}".`) : empty(ic, 'Pull cards from your own deck, then write down what you got.', h('button', { class: 'btn main', onclick: start }, 'Write the first entry')));
    fill(status, plural(all.length, 'entry'));
  };
  draw();
  return Object.assign(h('div', { class: 'pane' }, h('div', { class: 'bar' }, h('button', { class: 'tool', onclick: start }, pic(ic, 22), 'New entry'), h('div', { class: 'grow' }, h('input', { placeholder: 'Search cards, words or decks', value: diaryFind[kind] || '', 'aria-label': 'Search diary', oninput: e => { diaryFind[kind] = e.target.value; draw(); } }))), box, status), { redraw: draw });
}

// ---- Laying cards out ----
/** Cards where they lay on the table when the spread has an arrangement, otherwise in rows. Each item: {at, label, el, sub}. */
function table(items, ontap) {
  const card = (x, i) => h('button', { class: 'tcard', 'aria-label': x.label, onclick: () => ontap && ontap(i) }, x.el);
  if (!items.length || items.some(x => !x.at)) return h('div', { class: 'spread ' + (items.length === 1 ? 'one' : items.length > 4 ? 'many' : '') }, items.map((x, i) => h('div', { class: 'slot' }, card(x, i), h('small', {}, h('b', {}, x.label), x.sub && [h('br'), x.sub]))));
  const xs = items.map(x => x.at[0]), ys = items.map(x => x.at[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 + 1, hh = Math.max(...ys) - y0 + 1, cols = Math.max(3, w), pad = (cols - w) / 2;
  return h('div', { class: 'board', style: `aspect-ratio:${cols}/${hh * 1.8}` }, items.map((x, i) => h('div', { class: 'on' + (x.at[2] ? ' cross' : ''), style: `width:${86 / cols}%;left:${(x.at[0] - x0 + pad + .07) * 100 / cols}%;top:${(x.at[1] - y0 + .03) * 100 / hh}%` }, card(x, i), h('i', {}, String(i + 1)))));
}

// ---- Picking the cards that were pulled ----
const NUMS = ['', 'ace', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
/** Picks cards by picture or by name. With `many`, in the order they were pulled. Resolves with [{id, name, rev}] or null. */
function pickCards({ kind, deck, used, many, typing }) {
  let find;
  const result = dialog({ title: many ? 'Which cards did you pull?' : 'Which card did you pull?', width: 40, body: choose => {
    let suit = 'm', q = '', rev = false; const picked = [], box = h('div', { class: 'cards pick' }), fresh = h('div'), chosen = h('p', { class: 'chosen' });
    const list = () => [...(kind === 'tarot' ? TAROT : []), ...(deck ? deck.cards.filter(c => !TAROT_BY[c.id]) : [])].map(c => cardInfo(c, deck));
    const add = h('button', { class: 'btn main', disabled: true, onclick: () => choose(picked) }, 'Add cards');
    const tap = x => { const c = { id: x.id, name: x.name, rev }; if (!many) { choose([c]); return; } const at = picked.findIndex(p => p.id === x.id); if (at >= 0) picked.splice(at, 1); else picked.push(c); if (q) { q = find.value = ''; } draw(); };
    const draw = () => {
      const words = q.toLowerCase().split(/\s+/).filter(Boolean).map(w => NUMS[w] || w), all = list(), typed = q.trim();
      const show = all.filter(x => words.length ? words.every(w => x.name.toLowerCase().includes(w) || (x.base && x.base.name.toLowerCase().includes(w))) : kind === 'oracle' || (x.base ? x.id[0] === suit : suit === 'x'));
      fill(box, show.map(x => {
        const at = picked.findIndex(p => p.id === x.id), p = picked[at], gone = used.includes(x.id);
        return h('button', { class: at >= 0 ? 'on' : '', disabled: gone, 'aria-label': x.name, onclick: () => tap(x) }, h('span', { class: 'face' }, face(x, p ? p.rev : rev), p && h('i', {}, String(at + 1))), x.name, gone && h('small', {}, 'already here'));
      }), !show.length && h('p', { style: 'color:var(--dim);grid-column:1/-1' }, typed ? 'No card has that name.' : 'Type the name of a card to add it to this deck.'));
      fill(fresh, deck && typed && !(kind === 'tarot' && show.length) && !all.some(x => x.name.toLowerCase() === typed.toLowerCase()) && h('button', { class: 'btn', style: 'margin-bottom:.6rem', onclick: () => tap(newCard(deck, typed)) }, `Add "${typed}" to ${deck.name}`));
      chosen.textContent = picked.map(p => p.name + (p.rev ? ' (reversed)' : '')).join(', ');
      add.disabled = !picked.length; add.textContent = picked.length ? `Add ${plural(picked.length, 'card')}` : 'Add cards';
    };
    find = h('input', { placeholder: kind === 'tarot' ? 'Type a name, such as 2 cups' : 'Type a name', 'aria-label': 'Find a card', oninput: e => { q = e.target.value; draw(); } });
    const suits = [...Object.entries(SUITS).map(([k, v]) => [k, v[0]]), deck && deck.cards.some(c => !TAROT_BY[c.id]) && ['x', `Extra cards in ${deck.name}`]].filter(Boolean);
    draw();
    return h('div', {}, h('div', { class: 'cols' }, kind === 'tarot' && combo(suits, suit, v => { suit = v; q = find.value = ''; draw(); }, 'Suit'), find),
      check(many ? 'The next card I tap was upside down' : 'It was upside down (reversed)', rev, v => { rev = v; draw(); }), fresh, box, many && [chosen, h('div', { class: 'btns' }, add)]);
  } });
  if (typing) setTimeout(() => find.focus(), 60);
  return result;
}

// ---- One entry ----
function openReading(r, editing) {
  const filled = () => r.question || r.notes || r.later || r.mood || r.cards.some(c => c.id || c.note) || r.attach.length, kind = kindOf(r);
  r.attach = r.attach || [];
  WM.open({ id: 'reading:' + r.id, title: readingTitle(r), icon: KINDS[kind][1], w: 44, h: 48, build: win => {
    const root = h('div', { class: 'pane' }), saved = h('span', {}, r.isNew ? 'Not saved yet' : 'Saved'); let was;
    const changed = () => { if (r.isNew) { if (!filled()) return; delete r.isNew; Store.data.readings.push(r); } r.updated = Date.now(); Store.save('readings'); WM.rename(win, readingTitle(r)); saved.textContent = 'Saved on this phone'; };
    const draw = () => {
      if (r.deleted) { WM.closeId(win.id); return; }
      const old = root.querySelector('.scroll'), top = old && was === editing ? old.scrollTop : 0; was = editing;
      fill(root, h('div', { class: 'bar' }, h('button', { class: 'tool', onclick: () => { editing = !editing; if (!editing) Store.changed(); draw(); } }, pic(editing ? 'search' : 'journal', 20), editing ? 'Read' : 'Edit'),
        !editing && h('button', { class: 'tool', onclick: () => {
          const body = [spreadOf(r) && spreadOf(r).name, ...r.cards.map((c, i) => c.id && `${placeOf(r, i)}: ${cardSays(r, c)}${c.note ? '. ' + c.note : ''}`), r.notes && '\n' + r.notes, r.later && '\nLater: ' + r.later].filter(Boolean).join('\n');
          openEntry('journal', Store.add('journal', { kind: 'Divination', when: readingWhen(r), title: readingTitle(r), mood: r.mood || '', body, attach: [...r.attach] }), true);
        } }, pic('journal', 20), 'Copy to journal'), h('span', { style: 'flex:1' }),
        !r.isNew && h('button', { class: 'tool', 'aria-label': 'Move to Recycle Bin', onclick: () => { Store.trash('readings', r); WM.closeId(win.id); balloonBin(readingTitle(r), () => Store.restore('readings', r)); } }, pic('bin', 22))),
      editing ? readingForm(r, changed, draw) : readingPage(r), editing && h('div', { class: 'status' }, saved));
      root.querySelector('.scroll').scrollTop = top;
    };
    win.back = () => { if (editing && !r.isNew) { editing = false; draw(); Store.changed(); return true; } };
    win.onclose = () => { Store.changed(); };
    const watcher = () => { if (r.deleted || !editing) draw(); }; Store.listeners.add(watcher); win.cleanups.push(() => Store.listeners.delete(watcher));
    draw(); return root;
  } });
}
const moonLine = t => { const m = Moon.day(t); return [m.name, `Moon in ${SIGNS[m.sign][0]}`]; };
/** What a card means this way up: the built-in meaning, the person's meaning in this deck, and their note on the card in general. */
function meanings(c, deck) {
  const x = cardInfo(c, deck), side = c.rev ? 'rev' : 'up';
  return { built: x.base && x.base[side], mine: x.own && x.own[side], general: x.base && Store.tarot[c.id] };
}
function readingPage(r) {
  const deck = deckOf(r), at = r.cards.map((c, i) => c.id ? i : -1).filter(i => i >= 0), text = (t, v) => v && [h('h2', {}, t), h('div', { class: 'text' }, v)];
  const arr = (spreadOf(r) || {}).at, show = i => openCard(r.cards[i], r.cards[i].rev, deck);
  return h('div', { class: 'scroll page' }, h('div', { class: 'head' }, h('div', { style: 'min-width:0' }, h('h1', {}, readingTitle(r)), h('p', {}, `${fmtDate(readingWhen(r))}, ${fmtTime(readingWhen(r))}`), h('div', { class: 'chips' }, [r.question && spreadOf(r) && spreadOf(r).name, deckName(r), r.mood, ...moonLine(readingWhen(r))].filter(Boolean).map(c => h('span', { class: 'chip' }, c))))),
    at.length > 0 && h('div', { class: 'felt' }, table(at.map(i => ({ at: r.cards[i].at || (!r.cards[i].pos && arr && arr[i]), label: placeOf(r, i), sub: cardSays(r, r.cards[i]), el: face(cardInfo(r.cards[i], deck), r.cards[i].rev, true) })), n => show(at[n]))),
    h('div', { class: 'pad' }, person(r.anc) && h('p', {}, 'With ', h('button', { class: 'link', onclick: () => openEntry('ancestors', person(r.anc)) }, nameOf('ancestors', person(r.anc)))), at.map((i, n) => {
      const c = r.cards[i], m = meanings(c, deck), line = (t, v) => v && h('p', { class: 'mean' }, h('b', {}, t + ' '), v);
      return [h('h2', {}, `${n + 1}. ${placeOf(r, i)}: `, h('button', { class: 'link', onclick: () => show(i) }, cardSays(r, c))), c.note && h('div', { class: 'text' }, c.note), line('Meaning:', m.built), line(deck ? `In ${deck.name}:` : 'In this deck:', m.mine), line('To me:', m.general)];
    }), text('My interpretation', r.notes), text('How it turned out', r.later),
      r.attach.some(attached) && [h('h2', {}, 'Attached'), attachGrid(r, null)], !at.length && !r.notes && !r.attach.some(attached) && h('p', { style: 'color:var(--dim)' }, 'Nothing here yet. Tap Edit to begin.')));
}
/** Gives each card its place in the chosen spread, making empty places for cards still to come. */
function applySpread(r, id) {
  r.spread = id; const s = spreadOf(r);
  while (r.cards.length && !r.cards.at(-1).id && !r.cards.at(-1).note) r.cards.pop();
  if (s) { r.spreadName = s.name; while (r.cards.length < s.pos.length) r.cards.push({ id: '', rev: false }); } else delete r.spreadName;
  r.cards.forEach((c, i) => { delete c.pos; delete c.at; if (s && i < s.pos.length) { c.pos = s.pos[i]; if (s.at) c.at = s.at[i]; } });
}
function readingForm(r, changed, redraw) {
  const kind = kindOf(r), deck = deckOf(r), s = spreadOf(r);
  if (s) r.cards.forEach((c, i) => { if (!c.pos && s.pos[i]) { c.pos = s.pos[i]; if (s.at) c.at = s.at[i]; } });
  const grid = h('div'), drawGrid = () => fill(grid, attachGrid(r, () => { changed(); drawGrid(); })); drawGrid();
  const act = f => () => { f(); changed(); redraw(); }, used = but => r.cards.filter(c => c !== but && c.id).map(c => c.id);
  const area = (label, k, hint) => h('label', { class: 'f' }, h('b', {}, label), growing({ rows: 3, value: r[k] || '', placeholder: hint, oninput: e => { r[k] = e.target.value; changed(); } }));
  const swap = (i, j) => act(() => { const a = r.cards[i], b = r.cards[j], keep = (x, y) => { const o = { ...x }; delete o.pos; delete o.at; if (y.pos) o.pos = y.pos; if (y.at) o.at = y.at; return o; }; r.cards[i] = keep(b, a); r.cards[j] = keep(a, b); });
  const setDeck = d => { r.deckId = d ? d.id : ''; r.deck = d ? d.name : ''; Store.settings.lastDeck = { ...Store.settings.lastDeck, [kind]: r.deckId }; Store.save('settings'); changed(); redraw(); };
  // An oracle card only exists in a deck, so a deck comes first.
  const needDeck = async () => { if (deckOf(r) || kind === 'tarot') return true; const d = await makeDeck(kind); if (d) setDeck(d); return !!d; };
  const choose = async c => { if (!await needDeck()) return; const p = await pickCards({ kind, deck: deckOf(r), used: used(c) }); if (p) { Object.assign(c, p[0]); changed(); redraw(); } };
  const addCards = async typing => { if (!await needDeck()) return; const p = await pickCards({ kind, deck: deckOf(r), used: used(), many: true, typing }); if (!p) return; for (const c of p) { const gap = r.cards.find(x => !x.id); if (gap) Object.assign(gap, c); else r.cards.push(c); } changed(); redraw(); };
  const photo = camera => addPhotos(camera).then(l => { for (const p of l) r.attach.push({ t: 'photos', id: p.id }); if (l.length) { changed(); drawGrid(); grid.scrollIntoView({ block: 'center' }); } });
  const moon = h('p', { class: 'moonline' }), drawMoon = () => { moon.textContent = moonLine(readingWhen(r)).join(', '); }; drawMoon();
  const decks = Store.live('decks').filter(d => d.kind === kind);
  return h('div', { class: 'scroll pad' },
    h('label', { class: 'f' }, h('b', {}, 'Question or title'), h('input', { value: r.question, placeholder: 'You can leave this blank', oninput: e => { r.question = e.target.value; changed(); } })),
    h('div', { class: 'cols' }, h('label', { class: 'f' }, h('b', {}, 'Date and time'), h('input', { type: 'datetime-local', value: localStamp(readingWhen(r)), onchange: e => { const t = +new Date(e.target.value); if (t) { r.when = t; changed(); drawMoon(); } } })),
      h('label', { class: 'f' }, h('b', {}, 'Mood'), combo(MOODS, r.mood || '', v => { r.mood = v; changed(); }, 'Mood')),
      h('label', { class: 'f' }, h('b', {}, 'Deck'), combo([['', r.deck && !deck ? r.deck : 'No deck chosen'], ...decks.map(d => [d.id, d.name]), deck && deck.deleted && [deck.id, deck.name], ['+', 'Add a deck…']].filter(Boolean), r.deckId || '', async v => { if (v !== '+') { setDeck(Store.get('decks', v)); return; } const d = await makeDeck(kind); if (d) setDeck(d); else redraw(); }, 'Deck')),
      h('label', { class: 'f' }, h('b', {}, 'Spread'), combo([['', 'No set spread'], ...spreadChoices(), ['+', 'Make my own…']], r.spread || '', async v => { if (v !== '+') { applySpread(r, v); changed(); redraw(); return; } const l = await makeLayout(); if (l) { applySpread(r, l.id); changed(); openLayout(l, () => { applySpread(r, l.id); changed(); redraw(); }); } redraw(); }, 'Spread')), personField(r, 'anc', 'With an ancestor', v => { r.anc = v; changed(); }, 'No')), moon,
    h('fieldset', {}, h('legend', {}, 'Cards I pulled'), r.cards.map((c, i) => {
      const x = c.id && cardInfo(c, deck), m = c.id && meanings(c, deck), side = c.rev ? 'rev' : 'up';
      const mine = c.id && (deck || x.base) && h('label', { class: 'f' }, h('b', {}, `My meaning${deck ? ' in ' + deck.name : ''}${deck && c.rev ? ', reversed' : ''}`), growing({ rows: 2, value: (deck ? m.mine : m.general) || '', placeholder: 'Kept with the card, so you see it each time you pull it', oninput: e => { if (deck) { ownCard(deck, c)[side] = e.target.value; saveDeck(deck); } else noteOn(c.id, e.target.value); } }));
      return h('div', { class: 'pulled' },
        h('button', { class: 'pcard', 'aria-label': c.id ? 'Change ' + cardSays(r, c) : `Pick the card for ${placeOf(r, i)}`, onclick: () => choose(c) }, c.id ? face(x, c.rev) : h('span', { class: 'gap' }, 'Pick a card')),
        h('div', {}, h('input', { value: placeOf(r, i), 'aria-label': `Name of place ${i + 1}`, onchange: e => { c.pos = e.target.value.trim(); changed(); } }), c.id && h('b', {}, cardSays(r, c)),
          c.id && check('Reversed', c.rev, v => { c.rev = v; changed(); redraw(); }), m && m.built && h('p', { class: 'mean' }, m.built), deck && m && m.general && h('p', { class: 'mean' }, h('b', {}, 'To me: '), m.general), mine),
        h('div', { class: 'wide' }, growing({ rows: 2, value: c.note || '', placeholder: 'What this card said to me this time', 'aria-label': `Note for ${placeOf(r, i)}`, oninput: e => { c.note = e.target.value; changed(); } }),
          h('div', { class: 'btns' }, i > 0 && h('button', { class: 'btn', 'aria-label': 'Move earlier', onclick: swap(i, i - 1) }, '▴'), i < r.cards.length - 1 && h('button', { class: 'btn', 'aria-label': 'Move later', onclick: swap(i, i + 1) }, '▾'), h('button', { class: 'btn', onclick: act(() => r.cards.splice(i, 1)) }, 'Remove'))));
    }), h('div', { class: 'ways' }, h('button', { class: 'btn main', onclick: () => addCards(false) }, pic(KINDS[kind][1], 22), 'Tap pictures'), h('button', { class: 'btn main', onclick: () => addCards(true) }, pic('search', 22), 'Type names'),
      h('button', { class: 'btn main', onclick: e => menu([{ icon: 'pictures', label: 'Take a photo', do: () => photo(true) }, { icon: 'folder', label: 'Photo from gallery', do: () => photo(false) }], ...under(e)) }, pic('pictures', 22), 'Photo of them'))),
    area('My interpretation', 'notes', 'What do the cards say together?'), area('How it turned out', 'later', 'Come back later and write what happened'),
    h('fieldset', {}, h('legend', {}, 'Attached'), grid, h('button', { class: 'btn', onclick: e => attachMenu(r, under(e), () => { changed(); drawGrid(); }) }, 'Attach a photo, drawing or voice note')));
}
