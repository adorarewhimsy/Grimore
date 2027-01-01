// Ancestors: profiles of family and pets, a family tree, an altar log, and their spells, oils, traditions and cards.
const MONTHS = Array.from({ length: 12 }, (_, i) => new Date(2024, i, 1).toLocaleDateString([], { month: 'long' }));
const person = id => { const x = id && Store.get('ancestors', id); return x && !x.deleted ? x : null; };
const people = () => Store.live('ancestors').filter(x => x.id !== 'me').sort((a, b) => nameOf('ancestors', a).localeCompare(nameOf('ancestors', b)));
/** The next time a yearly day ("03-04") comes round, today included. February 29 is kept on February 28 in other years. */
function nextYearly(md, from = Date.now()) {
  const [m, d] = md.split('-').map(Number), t = dayStart(from), y = new Date(t).getFullYear(), on = n => +new Date(n, m - 1, Math.min(d, new Date(n, m, 0).getDate()));
  return on(y) >= t ? on(y) : on(y + 1);
}
const sayDay = md => md ? `${MONTHS[md.slice(0, 2) - 1]} ${+md.slice(3)}` : '';
const ANC_DAYS = [['bornDay', 'birthday'], ['diedDay', 'anniversary']];
const daysOf = x => ANC_DAYS.filter(([k]) => x[k]).map(([k, what]) => ({ x, what, at: nextYearly(x[k]) }));
/** Birthdays and anniversaries that fall on one day, for the calendar. */
const peopleOn = t => people().flatMap(x => ANC_DAYS.filter(([k]) => x[k] && nextYearly(x[k], t) === dayStart(t)).map(([, what]) => ({ x, what })));
function dayField(x, k, label, set) {
  const [m, d] = (x[k] || '-').split('-'), put = (a, b) => set(a && b ? `${a}-${b}` : '');
  let mm = m, dd = d; const two = n => String(n).padStart(2, '0');
  return h('div', { class: 'f', role: 'group', 'aria-label': label }, h('b', {}, label), h('div', { style: 'display:flex;gap:.4rem' },
    combo([['', 'Month'], ...MONTHS.map((n, i) => [two(i + 1), n])], mm, v => { mm = v; put(mm, dd); }, label + ', month'), combo([['', 'Day'], ...Array.from({ length: 31 }, (_, i) => [two(i + 1), String(i + 1)])], dd, v => { dd = v; put(mm, dd); }, label + ', day')));
}
/** A menu of profiles. Nothing is shown until there is somebody to pick. */
function personField(x, k, label, set, none, leave = []) {
  const all = people().filter(p => !leave.includes(p.id)); if (!all.length && !x[k]) return null;
  const gone = x[k] && !all.some(p => p.id === x[k]) && Store.get('ancestors', x[k]);
  return h('label', { class: 'f' }, h('b', {}, label), combo([['', none], ...(gone ? [[gone.id, nameOf('ancestors', gone)]] : []), ...all.map(p => [p.id, nameOf('ancestors', p)])], x[k] || '', set, label));
}
/** Everybody above this person, so that nobody can be made their own grandparent. */
function above(id, seen = new Set()) { const x = Store.get('ancestors', id); if (x) for (const p of [x.p1, x.p2]) if (p && !seen.has(p)) { seen.add(p); above(p, seen); } return seen; }
const belowOf = id => Store.live('ancestors').filter(x => x.id !== id && above(x.id).has(id)).map(x => x.id);
const childrenOf = id => Store.live('ancestors').filter(x => x.p1 === id || x.p2 === id);

