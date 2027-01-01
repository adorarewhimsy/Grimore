// Spells, ingredients and journal entries share one library window, one reading page and one form.

const MOODS = ['', 'Calm', 'Happy', 'Hopeful', 'Inspired', 'Grateful', 'Powerful', 'Tired', 'Anxious', 'Sad', 'Angry', 'Uncertain'];
const INGR_FIELDS = [['title', 'Name'], ['kind', 'Kind', INGR_KINDS], ['element', 'Element', ['', 'Earth', 'Air', 'Fire', 'Water', 'Spirit', 'All']], ['planet', 'Planet', ['', 'Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Earth']], ['uses', 'Magical uses', 'area'], ['how', 'How to use it', 'area'], ['swap', 'Substitutes, separated by commas', 'area'], ['safety', 'Care and safety', 'area'], ['notes', 'Notes', 'area']];
const READY = 'I can cast now';
const SIDES = ['', 'Mother\'s side', 'Father\'s side', 'Both sides'], CULTURES = ['Any family', 'Italian', 'French', 'Our family', 'Other'];
const TYPES = {
  spells: {
    one: 'Spell', title: 'Spellbook', icon: 'spellbook', cat: 'category', cats: SPELL_CATS, name: 'title', untitled: 'Untitled spell',
    sub: x => x.purpose || x.category, iconOf: () => 'spellbook', star: 'Favorites',
    fields: [['title', 'Name'], ['category', 'Category', SPELL_CATS], ['purpose', 'What it is for', 'area'], ['moon', 'Best time or moon phase'], ['ingredients', 'Ingredients, one per line', 'area'], ['steps', 'Steps, one per line', 'area'], ['words', 'Words to say', 'area'], ['notes', 'Notes', 'area']],
  },
  ingredients: {
    one: 'Ingredient', title: 'Ingredients', icon: 'ingredients', cat: 'kind', cats: INGR_KINDS.filter(k => k !== 'Crystal'), only: x => x.kind !== 'Crystal', name: 'title', untitled: 'Untitled ingredient',
    sub: x => x.uses, iconOf: x => KIND_ICON[x.kind] || 'ingredients', star: 'On my shelf',
    fields: INGR_FIELDS,
  },
  // Crystals are kept in the same saved list as ingredients, so spells and backups treat them alike. They only have their own window.
  crystals: {
    of: 'ingredients', only: x => x.kind === 'Crystal', one: 'Crystal', title: 'Crystals', icon: 'crystal', cat: 'element', cats: ['Earth', 'Air', 'Fire', 'Water', 'Spirit'], name: 'title', untitled: 'Untitled crystal',
    sub: x => x.uses, iconOf: x => KIND_ICON[x.kind] || 'crystal', star: 'On my shelf', fields: INGR_FIELDS,
  },
  paths: {
    one: 'Page', title: 'Deities and Paths', icon: 'temple', cat: 'path', cats: PATHS, name: 'title', untitled: 'Untitled page',
    sub: x => x.known || x.kind, iconOf: x => BEING_ICON[x.kind] || 'temple', star: 'My practice',
    fields: [['title', 'Name'], ['path', 'Path', PATHS], ['kind', 'Kind', BEING_KINDS], ['known', 'Known for', 'area'], ['about', 'About', 'area'], ['symbols', 'Symbols', 'area'], ['honor', 'Ways to honor', 'area'], ['days', 'Days and times', 'area'], ['words', 'Words to say', 'area'], ['notes', 'Notes', 'area']],
  },
  // Profiles. The record with the id "me" only holds the person's own place on the family tree, so it is never listed.
  ancestors: {
    one: 'Ancestor', title: 'Ancestors', icon: 'ancestors', only: x => x.id !== 'me', name: 'title', untitled: 'Unnamed ancestor', photo: true, star: 'Favorite',
    sub: x => x.relation || x.kind, iconOf: x => x.kind === 'Pet' ? 'paw' : 'ancestors',
    fields: [['title', 'Name'], ['kind', 'Kind', ['Family', 'Pet']], ['side', 'Side of the family', SIDES], ['p1', 'First parent', 'parent'], ['p2', 'Second parent', 'parent'], ['partner', 'Partner', 'partner'], ['bornDay', 'Birthday', 'day'], ['diedDay', 'Day they died', 'day'], ['relation', 'Relationship to me'], ['born', 'Year born, or a guess'], ['died', 'Year they died'], ['place', 'Birthplace and where they lived'], ['story', 'Their story', 'area'], ['traits', 'What they passed down', 'area'], ['foods', 'Favorite foods', 'area'], ['offer', 'Offerings they like', 'area'], ['says', 'Things they used to say', 'area'], ['notes', 'Notes', 'area']],
  },
  altar: {
    one: 'Offering', title: 'Altar log', icon: 'candle', name: 'title', untitled: 'Offering', star: 'Favorite', sub: x => x.given || x.felt || '', iconOf: () => 'candle',
    fields: [['title', 'Title'], ['when', 'Date and time', 'when'], ['anc', 'For', 'person'], ['given', 'What I gave', 'area'], ['asked', 'What I said or asked for', 'area'], ['felt', 'What I felt or noticed', 'area'], ['later', 'What happened afterwards', 'area']],
  },
  oils: {
    one: 'Oil', title: 'Oils', icon: 'oil', cat: 'kind', cats: OIL_KINDS, name: 'title', untitled: 'Untitled oil', star: 'Favorites', sub: x => x.purpose, iconOf: () => 'oil',
    fields: [['title', 'Name'], ['kind', 'Purpose', OIL_KINDS], ['purpose', 'What it is for', 'area'], ['base', 'Oil to start with'], ['ingredients', 'What goes in, one per line', 'area'], ['moon', 'Best time to make it'], ['steps', 'How to make it, one step per line', 'area'], ['use', 'How to use it', 'area'], ['safety', 'Care and safety', 'area'], ['notes', 'Notes', 'area']],
  },
  customs: {
    one: 'Tradition', title: 'Traditions', icon: 'temple', cat: 'culture', cats: CULTURES, name: 'title', untitled: 'Untitled tradition', star: 'We keep this', sub: x => x.when || x.about, iconOf: () => 'temple',
    fields: [['title', 'Name'], ['culture', 'Tradition', CULTURES], ['when', 'When'], ['about', 'About', 'area'], ['old', 'What is old, and how we know', 'area'], ['newer', 'What is newer', 'area'], ['how', 'How to keep it at home', 'area'], ['respect', 'Good to know', 'area'], ['source', 'Where this comes from', 'area'], ['notes', 'How we do it', 'area']],
  },
  journal: {
    one: 'Journal entry', title: 'Journal', icon: 'journal', cat: 'kind', cats: ['Journal', 'Ritual', 'Dream', 'Divination', 'Gratitude', 'Lesson', 'Festival'], name: 'title', untitled: 'Untitled entry',
    sub: x => (x.body || '').replace(/\s+/g, ' ').slice(0, 90), iconOf: () => 'journal', star: 'Favorites',
    fields: [['title', 'Title'], ['when', 'Date and time', 'when'], ['kind', 'Kind', ['Journal', 'Ritual', 'Dream', 'Divination', 'Gratitude', 'Lesson', 'Festival']], ['mood', 'Mood', MOODS], ['body', 'What happened', 'area']],
  },
};
const BEING_ICON = { Path: 'temple', Goddess: 'deity', God: 'deity', Spirit: 'spirit', Angel: 'angel', Saint: 'saint', Scripture: 'spellbook', Prayer: 'candle', Practice: 'candle' };
/** The saved list behind a window, the entries a window shows, and the window an entry belongs to. */
const listOf = key => TYPES[key].of || key;
const rowsOf = key => Store.live(listOf(key)).filter(TYPES[key].only || (() => true));
const typeOf = (list, x) => list === 'ingredients' && x.kind === 'Crystal' ? 'crystals' : list;
const nameOf = (list, x) => x[TYPES[list] ? 'title' : 'name'] || (TYPES[list] ? TYPES[list].untitled : 'Untitled');

