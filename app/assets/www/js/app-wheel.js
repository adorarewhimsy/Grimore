// The Wheel of the Year: four wheels to spin, a window for each festival, and notes that are kept year by year.
const WHEELS = { classic: 'Classic eight', christian: 'Christian', greek: 'Greek', norse: 'Norse' };
const WHEEL_NOTE = {
  classic: 'The eight sabbats of modern Wicca and paganism. Solstices and equinoxes are on the exact astronomical day where you are.',
  christian: 'The Western church year. Easter moves with the spring moon, and five other days on this wheel move with it or with the Sundays.',
  greek: 'The festivals of ancient Athens. Its months began with the new crescent, so the dates move each year. Groups that watch the sky for themselves may differ by a day.',
  norse: 'Norse and Icelandic feasts, with a few that modern heathens have added. Each page says which are which.',
};
const FESTIVALS = (WHEEL_TEXT_1 + WHEEL_TEXT_2).split('\n@').slice(1).map(t => {
  const [head, ...rest] = t.trim().split('\n'), [id, wheel, title, also, art, main, light] = head.split('|');
  const d = Object.fromEntries(rest.map(l => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 2)]));
  return { id, wheel, title, also, art, main, light, ...d, words: d.words.replaceAll(' / ', '\n'), needs: d.needs.split(', '), spells: d.spells.split('; '), who: d.who.split('; '), todo: d.todo.split(' / ').map(s => [+s[0], s.slice(2)]) };
});
const festivalBy = id => FESTIVALS.find(f => f.id === id);

// ---- Dates ----
const FEST_RULES = (() => {
  const { fixed, fromEaster, attic, plus, winter } = WheelDates;
  return {
    advent: WheelDates.advent, lucy: fixed(12, 13), christmas: fixed(12, 25), epiphany: fixed(1, 6), candlemas: fixed(2, 2), lent: fromEaster(-46), palm: fromEaster(-7), easter: fromEaster(0), pentecost: fromEaster(49), stjohn: fixed(6, 23), assumption: fixed(8, 15), michaelmas: fixed(9, 29), allsaints: fixed(11, 1),
    kronia: attic(1, 12), panathenaia: attic(1, 28), mysteries: attic(3, 15), pyanepsia: attic(4, 7), thesmophoria: attic(4, 11), haloa: attic(6, 26), lenaia: attic(7, 12), anthesteria: attic(8, 11), dionysia: attic(9, 10), mounichia: attic(10, 16), thargelia: attic(11, 6),
    mothers: y => plus(Moon.sunAt(y, 270), -1), jol: y => Moon.sunAt(y, 270), thorri: WheelDates.thorri, disting: WheelDates.disting, sigrblot: WheelDates.summer, midsummer: y => Moon.sunAt(y, 90), freyfaxi: fixed(8, 1), winternights: winter, alfablot: y => plus(winter(y), 7), einherjar: fixed(11, 11),
  };
})();
const FEST_DAYS = { christmas: 12, palm: 7, allsaints: 2, mysteries: 9, thesmophoria: 3, lenaia: 4, anthesteria: 3, dionysia: 7, thargelia: 2, jol: 12, winternights: 3 };
const sabbatsOf = y => Moon.sabbats(y, Store.settings.south, Store.settings.midpoints);
const dayStart = t => new Date(t).setHours(0, 0, 0, 0);
/** One year's festival. `year` is its number for notes and lists. A moon festival can slip past New Year, so read the date from `at`. */
function festAt(f, year) {
  const s = f.wheel === 'classic' ? sabbatsOf(year).find(x => x.name === f.title) : null, at = s ? s.at : FEST_RULES[f.id](year);
  return { f, year, at, end: WheelDates.plus(at, (FEST_DAYS[f.id] || 1) - 1), exact: s ? s.solar : ['jol', 'midsummer'].includes(f.id), half: s && s.half };
}
/** The one going on now, or the next to come. */
function festNext(f, now = Date.now()) { const t = dayStart(now), y = new Date(now).getFullYear(); for (let n = y - 1; ; n++) { const o = festAt(f, n); if (dayStart(o.end) >= t) return o; } }
/** The one to write about: three weeks after a festival, people are still writing about that one. */
const festFocus = f => festNext(f, WheelDates.plus(Date.now(), -21));
function festWhen(o) {
  const today = dayStart(Date.now()), a = dayStart(o.at), b = dayStart(o.end), n = Math.round((today - a) / 864e5) + 1;
  if (today > b) { const d = Math.round((today - b) / 864e5); return d === 1 ? 'yesterday' : `${d} days ago`; }
  return a < today ? `now, day ${n} of ${FEST_DAYS[o.f.id]}` : inDays(o.at);
}
const festDate = (o, short) => { const d = { weekday: short ? 'short' : 'long', day: 'numeric', month: short ? 'short' : 'long', year: 'numeric' }; return fmtDate(o.at, d) + (o.end > WheelDates.plus(o.at, 0) ? ` to ${fmtDate(o.end, { day: 'numeric', month: short ? 'short' : 'long' })}` : ''); };
const festsOn = t => FESTIVALS.filter(f => { const y = new Date(t).getFullYear(); return [y - 1, y].some(n => dayStart(festAt(f, n).at) === dayStart(t)); });
const upcomingFests = wheel => FESTIVALS.filter(f => f.wheel === wheel).map(f => festNext(f)).sort((a, b) => a.at - b.at);

