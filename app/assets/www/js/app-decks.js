// Decks the person owns, the cards in them, spreads they make, and which cards keep coming up.
function noteOn(id, v) { if (v.trim()) Store.tarot[id] = v; else delete Store.tarot[id]; Store.save('tarot'); }
/** The deck's own record of a card, made the first time something is written about it. */
function ownCard(deck, c) { let x = deck.cards.find(y => y.id === c.id); if (!x) { x = { id: c.id, name: '', up: '', rev: '', attach: [] }; if (!TAROT_BY[c.id]) x.name = c.name || ''; deck.cards.push(x); } return x; }
function newCard(deck, name) { const x = { id: uid(), name, up: '', rev: '', attach: [] }; deck.cards.push(x); saveDeck(deck); return cardInfo(x, deck); }
function saveDeck(d) { d.updated = Date.now(); Store.save('decks'); }
async function makeDeck(kind) { const name = await ask(`Add ${kind === 'tarot' ? 'a tarot' : 'an oracle'} deck`, 'Name of the deck'); return name ? Store.add('decks', { kind, name, notes: '', cards: [], attach: [] }) : null; }

function decksTab(kind) {
  const box = h('div', { class: 'scroll' });
  const draw = () => {
    const all = Store.live('decks').filter(d => d.kind === kind).sort((a, b) => a.name.localeCompare(b.name));
    fill(box, all.length ? all.map(d => { const used = readingsOf(kind).filter(r => r.deckId === d.id).length, p = (d.attach || []).map(attached).find(x => x && x.files);
      return h('button', { class: 'row', onclick: () => openDeck(d) }, p ? h('img', { src: media(p.files[1]), alt: '', style: 'width:2.6rem;height:2.6rem;object-fit:cover;border-radius:3px' }) : pic(KINDS[kind][1], 34), h('div', {}, h('b', {}, d.name), h('small', {}, `${plural(d.cards.length, 'card')} ${kind === 'tarot' ? 'with my meanings' : 'added'}, used in ${plural(used, 'entry')}`))); })
      : empty(KINDS[kind][1], kind === 'tarot' ? 'Add each tarot deck you use. You can give its cards their own names, meanings and pictures.' : 'Add each oracle deck you use, then its cards, with their meanings and pictures.'));
  };
  draw();
  return Object.assign(h('div', { class: 'pane' }, h('div', { class: 'bar' }, h('button', { class: 'tool', onclick: async () => { const d = await makeDeck(kind); if (d) openDeck(d); } }, pic(KINDS[kind][1], 22), 'Add a deck')), box), { redraw: draw });
}
function openDeck(d) {
  const kind = d.kind;
  WM.open({ id: 'deck:' + d.id, title: d.name, icon: KINDS[kind][1], w: 42, h: 46, build: win => {
    const cover = h('div'), cards = h('div'); let suit = 'm';
    const drawCover = () => fill(cover, attachGrid(d, () => { saveDeck(d); drawCover(); }));
    const draw = () => {
      if (d.deleted) { WM.closeId(win.id); return; }
      const extra = d.cards.filter(c => !TAROT_BY[c.id]), list = kind === 'oracle' || suit === 'x' ? extra : TAROT.filter(c => c.id[0] === suit);
      fill(cards, h('div', { class: 'cards', style: 'padding:.6rem 0' }, list.map(c => { const x = cardInfo(c, d); return h('button', { 'aria-label': x.name, onclick: () => openCard(c, false, d) }, face(x), x.name + (x.own && (x.own.up || x.own.rev) ? ' ✎' : '')); })), !list.length && h('p', { style: 'color:var(--dim);margin-bottom:.6rem' }, 'No cards here yet.'));
    };
    const many = async () => {
      const t = h('textarea', { rows: 8, placeholder: 'One card name on each line', 'aria-label': 'Card names' });
      const got = await dialog({ title: 'Add cards', body: h('label', { class: 'f' }, h('b', {}, 'Card names'), t), buttons: [['Add', () => t.value, true], ['Cancel', null]] });
      const have = new Set(d.cards.map(c => c.name.toLowerCase()));
      for (const n of (got || '').split('\n').map(x => x.trim()).filter(Boolean)) if (!have.has(n.toLowerCase())) { have.add(n.toLowerCase()); newCard(d, n); }
      if (got) { if (kind === 'tarot') { suit = 'x'; pick.querySelector('select').value = 'x'; } Store.changed(); }
    };
    const pick = kind === 'tarot' ? combo([...Object.entries(SUITS).map(([k, v]) => [k, v[0]]), ['x', 'Extra cards']], suit, v => { suit = v; draw(); }, 'Suit') : null;
    drawCover(); WM.watch(win, draw);
    return h('div', { class: 'pane' }, h('div', { class: 'bar' }, h('button', { class: 'tool', onclick: () => { Store.settings.lastDeck = { ...Store.settings.lastDeck, [kind]: d.id }; Store.save('settings'); openReading(newReading(kind), true); } }, pic('journal', 20), 'New entry with it'), h('span', { style: 'flex:1' }),
      h('button', { class: 'tool', 'aria-label': 'Move to Recycle Bin', onclick: () => { Store.trash('decks', d); balloonBin(d.name, () => Store.restore('decks', d)); } }, pic('bin', 22))),
    h('div', { class: 'scroll pad' }, h('label', { class: 'f' }, h('b', {}, 'Name of the deck'), h('input', { value: d.name, oninput: e => { d.name = e.target.value.trim() || 'Unnamed deck'; WM.rename(win, d.name); saveDeck(d); } })),
      h('label', { class: 'f' }, h('b', {}, 'About this deck'), growing({ value: d.notes || '', placeholder: 'Who made it, where you got it, how it feels to work with', oninput: e => { d.notes = e.target.value; saveDeck(d); } })), cover,
      h('button', { class: 'btn', style: 'margin-bottom:.9rem', onclick: e => attachMenu(d, under(e), () => { saveDeck(d); drawCover(); Store.changed(); }) }, 'Attach a photo of the deck'),
      h('fieldset', {}, h('legend', {}, 'Cards'), h('p', { style: 'color:var(--dim);margin-bottom:.5rem' }, kind === 'tarot' ? 'Tap a card to write what it means in this deck. Cards you leave alone keep the built-in meaning.' : 'Tap a card to write what it means and add a picture.'), pick, cards, h('button', { class: 'btn main', onclick: many }, kind === 'tarot' ? 'Add extra cards' : 'Add cards')))); 
  } });
}

