// Starts the app.
// How many starter entries older versions came with: version 1.0 is step 1, 1.1 is step 2, and 1.2 is step 3.
const CAME_WITH = { 1: { ingredients: 62, spells: 27 }, 2: { ingredients: 146, spells: 27 }, 3: { ingredients: 146, spells: 60, paths: 104 }, 4: { ingredients: 146, spells: 110, paths: 104 }, 5: { ingredients: 146, spells: 125, paths: 104, oils: 8, customs: 28 } }, SEED_STEP = 6;
SEED_SPELLS.push(...WHEEL_SPELLS.trim().split('\n').map(l => { const [title, purpose, moon, things, steps, words, notes] = l.split('|'); return [title, 'Festivals', purpose, moon, things.replaceAll(';', '\n'), steps.replaceAll(';', '\n'), words.replaceAll(' / ', '\n'), notes]; }));
const splitRows = t => t.trim().split('\n').map(l => l.split('|')), many = s => s.replaceAll(';', '\n');
SEED_SPELLS.push(...splitRows(ANCESTOR_SPELLS).map(([title, purpose, moon, things, steps, words, notes]) => [title, 'Ancestors', purpose, moon, many(things), many(steps), words.replaceAll(' / ', '\n'), notes]));
const STARTERS = {
  oils: ['o', [...splitRows(ANCESTOR_OILS), ...OIL_RECIPES.trim().split('\n').map(recipeRow)], ([title, kind, purpose, base, ingredients, steps, use, safety, notes, moon]) => ({ title, kind, purpose, base, ingredients: many(ingredients), moon: moon || '', steps: many(steps), use, safety, notes })],
  customs: ['c', splitRows(ANCESTOR_CUSTOMS), ([title, culture, when, about, old, newer, how, respect, source]) => ({ title, culture, when, about, old, newer, how, respect, source, notes: '' })],
  ingredients: ['i', [...SEED_INGR, ...OIL_INGR], ([title, kind, element, planet, uses, how, safety]) => ({ title, kind, element, planet, uses, how, swap: SWAPS[title] || '', safety, notes: '' })],
  spells: ['s', SEED_SPELLS, ([title, category, purpose, moon, ingredients, steps, words, notes]) => ({ title, category, purpose, moon, ingredients, steps, words, notes })],
  paths: ['p', SEED_PATHS, ([title, path, kind, known, about, symbols, honor, days, words, notes]) => ({ title, path, kind, known, about, symbols, honor, days, words: words.replaceAll(' / ', '\n'), notes })],
};
/** Fills a new grimoire, or adds only what is new to one that already exists. Nothing already there is changed. */
function seedOnce() {
  const S = Store.settings, t = Date.now(), base = { created: t, updated: t, attach: [], starter: true };
  if (Store.broken.length) return;
  if (!(S.seeded >= SEED_STEP)) {
    const from = CAME_WITH[S.seeded] || {}; let ok = true;
    for (const [list, [prefix, rows, make]] of Object.entries(STARTERS)) {
      // Skip anything the person has already written about themselves, and anything added by an interrupted start.
      const have = new Set(Store.data[list].flatMap(x => [x.id, (x.title || '').trim().toLowerCase()])), first = from[list] || 0;
      Store.data[list].push(...rows.slice(first).map((r, i) => ({ id: prefix + (first + i), ...base, attach: [], ...make(r) })).filter(x => !have.has(x.id) && !have.has(x.title.toLowerCase())));
      ok = Store.write(list) && ok;
    }
    if (!S.seeded && !Store.get('journal', 'j0')) { Store.data.journal.push({ id: 'j0', ...base, title: SEED_JOURNAL[0], body: SEED_JOURNAL[1], kind: 'Journal', mood: '', when: t }); ok = Store.write('journal') && ok; }
    // Mark it done only once the entries are safely written.
    if (ok) { S.seeded = SEED_STEP; Store.write('settings'); }
  }
  // Entries from before version 1.2 have no substitutes yet. Only that empty field is filled in.
  const known = Object.fromEntries(Object.entries(SWAPS).map(([k, v]) => [k.toLowerCase(), v])); let filled = false;
  for (const x of Store.data.ingredients) { const v = x.swap === undefined && known[(x.title || '').trim().toLowerCase()]; if (v) { x.swap = v; filled = true; } }
  if (filled) Store.write('ingredients');
}
function layout() { desktopIcons(); WM.placeAll(); }

// The keyboard shrinks the page. Same width but much shorter means somebody is typing.
let full = { w: 0, h: 0 };
function onResize() {
  const w = innerWidth, hh = innerHeight;
  if (w !== full.w) full = { w, h: hh }; else full.h = Math.max(full.h, hh);
  const kb = hh < full.h * .78, was = document.body.classList.contains('kb');
  document.body.classList.toggle('kb', kb);
  if (kb || was) WM.placeAll(); else layout();
  if (kb && document.activeElement && document.activeElement.scrollIntoView) setTimeout(() => document.activeElement.scrollIntoView({ block: 'center' }), 60);
}