function newEntry(list, extra = {}) {
  const base = { spells: { category: 'Everyday' }, ingredients: { kind: 'Herb' }, journal: { kind: 'Journal', when: Date.now() }, crystals: { kind: 'Crystal' }, paths: { path: 'Other', kind: 'Other' }, ancestors: { kind: 'Family', side: '' }, altar: { when: Date.now(), anc: '' }, oils: { kind: 'Other' }, customs: { culture: 'Our family' } }[list];
  return { id: uid(), created: Date.now(), updated: Date.now(), attach: [], ...base, ...extra, isNew: true };
}

function openLibrary(list, filter) {
  const T = TYPES[list];
  WM.open({
    id: 'lib:' + list, title: T.title, icon: T.icon, w: 48, h: 44,
    again: w => filter && w.pick(filter),
    build: win => {
      let cat = filter || 'All', q = '';
      const box = h('div', { class: 'scroll' }), side = h('div', { class: 'tasks' }), status = h('div', { class: 'status' });
      const cats = () => ['All', T.star, ...(list === 'spells' ? [READY] : []), ...T.cats];
      const inCat = (x, c) => c === 'All' || (c === T.star ? x.star : c === READY ? spellState(x).worst < 2 : x[T.cat] === c);
      const sel = h('div', { class: 'narrow', style: 'flex:1;min-width:8rem' });
      const draw = () => {
        const all = rowsOf(list), words = q.toLowerCase().split(/\s+/).filter(Boolean);
        const hit = all.filter(x => inCat(x, cat) && words.every(w => T.fields.some(([k]) => String(x[k] || '').toLowerCase().includes(w))));
        if (list === 'journal') hit.sort((a, b) => b.when - a.when); else if (list === 'paths') hit.sort((a, b) => PATHS.indexOf(a.path) - PATHS.indexOf(b.path) || (b.kind === 'Path') - (a.kind === 'Path') || nameOf(list, a).localeCompare(nameOf(list, b))); else hit.sort((a, b) => nameOf(list, a).localeCompare(nameOf(list, b)));
        let last = '';
        fill(box, ...hit.flatMap(x => {
          const g = list === 'journal' ? fmtDate(x.when, { month: 'long', year: 'numeric' }) : x[T.cat], out = [];
          if ((list === 'journal' || list === 'paths') && g !== last) out.push(h('div', { class: 'group' }, last = g));
          out.push(h('button', { class: 'row', onclick: () => openEntry(listOf(list), x) }, rowPic(x, T),
            h('div', {}, h('b', {}, nameOf(list, x)), h('small', {}, list === 'journal' ? fmtDate(x.when, { weekday: 'short', day: 'numeric', month: 'short' }) + (T.sub(x) ? ', ' + T.sub(x) : '') : T.sub(x))),
            x.star && h('span', { class: 'side', 'aria-label': T.star }, '★')));
          return out;
        }));
        if (!hit.length) fill(box, all.length && (q || cat !== 'All')
          ? empty('search', q ? `Nothing here matches "${q}".` : `Nothing in ${cat} yet.`, h('button', { class: 'btn', onclick: () => { q = ''; find.value = ''; cat = 'All'; redraw(); } }, 'Show all'))
          : empty(T.icon, `Nothing in ${T.title} yet.`, h('button', { class: 'btn main', onclick: add }, 'Write the first one')));
        fill(status, h('span', {}, hit.length === all.length ? plural(all.length, list === 'journal' ? 'entry' : T.one.toLowerCase()) : `${hit.length} of ${all.length}`));
        fill(side, h('div', { class: 'box' }, h('h3', {}, T.cat === 'kind' ? 'Kinds' : 'Categories'), cats().map(c => h('button', { class: c === cat ? 'on' : '', onclick: () => { cat = c; redraw(); } }, c, h('span', {}, String(all.filter(x => inCat(x, c)).length))))));
      };
      const redraw = () => { fill(sel, combo(cats(), cat, v => { cat = v; redraw(); }, 'Show')); draw(); };
      const add = () => openEntry(listOf(list), newEntry(list, T.cats.includes(cat) ? { [T.cat]: cat } : {}), true);
      const find = h('input', { placeholder: 'Search', 'aria-label': 'Search ' + T.title, oninput: e => { q = e.target.value; draw(); } });
      win.pick = c => { cat = c; redraw(); };
      sel.append(combo(cats(), cat, v => { cat = v; redraw(); }, 'Show'));
      WM.watch(win, draw);
      return h('div', { class: 'pane' }, h('div', { class: 'bar' }, h('button', { class: 'tool', onclick: add }, pic(T.icon, 22), 'New'), sel, h('div', { class: 'grow' }, find)), h('div', { class: 'split' }, side, box), status);
    },
  });
}