// ---- Every card ----
let cardsDeck = '';
function cardsTab() {
  let suit = 'm'; const box = h('div', { class: 'scroll' }), root = h('div', { class: 'pane' });
  const draw = () => {
    const decks = Store.live('decks').filter(d => d.kind === 'tarot'), deck = decks.find(d => d.id === cardsDeck), y = box.scrollTop;
    fill(root, h('div', { class: 'bar' }, combo(Object.entries(SUITS).map(([k, v]) => [k, v[0]]), suit, v => { suit = v; draw(); }, 'Suit'), decks.length > 0 && combo([['', 'Built-in cards'], ...decks.map(d => [d.id, d.name])], deck ? deck.id : '', v => { cardsDeck = v; draw(); }, 'Deck')), box);
    fill(box, h('p', { style: 'padding:.7rem .8rem 0;color:var(--dim)' }, SUITS[suit][1]), h('div', { class: 'cards' }, TAROT.filter(c => c.id[0] === suit).map(c => { const x = cardInfo(c, deck), noted = deck ? x.own && (x.own.up || x.own.rev) : Store.tarot[c.id]; return h('button', { onclick: () => openCard(c, false, deck) }, face(x), x.name + (noted ? ' ✎' : '')); })));
    box.scrollTop = y;
  };
  draw();
  return Object.assign(root, { redraw: draw });
}
/** A card's page. With a deck, its name, meanings and picture in that deck can be changed. */
function openCard(c, reversed, deck) {
  const base = TAROT_BY[c.id]; if (!base && !deck) return;
  WM.open({ id: `card:${c.id}:${deck ? deck.id : ''}`, title: cardInfo(c, deck).name, icon: KINDS[deck ? deck.kind : 'tarot'][1], w: 32, h: 46, build: win => {
    const top = h('div', { class: 'head' }), past = h('div'), photo = h('div');
    const draw = () => {
      const x = cardInfo(c, deck); WM.rename(win, x.name);
      fill(top, h('div', { style: 'width:7.5rem;flex:none' }, face(x, reversed, true)), h('div', { style: 'min-width:0' }, h('h1', {}, x.name), base && x.name !== base.name && h('p', {}, base.name), h('p', {}, [deck && deck.name, base && SUITS[c.id[0]][0]].filter(Boolean).join(', ')), base && h('div', { class: 'chips' }, base.keys.split(', ').map(k => h('span', { class: 'chip' }, k)))));
      fill(past, pulledBefore(c));
      fill(photo, deck && h('div', { class: 'btns', style: 'margin-bottom:.8rem' }, h('button', { class: 'btn', onclick: e => { const use = cam => addPhotos(cam).then(l => { if (!l.length) return; ownCard(deck, c).attach = [{ t: 'photos', id: l[0].id }]; saveDeck(deck); Store.changed(); }); menu([{ icon: 'pictures', label: 'Take a photo', do: () => use(true) }, { icon: 'folder', label: 'Photo from gallery', do: () => use(false) }], ...under(e)); } }, x.photo ? 'Change picture' : 'Add a picture of this card'),
        x.photo && h('button', { class: 'btn', onclick: () => { x.own.attach = []; saveDeck(deck); Store.changed(); } }, 'Remove picture'),
        !base && h('button', { class: 'btn', onclick: async () => { if (await msgBox({ icon: 'warn', title: x.name, text: 'Remove this card from the deck? Entries that used it keep its name, but its meaning will be gone.', buttons: [['Remove', true, true], ['Cancel', null]] })) { deck.cards = deck.cards.filter(y => y.id !== c.id); saveDeck(deck); WM.closeId(win.id); Store.changed(); } } }, 'Remove card')));
    };
    WM.watch(win, draw);
    const own = (k, label, hint) => h('label', { class: 'f' }, h('b', {}, label), growing({ rows: k === 'name' ? 1 : 3, value: (cardInfo(c, deck).own || {})[k] || '', placeholder: hint, oninput: e => { ownCard(deck, c)[k] = e.target.value; saveDeck(deck); if (k === 'name') draw(); } }));
    return h('div', { class: 'scroll page' }, top, h('div', { class: 'pad' }, deck && [own('name', `Name in ${deck.name}`, base ? base.name : 'Name'), own('up', 'My upright meaning', 'What it means in this deck'), own('rev', 'My reversed meaning', 'What it means upside down'), photo],
      base && [['Upright', base.up], ['Reversed', base.rev]].sort(() => reversed ? 1 : 0).map(([t, v]) => [h('h2', {}, t), h('div', { class: 'text' }, v)]),
      base && [h('h2', {}, 'What this card means to me'), growing({ rows: 4, value: Store.tarot[c.id] || '', placeholder: 'Your own notes on this card in any deck. They save as you type.', oninput: e => noteOn(c.id, e.target.value) })], past));
  } });
}
function pulledBefore(c) {
  const all = Store.live('readings').filter(r => r.cards.some(x => x.id === c.id)).sort((a, b) => readingWhen(b) - readingWhen(a));
  return all.length ? [h('h2', {}, `In my diary, ${all.length === 1 ? 'once' : all.length + ' times'}`), h('ul', {}, all.map(r => h('li', {}, h('button', { class: 'link', onclick: () => openReading(r) }, `${fmtDate(readingWhen(r))}: ${readingTitle(r)}`), r.cards.find(x => x.id === c.id).rev ? ' (reversed)' : '')))] : null;
}