// ---- A profile ----
function profilePage(x) {
  const sec = (t, v) => v && [h('h2', {}, t), h('div', { class: 'text' }, v)], link = p => h('button', { class: 'link', onclick: () => p.id === 'me' ? openAncestors('tree') : openEntry('ancestors', p) }, p.id === 'me' ? 'Me' : nameOf('ancestors', p));
  const fam = [['Parents', [x.p1, x.p2].map(person)], ['Partner', [person(x.partner), ...people().filter(p => p.partner === x.id)]], ['Children', childrenOf(x.id)]].map(([t, l]) => [t, [...new Set(l.filter(Boolean))]]).filter(([, l]) => l.length);
  const by = l => Store.live(l).filter(y => y.anc === x.id), list = (t, rows) => rows.length > 0 && [h('h2', {}, t), rows];
  const row = (ic, name, sub, run) => h('button', { class: 'row', onclick: run }, pic(ic, 28), h('div', {}, h('b', {}, name), h('small', {}, sub)));
  return [h('div', { class: 'btns', style: 'margin:0 0 .8rem;justify-content:flex-start' }, h('button', { class: 'btn main', onclick: () => openEntry('altar', newEntry('altar', { anc: x.id }), true) }, 'Make an offering'),
      h('button', { class: 'btn', onclick: () => { const r = newReading(); r.anc = x.id; r.question = 'A reading with ' + nameOf('ancestors', x); applySpread(r, x.kind === 'Pet' ? 'apet' : 'ancestor'); openReading(r, true); } }, 'Pull cards'),
      h('button', { class: 'btn', onclick: () => openEntry('journal', newEntry('journal', { anc: x.id, title: 'Letter to ' + nameOf('ancestors', x) }), true) }, 'Write a letter')),
    daysOf(x).sort((a, b) => a.at - b.at).map(d => h('p', { class: 'moonline', style: 'margin:0 0 .3rem' }, `${d.what === 'birthday' ? 'Birthday' : 'Anniversary'}: ${fmtDate(d.at)}, ${inDays(d.at)}`)),
    sec('Story', x.story), sec('What they passed down', x.traits), sec('Favorite foods', x.foods), sec('Offerings they like', x.offer), sec('Things they said', x.says), sec('Notes', x.notes),
    fam.length > 0 && [h('h2', {}, x.kind === 'Pet' ? 'Family' : 'Family tree'), fam.map(([t, l]) => h('p', {}, h('b', {}, t + ': '), l.map((p, i) => [i ? ', ' : '', link(p)])))],
    list('Offerings', by('altar').sort((a, b) => b.when - a.when).map(y => row('candle', nameOf('altar', y), `${fmtDate(y.when)}${y.felt ? '. ' + y.felt : ''}`, () => openEntry('altar', y)))),
    list('Readings', by('readings').sort((a, b) => readingWhen(b) - readingWhen(a)).map(r => row(KINDS[kindOf(r)][1], readingTitle(r), `${fmtDate(readingWhen(r))}, ${plural(readingCards(r).length, 'card')}`, () => openReading(r)))),
    list('Letters and journal', by('journal').sort((a, b) => b.when - a.when).map(y => row('journal', nameOf('journal', y), fmtDate(y.when), () => openEntry('journal', y))))];
}