// ---- Colors. Each festival recolors its own window. ----
function mixed(hex, to, k) { const v = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), a = v(hex), b = v(to); return '#' + a.map((x, i) => Math.round(x + (b[i] - x) * k).toString(16).padStart(2, '0')).join(''); }
const festColors = f => ({ '--fh': f.light, '--fm': f.main, '--hi': f.light, '--a': f.main, '--b': mixed(f.main, '#000000', .38), '--c': mixed(f.main, '#000000', .68), '--tint': mixed(f.main, '#15151b', .82) });
const festStyle = f => Object.entries(festColors(f)).map(([k, v]) => `${k}:${v}`).join(';');
const festPic = (f, size) => h('span', { style: `display:flex;flex:none;--fh:${f.light};--fm:${f.main}`, html: wheelArt(f.art, size) });

// ---- The wheel ----
function openWheel(wheel) {
  WM.open({ id: 'wheel', title: 'Wheel of the Year', icon: 'wheel', w: 40, h: 50, again: w => wheel && w.tabs.show(wheel), build: win => {
    win.tabs = tabs(Object.entries(WHEELS).map(([k, label]) => [k, label, () => wheelPage(k, win)]), wheel || Store.settings.wheel);
    return win.tabs;
  } });
}
function wheelPage(wheel, win) {
  const S = Store.settings; if (S.wheel !== wheel) Store.set('wheel', wheel);
  const list = upcomingFests(wheel), n = list.length, step = 360 / n, root = h('div', { class: 'scroll page' });
  let turn = 0, sel = 0, raf = 0;
  const xy = (deg, r) => [200 + r * Math.sin(deg * Math.PI / 180), 200 - r * Math.cos(deg * Math.PI / 180)].map(v => v.toFixed(1)).join(' ');
  // The festival before the next one closes the circle. Today sits between the two.
  const last = festAt(list[n - 1].f, list[n - 1].year - 1), gone = Math.max(0, Math.min(1, (Date.now() - last.at) / (list[0].at - last.at || 1))), size = Math.min(70, 330 / n + 22);
  const wedge = (o, i) => { const a = (i - .5) * step, b = (i + .5) * step; return `<g data-i="${i}" role="button" tabindex="0" aria-label="${o.f.title}, ${festDate(o)}" style="--fh:${o.f.light};--fm:${o.f.main}"><path class="wedge" d="M${xy(a, 186)}A186 186 0 0 1 ${xy(b, 186)}L${xy(b, 84)}A84 84 0 0 0 ${xy(a, 84)}Z"/><g class="medal" data-at="${xy(i * step, 137)}">${wheelArt(o.f.art, size).replace('<svg ', `<svg x="${-size / 2}" y="${-size / 2}" `)}</g></g>`; };
  const box = h('div', { class: 'yearwheel', html: `<svg viewBox="0 0 400 400"><defs><radialGradient id="yw1"><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient></defs><circle cx="200" cy="200" r="197" class="rim"/><g class="rotor">${list.map(wedge).join('')}<circle cx="200" cy="200" r="186" fill="url(#yw1)" pointer-events="none"/><g class="today" transform="rotate(${(-(1 - gone) * step).toFixed(2)} 200 200)"><path d="M200 20V84" stroke="#fff" stroke-width="2.5" stroke-dasharray="3 4"/><circle cx="200" cy="14" r="9" fill="#ffd24a" stroke="#3a2600" stroke-width="2"/></g></g><circle cx="200" cy="200" r="82" class="hub"/><path d="M188 0h24l-12 20z" fill="#fff" stroke="#111" stroke-width="2"/><text x="200" y="196" class="big"></text><text x="200" y="222" class="small"></text></svg>` });
  const svg = box.firstChild, rotor = svg.querySelector('.rotor'), medals = [...svg.querySelectorAll('.medal')], wedges = [...svg.querySelectorAll('[data-i]')], card = h('div', { class: 'festcard' });
  const describe = () => {
    const o = list[sel], days = Math.round((dayStart(o.at) - dayStart(Date.now())) / 864e5);
    svg.querySelector('.big').textContent = days > 0 ? days : 'Now'; svg.querySelector('.small').textContent = days > 0 ? (days === 1 ? 'day to go' : 'days to go') : o.f.title.length < 16 ? o.f.title : '';
    wedges.forEach((w, i) => w.classList.toggle('on', i === sel));
    card.setAttribute('style', festStyle(o.f));
    fill(card, h('h1', {}, o.f.title), h('p', {}, o.f.also), h('b', {}, `${festDate(o)}, ${festWhen(o)}`),
      h('div', { class: 'btns', style: 'justify-content:center;margin-top:.7rem' }, h('button', { class: 'btn', 'aria-label': 'Earlier festival', onclick: () => glide(sel - 1) }, '◂'), h('button', { class: 'btn main', onclick: () => openFestival(o.f) }, `Open ${o.f.title}`), h('button', { class: 'btn', 'aria-label': 'Later festival', onclick: () => glide(sel + 1) }, '▸')));
  };
  const spin = t => {
    turn = t; rotor.setAttribute('transform', `rotate(${turn.toFixed(2)} 200 200)`);
    for (const m of medals) m.setAttribute('transform', `translate(${m.dataset.at}) rotate(${(-turn).toFixed(2)})`);
    const now = ((Math.round(-turn / step) % n) + n) % n; if (now !== sel) { sel = now; Native.buzz(8); describe(); }
  };
  /** Eases round to a festival by the shorter way. */
  const glide = i => {
    cancelAnimationFrame(raf); const from = turn, want = -i * step, to = from + ((want - from) % 360 + 540) % 360 - 180; let t0 = 0;
    const go = t => { t0 = t0 || t; const k = Math.min(1, (t - t0) / 420); spin(from + (to - from) * (1 - (1 - k) ** 3)); if (k < 1 && svg.isConnected) raf = requestAnimationFrame(go); };
    raf = requestAnimationFrame(go);
  };
  const coast = v => { cancelAnimationFrame(raf); let was = performance.now(); const go = t => { const dt = Math.min(50, t - was); was = t; spin(turn + v * dt); v *= Math.exp(-dt / 420); if (!svg.isConnected) return; if (Math.abs(v) > .02) raf = requestAnimationFrame(go); else glide(Math.round(-turn / step)); }; raf = requestAnimationFrame(go); };
  svg.addEventListener('pointerdown', e => {
    if (e.button) return; cancelAnimationFrame(raf);
    const r = svg.getBoundingClientRect(), ang = m => Math.atan2(m.clientY - r.top - r.height / 2, m.clientX - r.left - r.width / 2) * 180 / Math.PI, hit = e.target.closest('[data-i]');
    let was = ang(e), at = e.timeStamp, v = 0, far = 0; svg.setPointerCapture(e.pointerId);
    const move = m => { const a = ang(m), d = ((a - was + 540) % 360) - 180, dt = Math.max(1, m.timeStamp - at); far = Math.max(far, Math.hypot(m.clientX - e.clientX, m.clientY - e.clientY)); was = a; at = m.timeStamp; v = v * .5 + d / dt * .5; if (far > 8) spin(turn + d); };
    const end = m => { svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerup', end); svg.removeEventListener('pointercancel', end); if (far <= 8) { if (hit && m.type === 'pointerup') { glide(+hit.dataset.i); openFestival(list[+hit.dataset.i].f); } else glide(Math.round(-turn / step)); } else coast(m.timeStamp - at > 90 ? 0 : Math.max(-1.6, Math.min(1.6, v))); };
    svg.addEventListener('pointermove', move); svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
  });
  svg.addEventListener('keydown', e => { const g = e.target.closest('[data-i]'); if (g && (e.key === 'Enter' || e.key === ' ')) openFestival(list[+g.dataset.i].f); });
  win.cleanups.push(() => cancelAnimationFrame(raf));
  spin(0); describe();
  const m = wheel === 'greek' && WheelDates.monthly(Date.now()), key = REMIND_WHEEL[wheel];
  root.append(box, card, h('div', { class: 'group' }, 'The year ahead'),
    ...list.map(o => h('button', { class: 'row', onclick: () => openFestival(o.f) }, festPic(o.f, 38), h('div', {}, h('b', {}, o.f.title), h('small', {}, `${festDate(o, true)}`)), h('span', { class: 'side' }, festWhen(o)))),
    h('div', { class: 'pad' },
      m && h('div', { class: 'note', style: 'margin-bottom:.8rem' }, pic('moon', 22), h('div', {}, `Every month: Hekate's Deipnon, when the old month ends, is next on ${fmtDate(m.deipnon)}. The Noumenia, which opens the new month, is on ${fmtDate(m.noumenia)}.`)),
      h('p', { style: 'color:var(--dim);margin-bottom:.8rem' }, WHEEL_NOTE[wheel], wheel === 'classic' && S.south ? ' Dates are for the southern hemisphere.' : ''),
      wheel === 'classic' && check('Put Imbolc, Beltane, Lughnasadh and Samhain at the exact solar midpoint, not on their traditional dates', S.midpoints, v => { Store.set('midpoints', v); shareAlmanac(); wallpaper(); win.tabs.show('classic'); }),
      h('button', { class: 'btn', onclick: () => openReminders() }, S.remind && S[key] ? 'Reminders are on for these' : 'Remind me about these')));
  return root;
}
const REMIND_WHEEL = { classic: 'remindSabbat', christian: 'remindChristian', greek: 'remindGreek', norse: 'remindNorse' };

// ---- One festival ----
const DOING = { recipe: ['Recipe', 'candle'], altar: ['Altar', 'temple'], craft: ['Craft', 'paint'], ritual: ['Ritual', 'spellbook'], outdoors: ['Outdoors', 'moon'] };
/** What the person keeps about a festival: their own words and tasks for every year, and what is ticked in one year. */
const festOwn = f => Store.wheel[f.id] || {};
const festDone = o => Store.wheel[`${o.f.id}:${o.year}`] || [];
function keepOwn(f, change) { Store.wheel[f.id] = { ...festOwn(f), ...change }; Store.save('wheel'); }
function tick(o, task, on) { const k = `${o.f.id}:${o.year}`, left = festDone(o).filter(t => t !== task); if (on) left.push(task); if (left.length) Store.wheel[k] = left; else delete Store.wheel[k]; Store.save('wheel'); }
const spellNamed = t => Store.live('spells').find(s => (s.title || '').trim().toLowerCase() === t.toLowerCase()) || Store.live('spells').find(s => s.id === 's' + SEED_SPELLS.findIndex(r => r[0] === t));
const festNotes = f => Store.live('journal').filter(j => j.fest === f.id).sort((a, b) => b.year - a.year || b.when - a.when);

function openFestival(f, tab) {
  WM.open({ id: 'fest:' + f.id, title: f.title, icon: 'wheel', w: 40, h: 48, again: w => tab && w.tabs.show(tab), build: win => {
    for (const [k, v] of Object.entries(festColors(f))) win.el.style.setProperty(k, v);
    const o = festFocus(f), next = festNext(f), past = dayStart(o.end) < dayStart(Date.now()), T = (t, ...x) => [h('h2', {}, t), ...x], text = s => h('div', { class: 'text' }, s);
    const about = () => h('div', { class: 'scroll page pad' }, text(f.about), T('Why people keep it', text(f.why)),
      T('History', h('div', { class: 'era old' }, h('b', {}, 'Ancient'), f.ancient), h('div', { class: 'era new' }, h('b', {}, 'Modern'), f.modern)),
      T('When', text(`${festDate(next)}.` + (next.exact ? ` The exact moment is ${fmtTime(next.at)}.` : '') + (next.half && !Store.settings.midpoints ? ` The exact solar midpoint is ${fmtDate(next.half)}, ${fmtTime(next.half)}.` : ''))),
      T('Words', h('div', { class: 'words' }, f.words)),
      T('Deities and paths', h('ul', {}, f.who.map(w => { const x = Store.live('paths').find(p => p.title === w); return x && h('li', {}, h('button', { class: 'link', onclick: () => openEntry('paths', x) }, w)); }))));
    const todo = () => {
      const root = h('div', { class: 'scroll page pad' });
      const draw = () => {
        const done = festDone(o), own = festOwn(f).tasks || [], top = root.scrollTop, all = [...f.todo.map(([d, t]) => [d, t]), ...own.map(t => [-1, t])];
        const line = (t, mine) => h('div', { class: 'task' }, check(t, done.includes(t), on => { tick(o, t, on); draw(); }), mine && h('button', { class: 'tool', 'aria-label': 'Remove ' + t, onclick: () => { tick(o, t, false); keepOwn(f, { tasks: own.filter(x => x !== t) }); draw(); } }, '✕'));
        const have = f.needs.map(ingredientFor).filter(Boolean);
        fill(root, h('p', { style: 'color:var(--dim)' }, `For ${festDate(o)}. ${all.filter(([, t]) => done.includes(t)).length} of ${all.length} done. The list starts fresh each year.`),
          [[7, 'A week before'], [3, 'Three days before'], [1, 'The day before'], [0, 'On the day']].map(([d, label]) => { const now = f.todo.filter(x => x[0] === d); return now.length && T(label, ...now.map(([, t]) => line(t))); }).filter(Boolean),
          T('My own', ...own.map(t => line(t, true)), h('button', { class: 'btn', onclick: async () => { const t = await ask('Add to the list', 'What do you want to do? It comes back every year.'); if (t && !all.some(x => x[1] === t)) { keepOwn(f, { tasks: [...own, t] }); draw(); } } }, 'Add something')),
          T('Herbs, crystals and candles', h('p', { style: 'color:var(--dim)' }, 'Use any that you like. Tick what you own, and My Supplies will know too.'),
            ...have.map(x => { const swap = !x.star && swapsFor(x).find(i => i.star); return h('div', { class: 'row' }, rowPic(x, TYPES.ingredients), h('div', {}, h('button', { class: 'link', onclick: () => openEntry('ingredients', x) }, x.title), h('small', {}, x.star ? h('span', { class: 'have' }, '✓ have it') : swap ? h('span', { class: 'swap' }, `use ${swap.title}`) : h('span', { class: 'miss' }, 'missing'))), h('input', { type: 'checkbox', checked: !!x.star, 'aria-label': 'I have ' + x.title, onchange: e => { x.star = e.target.checked; Store.touch('ingredients', x); draw(); } })); })));
        root.scrollTop = top;
      };
      draw(); return root;
    };
    const customs = () => h('div', { class: 'scroll page pad' }, Object.entries(DOING).map(([k, [label, ic]]) => h('div', { class: 'doing' }, pic(ic, 34), h('div', {}, h('b', {}, label), text(f[k])))),
      h('div', { class: 'doing two' }, pic('angel', 34), h('div', {}, h('b', {}, 'For two people'), text(f.two))),
      T('Cards', h('div', { class: 'btns' }, spreadButton(f.id))),
      T('Spells', ...f.spells.map(spellNamed).filter(Boolean).map(s => { const st = shelfInUse() ? spellState(s).worst : -1; return h('button', { class: 'row', onclick: () => openEntry('spells', s) }, pic('spellbook', 30), h('div', {}, h('b', {}, nameOf('spells', s)), h('small', {}, s.purpose)), st >= 0 && h('span', { class: 'side ' + ['have', 'swap', 'miss'][st] }, ['ready', 'substitute', 'missing'][st])); })));
    const notes = () => {
      const all = festNotes(f), own = festOwn(f), years = [...new Set([o.year, ...all.map(j => j.year)])].sort((a, b) => b - a);
      const fresh = () => newEntry('journal', { title: `${f.title} ${new Date(o.at).getFullYear()}`, kind: 'Festival', fest: f.id, year: o.year });
      return h('div', { class: 'scroll page pad' }, h('label', { class: 'f' }, h('b', {}, 'What I want to remember every year'), growing({ value: own.mine || '', placeholder: 'Your own customs, recipes and ideas', oninput: e => keepOwn(f, { mine: e.target.value }) })),
        years.map(y => [h('h2', {}, festDate(festAt(f, y))),
          y === o.year && h('div', { class: 'btns', style: 'margin-bottom:.7rem' }, h('button', { class: 'btn main', onclick: () => openEntry('journal', fresh(), true) }, 'Write a note'),
            h('button', { class: 'btn', onclick: e => { const j = all.find(x => x.year === y) || fresh(); attachMenu(j, under(e), () => { if (j.isNew) { delete j.isNew; Store.data.journal.push(j); } Store.touch('journal', j); }); } }, 'Add photo, voice or drawing')),
          all.filter(j => j.year === y).map(j => h('div', { class: 'yearnote' }, h('button', { class: 'row', onclick: () => openEntry('journal', j) }, pic('journal', 28), h('div', {}, h('b', {}, nameOf('journal', j)), h('small', {}, j.body ? j.body.replace(/\s+/g, ' ').slice(0, 90) : 'Tap to write'))), attachGrid(j, null)))]),
        h('p', { style: 'color:var(--dim);margin-top:1rem' }, 'Notes are kept apart for each year. You will also find them in your Journal.'));
    };
    win.tabs = tabs([['about', 'About', about], ['do', 'Traditions', customs], ['list', 'To do', todo], ['notes', 'My notes', notes]], tab);
    // Typing and ticking redraw themselves. Notes, spells and supplies can change in other windows.
    const keep = () => { const t = win.tabs.current; if (t === 'about' || win.el.contains(document.activeElement) && document.activeElement.matches('textarea')) return; const s = win.tabs.querySelector('.scroll'), y = s.scrollTop; win.tabs.show(t); win.tabs.querySelector('.scroll').scrollTop = y; };
    Store.listeners.add(keep); win.cleanups.push(() => Store.listeners.delete(keep));
    return h('div', { class: 'pane' }, h('div', { class: 'festhead' }, festPic(f, 92), h('div', {}, h('h1', {}, f.title), h('p', {}, f.also), h('b', {}, `${festDate(o, true)}, ${festWhen(o)}`), past && h('small', {}, `Next: ${festDate(next, true)}`))), win.tabs);
  } });
}

// ---- The wallpaper that follows the year ----
/** Which of the eight the wallpaper shows. The picture turns ten days before each festival. */
function seasonNow(now = Date.now()) { const y = new Date(now).getFullYear(); return [y - 1, y, y + 1].flatMap(sabbatsOf).filter(s => WheelDates.plus(s.at, -10) <= now).pop().name; }
/** sky from top to bottom | ground light, dark | leaves, or none | what drifts in the air */
const SEASONS = {
  Yule: [['#04060f', '#13294f', '#4a6a98'], ['#b3c4de', '#4a6088'], null, '#ffffff'],
  Imbolc: [['#070a18', '#2b3763', '#8d7fa8'], ['#9db3a5', '#3f5a48'], null, '#e8f0ff'],
  Ostara: [['#071120', '#2b5068', '#cf8ba2'], ['#5b9a4a', '#1f4a22'], ['#f3a6c6', '#ffd0e2', '#d97ba6'], '#ffc4dc'],
  Beltane: [['#070b1c', '#27376a', '#d9744a'], ['#3f8f3c', '#153f1a'], ['#3f9a3f', '#5fbb4f', '#2c7a30'], '#ffcf6a'],
  Litha: [['#0b1030', '#743c68', '#ffb14d'], ['#4b8c2c', '#1a4415'], ['#2f8436', '#4ba241', '#1f6428'], '#f4ff8a'],
  Lughnasadh: [['#0c0f28', '#63364a', '#efa044'], ['#d7a63a', '#6d4a12'], ['#3c7a2c', '#5b9138', '#2b5c20'], '#ffe28a'],
  Mabon: [['#0e0b1e', '#54283a', '#d5713a'], ['#94702c', '#3c2810'], ['#d9651e', '#f0a02e', '#a93418'], '#f0902e'],
  Samhain: [['#05040b', '#28123e', '#9c461c'], ['#3b3430', '#0d0b0c'], null, '#d97a2a'],
};
function seasonScene(r, moonAt, stars, name = seasonNow()) {
  const [sky, ground, leaves, air] = SEASONS[name], R = (a, b) => a + r() * (b - a), many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(''), F = v => v.toFixed(1);
  const grad = (id, c) => `<linearGradient id="${id}" x2="0" y2="1">${c.map((v, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${v}"/>`).join('')}</linearGradient>`;
  const hill = x => 640 - 34 * Math.sin(x / 400 * Math.PI) , spot = (lo, hi) => { const x = R(8, 392), y = Math.max(hill(x) + 8, R(lo, hi)); return [x, y]; };
  const limbs = 'M318 668q-10-70 4-140M322 560q-34-30-58-38M320 540q30-34 58-42M322 530q-22-46-46-62M322 528q16-48 44-70M302 487l-28-3M341 482l30 3M322 530q4-50-4-84';
  const pumpkin = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k}) translate(-50 -80)">${WHEEL_ART.pumpkin}</g>`;
  const fir = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0-100L26-60H14L36-26H18L42 6H-42L-18-26H-36L-14-60H-26z" fill="#123c2a"/><path d="M0-100L26-60q-14-8-26-4t-26 4zM14-60L36-26q-18-8-36-2t-36 2L-14-60q14-4 28 0z" fill="#e9f1ff" opacity=".8"/>${[[0, -66], [-14, -36], [12, -40], [-22, -8], [4, -14], [24, -6]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="3" fill="${['#ffd76a', '#ff7a6a', '#8ac8ff'][i % 3]}"/>`).join('')}</g>`;
  const flower = (c, mid, hi) => many(26, () => { const [x, y] = spot(650, 790), k = .6 + (y - 600) / 220; return `<path d="M${F(x)} ${F(y)}v${F(-hi * k)}" stroke="#3c7a30" stroke-width="${F(1.6 * k)}"/><circle cx="${F(x)}" cy="${F(y - hi * k)}" r="${F(4.2 * k)}" fill="${c[Math.floor(r() * c.length)]}"/><circle cx="${F(x)}" cy="${F(y - hi * k)}" r="${F(1.6 * k)}" fill="${mid}"/>`; });
  const detail = {
    Yule: () => fir(66, 668, .95) + fir(128, 694, .6) + `<path d="${limbs}" transform="translate(-2 -4)" stroke="#eef4ff" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    Imbolc: () => many(7, () => { const [x, y] = spot(660, 790); return `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(R(26, 60))}" ry="${F(R(5, 10))}" fill="#e8effa" opacity=".85"/>`; }) + many(26, () => { const [x, y] = spot(660, 790), k = .7 + (y - 600) / 220; return `<g transform="translate(${F(x)} ${F(y)}) scale(${F(k)})"><path d="M0 0q0-14 5-18" stroke="#4f8f4a" stroke-width="2" fill="none"/><path d="M5-18q-6 4-4 11l4-2 4 2q2-7-4-11z" fill="#fff"/></g>`; }),
    Ostara: () => flower(['#ffd24a', '#f48ab8', '#b78af0', '#ffffff'], '#fff3c0', 16),
    Beltane: () => flower(['#ffffff', '#ff8fa8', '#ffe06a'], '#ffd24a', 12) + `<circle cx="128" cy="694" r="90" fill="url(#w4x)"/><g transform="translate(128 706) scale(.85) translate(-50 -84)">${WHEEL_ART.bonfire}</g>`,
    Litha: () => many(8, i => { const x = 20 + i * 24 + R(-6, 6), y = 742 + R(-12, 26), k = R(.28, .42); return `<path d="M${F(x)} ${F(y + 50)}V${F(y)}" stroke="#3c7a30" stroke-width="5"/><g transform="translate(${F(x)} ${F(y)}) scale(${F(k)}) translate(-50 -50)">${Array.from({ length: 14 }, (_, n) => `<ellipse cx="50" cy="16" rx="8" ry="20" fill="#ffc62e" transform="rotate(${n * 25.7} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="21" fill="#6a3c14"/></g>`; }),
    Lughnasadh: () => many(150, () => { const [x, y] = spot(636, 800), k = .6 + (y - 600) / 190, s = R(-5, 5); return `<path d="M${F(x)} ${F(y)}q${F(s / 2)} ${F(-14 * k)} ${F(s)} ${F(-26 * k)}" stroke="#f3cf6c" stroke-width="${F(1.5 * k)}" fill="none"/><ellipse cx="${F(x + s)}" cy="${F(y - 30 * k)}" rx="${F(2.3 * k)}" ry="${F(6.5 * k)}" fill="#ffe08a"/>`; }),
    Mabon: () => many(60, () => { const [x, y] = spot(650, 795); return `<ellipse cx="${F(x)}" cy="${F(y)}" rx="${F(R(3, 6))}" ry="${F(R(1.6, 3))}" fill="${leaves[Math.floor(r() * 3)]}" transform="rotate(${F(R(0, 180))} ${F(x)} ${F(y)})"/>`; }) + `<g transform="translate(92 716) scale(.5) translate(-50 -84)">${WHEEL_ART.apple}</g><g transform="translate(60 726) scale(.42) translate(-50 -84)">${WHEEL_ART.apple}</g>`,
    Samhain: () => `<circle cx="84" cy="710" r="90" fill="url(#w4x)"/>` + pumpkin(78, 742, .72) + pumpkin(138, 752, .46) + pumpkin(356, 748, .4) + [[120, 300, 1], [170, 260, .7], [70, 360, .8]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M0 0q-8-12-20-8 4 6 2 12 8-4 12 2 4-4 6-2 2-2 6 2 4-6 12-2-2-6 2-12-12-4-20 8z" fill="#08060c"/>`).join('') + `<g fill="#cdbfe0" opacity=".13"><ellipse cx="110" cy="650" rx="190" ry="15"/><ellipse cx="310" cy="690" rx="180" ry="13"/><ellipse cx="160" cy="770" rx="230" ry="15"/></g>`,
  }[name]();
  const crown = leaves ? many(95, () => { const a = R(0, 6.28), q = Math.sqrt(r()); return `<circle cx="${F(320 + Math.cos(a) * q * 82)}" cy="${F(478 + Math.sin(a) * q * 66)}" r="${F(R(9, 18))}" fill="${leaves[Math.floor(r() * 3)]}" opacity="${F(R(.75, 1))}"/>`; }) : '';
  const drift = many(name === 'Yule' ? 90 : 34, () => name === 'Mabon' || name === 'Ostara' || name === 'Samhain' ? `<ellipse cx="${F(R(0, 400))}" cy="${F(R(name === 'Samhain' ? 480 : 300, 760))}" rx="4" ry="2" fill="${air}" opacity="${F(R(.4, .95))}" transform="rotate(${F(R(0, 90))} 200 560)"/>` : `<circle cx="${F(R(0, 400))}" cy="${F(R(name === 'Yule' ? 60 : 480, 780))}" r="${F(R(.9, 2.6))}" fill="${air}" opacity="${F(R(.35, .95))}"/>`);
  return `<defs>${grad('w1', [sky[0], sky[1], sky[2], sky[1]])}${grad('w2', ground)}<radialGradient id="w4"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="w4x"><stop offset="0" stop-color="#ffa53a" stop-opacity=".55"/><stop offset="1" stop-color="#ff8a1e" stop-opacity="0"/></radialGradient></defs>
    <g style="--fh:#ffd76a;--fm:#a83232"><rect width="400" height="800" fill="url(#w1)"/><g fill="#fff" opacity="${name === 'Litha' ? .5 : .9}">${stars}</g>${moonAt(300, 170, 100)}${name === 'Litha' ? '<circle cx="130" cy="600" r="150" fill="url(#w4x)"/><circle cx="130" cy="604" r="44" fill="#ffe27a"/>' : ''}
    <path d="M0 610Q70 540 150 585T300 560 400 590V800H0z" fill="${mixed(ground[1], sky[1], .55)}"/><path d="M0 640Q200 572 400 640V800H0z" fill="url(#w2)"/>
    <g transform="translate(196 612)"><path d="M-22 6V-16L0-34 22-16V6z" fill="#17131c"/><path d="M-27-13L0-37 27-13" stroke="${name === 'Yule' ? '#eef4ff' : '#2b2230'}" stroke-width="5" fill="none"/><rect x="-7" y="-12" width="13" height="12" fill="#ffc95c"/><path d="M-.5-12V0M-7-6H6" stroke="#17131c" stroke-width="1.5"/></g>
    <path d="${limbs}" stroke="#1c1310" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M312 672q-4-70 8-140l8 0q-8 70 6 140z" fill="#1c1310"/>${crown}${detail}${drift}</g>`;
}
