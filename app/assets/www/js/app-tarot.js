// Tarot: a diary of cards pulled from a real deck, the 78 cards to study, and a deck to draw from.
function shuffled() {
  const d = TAROT.map(c => c.id), r = new Uint32Array(d.length); crypto.getRandomValues(r);
  for (let i = d.length - 1; i > 0; i--) { const j = r[i] % (i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
const cardImg = id => `tarot/${id}.webp`;
function cardBack() { return `<svg viewBox="-50 -50 100 100"><circle r="44" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="${PENTA(0, 0, 44)}Z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M6-13a14 14 0 1 0 0 26 11.5 11.5 0 1 1 0-26z" fill="currentColor"/></svg>`; }

let tarotHand = null; // the spread on the table, kept while the app is open
function openTarot(tab) {
  WM.open({ id: 'tarot', title: 'Tarot', icon: 'tarot', w: 46, h: 46, again: w => tab && w.tabs.show(tab), build: win => {
    win.tabs = tabs([['diary', 'My diary', diaryTab], ['cards', 'All 78 cards', cardsTab], ['draw', 'Draw cards', drawTab]], tab);
    const f = () => { if (win.tabs.current !== 'diary') return; if (win.tabs.redraw) win.tabs.redraw(); };
    Store.listeners.add(f); win.cleanups.push(() => Store.listeners.delete(f));
    return win.tabs;
  } });
}
function drawTab() {
  const root = h('div', { class: 'pane' });
  const draw = () => {
    if (!tarotHand) {
      let spread = SPREADS[0], rev = Store.settings.reversed !== false;
      const hint = h('p', { style: 'color:var(--dim);margin:-.3rem 0 .9rem' }, spread.hint);
      const q = growing({ placeholder: 'What do you want to know? You can leave this blank.', 'aria-label': 'Question' });
      fill(root, h('div', { class: 'scroll pad' },
        h('label', { class: 'f' }, h('b', {}, 'Your question'), q),
        h('label', { class: 'f' }, h('b', {}, 'Spread'), combo(SPREADS.map(s => [s.id, `${s.name} (${s.pos.length})`]), spread.id, v => { spread = SPREADS.find(s => s.id === v); hint.textContent = spread.hint; }, 'Spread')), hint,
        check('Allow reversed cards', rev, v => { rev = v; Store.set('reversed', v); }),
        h('button', { class: 'btn main', style: 'width:100%;margin-top:.7rem;min-height:3rem', onclick: () => {
          const d = shuffled(), r = crypto.getRandomValues(new Uint8Array(20));
          tarotHand = { spread: spread.id, question: q.value.trim(), cards: spread.pos.map((_, i) => ({ id: d[i], rev: rev && r[i] % 2 === 1 })), up: [] };
          Sound.play('card'); draw();
        } }, 'Shuffle and deal')));
      return;
    }
    const s = SPREADS.find(x => x.id === tarotHand.spread), tip = h('span');
    const say = () => { const n = tarotHand.cards.length - tarotHand.up.length; tip.textContent = n ? (n === s.pos.length ? 'Tap a card to turn it over.' : `${n} still face down.`) : 'Tap a card to read its meaning.'; };
    const save = h('button', { class: 'tool', onclick: () => { const r = Store.add('readings', { spread: s.id, question: tarotHand.question, cards: tarotHand.cards, notes: '', when: Date.now(), attach: [] }); tarotHand = null; draw(); openReading(r); } }, pic('disk', 20), 'Save to diary');
    save.disabled = tarotHand.up.length < tarotHand.cards.length;
    say();
    fill(root, h('div', { class: 'bar' }, h('button', { class: 'tool', onclick: () => { tarotHand = null; draw(); } }, pic('tarot', 20), 'Start over'), save),
      h('div', { class: 'scroll felt' }, tarotHand.question && h('p', { class: 'words', style: 'margin:.7rem .7rem 0' }, tarotHand.question), spreadView(tarotHand, s, i => {
        if (!tarotHand.up.includes(i)) { tarotHand.up.push(i); Sound.play('card'); Native.buzz(12); save.disabled = tarotHand.up.length < tarotHand.cards.length; say(); return true; }
        openCard(TAROT_BY[tarotHand.cards[i].id], tarotHand.cards[i].rev);
      })), h('div', { class: 'status' }, tip));
  };
  draw();
  return root;
}
/** ontap(i) returns true when card i should turn over. */
function spreadView(hand, s, ontap) {
  return h('div', { class: 'spread ' + (s.pos.length === 1 ? 'one' : s.pos.length > 4 ? 'many' : '') }, hand.cards.map((c, i) => {
    const card = TAROT_BY[c.id], label = h('small', {}), name = () => fill(label, h('b', {}, s.pos[i]), h('br'), hand.up.includes(i) ? card.name + (c.rev ? ' (reversed)' : '') : ' ');
    const b = h('button', { class: `tcard${hand.up.includes(i) ? ' up' : ''}${c.rev ? ' rev' : ''}`, 'aria-label': s.pos[i], onclick: () => { if (ontap(i)) { b.classList.add('up'); name(); } } },
      h('span', { class: 'in' }, h('span', { class: 'back', html: cardBack() }), h('img', { src: cardImg(c.id), alt: '' })));
    name();
    return h('div', { class: 'slot' }, b, label);
  }));
}
function cardsTab() {
  let suit = 'm'; const box = h('div', { class: 'scroll' });
  const draw = () => fill(box, h('p', { style: 'padding:.7rem .8rem 0;color:var(--dim)' }, SUITS[suit][1]), h('div', { class: 'cards' }, TAROT.filter(c => c.id[0] === suit).map(c => h('button', { onclick: () => openCard(c) }, h('img', { src: cardImg(c.id), alt: '', loading: 'lazy' }), c.name + (Store.tarot[c.id] ? ' ✎' : '')))));
  draw();
  return h('div', { class: 'pane' }, h('div', { class: 'bar' }, combo(Object.entries(SUITS).map(([k, v]) => [k, v[0]]), suit, v => { suit = v; draw(); }, 'Suit')), box);
}
function openCard(c, reversed) {
  WM.open({ id: 'card:' + c.id, title: c.name, icon: 'tarot', w: 32, h: 44, build: () => h('div', { class: 'scroll page' },
    h('div', { class: 'head' }, h('div', { style: 'width:7.5rem;flex:none' }, h('img', { class: 'cardpic', src: cardImg(c.id), alt: c.name, style: reversed ? 'transform:rotate(180deg)' : null })), h('div', {}, h('h1', {}, c.name), h('p', {}, SUITS[c.id[0]][0]), h('div', { class: 'chips' }, c.keys.split(', ').map(k => h('span', { class: 'chip' }, k))))),
    h('div', { class: 'pad' }, [['Upright', c.up], ['Reversed', c.rev]].sort(() => reversed ? 1 : 0).map(([t, v]) => [h('h2', {}, t), h('div', { class: 'text' }, v)]),
      pulledBefore(c), h('h2', {}, 'What this card means to me'), growing({ rows: 4, value: Store.tarot[c.id] || '', placeholder: 'Your own notes. They save as you type.', oninput: e => { if (e.target.value.trim()) Store.tarot[c.id] = e.target.value; else delete Store.tarot[c.id]; Store.save('tarot'); } }))) });
}

// ---- The diary. Entries live in the `readings` list, next to readings saved by older versions, which had no date, deck or card notes. ----
const readingWhen = r => r.when || r.created;
const readingCards = r => r.cards.filter(c => c.id);
const spreadOf = r => SPREADS.find(s => s.id === r.spread);
const placeOf = (r, i) => r.cards[i].pos || (spreadOf(r) && spreadOf(r).pos[i]) || `Card ${i + 1}`;
const cardSays = c => TAROT_BY[c.id].name + (c.rev ? ' (reversed)' : '');
function readingTitle(r) { const c = readingCards(r); return r.question || (spreadOf(r) ? spreadOf(r).name : c.length ? c.slice(0, 2).map(x => TAROT_BY[x.id].name).join(', ') + (c.length > 2 ? ` and ${c.length - 2} more` : '') : 'Tarot entry'); }
const smallCard = (c, w) => h('img', { src: cardImg(c.id), alt: '', loading: 'lazy', style: `width:${w}rem;border-radius:3px;display:block${c.rev ? ';transform:rotate(180deg)' : ''}` });
const newReading = () => ({ id: uid(), created: Date.now(), updated: Date.now(), when: Date.now(), spread: '', question: '', deck: Store.settings.deck || '', cards: [], notes: '', later: '', attach: [], isNew: true });

let diaryFind = '';
function diaryTab() {
  const box = h('div', { class: 'scroll' }), status = h('div', { class: 'status' });
  const draw = () => {
    const all = Store.live('readings').sort((a, b) => readingWhen(b) - readingWhen(a)), q = diaryFind.trim().toLowerCase(), hit = all.filter(r => readingText(r).includes(q));
    const count = {}; for (const r of all) for (const c of readingCards(r)) count[c.id] = (count[c.id] || 0) + 1;
    const top = Object.entries(count).sort((a, b) => b[1] - a[1])[0]; let last = '';
    fill(box, hit.length ? hit.flatMap(r => {
      const g = fmtDate(readingWhen(r), { month: 'long', year: 'numeric' }), cards = readingCards(r), head = g !== last && h('div', { class: 'group' }, last = g);
      return [head, h('button', { class: 'row', onclick: () => openReading(r) }, h('span', { class: 'fan' }, cards.length ? cards.slice(0, 3).map(c => smallCard(c, 1.7)) : pic('tarot', 32)), h('div', {}, h('b', {}, readingTitle(r)), h('small', {}, `${fmtDate(readingWhen(r), { weekday: 'short', day: 'numeric', month: 'short' })}, ${plural(cards.length, 'card')}`), r.notes && h('small', {}, r.notes.replace(/\s+/g, ' ').slice(0, 90))))];
    }) : q ? empty('search', `Nothing in your diary matches "${diaryFind.trim()}".`) : empty('tarot', 'Pull cards from your own deck, then write down what you got.', h('button', { class: 'btn main', onclick: () => openReading(newReading(), true) }, 'Write the first entry')));
    fill(status, h('span', {}, plural(all.length, 'entry') + (top && top[1] > 1 ? `. Pulled most: ${TAROT_BY[top[0]].name}, ${top[1]} times` : '')));
  };
  const pane = h('div', { class: 'pane' }, h('div', { class: 'bar' }, h('button', { class: 'tool', onclick: () => openReading(newReading(), true) }, pic('tarot', 22), 'New entry'), h('div', { class: 'grow' }, h('input', { placeholder: 'Search cards, words or decks', value: diaryFind, 'aria-label': 'Search diary', oninput: e => { diaryFind = e.target.value; draw(); } }))), box, status);
  draw();
  setTimeout(() => { const w = WM.wins.find(x => x.id === 'tarot'); if (w && w.tabs) w.tabs.redraw = draw; });
  return pane;
}
const readingText = r => [readingTitle(r), r.notes, r.later, r.deck, fmtDate(readingWhen(r)), ...r.cards.flatMap((c, i) => [c.id && cardSays(c), c.note, placeOf(r, i)])].join(' ').toLowerCase();
function pulledBefore(c) {
  const all = Store.live('readings').filter(r => r.cards.some(x => x.id === c.id)).sort((a, b) => readingWhen(b) - readingWhen(a));
  return all.length ? [h('h2', {}, `In my diary, ${all.length === 1 ? 'once' : all.length + ' times'}`), h('ul', {}, all.slice(0, 12).map(r => h('li', {}, h('button', { class: 'link', onclick: () => openReading(r) }, `${fmtDate(readingWhen(r))}: ${readingTitle(r)}`))))] : null;
}

/** Picks cards from pictures. With `many`, several can be tapped in the order they were pulled. Resolves with [{id, rev}] or null. */
function pickCards(used, many) {
  return dialog({ title: many ? 'Which cards did you pull?' : 'Which card did you pull?', width: 40, body: choose => {
    let suit = 'm', q = '', rev = false, find; const picked = [], box = h('div', { class: 'cards pick' });
    const add = h('button', { class: 'btn main', disabled: true, onclick: () => choose(picked) }, 'Add cards');
    const draw = () => {
      const w = q.trim().toLowerCase();
      fill(box, TAROT.filter(c => w ? c.name.toLowerCase().includes(w) : c.id[0] === suit).map(c => {
        const at = picked.findIndex(p => p.id === c.id), p = picked[at], gone = used.includes(c.id);
        return h('button', { class: at >= 0 ? 'on' : '', disabled: gone, 'aria-label': c.name, onclick: () => { if (!many) { choose([{ id: c.id, rev }]); return; } if (at >= 0) picked.splice(at, 1); else picked.push({ id: c.id, rev }); add.disabled = !picked.length; add.textContent = picked.length ? `Add ${plural(picked.length, 'card')}` : 'Add cards'; draw(); } },
          h('span', { class: 'face' }, h('img', { src: cardImg(c.id), alt: '', loading: 'lazy', style: (p ? p.rev : rev) ? 'transform:rotate(180deg)' : null }), p && h('i', {}, String(at + 1))), c.name, gone && h('small', {}, 'already here'));
      }));
      if (!box.firstChild) fill(box, h('p', { style: 'color:var(--dim);grid-column:1/-1' }, 'No card has that name.'));
    };
    draw();
    return h('div', {}, h('div', { class: 'cols' }, combo(Object.entries(SUITS).map(([k, v]) => [k, v[0]]), suit, v => { suit = v; q = find.value = ''; draw(); }, 'Suit'), find = h('input', { placeholder: 'Or type a name', 'aria-label': 'Find a card', oninput: e => { q = e.target.value; draw(); } })),
      check(many ? 'The next card I tap was upside down' : 'It was upside down (reversed)', rev, v => { rev = v; draw(); }), box, many && h('div', { class: 'btns' }, add));
  } });
}

function openReading(r, editing) {
  const filled = () => r.question || r.notes || r.later || r.cards.some(c => c.id || c.note) || (r.attach || []).length;
  r.attach = r.attach || [];
  WM.open({ id: 'reading:' + r.id, title: readingTitle(r), icon: 'tarot', w: 44, h: 48, build: win => {
    const root = h('div', { class: 'pane' }), saved = h('span', {}, r.isNew ? 'Not saved yet' : 'Saved');
    const changed = () => { if (r.isNew) { if (!filled()) return; delete r.isNew; Store.data.readings.push(r); } r.updated = Date.now(); Store.save('readings'); WM.rename(win, readingTitle(r)); saved.textContent = 'Saved on this phone'; };
    const draw = () => {
      if (r.deleted) { WM.closeId(win.id); return; }
      const old = root.querySelector('.scroll'), top = old ? old.scrollTop : 0;
      fill(root, h('div', { class: 'bar' }, h('button', { class: 'tool', onclick: () => { editing = !editing; if (!editing) Store.changed(); draw(); } }, pic(editing ? 'search' : 'journal', 20), editing ? 'Read' : 'Edit'),
        !editing && h('button', { class: 'tool', onclick: () => {
          const body = [spreadOf(r) && spreadOf(r).name, ...r.cards.map((c, i) => c.id && `${placeOf(r, i)}: ${cardSays(c)}${c.note ? '. ' + c.note : ''}`), r.notes && '\n' + r.notes, r.later && '\nLater: ' + r.later].filter(Boolean).join('\n');
          openEntry('journal', Store.add('journal', { kind: 'Divination', when: readingWhen(r), title: readingTitle(r), body, attach: [...r.attach] }), true);
        } }, pic('journal', 20), 'Copy to journal'), h('span', { style: 'flex:1' }),
        !r.isNew && h('button', { class: 'tool', 'aria-label': 'Move to Recycle Bin', onclick: () => { Store.trash('readings', r); WM.closeId(win.id); balloonBin(readingTitle(r), () => Store.restore('readings', r)); } }, pic('bin', 22))),
      editing ? readingForm(r, changed, draw) : readingPage(r), editing ? h('div', { class: 'status' }, saved) : '');
      root.querySelector('.scroll').scrollTop = draw.was === editing ? top : 0; draw.was = editing;
    };
    win.back = () => { if (editing && !r.isNew) { editing = false; draw(); Store.changed(); return true; } };
    win.onclose = () => { Store.changed(); };
    const watcher = () => { if (r.deleted || !editing) draw(); }; Store.listeners.add(watcher); win.cleanups.push(() => Store.listeners.delete(watcher));
    draw(); return root;
  } });
}
function readingPage(r) {
  const m = Moon.day(readingWhen(r)), at = r.cards.map((c, i) => c.id ? i : -1).filter(i => i >= 0), text = (t, v) => v && [h('h2', {}, t), h('div', { class: 'text' }, v)];
  return h('div', { class: 'scroll page' }, h('div', { class: 'head' }, h('div', { style: 'min-width:0' }, h('h1', {}, readingTitle(r)), h('p', {}, `${fmtDate(readingWhen(r))}, ${fmtTime(readingWhen(r))}`), h('div', { class: 'chips' }, [r.question && spreadOf(r) && spreadOf(r).name, r.deck, m.name, `Moon in ${SIGNS[m.sign][0]}`].filter(Boolean).map(c => h('span', { class: 'chip' }, c))))),
    at.length > 0 && h('div', { class: 'felt' }, spreadView({ cards: at.map(i => r.cards[i]), up: at.map((_, i) => i) }, { pos: at.map(i => placeOf(r, i)) }, i => { const c = r.cards[at[i]]; openCard(TAROT_BY[c.id], c.rev); })),
    h('div', { class: 'pad' }, at.filter(i => r.cards[i].note).map(i => text(`${placeOf(r, i)}: ${cardSays(r.cards[i])}`, r.cards[i].note)), text('What they say together', r.notes), text('How it turned out', r.later),
      r.attach.some(attached) && [h('h2', {}, 'Attached'), attachGrid(r, null)], !at.length && !r.notes && h('p', { style: 'color:var(--dim)' }, 'Nothing here yet. Tap Edit to begin.')));
}
function readingForm(r, changed, redraw) {
  const grid = h('div'), drawGrid = () => fill(grid, attachGrid(r, () => { changed(); drawGrid(); })); drawGrid();
  const act = f => () => { f(); changed(); redraw(); }, used = but => r.cards.filter(c => c !== but && c.id).map(c => c.id);
  const area = (label, k, hint) => h('label', { class: 'f' }, h('b', {}, label), growing({ rows: 3, value: r[k] || '', placeholder: hint, oninput: e => { r[k] = e.target.value; changed(); } }));
  const swap = (i, j) => act(() => { const a = r.cards[i], b = r.cards[j]; r.cards[i] = { ...b, pos: a.pos }; r.cards[j] = { ...a, pos: b.pos }; });
  const choose = async c => { const p = await pickCards(used(c)); if (p) { Object.assign(c, p[0]); changed(); redraw(); } };
  const decks = [...new Set(Store.live('readings').map(x => x.deck).filter(Boolean))];
  return h('div', { class: 'scroll pad' },
    h('label', { class: 'f' }, h('b', {}, 'Question or title'), h('input', { value: r.question, placeholder: 'You can leave this blank', oninput: e => { r.question = e.target.value; changed(); } })),
    h('div', { class: 'cols' }, h('label', { class: 'f' }, h('b', {}, 'Date and time'), h('input', { type: 'datetime-local', value: localStamp(readingWhen(r)), onchange: e => { const t = +new Date(e.target.value); if (t) { r.when = t; changed(); } } })),
      h('label', { class: 'f' }, h('b', {}, 'Spread'), combo([['', 'No set spread'], ...SPREADS.map(s => [s.id, `${s.name} (${s.pos.length})`])], r.spread || '', v => {
        r.spread = v; while (r.cards.length && !r.cards.at(-1).id && !r.cards.at(-1).note) r.cards.pop();
        const s = spreadOf(r); while (s && r.cards.length < s.pos.length) r.cards.push({ id: '', rev: false }); changed(); redraw();
      }, 'Spread'))),
    h('label', { class: 'f' }, h('b', {}, 'Deck'), h('input', { value: r.deck || '', list: 'decks', placeholder: 'Which deck did you use?', oninput: e => { r.deck = e.target.value; Store.settings.deck = r.deck.trim(); Store.save('settings'); changed(); } }), h('datalist', { id: 'decks' }, decks.map(d => h('option', { value: d })))),
    h('fieldset', {}, h('legend', {}, 'Cards I pulled'), r.cards.map((c, i) => h('div', { class: 'pulled' },
      h('button', { class: 'pcard', 'aria-label': c.id ? 'Change ' + cardSays(c) : `Pick the card for ${placeOf(r, i)}`, onclick: () => choose(c) }, c.id ? smallCard(c, 4.6) : h('span', { class: 'gap' }, 'Pick a card')),
      h('div', {}, h('input', { value: placeOf(r, i), 'aria-label': `Name of place ${i + 1}`, onchange: e => { c.pos = e.target.value.trim(); changed(); } }), c.id && h('b', {}, cardSays(c)),
        c.id && check('Reversed', c.rev, v => { c.rev = v; changed(); redraw(); }), growing({ rows: 2, value: c.note || '', placeholder: 'What this card said to me', 'aria-label': `Note for ${placeOf(r, i)}`, oninput: e => { c.note = e.target.value; changed(); } }),
        h('div', { class: 'btns' }, c.id && h('button', { class: 'btn', onclick: () => openCard(TAROT_BY[c.id], c.rev) }, 'Meaning'), i > 0 && h('button', { class: 'btn', 'aria-label': 'Move earlier', onclick: swap(i, i - 1) }, '▴'), i < r.cards.length - 1 && h('button', { class: 'btn', 'aria-label': 'Move later', onclick: swap(i, i + 1) }, '▾'), h('button', { class: 'btn', onclick: act(() => r.cards.splice(i, 1)) }, 'Remove'))))),
      h('button', { class: 'btn main', onclick: async () => { const p = await pickCards(used(), true); if (!p) return; for (const c of p) { const gap = r.cards.find(x => !x.id); if (gap) Object.assign(gap, c); else r.cards.push(c); } changed(); redraw(); } }, 'Add cards I pulled')),
    area('What they say together', 'notes', 'What did you see, feel or think?'), area('How it turned out', 'later', 'Come back later and write what happened'),
    h('fieldset', {}, h('legend', {}, 'Attached'), h('p', { style: 'color:var(--dim);margin-bottom:.5rem' }, 'A photo of the cards on your table, a drawing or a voice note.'), grid, h('button', { class: 'btn', onclick: e => attachMenu(r, under(e), () => { changed(); drawGrid(); }) }, 'Attach something')));
}