// ---- The section ----
function openAncestors(tab) {
  WM.open({ id: 'ancestors', title: 'Ancestors', icon: 'ancestors', w: 46, h: 48, again: w => tab && w.tabs.show(tab), build: win => {
    const put = make => () => { const p = make(); win.redraw = p.redraw; return p; };
    win.tabs = tabs([['people', 'Profiles', put(peopleTab)], ['tree', 'Family tree', put(treeTab)], ['altar', 'Altar', put(altarTab)], ['spells', 'Spells', put(ancSpells)], ['oils', 'Oils', put(ancOils)], ['customs', 'Traditions', put(customsTab)], ['cards', 'Cards', put(ancCards)]], tab);
    const f = () => win.redraw && win.redraw(); Store.listeners.add(f); win.cleanups.push(() => Store.listeners.delete(f));
    return win.tabs;
  } });
}
const paneOf = (bar, box, draw) => { draw(); return Object.assign(h('div', { class: 'pane' }, bar && h('div', { class: 'bar' }, bar), box), { redraw: draw }); };
const newPerson = (extra = {}) => openEntry('ancestors', newEntry('ancestors', extra), true);
let sideShown = 'All';
function peopleTab() {
  const box = h('div', { class: 'scroll' }), show = h('div', { style: 'flex:1;min-width:8rem' }), groups = ['All', ...SIDES.slice(1), 'Pets'];
  show.append(combo(groups, sideShown, v => { sideShown = v; draw(); }, 'Show'));
  const draw = () => {
    const all = people(), hit = all.filter(x => sideShown === 'All' || (sideShown === 'Pets' ? x.kind === 'Pet' : x.side === sideShown)), soon = all.flatMap(daysOf).sort((a, b) => a.at - b.at).slice(0, 3);
    fill(box, !all.length ? empty('ancestors', 'Add the people and animals who came before you. What you write stays on this phone.', h('button', { class: 'btn main', onclick: () => newPerson() }, 'Add the first one'))
      : [soon.length > 0 && sideShown === 'All' && [h('div', { class: 'group' }, 'Days to remember'), soon.map(d => h('button', { class: 'row', onclick: () => openEntry('ancestors', d.x) }, pic('candle', 28), h('div', {}, h('b', {}, `${nameOf('ancestors', d.x)}, ${d.what}`), h('small', {}, fmtDate(d.at))), h('span', { class: 'side' }, inDays(d.at))))],
        h('div', { class: 'group' }, 'Profiles'), hit.length ? h('div', { class: 'folk' }, hit.map(x => { const p = picOf(x, TYPES.ancestors); return h('button', { onclick: () => openEntry('ancestors', x) }, p ? h('img', { src: p.src, alt: '', loading: 'lazy' }) : h('span', { class: 'noface' }, pic(TYPES.ancestors.iconOf(x), 52)), h('b', {}, nameOf('ancestors', x)), h('small', {}, [x.relation, lifespan(x)].filter(Boolean).join(', '))); })) : h('p', { class: 'pad', style: 'color:var(--dim)' }, 'Nobody here yet.')]);
  };
  return paneOf([h('button', { class: 'tool', onclick: () => newPerson(sideShown === 'Pets' ? { kind: 'Pet' } : SIDES.includes(sideShown) ? { side: sideShown } : {}) }, pic('ancestors', 22), 'Add'), show], box, draw);
}
const lifespan = x => x.born && x.died ? `${x.born} to ${x.died}` : x.born ? 'born ' + x.born : x.died ? 'died ' + x.died : '';
function altarTab() {
  const box = h('div', { class: 'scroll' });
  return paneOf(h('button', { class: 'tool', onclick: () => openEntry('altar', newEntry('altar'), true) }, pic('candle', 22), 'Log an offering'), box, () => {
    const all = Store.live('altar').sort((a, b) => b.when - a.when); let last = '';
    fill(box, all.length ? all.map(x => { const g = fmtDate(x.when, { month: 'long', year: 'numeric' }), head = g !== last && h('div', { class: 'group' }, last = g), who = person(x.anc); return [head, h('button', { class: 'row', onclick: () => openEntry('altar', x) }, who ? rowPic(who, TYPES.ancestors) : pic('candle', 32), h('div', {}, h('b', {}, nameOf('altar', x)), h('small', {}, [fmtDate(x.when, { weekday: 'short', day: 'numeric', month: 'short' }), who ? nameOf('ancestors', who) : 'All my ancestors'].join(', ')), x.felt && h('small', {}, x.felt)))]; })
      : empty('candle', 'Write down what you gave, what you felt, and what happened afterwards.'));
  });
}
const entryRow = (l, x) => h('button', { class: 'row', onclick: () => openEntry(l, x) }, pic(TYPES[l].iconOf(x), 30), h('div', {}, h('b', {}, nameOf(l, x)), h('small', {}, TYPES[l].sub(x))), x.star && h('span', { class: 'side' }, '★'));
const byTitle = l => (a, b) => nameOf(l, a).localeCompare(nameOf(l, b));
function ancSpells() {
  const box = h('div', { class: 'scroll' });
  return paneOf(h('button', { class: 'tool', onclick: () => openEntry('spells', newEntry('spells', { category: 'Ancestors' }), true) }, pic('spellbook', 22), 'New spell'), box, () => fill(box, Store.live('spells').filter(x => x.category === 'Ancestors').sort(byTitle('spells')).map(x => entryRow('spells', x)), h('p', { class: 'pad', style: 'color:var(--dim)' }, 'These are in your Spellbook too, under Ancestors.')));
}
function ancOils() {
  const box = h('div', { class: 'scroll' });
  return paneOf(h('button', { class: 'tool', onclick: () => openEntry('oils', newEntry('oils', { kind: 'Ancestors' }), true) }, pic('oil', 22), 'New oil'), box, () => fill(box, Store.live('oils').filter(x => x.kind === 'Ancestors').sort(byTitle('oils')).map(x => entryRow('oils', x)),
    h('div', { class: 'note', style: 'margin:.8rem' }, pic('warn', 22), h('div', {}, 'Drops are essential oils. Test a little on your inner arm first and wait a day. Do not swallow them, and keep them away from pets and children. Ask a doctor first if you are pregnant, nursing, or have asthma or epilepsy. Store blends in a dark, labeled bottle and make new ones after six months.'))));
}
let cultureShown = 'All';
function customsTab() {
  const box = h('div', { class: 'scroll' }), show = h('div', { style: 'flex:1;min-width:8rem' }, combo(['All', ...CULTURES], cultureShown, v => { cultureShown = v; draw(); }, 'Show'));
  const draw = () => { const all = Store.live('customs'); fill(box, CULTURES.filter(c => cultureShown === 'All' || c === cultureShown).map(c => { const l = all.filter(x => x.culture === c || (c === 'Other' && !CULTURES.includes(x.culture))); return l.length > 0 && [h('div', { class: 'group' }, c), l.map(x => entryRow('customs', x))]; })); };
  return paneOf([h('button', { class: 'tool', onclick: () => openEntry('customs', newEntry('customs', CULTURES.includes(cultureShown) ? { culture: cultureShown } : {}), true) }, pic('temple', 22), 'Write our own'), show], box, draw);
}
function ancCards() {
  const box = h('div', { class: 'scroll' });
  return paneOf(null, box, () => {
    const all = Store.live('readings').filter(r => person(r.anc) || SPREADS.some(s => s.id === r.spread && s.group === 'Ancestors')).sort((a, b) => readingWhen(b) - readingWhen(a));
    fill(box, h('div', { class: 'group' }, 'Spreads'), SPREADS.filter(s => s.group === 'Ancestors').map(s => h('button', { class: 'row', onclick: () => openLayout(s) }, pic('tarot', 30), h('div', {}, h('b', {}, s.name), h('small', {}, `${plural(s.pos.length, 'card')}. ${s.hint}`)))),
      h('div', { class: 'group' }, 'My readings'), all.length ? all.map(r => h('button', { class: 'row', onclick: () => openReading(r) }, pic(KINDS[kindOf(r)][1], 30), h('div', {}, h('b', {}, readingTitle(r)), h('small', {}, [fmtDate(readingWhen(r)), person(r.anc) && nameOf('ancestors', person(r.anc))].filter(Boolean).join(', '))))) : h('p', { class: 'pad', style: 'color:var(--dim)' }, 'Readings you do with an ancestor appear here and in their profile.'));
  });
}