// ---- Patterns ----
const look = { days: '0', deck: '' };
function patternsTab(kind) {
  const box = h('div', { class: 'scroll pad page' }), root = h('div', { class: 'pane' });
  const draw = () => {
    const decks = Store.live('decks').filter(d => d.kind === kind), deck = decks.some(d => d.id === look.deck) ? look.deck : '', from = +look.days ? Date.now() - look.days * 864e5 : -Infinity;
    const all = readingsOf(kind).filter(r => readingWhen(r) >= from && (!deck || r.deckId === deck)), pulls = all.flatMap(r => readingCards(r).map(c => ({ r, c }))), by = {};
    for (const p of pulls) (by[p.c.id] = by[p.c.id] || []).push(p);
    const top = Object.values(by).sort((a, b) => b.length - a.length || readingWhen(b[0].r) - readingWhen(a[0].r)), rev = pulls.filter(p => p.c.rev).length, pct = n => Math.round(n * 100 / pulls.length) + '%';
    const bar = (label, n, max, run) => h(run ? 'button' : 'div', { class: 'tally', onclick: run }, h('span', {}, label), h('span', { class: 'track' }, h('i', { style: `width:${n * 100 / max}%` })), h('b', {}, String(n)));
    const group = k => pulls.filter(p => k === 'x' ? !TAROT_BY[p.c.id] : TAROT_BY[p.c.id] && p.c.id[0] === k).length, suits = [...Object.entries(SUITS).map(([k, v]) => [v[0], group(k)]), ['Extra cards', group('x')]].filter((s, i) => i < 5 || s[1]), most = Math.max(...suits.map(s => s[1]));
    fill(root, h('div', { class: 'bar' }, combo([['0', 'All time'], ['30', 'Last 30 days'], ['90', 'Last 90 days'], ['365', 'Last year']], look.days, v => { look.days = v; draw(); }, 'Time'), decks.length > 0 && combo([['', 'All decks'], ...decks.map(d => [d.id, d.name])], deck, v => { look.deck = v; draw(); }, 'Deck')), box);
    fill(box, pulls.length ? [h('p', {}, `${plural(all.length, 'entry')}, ${plural(pulls.length, 'card')}. ${pct(rev)} were reversed.`), kind === 'tarot' && [h('h2', {}, 'Suits'), suits.map(([n, v]) => bar(n, v, most))],
      h('h2', {}, 'Cards that come up most'), h('p', { style: 'color:var(--dim);margin-bottom:.4rem' }, 'Tap a card to see every time you pulled it.'), top.slice(0, 30).map(l => bar(cardName(l[0].r, l[0].c), l.length, top[0].length, () => { const { r, c } = l[0], d = deckOf(r); if (TAROT_BY[c.id] || (d && d.cards.some(x => x.id === c.id))) openCard(c, false, TAROT_BY[c.id] ? null : d); else { diaryFind[kind] = c.name; openCards(kind, 'diary'); } }))]
      : empty('search', 'Once you have logged some cards, you can see which ones and which suits come up most.'));
  };
  draw();
  return Object.assign(root, { redraw: draw });
}

