// Oils: recipes by purpose, what can be made from your supplies, a mixer with skin checks, and a guide.
const OIL_NEVER = ['pennyroyal', 'rue', 'wormwood', 'hyssop', 'mugwort', 'tansy', 'thuja', 'wintergreen'], DROPS_PER_ML = 20;
const oilLines = x => [x.base, ...(x.ingredients || '').split('\n')].map(l => (l || '').trim()).filter(Boolean);
/** "Clove, 3 drops" gives { name: 'Clove', n: 3 }. */
function dropOf(line) {
  const m = /^(.+?)(?:\s+essential)?(?:\s+oil)?,?\s+(\d+)\s*drops?\b/i.exec(line), r = !m && /^(\d+)\s*drops?\s+(?:of\s+)?(.+?)(?:\s+essential)?(?:\s+oil)?$/i.exec(line);
  return m ? { name: m[1].trim(), n: +m[2] } : r ? { name: r[2].trim(), n: +r[1] } : null;
}
/** How much carrier oil a line names, in ml. */
function mlOf(line) {
  const m = /(\d+\s+\d\/\d|\d+\/\d+|\d+(?:\.\d+)?|half|one|two|three|four)\s*(?:an?\s+)?(tablespoons?|tbsp|teaspoons?|tsp|ml|millilit\w+|(?:fl\.?\s*)?(?:ounces?|oz)|cups?)\b/i.exec(line);
  if (!m || !/oil|jojoba/i.test(line)) return 0;
  const words = { half: .5, one: 1, two: 2, three: 3, four: 4 }, n = words[m[1].toLowerCase()] || m[1].split(/\s+/).reduce((a, p) => { const [t, b] = p.split('/'); return a + t / (b || 1); }, 0), u = m[2].toLowerCase();
  return n * (/^ta|^tb/.test(u) ? 15 : /^te|^ts/.test(u) ? 5 : /^m/.test(u) ? 1 : /^c/.test(u) ? 240 : 30);
}
/** Works out how strong a blend is, and what to be careful about. Null when it has no essential oils. */
function strengthOf(x) {
  const all = oilLines(x), drops = all.map(dropOf).filter(d => d && d.n), ml = all.filter(l => !dropOf(l)).reduce((a, l) => a + mlOf(l), 0);
  if (!drops.length) return null;
  const sum = drops.reduce((a, d) => a + d.n, 0), total = ml + sum / DROPS_PER_ML, pct = n => n / DROPS_PER_ML / total * 100, over = [], flags = {}, unknown = [];
  const byName = new Map(); for (const d of drops) byName.set(d.name.toLowerCase(), { name: d.name, n: d.n + (byName.get(d.name.toLowerCase()) || { n: 0 }).n });
  for (const [k, d] of byName) {
    if (OIL_NEVER.includes(k)) { over.push(`Do not use ${d.name.toLowerCase()} essential oil at all. It can be poisonous.`); continue; }
    const o = OIL_LIMITS[k]; if (!o) { unknown.push(d.name); continue; }
    // A tiny allowance, because drops are never exact.
    if (ml && o.max && pct(d.n) > o.max * 1.03) { const most = Math.floor(o.max / 100 * total * DROPS_PER_ML * 1.03); over.push(`${d.name} is too strong for skin here. ${most ? `Use ${plural(most, 'drop')} at most` : 'Leave it out'}, or only use this on candles and objects.`); }
    for (const f of o.flags) (flags[f] = flags[f] || []).push(d.name.toLowerCase());
  }
  const care = Object.entries(flags).map(([f, names]) => OIL_FLAGS[f](names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1) : names[0]));
  return { ml, sum, pct: ml ? pct(sum) : 0, over, care, unknown };
}
function strengthBox(x) {
  const s = strengthOf(x); if (!s) return null;
  const say = !s.ml ? 'Write how much oil you start with, such as "2 tablespoons olive oil", and Grimore can work out how strong this is.' : s.over.length ? 'Not safe for skin as it is.' : s.pct > 3.1 ? 'Too strong for skin. Use it on candles and objects, or add more carrier oil.' : s.pct > 2.1 ? 'Strong. Keep it to small spots for a short time.' : s.pct > 1.05 ? 'Right for most skin, but not for your face.' : 'Mild.';
  const bad = s.over.length || s.pct > 3.1;
  return h('div', { class: 'strength' + (bad ? ' bad' : s.pct > 2.1 ? ' high' : '') }, s.ml ? [h('div', { class: 'gauge', role: 'img', 'aria-label': `Strength ${s.pct.toFixed(1)} percent` }, h('i', { style: `width:${Math.min(100, s.pct / 5 * 100)}%` })), h('b', {}, `${s.pct.toFixed(1)}% essential oil, ${plural(s.sum, 'drop')}`)] : null,
    h('div', {}, say), s.over.map(t => h('div', { class: 'miss' }, t)), s.care.length ? h('ul', {}, s.care.map(t => h('li', {}, t))) : null, s.unknown.length ? h('small', {}, `Grimore has no skin limit for ${s.unknown.join(', ')}. Look it up before you use it on skin.`) : null);
}