/** Any ingredient line that names something in the ingredient list becomes a link to it. */
function ingredientFor(line) {
  const l = line.toLowerCase(), live = Store.live('ingredients').filter(i => (i.title || '').trim()), key = live.map(i => i.id + i.title).join('|');
  if (ingredientFor.key !== key) {
    ingredientFor.key = key;
    ingredientFor.index = live.sort((a, b) => b.title.length - a.title.length).map(i => [i.id, new RegExp(`(^|[^a-z])${i.title.trim().toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(s|[^a-z]|$)`)]);
  }
  // Drops are always an essential oil, which is not the same thing as the herb.
  const drop = dropOf(l), oil = drop && ingredientFor.index.find(([, re]) => re.test(drop.name + ' essential oil'));
  if (oil && / essential oil$/i.test(Store.get('ingredients', oil[0]).title.trim())) return Store.get('ingredients', oil[0]);
  const hit = ingredientFor.index.find(([, re]) => re.test(l));
  return hit && Store.get('ingredients', hit[0]);
}

function readPage(list, x, win) {
  const T = TYPES[typeOf(list, x)], sec = (t, v, el) => v && [h('h2', {}, t), el || h('div', { class: 'text' }, v)], lines = s => (s || '').split('\n').map(l => l.trim()).filter(Boolean);
  const out = [], chips = [];
  let head = '';
  if (list === 'spells') {
    head = x.purpose; chips.push(x.category, x.moon);
    out.push(
      sec('Ingredients', x.ingredients, h('ul', {}, lines(x.ingredients).map(l => { const i = ingredientFor(l); return h('li', {}, i ? h('button', { class: 'link', onclick: () => openEntry('ingredients', i) }, l) : l, needNote(l)); }))),
      sec('Steps', x.steps, h('ol', {}, lines(x.steps).map(l => h('li', {}, l)))),
      sec('Words', x.words, h('div', { class: 'words' }, x.words)),
      x.notes && [h('h2', {}, 'Notes'), h('div', { class: 'note' }, pic('info', 20), h('div', { class: 'text', style: 'font-size:1rem' }, x.notes))]);
  } else if (list === 'ingredients') {
    head = x.uses; chips.push(x.kind, x.element && 'Element: ' + x.element, x.planet && 'Planet: ' + x.planet);
    const used = x.title ? Store.live('spells').filter(s => lines(s.ingredients).some(l => ingredientFor(l) === x)) : [], oils = x.title ? Store.live('oils').filter(s => oilLines(s).some(l => ingredientFor(l) === x)) : [];
    out.push(sec('How to use it', x.how), x.swap && [h('h2', {}, 'If you do not have it, use'), h('ul', {}, x.swap.split(/[,\n]/).map(s => s.trim()).filter(Boolean).map(s => { const i = ingredientFor(s); return h('li', {}, i && i !== x ? h('button', { class: 'link', onclick: () => openEntry('ingredients', i) }, s) : s, i && i.star && h('span', { class: 'have' }, ' on your shelf')); }))], x.safety && [h('h2', {}, 'Care and safety'), h('div', { class: 'note' }, pic('warn', 20), h('div', {}, x.safety))], sec('Notes', x.notes),
      used.length > 0 && [h('h2', {}, 'Spells that use it'), h('ul', {}, used.map(s => h('li', {}, h('button', { class: 'link', onclick: () => openEntry('spells', s) }, nameOf('spells', s)))))],
      oils.length > 0 && [h('h2', {}, 'Oils that use it'), h('ul', {}, oils.map(s => h('li', {}, h('button', { class: 'link', onclick: () => openEntry('oils', s) }, nameOf('oils', s)))))]);
  } else if (list === 'paths') {
    head = x.known; chips.push(x.path, x.kind);
    out.push(sec('About', x.about), sec('Symbols', x.symbols), sec('Ways to honor', x.honor), sec('Days and times', x.days), sec('Words', x.words, h('div', { class: 'words' }, x.words)),
      x.notes && [h('h2', {}, 'Notes'), h('div', { class: 'note' }, pic('info', 20), h('div', { class: 'text', style: 'font-size:1rem' }, x.notes))]);
  } else if (list === 'ancestors') {
    head = [x.relation, lifespan(x)].filter(Boolean).join(', '); chips.push(x.kind === 'Pet' && 'Pet', x.side, x.place, x.bornDay && 'Birthday ' + sayDay(x.bornDay), x.diedDay && 'Died ' + sayDay(x.diedDay)); out.push(profilePage(x));
  } else if (list === 'altar') {
    const m = Moon.day(x.when), who = person(x.anc); head = fmtDate(x.when) + ', ' + fmtTime(x.when); chips.push(m.name, `Moon in ${SIGNS[m.sign][0]}`);
    out.push(h('h2', {}, 'For'), who ? h('button', { class: 'link', onclick: () => openEntry('ancestors', who) }, nameOf('ancestors', who)) : h('div', { class: 'text' }, 'All my ancestors'), sec('What I gave', x.given), sec('What I said or asked for', x.asked), sec('What I felt or noticed', x.felt), sec('What happened afterwards', x.later));
  } else if (list === 'oils') {
    head = x.purpose; chips.push(x.kind, x.moon); out.push(oilPage(x));
  } else if (list === 'customs') {
    head = x.when; chips.push(x.culture);
    out.push(x.about && h('div', { class: 'text' }, x.about), x.old && [h('h2', {}, 'History'), h('div', { class: 'era old' }, h('b', {}, 'Old'), x.old)], x.newer && h('div', { class: 'era new' }, h('b', {}, 'Newer'), x.newer), sec('How to keep it at home', x.how), x.respect && [h('h2', {}, 'Good to know'), h('div', { class: 'note' }, pic('info', 20), h('div', {}, x.respect))], sec('How we do it', x.notes), sec('Where this comes from', x.source));
  } else {
    const m = Moon.day(x.when);
    head = fmtDate(x.when) + ', ' + fmtTime(x.when); chips.push(x.kind, x.mood, m.name, `Moon in ${SIGNS[m.sign][0]}`);
    const who = person(x.anc); if (who) out.push(h('p', {}, 'For ', h('button', { class: 'link', onclick: () => openEntry('ancestors', who) }, nameOf('ancestors', who))));
    out.push(x.body ? h('div', { class: 'text' }, x.body) : h('p', { style: 'color:var(--dim)' }, 'Nothing written yet. Tap Edit to begin.'));
    const fest = x.fest && festivalBy(x.fest);
    if (fest) out.push(h('h2', {}, 'Festival'), h('button', { class: 'link', onclick: () => openFestival(fest, 'notes') }, fest.title));
    const s = x.spell && Store.get('spells', x.spell);
    if (s && !s.deleted) out.push(h('h2', {}, 'Spell'), h('button', { class: 'link', onclick: () => openEntry('spells', s) }, nameOf('spells', s)));
  }
  if ((x.attach || []).some(a => attached(a))) out.push(h('h2', {}, 'Attached'), attachGrid(x, null));
  if (list === 'spells') {
    const casts = Store.live('journal').filter(j => j.spell === x.id).sort((a, b) => b.when - a.when);
    if (casts.length) out.push(h('h2', {}, `Cast ${casts.length === 1 ? 'once' : casts.length + ' times'}`), h('ul', {}, casts.map(j => h('li', {}, h('button', { class: 'link', onclick: () => openEntry('journal', j) }, fmtDate(j.when))))));
  }
  return h('div', { class: 'scroll page' }, h('div', { class: 'head' }, bigPic(x, T), h('div', { style: 'min-width:0' }, h('h1', {}, nameOf(list, x)), head && h('p', {}, head), h('div', { class: 'chips' }, chips.filter(Boolean).map(c => h('span', { class: 'chip' }, c))))), h('div', { class: 'pad' }, out));
}