// The phone's Back button. Returns false when there is nothing left to close.
window.goBack_ = () => {
  if ($('login') || $('boot').firstChild) return false;
  if ($('busy')) return true;
  if (Saver.hide()) return true;
  if (layers.length) { layers[layers.length - 1].close(); return true; }
  const w = WM.active;
  if (w) { if (!(w.back && w.back())) WM.close(w); return true; }
  return false;
};

/** Ask about reminders once, and again on a new phone where a backup had them on. */
function wantsAsking() { const i = JSON.parse(Native.notifyInfo()), r = Store.settings.remind; return i.can && (r === null || (r && !i.allowed)); }

async function start() {
  Native.deleteMedia('copy.png');
  Store.load(); seedOnce(); applyLook();
  $('start').querySelector('.flag').innerHTML = EMBLEM(22);
  wallpaper(); tray(); onResize();
  const boot = bootScreen(); Sound.play('boot');
  await boot;
  started = true; Saver.poke(); shareAlmanac();
  const m = Moon.day(Date.now()), next = Moon.upcoming(Date.now(), 4).find(p => p.name === 'Full Moon' || p.name === 'New Moon');
  if (Store.broken.length) msgBox({ icon: 'warn', title: 'Grimore', text: `Part of your grimoire could not be read: ${Store.broken.join(', ')}. The damaged file is kept when you next save. If you have a backup, you can restore it from Control Panel.` });
  const said = sessionStorage.getItem('restored'), b = JSON.parse(Native.backupInfo());
  sessionStorage.removeItem('restored');
  if (said) msgBox({ icon: 'disk', title: 'Restore', text: said });
  else if (wantsAsking() && !Store.broken.length) {
    if (await msgBox({ icon: 'bell', title: 'Reminders', text: 'Would you like a notification on full moons, new moons and festivals? You can choose which ones, and how far ahead, in Control Panel.', buttons: [['Turn on', true, true], ['No thanks', null]] })) await turnOnReminders(); else Store.set('remind', false);
  } else if (b.note) balloon('Your grimoire was not backed up', b.note, openBackup, 'warn');
  else setTimeout(() => { if (!layers.length && !WM.wins.length) balloon(`${m.name} in ${SIGNS[m.sign][0]}`, `${PHASES[m.name][0]}. ${next.name} is ${inDays(next.at)}.`, openMoon); }, 700);
  goToTarget();
}

$('start').addEventListener('click', startMenu);
$('tray').addEventListener('click', openMoon);
phone.addEventListener('pause', () => { Store.flush(); if (Rec.id) Native.stopRecording(); });
phone.addEventListener('error', e => msgBox({ icon: 'error', title: 'Grimore', text: e.detail || 'That did not work.' }));
phone.addEventListener('copied', () => { Native.deleteMedia('copy.png'); msgBox({ title: 'Grimore', text: 'A copy was saved where you chose.' }); });
phone.addEventListener('locked', e => { loginScreen(); if (e.detail === 'away') Native.unlock(); });
addEventListener('resize', onResize);
addEventListener('contextmenu', e => { if (!e.target.closest('input,textarea,.page')) e.preventDefault(); });
let shownSeason = '';
setInterval(() => { tray(); if (!started || !Store.settings.season) return; const s = seasonNow(); if (shownSeason && shownSeason !== s) wallpaper(); shownSeason = s; }, 15000);
// Pictures in the home screen widget and the dates of reminders follow these settings.
phone.addEventListener('pause', () => Saver.hide());

// Hold the desktop for its menu.
{
  let t = 0, at;
  const wall = $('icons');
  wall.addEventListener('pointerdown', e => { if (e.target !== wall) return; at = [e.clientX, e.clientY]; t = setTimeout(() => { Native.buzz(20); menu([
    { icon: 'spellbook', label: 'New spell', do: () => openEntry('spells', newEntry('spells'), true) }, { icon: 'journal', label: 'New journal entry', do: () => openEntry('journal', newEntry('journal'), true) }, { icon: 'paint', label: 'New drawing', do: () => openPaint() }, '-',
    { icon: 'folder', label: 'Line up icons', do: () => { Store.set('places', {}); desktopIcons(); } }, { icon: 'display', label: 'Properties', do: openDisplay }], ...at); }, 480); });
  for (const n of ['pointerup', 'pointercancel']) wall.addEventListener(n, () => clearTimeout(t));
  wall.addEventListener('pointermove', e => { if (at && Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 10) clearTimeout(t); });
}

if (Native.isLocked()) {
  // Nothing is read, and nothing is drawn, until the phone says the owner is here.
  loginScreen();
  phone.addEventListener('unlocked', () => start(), { once: true });
  Native.unlock();
} else start();
phone.addEventListener('unlocked', () => { const l = $('login'); if (l && Store.settings.theme) fill($('boot')); });