/** What an oil needs from your supplies. Any carrier oil can stand in for another, and only an oil can stand in for an oil. */
const isCarrier = i => i.kind === 'Resin & Oil' && / oil$/i.test(i.title || '');
function oilNeed(line) {
  const item = ingredientFor(line); if (!item) return { state: 0 }; if (item.star) return { state: 0, item };
  const use = isCarrier(item) ? Store.live('ingredients').find(i => i.star && isCarrier(i)) : swapsFor(item).find(i => i.star);
  return { state: use ? 1 : 2, item, use };
}
const oilState = x => { const needs = oilLines(x).map(oilNeed); return { worst: Math.max(0, ...needs.map(n => n.state)), miss: [...new Set(needs.filter(n => n.state === 2).map(n => n.item))], swaps: needs.filter(n => n.state === 1) }; };

function oilPage(x) {
  const lines = s => (s || '').split('\n').map(l => l.trim()).filter(Boolean), sec = (t, v, el) => v && [h('h2', {}, t), el || h('div', { class: 'text' }, v)], owns = shelfInUse();
  const thing = l => { const i = ingredientFor(l), n = owns && i && oilNeed(l); return h('li', {}, i ? h('button', { class: 'link', onclick: () => openEntry('ingredients', i) }, l) : l, n && (n.state === 0 ? h('span', { class: 'have' }, ' ✓ have it') : n.state === 1 ? h('span', { class: 'swap' }, ` use ${n.use.title}`) : h('span', { class: 'miss' }, ' missing'))); };
  const mark = t => { x.made = t; x.updated = Date.now(); Store.save('oils'); Store.changed(); }, best = x.made && new Date(x.made); if (best) best.setMonth(best.getMonth() + 6);
  const mix = mixFrom(x), box = strengthBox(x);
  return [oilLines(x).length > 0 && [h('h2', {}, 'What goes in'), h('ul', {}, oilLines(x).map(thing))], box && [h('h2', {}, 'How strong it is'), box],
    sec('How to make it', x.steps, h('ol', {}, lines(x.steps).map(l => h('li', {}, l)))), sec('How to use it', x.use),
    x.safety && [h('h2', {}, 'Care and safety'), h('div', { class: 'note' }, pic('warn', 20), h('div', {}, x.safety))], sec('Notes', x.notes),
    h('h2', {}, 'My bottle'), x.made ? h('p', {}, `Made ${fmtDate(x.made)}. Best before ${fmtDate(+best)}.`, +best < Date.now() && h('span', { class: 'miss' }, ' Time for a fresh one.')) : h('p', { style: 'color:var(--dim)' }, 'Mark the day you make it, and Grimore shows when it gets old.'),
    h('div', { class: 'btns' }, h('button', { class: 'btn', onclick: () => mark(Date.now()) }, x.made ? 'I made a new one today' : 'I made it today'), x.made && h('button', { class: 'btn', onclick: () => mark(0) }, 'It is used up'), mix && h('button', { class: 'btn', onclick: () => { Object.assign(mixing, mix); openOils('mix'); } }, 'Change it in the mixer'))];
}

