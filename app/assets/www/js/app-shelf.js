// My Supplies: what the person owns, and which spells that lets them do.

/** Splits an ingredient line into choices ("rose or jasmine"), each made of parts ("salt and water"). */
function choicesIn(line) {
  const whole = ingredientFor(line);
  if (whole && / (and|or) /i.test(whole.title)) return [[line]];
  const alts = line.split(/,?\s+or\s+/i), tail = alts[alts.length - 1].split(',')[0].trim().split(/\s+/);
  // "Blue or white candle" means a blue candle or a white candle.
  return alts.map((a, i) => i < alts.length - 1 && tail.length > 1 && !/\s/.test(a.trim()) ? a + ' ' + tail[tail.length - 1] : a).map(a => a.split(/\s+and\s+/i));
}
const swapsFor = x => (x.swap || '').split(/[,\n]/).map(s => s.trim()).filter(Boolean).map(ingredientFor).filter(i => i && i !== x);
/** state 0: have it, or it is an everyday thing. 1: have a substitute. 2: missing. */
function needOf(line) {
  const part = p => { const item = ingredientFor(p); if (!item) return { state: 0 }; if (item.star) return { state: 0, item }; const use = swapsFor(item).find(i => i.star); return { state: use ? 1 : 2, item, use }; };
  return choicesIn(line).map(parts => parts.map(part).reduce((a, b) => b.state > a.state || (b.state === a.state && !a.item) ? b : a)).reduce((a, b) => b.state < a.state || (b.state === a.state && !a.item && b.item) ? b : a);
}
function spellState(s) {
  const needs = (s.ingredients || '').split('\n').map(l => l.trim()).filter(Boolean).map(needOf);
  return { worst: Math.max(0, ...needs.map(n => n.state)), miss: [...new Set(needs.filter(n => n.state === 2).map(n => n.item))], swaps: needs.filter(n => n.state === 1) };
}
const shelfInUse = () => Store.data.ingredients.some(i => i.star && !i.deleted);
/** The small remark after an ingredient on a spell's page. Silent until something has been marked as owned. */
function needNote(line) {
  if (!shelfInUse()) return null;
  const n = needOf(line);
  if (!n.item) return null;
  return n.state === 0 ? h('span', { class: 'have' }, ' ✓ have it') : n.state === 1 ? h('span', { class: 'swap' }, ` use ${n.use.title}`) : h('span', { class: 'miss' }, ' missing');
}

function openShelf(tab, show) {
  WM.open({ id: 'shelf', title: 'My Supplies', icon: 'shelf', w: 42, h: 46, again: w => { if (show) w.kind(show); if (tab) w.tabs.show(tab); }, build: win => {
    let q = '', kind = show || 'All', drawNow = () => {}; win.kind = k => { kind = k; q = ''; };
    const have = () => {
      const box = h('div', { class: 'scroll' }), count = h('div', { class: 'status' });
      const draw = () => {
        const all = Store.live('ingredients').filter(x => x.title), hit = all.filter(x => (kind === 'All' || (kind === 'Mine' ? x.star : x.kind === kind)) && x.title.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => a.title.localeCompare(b.title));
        fill(box, hit.length ? hit.map(x => h('label', { class: 'row' }, rowPic(x, TYPES.ingredients), h('div', {}, h('b', {}, x.title), h('small', {}, x.uses)), h('input', { type: 'checkbox', checked: !!x.star, 'aria-label': 'I have ' + x.title, onchange: e => { x.star = e.target.checked; Store.touch('ingredients', x); } }))) : empty('shelf', 'Nothing here. Try another word or kind.'));
        fill(count, h('span', {}, `You have ${all.filter(x => x.star).length} of ${all.length}`));
      };
      // Ticking a box only needs the count to change. Redrawing the list would make it jump.
      drawNow = () => fill(count, h('span', {}, `You have ${Store.live('ingredients').filter(x => x.star).length} of ${Store.live('ingredients').length}`));
      draw();
      return h('div', { class: 'pane' }, h('div', { class: 'bar' }, h('div', { style: 'flex:1;min-width:8rem' }, combo([['All', 'Everything'], ['Mine', 'What I have'], ...INGR_KINDS], kind, v => { kind = v; draw(); }, 'Show')), h('div', { class: 'grow' }, h('input', { placeholder: 'Search', value: q, 'aria-label': 'Search supplies', oninput: e => { q = e.target.value; draw(); } }))), box, count);
    };
    const can = () => {
      const box = h('div', { class: 'scroll' });
      drawNow = () => {
        const all = Store.live('spells').map(s => ({ s, ...spellState(s) })).sort((a, b) => nameOf('spells', a.s).localeCompare(nameOf('spells', b.s)));
        const g = [['Ready to cast', all.filter(r => r.worst === 0)], ['Ready with a substitute', all.filter(r => r.worst === 1)], ['Missing one thing', all.filter(r => r.worst === 2 && r.miss.length === 1)], ['Missing more', all.filter(r => r.worst === 2 && r.miss.length > 1)]];
        const unlock = new Map(); for (const r of g[2][1]) unlock.set(r.miss[0], (unlock.get(r.miss[0]) || 0) + 1);
        const best = [...unlock].sort((a, b) => b[1] - a[1]).slice(0, 3);
        const say = r => r.worst === 2 ? 'Missing: ' + r.miss.map(i => i.title).join(', ') : r.swaps.length ? r.swaps.map(n => `${n.use.title} instead of ${n.item.title}`).join(', ') : r.s.purpose;
        fill(box,
          !shelfInUse() ? h('div', { class: 'note', style: 'margin:.7rem' }, pic('info', 20), h('div', {}, 'You have not marked anything yet. Tick what you own on the first tab, and your spells sort themselves here.'))
            : best.length ? h('div', { class: 'note', style: 'margin:.7rem' }, pic('shelf', 22), h('div', {}, 'Worth getting next: ', best.map(([i, n], k) => [k ? ', ' : '', h('button', { class: 'link', onclick: () => openEntry('ingredients', i) }, i.title), ` (${plural(n, 'more spell')})`]), '.')) : null,
          g.filter(x => x[1].length).map(([t, rows]) => [h('div', { class: 'group' }, `${t} (${rows.length})`), rows.map(r => h('button', { class: 'row', onclick: () => openEntry('spells', r.s) }, pic('spellbook', 28), h('div', {}, h('b', {}, nameOf('spells', r.s)), h('small', { style: 'white-space:normal' }, say(r)))))]),
          h('p', { style: 'color:var(--dim);padding:.8rem' }, 'Everyday things, such as a bowl, paper or a bell, are not counted.'));
      };
      drawNow();
      return box;
    };
    win.tabs = tabs([['have', 'What I have', have], ['can', 'Spells I can do', can]], tab);
    const f = () => drawNow();
    Store.listeners.add(f); win.cleanups.push(() => Store.listeners.delete(f));
    return win.tabs;
  } });
}