const localStamp = t => { const d = new Date(t - new Date(t).getTimezoneOffset() * 60000); return d.toISOString().slice(0, 16); };
function editPage(list, x, win, changed) {
  const T = TYPES[typeOf(list, x)];
  const field = ([k, label, kind]) => {
    const set = v => { x[k] = v; changed(); };
    if (kind === 'day') return dayField(x, k, label, set);
    if (kind === 'person') return personField(x, k, label, set, 'All my ancestors');
    if (kind === 'parent' || kind === 'partner') return x.kind === 'Pet' ? null : personField(x, k, label, set, 'Not chosen', [x.id, ...(kind === 'parent' ? belowOf(x.id) : [])]);
    const input = Array.isArray(kind) ? combo(kind.includes(x[k] || '') ? kind : [...kind, x[k]], x[k] || '', set, label)
      : kind === 'area' ? growing({ value: x[k] || '', oninput: e => set(e.target.value), rows: k === 'body' ? 9 : 2 })
      : kind === 'when' ? h('input', { type: 'datetime-local', value: localStamp(x[k]), onchange: e => { const t = +new Date(e.target.value); if (t) set(t); } })
      : h('input', { value: x[k] || '', oninput: e => set(e.target.value) });
    return h('label', { class: 'f' }, h('b', {}, label), input);
  };
  const small = f => Array.isArray(f[2]) || ['when', 'day', 'person', 'parent', 'partner'].includes(f[2]) || (list === 'ancestors' && ['relation', 'born', 'died', 'place'].includes(f[0]));
  const fields = T.fields.slice(1);
  const grid = h('div');
  const drawGrid = () => fill(grid, attachGrid(x, () => { changed(); drawGrid(); }));
  drawGrid();
  return h('div', { class: 'scroll pad' }, field(T.fields[0]), h('div', { class: 'cols' }, fields.filter(small).map(field)), fields.filter(f => !small(f)).map(field),
    h('fieldset', {}, h('legend', {}, 'Attached'), (list === 'ingredients' || list === 'paths' || T.photo) && h('p', { style: 'color:var(--dim);margin-bottom:.5rem' }, 'The first photo you attach becomes the picture on this page.'), grid, h('button', { class: 'btn', onclick: e => attachMenu(x, under(e), () => { changed(); drawGrid(); }) }, 'Attach something')));
}