function openOils(tab) {
  WM.open({ id: 'oils', title: 'Oils', icon: 'oil', w: 46, h: 48, again: w => tab && w.tabs.show(tab), build: win => {
    const put = f => () => { const el = f(win); win.redraw = el.redraw; return el; };
    win.tabs = tabs([['recipes', 'Recipes', put(oilRecipes)], ['can', 'I can make', put(oilCan)], ['mix', 'Mixer', put(oilMixer)], ['guide', 'Guide', put(oilGuide)]], tab);
    const f = () => win.redraw && win.redraw(); Store.listeners.add(f); win.cleanups.push(() => Store.listeners.delete(f));
    return win.tabs;
  } });
}
const oilFind = { kind: 'All', q: '' };
function oilRecipes() {
  const box = h('div', { class: 'scroll' }), status = h('div', { class: 'status' }), show = h('div', { style: 'flex:1;min-width:9rem' });
  show.append(combo(['All', 'My own blends', 'Favorites', 'Made', ...OIL_KINDS], oilFind.kind, v => { oilFind.kind = v; draw(); }, 'Show oils'));
  const is = (x, k) => k === 'All' || (k === 'My own blends' ? !x.starter : k === 'Favorites' ? x.star : k === 'Made' ? x.made : x.kind === k);
  const draw = () => {
    const words = oilFind.q.toLowerCase().split(/\s+/).filter(Boolean), all = Store.live('oils'), hit = all.filter(x => is(x, oilFind.kind) && words.every(w => TYPES.oils.fields.some(([k]) => String(x[k] || '').toLowerCase().includes(w)))).sort((a, b) => OIL_KINDS.indexOf(a.kind) - OIL_KINDS.indexOf(b.kind) || byTitle('oils')(a, b)); let last = '';
    fill(box, hit.length ? hit.map(x => [x.kind !== last && h('div', { class: 'group' }, last = x.kind), entryRow('oils', x)]) : empty('oil', oilFind.kind === 'My own blends' && !words.length ? 'Your own blends go here. Try one in the mixer, or write one down.' : 'Nothing here. Try another word or purpose.'));
    fill(status, h('span', {}, hit.length === all.length ? plural(all.length, 'oil') : `${hit.length} of ${all.length}`));
  };
  const add = () => openEntry('oils', newEntry('oils', OIL_KINDS.includes(oilFind.kind) ? { kind: oilFind.kind } : {}), true);
  const el = paneOf([h('button', { class: 'tool', onclick: add }, pic('oil', 22), 'New'), show, h('div', { class: 'grow' }, h('input', { placeholder: 'Search', value: oilFind.q, 'aria-label': 'Search oils', oninput: e => { oilFind.q = e.target.value; draw(); } }))], box, draw);
  el.append(status); return el;
}
function oilCan() {
  const box = h('div', { class: 'scroll' });
  return paneOf(null, box, () => {
    const all = Store.live('oils').map(x => ({ x, ...oilState(x) })).sort((a, b) => a.miss.length - b.miss.length || byTitle('oils')(a.x, b.x)), miss1 = all.filter(r => r.worst === 2 && r.miss.length === 1), unlock = new Map(); for (const r of miss1) unlock.set(r.miss[0], (unlock.get(r.miss[0]) || 0) + 1);
    const best = [...unlock].sort((a, b) => b[1] - a[1]).slice(0, 3), say = r => r.worst === 2 ? 'Missing: ' + r.miss.map(i => i.title).join(', ') : r.swaps.length ? r.swaps.map(n => `${n.use.title} instead of ${n.item.title}`).join(', ') : r.x.purpose;
    const none = !Store.live('ingredients').some(i => i.star && (i.kind === 'Essential Oil' || isCarrier(i)));
    fill(box, none ? h('div', { class: 'note', style: 'margin:.7rem' }, pic('info', 20), h('div', {}, 'You have not marked any oils yet. ', h('button', { class: 'link', onclick: () => openShelf('have', 'Essential Oil') }, 'Tick the ones you own'), ' and your recipes sort themselves here. A dried herb does not count as its oil.'))
      : best.length ? h('div', { class: 'note', style: 'margin:.7rem' }, pic('shelf', 22), h('div', {}, 'Worth getting next: ', best.map(([i, n], k) => [k ? ', ' : '', h('button', { class: 'link', onclick: () => openEntry('ingredients', i) }, i.title), ` (${plural(n, 'more oil')})`]), '.')) : null,
      [['Ready to make', all.filter(r => r.worst === 0)], ['Ready with a substitute', all.filter(r => r.worst === 1)], ['Missing one thing', miss1], ['Missing more', all.filter(r => r.worst === 2 && r.miss.length > 1)]].filter(g => g[1].length).map(([t, rows]) => [h('div', { class: 'group' }, `${t} (${rows.length})`), rows.map(r => h('button', { class: 'row', onclick: () => openEntry('oils', r.x) }, pic('oil', 28), h('div', {}, h('b', {}, nameOf('oils', r.x)), h('small', { style: 'white-space:normal' }, say(r)))))]),
      h('p', { class: 'pad', style: 'color:var(--dim)' }, 'If you use a substitute, check its drops in the mixer, because some oils have lower skin limits than others.'));
  });
}

