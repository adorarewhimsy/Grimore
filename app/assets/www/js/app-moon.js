// Moon phases and a calendar.
function openMoon() {
  WM.open({ id: 'moon', title: 'Moon Phases', icon: 'moon', w: 44, h: 46, build: win => {
    const t = tabs([['now', 'Tonight', nowTab], ['cal', 'Calendar', calTab], ['guide', 'Phases', guideTab]]);
    const f = () => { if (t.current !== 'guide') { const s = t.querySelector('.scroll'), y = s ? s.scrollTop : 0; t.show(t.current); t.querySelector('.scroll').scrollTop = y; } };
    Store.listeners.add(f); win.cleanups.push(() => Store.listeners.delete(f));
    return t;
  } });
}
function phaseBlock(name) { const [k, d, good] = PHASES[name]; return [h('h2', {}, k), h('div', { class: 'text' }, d), h('h2', {}, 'Good for'), h('div', { class: 'text' }, good)]; }
function inDays(t) { const a = new Date(), b = new Date(t); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); const n = Math.round((b - a) / 864e5); return n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`; }
function nowTab() {
  const s = Store.settings, now = Date.now(), m = Moon.at(now), d = Moon.day(now), sign = SIGNS[m.sign];
  return h('div', { class: 'scroll page' },
    h('div', { class: 'moonhero' }, h('div', { html: Moon.svg(m.angle, 128, s.south, true) }), h('div', {}, h('h1', {}, d.name), h('p', { style: 'margin-top:.3rem' }, `${Math.round(m.lit * 100)}% lit`), h('p', {}, `${sign[1]}\uFE0E Moon in ${sign[0]}`), d.exact && h('p', { style: 'color:var(--hi)' }, `Exact at ${fmtTime(d.exact.at)}`))),
    h('div', { class: 'pad' }, phaseBlock(d.name), h('h2', {}, `Moon in ${sign[0]}`), h('div', { class: 'text' }, sign[2]),
      h('h2', {}, 'Coming up'), h('table', { class: 'list' }, Moon.upcoming(now, 4).map(p => h('tr', {}, h('td', { style: 'width:2.6rem', html: Moon.svg({ 'New Moon': 0, 'First Quarter': 90, 'Full Moon': 180, 'Last Quarter': 270 }[p.name], 26, s.south) }), h('td', {}, p.name, h('br'), h('small', { style: 'color:var(--dim)' }, inDays(p.at))), h('td', {}, fmtDate(p.at, { weekday: 'short', day: 'numeric', month: 'short' }), h('br'), fmtTime(p.at))))),
      h('div', { class: 'btns', style: 'margin-top:1rem' }, h('button', { class: 'btn main', onclick: () => openEntry('journal', newEntry('journal', { title: `${d.name} in ${sign[0]}` }), true) }, 'Write about tonight'), h('button', { class: 'btn', onclick: () => openWheel() }, 'Wheel of the Year')),
      h('h2', {}, 'Cards for tonight'), h('div', { class: 'text', style: 'margin-bottom:.6rem' }, 'A spread made for this phase.'), spreadButton(d.name)));
}
let calAt = null, calSel = null;
function calTab() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  if (!calAt) { calAt = new Date(today.getFullYear(), today.getMonth(), 1); calSel = +today; }
  const root = h('div', { class: 'scroll pad page' });
  const draw = () => {
    const y = calAt.getFullYear(), mo = calAt.getMonth(), lead = calAt.getDay(), count = new Date(y, mo + 1, 0).getDate();
    const marked = new Set(FESTIVALS.flatMap(f => [y - 1, y].map(n => dayStart(festAt(f, n).at)))), entries = Store.live('journal'), pulls = Store.live('readings'), on = t => entries.filter(e => new Date(e.when).toDateString() === new Date(t).toDateString()), pulled = t => pulls.filter(x => new Date(readingWhen(x)).toDateString() === new Date(t).toDateString());
    const step = n => () => { calAt = new Date(y, mo + n, 1); calSel = +calAt; draw(); };
    const days = Array.from({ length: count }, (_, i) => { const t = +new Date(y, mo, i + 1), d = Moon.day(t); return h('button', { class: [t === +today && 'today', t === calSel && 'sel', (on(t).length || pulled(t).length || peopleOn(t).length || Store.live('altar').some(x => dayStart(x.when) === t)) && 'has', marked.has(t) && 'fest'].filter(Boolean).join(' '), 'aria-label': `${fmtDate(t)}, ${d.name}`, onclick: () => { calSel = t; draw(); } }, String(i + 1), h('span', { style: 'display:flex', html: Moon.svg(d.exact ? { 'New Moon': 0, 'First Quarter': 90, 'Full Moon': 180, 'Last Quarter': 270 }[d.name] : d.angle, 24, Store.settings.south) })); });
    const d = Moon.day(calSel), fests = festsOn(calSel), kept = Store.live('altar').filter(x => dayStart(x.when) === calSel);
    fill(root, 
      h('div', { class: 'calhead' }, h('button', { class: 'btn', 'aria-label': 'Previous month', onclick: step(-1) }, '◂'), h('b', { style: 'font-size:1.15rem' }, fmtDate(calAt, { month: 'long', year: 'numeric' })), h('button', { class: 'btn', 'aria-label': 'Next month', onclick: step(1) }, '▸')),
      h('div', { class: 'cal' }, ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(x => h('i', {}, x)), Array.from({ length: lead }, () => h('span')), days),
      h('h2', {}, fmtDate(calSel)), h('div', { class: 'text' }, `${d.name}${d.exact ? ', exact at ' + fmtTime(d.exact.at) : ''}. ${Math.round(d.lit * 100)}% lit, in ${SIGNS[d.sign][0]}.`),
      fests.map(f => h('button', { class: 'row', onclick: () => openFestival(f) }, festPic(f, 30), h('div', {}, h('b', {}, f.title), h('small', {}, `${f.also} (${WHEELS[f.wheel]})`)))),
      peopleOn(calSel).map(({ x, what }) => h('button', { class: 'row', onclick: () => openEntry('ancestors', x) }, rowPic(x, TYPES.ancestors), h('div', {}, h('b', {}, nameOf('ancestors', x)), h('small', {}, what === 'birthday' ? 'Birthday' : 'Anniversary of their death')))), kept.map(x => entryRow('altar', x)),
      on(calSel).map(e => h('button', { class: 'row', onclick: () => openEntry('journal', e) }, pic('journal', 26), h('div', {}, h('b', {}, nameOf('journal', e))))),
      pulled(calSel).map(x => h('button', { class: 'row', onclick: () => openReading(x) }, pic(KINDS[kindOf(x)][1], 26), h('div', {}, h('b', {}, readingTitle(x)), h('small', {}, readingCards(x).map(c => cardSays(x, c)).join(', '))))),
      h('div', { class: 'btns', style: 'margin-top:.8rem' }, h('button', { class: 'btn', onclick: () => { const w = new Date(calSel), n = new Date(); w.setHours(n.getHours(), n.getMinutes()); openEntry('journal', newEntry('journal', { when: +w }), true); } }, 'Write for this day'), h('button', { class: 'btn', onclick: () => { const w = new Date(calSel), n = new Date(); w.setHours(n.getHours(), n.getMinutes()); openReading({ ...newReading(), when: +w }, true); } }, 'Log tarot cards'), h('button', { class: 'btn', onclick: () => { const w = new Date(calSel), n = new Date(); w.setHours(n.getHours(), n.getMinutes()); openReading({ ...newReading('oracle'), when: +w }, true); } }, 'Log oracle cards')));
  };
  draw();
  return root;
}
function guideTab() {
  return h('div', { class: 'scroll page pad' }, Object.entries(PHASES).map(([n, [k, d, good]], i) => h('div', { style: 'display:flex;gap:.9rem;margin-bottom:1.2rem' }, h('div', { html: Moon.svg(i * 45, 56, Store.settings.south, true) }), h('div', {}, h('b', { style: 'font-size:1.1rem' }, n), h('div', { style: 'color:var(--hi)' }, k), h('div', { class: 'text' }, d), h('div', { style: 'color:var(--dim);margin-top:.2rem' }, 'Good for: ' + good), h('div', { style: 'margin-top:.5rem' }, spreadButton(n))))));
}