function openEntry(list, x, editing) {
  const T = TYPES[typeOf(list, x)], filled = () => T.fields.some(([k, , kind]) => !Array.isArray(kind) && !['when', 'person'].includes(kind) && x[k]) || (x.attach || []).length;
  WM.open({
    id: list + ':' + x.id, title: nameOf(list, x), icon: T.iconOf(x), w: 40, h: 46,
    build: win => {
      const root = h('div', { class: 'pane' });
      const saved = h('span', {}, x.isNew ? 'Not saved yet' : 'Saved');
      const changed = () => {
        if (x.isNew) { if (!filled()) return; delete x.isNew; Store.data[list].push(x); }
        x.updated = Date.now(); Store.save(list); if (list === 'ancestors') shareAlmanac(); WM.rename(win, nameOf(list, x)); saved.textContent = 'Saved on this phone';
      };
      const draw = () => {
        if (x.deleted) { WM.closeId(win.id); return; }
        const old = root.querySelector('.scroll'), top = old ? old.scrollTop : 0;
        const starBtn = h('button', { class: 'tool' + (x.star ? ' on' : ''), onclick: () => { x.star = !x.star; changed(); draw(); Store.changed(); } }, x.star ? '★' : '☆', list === 'ingredients' ? (x.star ? 'I have it' : 'Mark as mine') : 'Favorite');
        fill(root, h('div', { class: 'bar' },
          h('button', { class: 'tool', onclick: () => { editing = !editing; if (!editing) Store.changed(); draw(); } }, pic(editing ? 'search' : 'journal', 20), editing ? 'Read' : 'Edit'), starBtn,
          list === 'spells' && !x.isNew && h('button', { class: 'tool', onclick: () => { const j = Store.add('journal', { kind: 'Ritual', when: Date.now(), title: 'Cast: ' + nameOf(list, x), body: '', attach: [], spell: x.id }); openEntry('journal', j, true); } }, pic('candle', 20), 'Cast it'),
          h('span', { style: 'flex:1' }),
          !x.isNew && h('button', { class: 'tool', 'aria-label': 'Move to Recycle Bin', onclick: () => { Store.trash(list, x); if (list === 'ancestors') shareAlmanac(); balloonBin(nameOf(list, x), () => { Store.restore(list, x); if (list === 'ancestors') shareAlmanac(); }); } }, pic('bin', 22))),
          editing ? editPage(list, x, win, changed) : readPage(list, x, win),
          editing ? h('div', { class: 'status' }, saved) : '');
        root.querySelector('.scroll').scrollTop = draw.was === editing ? top : 0; draw.was = editing;
        if (editing && x.isNew) setTimeout(() => { const i = root.querySelector('input'); if (i) i.focus(); }, 80);
      };
      win.back = () => { if (editing && !x.isNew) { editing = false; draw(); Store.changed(); return true; } };
      win.onclose = () => { Store.changed(); };
      // While reading, keep up with edits made in other windows.
      const watcher = () => { if (x.deleted || !editing) draw(); };
      Store.listeners.add(watcher); win.cleanups.push(() => Store.listeners.delete(watcher));
      draw();
      return root;
    },
  });
}
function balloonBin(name, undo) { document.querySelectorAll('.balloon').forEach(b => b.remove()); balloon('Moved to the Recycle Bin', `"${name}" can be restored from there. Tap here to undo.`, undo, 'bin'); }