// ---- Family tree ----
const CARD = { w: 104, h: 132, x: 14, y: 40 };
/** Works out where everybody goes: you at the bottom, each generation above the last, brothers and sisters side by side. */
function treeLayout() {
  const seen = new Set(), cards = [], lines = [], get = person, me = Store.get('ancestors', 'me') || { id: 'me' }, step = CARD.w + CARD.x;
  // Lays out one person, those beside them and everybody above. Returns the width used; `shift` moves the whole piece.
  const block = (x, gen) => {
    seen.add(x.id); const mine = [], beside = [];
    const sib = x.p1 || x.p2 ? Store.live('ancestors').filter(s => !seen.has(s.id) && !wanted.has(s.id) && s.kind !== 'Pet' && ((x.p1 && (s.p1 === x.p1 || s.p2 === x.p1)) || (x.p2 && (s.p1 === x.p2 || s.p2 === x.p2)))) : [];
    for (const s of sib) { seen.add(s.id); beside.push(s); }
    const extra = [];
    for (const s of [x, ...beside]) { extra.push({ x: s, kin: true }); for (const q of [get(s.partner), ...people().filter(p => p.partner === s.id)]) if (q && !seen.has(q.id) && !wanted.has(q.id)) { seen.add(q.id); extra.push({ x: q, mate: s.id }); } }
    const ups = []; for (const p of [x.p1, x.p2].map(get)) if (p && !seen.has(p.id)) ups.push(block(p, gen + 1));
    const rowW = extra.length * step - CARD.x, upW = ups.reduce((a, u) => a + u.w, 0) + Math.max(0, ups.length - 1) * CARD.x * 2, w = Math.max(rowW, upW);
    extra.forEach((e, i) => mine.push({ ...e, gen, cx: (w - rowW) / 2 + i * step + CARD.w / 2 }));
    let at = (w - upW) / 2; for (const u of ups) { for (const c of u.all) { c.cx += at; mine.push(c); } at += u.w + CARD.x * 2; }
    return { w, all: mine };
  };
  const wanted = above('me'), main = block(me, 0); // direct ancestors wait for their own place, and are not put beside a partner
  // Children and grandchildren of anyone on the tree who are not there yet go below you, or at the end of their own row.
  const gens = Object.fromEntries(main.all.map(c => [c.x.id, c.gen])); let more = true, right = {};
  for (const c of main.all) right[c.gen] = Math.max(right[c.gen] || 0, c.cx + CARD.w / 2);
  while (more) { more = false; for (const s of Store.live('ancestors')) { if (seen.has(s.id) || s.kind === 'Pet') continue; const up = [s.p1, s.p2].find(p => p in gens); if (!up) continue; const gen = gens[up] - 1, cx = (right[gen] === undefined ? main.w / 2 - CARD.w / 2 : right[gen] + CARD.x) + CARD.w / 2; seen.add(s.id); gens[s.id] = gen; right[gen] = cx + CARD.w / 2; main.all.push({ x: s, gen, cx, kin: true }); more = true; } }
  const top = Math.max(...main.all.map(c => c.gen)), low = Math.min(...main.all.map(c => c.gen)), at = {};
  for (const c of main.all) { c.top = (top - c.gen) * (CARD.h + CARD.y); at[c.x.id] = c; cards.push(c); }
  for (const c of cards) {
    const ps = [c.x.p1, c.x.p2].map(p => at[p]).filter(Boolean);
    if (ps.length) { const px = ps.reduce((a, p) => a + p.cx, 0) / ps.length, py = Math.max(...ps.map(p => p.top)) + CARD.h, mid = c.top - CARD.y / 2 + 4; for (const p of ps) lines.push(`M${p.cx} ${p.top + CARD.h}V${py + 12}H${px}`); lines.push(`M${px} ${py + 12}V${mid}H${c.cx}V${c.top}`); }
    if (c.mate && at[c.mate]) lines.push(`M${at[c.mate].cx} ${c.top + CARD.h / 2}H${c.cx}`);
  }
  return { cards, lines, w: Math.max(main.w, ...Object.values(right)), h: (top - low + 1) * (CARD.h + CARD.y) - CARD.y, left: people().filter(x => !seen.has(x.id)) };
}
/** Joins a new or existing profile to somebody already on the tree. */
function addTo(x, e) {
  const make = f => e2 => { const pick = async () => { const no = new Set([x.id, 'me', ...(f === 'child' ? above(x.id) : belowOf(x.id)), x.p1, x.p2]), all = people().filter(p => p.kind !== 'Pet' && !no.has(p.id));
    const got = await dialog({ title: { p1: 'First parent', p2: 'Second parent', child: 'Child', partner: 'Partner' }[f], width: 26, body: choose => h('div', {}, h('button', { class: 'btn main', style: 'width:100%;margin-bottom:.7rem', onclick: () => choose('new') }, 'Write a new profile'), all.map(p => h('button', { class: 'row', onclick: () => choose(p) }, rowPic(p, TYPES.ancestors), h('div', {}, h('b', {}, nameOf('ancestors', p)), h('small', {}, p.relation || ''))))) });
    if (!got) return; let p = got;
    if (got === 'new') { const name = await ask('New profile', 'Name, or "Unknown grandmother"'); if (!name) return; p = Store.add('ancestors', { ...newEntry('ancestors'), isNew: undefined, title: name, side: x.id === 'me' ? '' : x.side || '' }); }
    if (f === 'child') { const k = p.p1 ? 'p2' : 'p1'; p[k] = x.id; Store.touch('ancestors', p); } else { const t = x.id === 'me' ? meRecord() : x; t[f] = p.id; Store.touch('ancestors', t); }
  }; pick(); };
  menu([!person(x.p1) && { icon: 'ancestors', label: 'Add a parent', do: make('p1') }, person(x.p1) && !person(x.p2) && { icon: 'ancestors', label: 'Add the other parent', do: make('p2') }, !person(x.partner) && x.id !== 'me' && { icon: 'ancestors', label: 'Add a partner', do: make('partner') }, { icon: 'ancestors', label: 'Add a child', do: make('child') },
    x.id === 'me' && (x.p1 || x.p2) && { icon: 'bin', label: 'Unlink my parents', do: () => { const m = meRecord(); m.p1 = m.p2 = ''; Store.touch('ancestors', m); } }], ...under(e));
}
function meRecord() { let m = Store.get('ancestors', 'me'); if (!m) m = Store.add('ancestors', { id: 'me', title: 'Me', kind: 'Me', attach: [] }); return m; }
function treeTab() {
  const box = h('div', { class: 'scroll treebox' }), rest = h('div'); let placed = false;
  const draw = () => {
    const t = treeLayout(), pad = 16, keep = [box.scrollLeft, box.scrollTop];
    const face = x => { const p = x.id !== 'me' && picOf(x, TYPES.ancestors); return p ? h('img', { src: p.src, alt: '' }) : pic(x.id === 'me' ? 'user' : 'ancestors', 44); };
    fill(box, h('div', { class: 'tree', style: `width:${t.w + pad * 2}px;height:${t.h + pad * 2}px` }, h('span', { html: `<svg width="${t.w + pad * 2}" height="${t.h + pad * 2}"><g transform="translate(${pad} ${pad})" fill="none" style="stroke:var(--a)" stroke-width="2">${t.lines.map(l => `<path d="${l}"/>`).join('')}</g></svg>` }),
      t.cards.map(c => h('div', { class: 'kin' + (c.x.id === 'me' ? ' me' : ''), 'data-id': c.x.id, style: `left:${c.cx - CARD.w / 2 + pad}px;top:${c.top + pad}px;width:${CARD.w}px;height:${CARD.h}px` }, h('button', { class: 'who', onclick: e => c.x.id === 'me' ? addTo(c.x, e) : openEntry('ancestors', c.x) }, face(c.x), h('b', {}, c.x.id === 'me' ? 'Me' : nameOf('ancestors', c.x)), h('small', {}, c.x.relation || lifespan(c.x))),
        h('button', { class: 'plus', 'aria-label': `Add family to ${c.x.id === 'me' ? 'me' : nameOf('ancestors', c.x)}`, onclick: e => addTo(c.x, e) }, '+')))));
    const pets = t.left.filter(x => x.kind === 'Pet'), loose = t.left.filter(x => x.kind !== 'Pet'), chips = l => h('div', { class: 'btns', style: 'justify-content:flex-start;padding:.5rem .8rem' }, l.map(x => h('button', { class: 'btn', onclick: () => openEntry('ancestors', x) }, nameOf('ancestors', x))));
    fill(rest, pets.length > 0 && [h('div', { class: 'group' }, 'Animal companions'), chips(pets)], loose.length > 0 && [h('div', { class: 'group' }, 'Not on the tree yet'), chips(loose)], t.cards.length === 1 && h('p', { class: 'pad', style: 'color:var(--dim)' }, 'Tap + to add your parents, then work your way up.'));
    if (placed) { box.scrollLeft = keep[0]; box.scrollTop = keep[1]; } else requestAnimationFrame(() => { const m = t.cards.find(c => c.x.id === 'me'); box.scrollLeft = m.cx + pad - box.clientWidth / 2; box.scrollTop = box.scrollHeight; placed = true; });
  };
  draw();
  return Object.assign(h('div', { class: 'pane' }, box, h('div', { style: 'flex:none;max-height:35%;overflow-y:auto' }, rest)), { redraw: draw });
}
