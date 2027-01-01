// Tarot: draw a spread, study the cards, look back at past readings.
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
    win.tabs = tabs([['draw', 'Draw cards', drawTab], ['cards', 'All 78 cards', cardsTab], ['past', 'Past readings', pastTab]], tab);
    const f = () => { if (win.tabs.current === 'past') win.tabs.show('past'); };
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
    const save = h('button', { class: 'tool', onclick: () => { const r = Store.add('readings', { spread: s.id, question: tarotHand.question, cards: tarotHand.cards, notes: '' }); tarotHand = null; draw(); openReading(r); } }, pic('disk', 20), 'Save reading');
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
      h('h2', {}, 'What this card means to me'), growing({ rows: 4, value: Store.tarot[c.id] || '', placeholder: 'Your own notes. They save as you type.', oninput: e => { if (e.target.value.trim()) Store.tarot[c.id] = e.target.value; else delete Store.tarot[c.id]; Store.save('tarot'); } }))) });
}
function pastTab() {
  const all = Store.live('readings').sort((a, b) => b.created - a.created);
  return h('div', { class: 'scroll' }, all.length ? all.map(r => h('button', { class: 'row', onclick: () => openReading(r) }, h('img', { src: cardImg(r.cards[0].id), alt: '', style: 'width:2.2rem;border-radius:3px' + (r.cards[0].rev ? ';transform:rotate(180deg)' : '') }), h('div', {}, h('b', {}, r.question || SPREADS.find(s => s.id === r.spread).name), h('small', {}, `${fmtDate(r.created)}, ${plural(r.cards.length, 'card')}`)))) : empty('tarot', 'Readings you save will appear here.'));
}
function openReading(r) {
  const s = SPREADS.find(x => x.id === r.spread);
  WM.open({ id: 'reading:' + r.id, title: r.question || s.name, icon: 'tarot', w: 44, h: 46, build: win => h('div', { class: 'pane' },
    h('div', { class: 'bar' }, h('button', { class: 'tool', onclick: () => {
      const body = `${s.name}\n${r.cards.map((c, i) => `${s.pos[i]}: ${TAROT_BY[c.id].name}${c.rev ? ' (reversed)' : ''}`).join('\n')}${r.notes ? '\n\n' + r.notes : ''}`;
      openEntry('journal', Store.add('journal', { kind: 'Divination', when: r.created, title: r.question || s.name, body, attach: [] }), true);
    } }, pic('journal', 20), 'Copy to journal'), h('span', { style: 'flex:1' }), h('button', { class: 'tool', 'aria-label': 'Move to Recycle Bin', onclick: () => { Store.trash('readings', r); WM.closeId(win.id); balloonBin(r.question || s.name, () => Store.restore('readings', r)); } }, pic('bin', 22))),
    h('div', { class: 'scroll felt page' }, h('p', { style: 'text-align:center;padding-top:.7rem;color:#d2d3de' }, `${s.name}, ${fmtDate(r.created)}`),
      spreadView({ cards: r.cards, up: r.cards.map((_, i) => i) }, s, i => { openCard(TAROT_BY[r.cards[i].id], r.cards[i].rev); }),
      h('div', { class: 'pad' }, h('h2', {}, 'My interpretation'), growing({ rows: 5, value: r.notes, placeholder: 'What do the cards say together?', oninput: e => { r.notes = e.target.value; r.updated = Date.now(); Store.save('readings'); } })))) });
}