// ---- Pictures of ingredients. The person's own photo comes first, then the one that came with the app. ----
const PICS = new Set(SEED_INGR.map(r => r[0].toLowerCase()));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function picOf(x, T) {
  const own = (x.attach || []).map(a => a.t === 'photos' && attached(a)).find(Boolean);
  if (own) return { src: media(own.files[1]), own };
  const name = (x.title || '').trim().toLowerCase(), eo = / essential oil$/.test(name) && ESSENTIALS.find(o => o.name.toLowerCase() === name.slice(0, -14)), t = eo ? eo.plant.toLowerCase() : name;
  return T.fields === INGR_FIELDS && PICS.has(t) ? { src: `pics/${slug(t)}.webp`, of: t } : null;
}
function rowPic(x, T) { const p = T.fields === INGR_FIELDS || T === TYPES.paths || T.photo ? picOf(x, T) : null; return p ? h('img', { class: 'rpic', src: p.src, alt: '', loading: 'lazy' }) : pic(T.iconOf(x), 32); }
function bigPic(x, T) {
  const p = T.fields === INGR_FIELDS || T === TYPES.paths || T.photo ? picOf(x, T) : null;
  return p ? h('button', { class: 'bpic', 'aria-label': 'See the picture larger', onclick: () => p.own ? openPhoto(p.own) : showPic(x, p) }, h('img', { src: p.src, alt: '' })) : pic(T.iconOf(x), 48);
}
function showPic(x, p) {
  const c = PIC_CREDITS.find(r => r[0].toLowerCase() === p.of);
  dialog({ title: x.title, width: 27, body: h('div', {}, h('img', { src: p.src, alt: x.title, style: 'width:100%;display:block' }), h('p', { style: 'color:var(--dim);margin-top:.6rem;font-size:.9rem' }, c ? `${c[1]}. Photo: ${c[2]}, ${c[3]}, cropped.${x.kind === 'Herb' ? ' Do not use this picture to identify wild plants.' : ''}` : 'Drawn for Grimore.')) });
}