const MIX_SIZES = ['10 ml', '1 tablespoon', '2 tablespoons', '4 tablespoons'], mixing = { kind: 'Protection', carrier: 'Olive oil', size: '2 tablespoons', drops: {}, other: [], from: '' };
/** Puts a recipe into the mixer's terms, or gives null when it cannot be read that way. */
function mixFrom(x) {
  const size = MIX_SIZES.find(s => (x.base || '').toLowerCase().startsWith(s)), carrier = ['Olive oil', ...CARRIERS.map(c => c[0])].find(c => (x.base || '').toLowerCase().endsWith(c.toLowerCase())), rest = oilLines({ ingredients: x.ingredients }), drops = {}, other = [];
  for (const l of rest) { const d = dropOf(l), o = d && ESSENTIALS.find(e => e.name.toLowerCase() === d.name.toLowerCase()); if (d && !o) return null; if (o) drops[o.name] = (drops[o.name] || 0) + d.n; else other.push(l); }
  return size && carrier && Object.keys(drops).length ? { kind: x.kind, carrier, size, drops, other, from: nameOf('oils', x) } : null;
}
const blendNow = () => ({ base: `${mixing.size} ${mixing.carrier.toLowerCase()}`, ingredients: [...Object.entries(mixing.drops).filter(d => d[1]).map(([k, n]) => `${k}, ${plural(n, 'drop')}`), ...mixing.other].join('\n') });
function oilMixer() {
  const top = h('div', { class: 'mixtop' }), box = h('div', { class: 'scroll' });
  const head = () => {
    const any = Object.values(mixing.drops).some(Boolean);
    fill(top, any ? strengthBox(blendNow()) : h('div', { style: 'color:var(--dim)' }, 'Tap + to add drops. The strength and any skin warnings show here.'),
      h('div', { class: 'btns' }, h('button', { class: 'btn main', disabled: !any, onclick: save }, 'Save as my blend'), h('button', { class: 'btn', disabled: !any, onclick: () => { Object.assign(mixing, { drops: {}, other: [], from: '' }); all(); } }, 'Start over')));
  };
  const save = () => openEntry('oils', Store.add('oils', { title: '', kind: mixing.kind, purpose: '', ...blendNow(), steps: 'Start with a clean, dry bottle.\nAdd the drops, then the oil.\nClose it, roll it between your hands and say what it is for.\nWrite the name and date on it.', use: '', safety: '', notes: mixing.from ? `Based on ${mixing.from}.` : '', attach: [] }), true);
  const row = o => {
    const item = Store.live('ingredients').find(i => (i.title || '').toLowerCase() === o.name.toLowerCase() + ' essential oil'), n = h('b', { class: 'n' }, String(mixing.drops[o.name] || 0)), el = h('div', { class: 'row mixrow' + (mixing.drops[o.name] ? ' on' : '') });
    const bump = by => { mixing.drops[o.name] = Math.max(0, (mixing.drops[o.name] || 0) + by); n.textContent = mixing.drops[o.name]; el.classList.toggle('on', !!mixing.drops[o.name]); head(); };
    return fill(el, item ? rowPic(item, TYPES.ingredients) : pic('oil', 32), h('div', {}, h('b', {}, o.name, item && item.star && h('span', { class: 'have' }, ' ✓ have it')), h('small', {}, o.uses)), h('span', { class: 'steps' }, h('button', { class: 'btn', 'aria-label': `Less ${o.name}`, onclick: () => bump(-1) }, '−'), n, h('button', { class: 'btn', 'aria-label': `More ${o.name}`, onclick: () => bump(1) }, '+'))), el;
  };
  const all = () => {
    head(); const own = o => Store.live('ingredients').some(i => i.star && (i.title || '').toLowerCase() === o.name.toLowerCase() + ' essential oil'), good = ESSENTIALS.filter(o => o.kinds.includes(mixing.kind)).sort((a, b) => own(b) - own(a)), inIt = ESSENTIALS.filter(o => mixing.drops[o.name] && !good.includes(o));
    const pick = (label, list, k) => h('label', { class: 'f' }, h('b', {}, label), combo(list, mixing[k], v => { mixing[k] = v; all(); }, label));
    fill(box, h('div', { class: 'pad cols' }, pick('What it is for', OIL_KINDS, 'kind'), pick('Oil to start with', ['Olive oil', ...CARRIERS.map(c => c[0])], 'carrier'), pick('How much', MIX_SIZES, 'size')),
      mixing.other.length ? h('p', { class: 'pad' }, 'Also in it: ' + mixing.other.join(', ')) : null, inIt.length ? [h('div', { class: 'group' }, 'Also in your blend'), inIt.map(row)] : null,
      good.length ? [h('div', { class: 'group' }, `Good for ${mixing.kind.toLowerCase()}`), good.map(row)] : null, h('div', { class: 'group' }, good.length ? 'Everything else' : 'Essential oils'), ESSENTIALS.filter(o => !good.includes(o) && !inIt.includes(o)).sort((a, b) => a.name.localeCompare(b.name)).map(row));
  };
  all(); return Object.assign(h('div', { class: 'pane' }, top, box), { redraw: () => { const y = box.scrollTop; all(); box.scrollTop = y; } });
}
function oilGuide() {
  return h('div', { class: 'scroll page pad' }, h('div', { class: 'note' }, pic('warn', 22), h('div', {}, 'Essential oils are strong. Always mix them into a carrier oil, never swallow them, and keep them away from pets, children and flames.')),
    OIL_GUIDE.map(([t, text]) => [h('h2', {}, t), h('ul', {}, text.split(';').map(l => h('li', {}, l)))]), h('h2', {}, 'Essential oils and their limits on skin'),
    h('table', { class: 'limits' }, h('tr', {}, ['Oil', 'Most on skin', 'In 2 tablespoons'].map(t => h('th', {}, t))), [...ESSENTIALS].sort((a, b) => a.name.localeCompare(b.name)).map(o => h('tr', {}, h('td', {}, o.name), h('td', {}, o.max ? o.max + '%' : 'No special limit'), h('td', {}, o.max && o.max < 3 ? plural(Math.floor(o.max * 6 + 1e-9), 'drop') : '12 drops in all')))));
}