// ---- Spreads ----
const rowsFor = n => Array.from({ length: n }, (_, i) => { const w = n <= 5 ? n : 4; return [i % w, Math.floor(i / w)]; });
async function makeLayout(from) { const name = await ask('Make a spread', 'Name of the spread', from ? 'My ' + from.name : ''); return name ? Store.add('layouts', from ? { name, hint: from.hint, pos: [...from.pos], at: (from.at || rowsFor(from.pos.length)).map(a => [...a]) } : { name, hint: '', pos: ['First', 'Second', 'Third'], at: rowsFor(3) }) : null; }
/** The spreads for tonight's moon and for the next classic festival. */
function nowSpreads() {
  const by = p => SPREADS.find(s => s.forPage === p), phase = Moon.day(Date.now()).name, f = FESTIVALS.filter(x => x.wheel === 'classic' && by(x.id)).map(x => [x, festNext(x)]).sort((a, b) => a[1].at - b[1].at)[0];
  return [[by(phase), `Tonight is ${phase}`], f && [by(f[0].id), `${f[0].title} is ${festWhen(f[1])}`]].filter(x => x && x[0]);
}
function spreadsTab(kind) {
  const box = h('div', { class: 'scroll' });
  const draw = () => {
    const row = (s, why) => h('button', { class: 'row', onclick: () => openLayout(s, null, kind) }, pic('tarot', 30), h('div', {}, h('b', {}, s.name), h('small', {}, `${plural(s.pos.length, 'card')}${why ? '. ' + why : s.hint ? '. ' + s.hint : ''}`))), mine = Store.live('layouts');
    fill(box, h('div', { class: 'group' }, 'My spreads'), mine.length ? mine.map(s => row(s)) : h('p', { class: 'pad', style: 'color:var(--dim)' }, 'None yet. Make one, or copy a ready-made spread and change it.'), h('div', { class: 'group' }, 'For now'), nowSpreads().map(([s, why]) => row(s, why)), SPREAD_GROUPS.map(g => [h('div', { class: 'group' }, g), SPREADS.filter(s => s.group === g).map(s => row(s))]));
  };
  draw();
  return Object.assign(h('div', { class: 'pane' }, h('div', { class: 'bar' }, h('button', { class: 'tool', onclick: async () => { const l = await makeLayout(); if (l) openLayout(l, null, kind); } }, pic('tarot', 22), 'Make a spread')), box), { redraw: draw });
}
const blank = n => h('span', { class: 'cface plain' }, h('span', {}, String(n)));
function openLayout(s, onchange, kind = 'tarot') {
  const mine = Store.data.layouts.includes(s);
  WM.open({ id: 'layout:' + s.id, title: s.name, icon: 'tarot', w: 36, h: 46, build: win => {
    const board = h('div', { class: 'felt arrange' }), list = h('div'), save = () => { s.updated = Date.now(); Store.save('layouts'); };
    const drawBoard = () => fill(board, mine ? arranger(s, save) : table(s.pos.map((p, i) => ({ at: s.at && s.at[i], label: p, el: blank('') }))));
    const draw = () => { drawBoard(); fill(list, mine ? s.pos.map((p, i) => h('div', { class: 'place' }, h('b', {}, String(i + 1)), h('input', { value: p, 'aria-label': `Place ${i + 1}`, oninput: e => { s.pos[i] = e.target.value; save(); } }), h('button', { class: 'btn', 'aria-label': `Remove place ${i + 1}`, disabled: s.pos.length < 2, onclick: () => { s.pos.splice(i, 1); s.at.splice(i, 1); save(); draw(); } }, '✕'))) : h('ol', {}, s.pos.map(p => h('li', {}, p)))); };
    draw(); win.onclose = () => { Store.changed(); if (onchange && !s.deleted) onchange(); };
    return h('div', { class: 'pane' }, h('div', { class: 'bar' }, !onchange && h('button', { class: 'tool', onclick: () => { const r = newReading(kind); applySpread(r, s.id); openReading(r, true); } }, pic('journal', 20), 'New entry with it'), !mine && h('button', { class: 'tool', onclick: async () => { const l = await makeLayout(s); if (l) openLayout(l, null, kind); } }, pic('paint', 20), 'Copy and change'),
      h('span', { style: 'flex:1' }), mine && h('button', { class: 'tool', 'aria-label': 'Move to Recycle Bin', onclick: () => { Store.trash('layouts', s); WM.closeId(win.id); balloonBin(s.name, () => Store.restore('layouts', s)); } }, pic('bin', 22))),
    h('div', { class: 'scroll pad' }, mine && h('label', { class: 'f' }, h('b', {}, 'Name'), h('input', { value: s.name, oninput: e => { s.name = e.target.value.trim() || 'My spread'; WM.rename(win, s.name); save(); } })), mine ? h('label', { class: 'f' }, h('b', {}, 'What it is for'), growing({ rows: 1, value: s.hint || '', oninput: e => { s.hint = e.target.value; save(); } })) : h('p', { style: 'margin-bottom:.7rem' }, s.hint),
      mine && h('p', { style: 'color:var(--dim);margin-bottom:.4rem' }, 'Drag the cards to where you lay them on the table.'), board, h('h2', {}, 'What each place means'), list,
      mine && h('button', { class: 'btn main', onclick: () => { if (s.pos.length >= 20) return; const free = Array.from({ length: 20 }, (_, i) => [i % 5, Math.floor(i / 5)]).find(a => !s.at.some(b => Math.abs(b[0] - a[0]) < 1 && Math.abs(b[1] - a[1]) < 1)) || [0, 0]; s.pos.push(''); s.at.push(free); save(); draw(); } }, 'Add a card')));
  } });
}
/** A table of five by four cards. Dragging moves a card in half steps, and a double tap turns it sideways. */
function arranger(s, save) {
  const board = h('div', { class: 'board', style: 'aspect-ratio:5/7.2' });
  s.pos.forEach((p, i) => {
    const put = () => { const a = s.at[i]; el.style.left = (a[0] + .07) * 20 + '%'; el.style.top = (a[1] + .03) * 25 + '%'; el.classList.toggle('cross', !!a[2]); }; let tapped = 0;
    const el = h('div', { class: 'on', role: 'button', 'aria-label': `Card ${i + 1}`, style: 'width:17.2%' }, h('span', { class: 'tcard' }, blank(i + 1)));
    el.addEventListener('pointerdown', e => {
      e.preventDefault(); el.setPointerCapture(e.pointerId); const a = s.at[i], from = [...a], box = board.getBoundingClientRect(); let moved = false;
      const clamp = (v, m) => Math.max(0, Math.min(m, Math.round(v * 2) / 2));
      const go = m => { if (!moved && Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY) < 6) return; moved = true; a[0] = clamp(from[0] + (m.clientX - e.clientX) * 5 / box.width, 4); a[1] = clamp(from[1] + (m.clientY - e.clientY) * 4 / box.height, 3); put(); };
      const end = m => { el.removeEventListener('pointermove', go); el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end); if (!moved && m.type === 'pointerup') { if (m.timeStamp - tapped < 400) { a[2] = a[2] ? 0 : 1; put(); tapped = 0; } else { tapped = m.timeStamp; return; } } save(); };
      el.addEventListener('pointermove', go); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    });
    put(); board.append(el);
  });
  return board;
}