// ---- Attachments ----
const ATTACH = { photos: ['Photo', 'pictures'], drawings: ['Drawing', 'paint'], sigils: ['Sigil', 'sigil'], voice: ['Voice note', 'voice'] };
const attached = a => { const x = Store.get(a.t, a.id); return x && !x.deleted ? x : null; };
function artOf(list, x) {
  if (list === 'photos' || list === 'drawings') return h('img', { src: media(x.files[1]) + '?' + x.updated, alt: x.name || '', loading: 'lazy' });
  if (list === 'sigils') return h('div', { class: 'art', html: Sigil.svg(Sigil.build(x.spec).strokes, 90, .05) });
  return h('div', { class: 'art' }, pic('voice', 48));
}
const openMedia = (list, x) => ({ photos: () => openPhoto(x), drawings: () => openPaint(x), sigils: () => openSigil(x), voice: () => openVoice(x) })[list]();
function attachGrid(x, onremove) {
  const live = (x.attach || []).filter(attached);
  if (!live.length) return h('div');
  return h('div', { class: 'grid', style: 'padding:0 0 .7rem' }, live.map(a => { const m = attached(a); return h('div', { class: 'thumb', role: 'button', onclick: () => openMedia(a.t, m) }, artOf(a.t, m), h('span', {}, m.name || ATTACH[a.t][0]),
    onremove && h('button', { class: 'rm', 'aria-label': 'Detach', onclick: e => { e.stopPropagation(); x.attach = x.attach.filter(b => b !== a); onremove(); } }, '✕')); }));
}
function attachMenu(x, at, done) {
  const put = (t, items) => { for (const i of items) if (!x.attach.some(a => a.id === i.id)) x.attach.push({ t, id: i.id }); if (items.length) done(); };
  x.attach = x.attach || [];
  menu([
    { icon: 'pictures', label: 'Photo from gallery', do: () => addPhotos(false).then(p => put('photos', p)) },
    { icon: 'pictures', label: 'Take a photo', do: () => addPhotos(true).then(p => put('photos', p)) },
    { icon: 'paint', label: 'New drawing', do: () => openPaint(null, { onsave: d => put('drawings', [d]) }) },
    { icon: 'voice', label: 'Record a voice note', do: () => { Rec.give = v => put('voice', [v]); openVoice(); } },
    { icon: 'folder', label: 'Something already in Grimore', do: () => pickSaved().then(p => p && put(p.t, [p.x])) },
  ], ...at);
}
function pickSaved() {
  return dialog({ title: 'Choose something to attach', width: 30, body: choose => {
    const sections = Object.entries(ATTACH).map(([t, [label]]) => [t, label, Store.live(t).sort((a, b) => b.created - a.created)]).filter(s => s[2].length);
    return sections.length ? h('div', {}, sections.map(([t, label, items]) => h('fieldset', {}, h('legend', {}, label + 's'), h('div', { class: 'grid', style: 'padding:0' }, items.map(x => h('button', { class: 'thumb', onclick: () => choose({ t, x }) }, artOf(t, x), h('span', {}, x.name || label)))))))
      : empty('folder', 'You have no photos, drawings, sigils or voice notes yet.');
  } });
}

// ---- Search everything ----
function openSearch() {
  WM.open({ id: 'search', title: 'Search', icon: 'search', w: 34, h: 40, build: win => {
    const box = h('div', { class: 'scroll' });
    const input = h('input', { placeholder: 'A word from anything you saved', 'aria-label': 'Search everything', oninput: () => draw() });
    const draw = () => {
      const q = input.value.trim().toLowerCase();
      if (q.length < 2) { fill(box, empty('search', 'Search your spells, ingredients, crystals, deities, festivals, journal, ancestors, oils, traditions, tarot and oracle diaries, decks, tarot cards, photos, drawings and voice notes.')); return; }
      const out = [], add = (label, rows) => rows.length && out.push(h('div', { class: 'group' }, `${label} (${rows.length})`), ...rows.slice(0, 30));
      const row = (ic, name, sub, run) => h('button', { class: 'row', onclick: run }, typeof ic === 'string' ? pic(ic, 28) : ic, h('div', {}, h('b', {}, name), sub && h('small', {}, sub)));
      for (const [l, T] of Object.entries(TYPES)) add(T.title, rowsOf(l).filter(x => T.fields.some(([k]) => String(x[k] || '').toLowerCase().includes(q))).map(x => row(rowPic(x, T), nameOf(l, x), T.sub(x), () => openEntry(listOf(l), x))));
      add('Festivals', FESTIVALS.filter(f => Object.values(f).join(' ').toLowerCase().includes(q)).map(f => row(festPic(f, 30), f.title, f.also, () => openFestival(f))));
      add('Tarot cards', TAROT.filter(c => [c.name, c.keys, c.up, c.rev, Store.tarot[c.id]].join(' ').toLowerCase().includes(q)).map(c => row('tarot', c.name, c.keys, () => openCard(c))));
      add('My decks', Store.live('decks').flatMap(d => [...([d.name, d.notes].join(' ').toLowerCase().includes(q) ? [row(KINDS[d.kind][1], d.name, 'Deck', () => openDeck(d))] : []), ...d.cards.filter(c => [c.name, c.up, c.rev].join(' ').toLowerCase().includes(q)).map(c => row(KINDS[d.kind][1], cardInfo(c, d).name, d.name, () => openCard(c, false, d)))]));
      add('Card diaries', Store.live('readings').filter(r => readingText(r).includes(q)).map(r => row(KINDS[kindOf(r)][1], readingTitle(r), fmtDate(readingWhen(r)), () => openReading(r))));
      for (const [l, [label, ic]] of Object.entries(ATTACH)) add(label + 's', Store.live(l).filter(x => [x.name, x.notes, x.spec && x.spec.text].join(' ').toLowerCase().includes(q)).map(x => row(ic, x.name || label, fmtDate(x.created), () => openMedia(l, x))));
      fill(box, ...(out.length ? out : [empty('search', `Nothing matches "${input.value.trim()}".`)]));
    };
    draw(); setTimeout(() => input.focus(), 80);
    return h('div', { class: 'pane' }, h('div', { class: 'bar' }, input), box);
  } });
}

// ---- Recycle Bin ----
function openBin() {
  WM.open({ id: 'bin', title: 'Recycle Bin', icon: 'bin', w: 32, h: 36, build: win => {
    const box = h('div', { class: 'scroll' }), clear = h('button', { class: 'tool', onclick: async () => {
      const n = gone().length;
      if (await msgBox({ title: 'Empty Recycle Bin', icon: 'warn', text: `Delete ${plural(n, 'item')} for good? This cannot be undone.`, buttons: [['Delete', true, true], ['Cancel', null]] })) gone().forEach(([l, x]) => Store.destroy(l, x));
    } }, pic('bin', 22), 'Empty Recycle Bin');
    const gone = () => LISTS.flatMap(l => Store.data[l].filter(x => x.deleted).map(x => [l, x])).sort((a, b) => b[1].deleted - a[1].deleted);
    const label = { ...Object.fromEntries(Object.entries(TYPES).map(([k, t]) => [k, [t.one, t.icon]])), ...ATTACH, readings: ['Diary entry', 'tarot'], decks: ['Deck', 'tarot'], layouts: ['Spread', 'tarot'] };
    WM.watch(win, () => {
      const all = gone(); clear.disabled = !all.length;
      fill(box, ...(all.length ? all.map(([l, x]) => h('div', { class: 'row' }, pic(label[l][1], 28), h('div', {}, h('b', {}, l === 'readings' ? readingTitle(x) : l === 'decks' || l === 'layouts' ? x.name : nameOf(l, x)), h('small', {}, `${label[l][0]}, deleted ${fmtDate(x.deleted, { day: 'numeric', month: 'short' })}`)), h('button', { class: 'btn', onclick: () => Store.restore(l, x) }, 'Restore'))) : [empty('bin', 'The Recycle Bin is empty. Things you delete wait here until you empty it.')]));
    });
    return h('div', { class: 'pane' }, h('div', { class: 'bar' }, clear), box);
  } });
}
