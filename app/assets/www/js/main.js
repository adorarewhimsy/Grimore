// Starts the app.
function seedOnce() {
  if (Store.settings.seeded) return;
  const t = Date.now(), base = { created: t, updated: t, attach: [], starter: true };
  Store.data.spells.push(...SEED_SPELLS.map(([title, category, purpose, moon, ingredients, steps, words, notes], i) => ({ id: 's' + i, ...base, title, category, purpose, moon, ingredients, steps, words, notes })));
  Store.data.ingredients.push(...SEED_INGR.map(([title, kind, element, planet, uses, how, safety], i) => ({ id: 'i' + i, ...base, title, kind, element, planet, uses, how, safety, notes: '' })));
  Store.data.journal.push({ id: 'j0', ...base, title: SEED_JOURNAL[0], body: SEED_JOURNAL[1], kind: 'Journal', mood: '', when: t });
  // Mark it done only once the entries are safely written.
  if (Store.write('spells') && Store.write('ingredients') && Store.write('journal')) { Store.settings.seeded = 1; Store.write('settings'); }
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
  if (layers.length) { layers[layers.length - 1].close(); return true; }
  const w = WM.active;
  if (w) { if (!(w.back && w.back())) WM.close(w); return true; }
  return false;
};

async function start() {
  Native.deleteMedia('copy.png');
  Store.load(); seedOnce(); applyLook();
  $('start').querySelector('.flag').innerHTML = EMBLEM(22);
  wallpaper(); tray(); onResize();
  const boot = bootScreen(); Sound.play('boot');
  await boot;
  const m = Moon.day(Date.now()), next = Moon.upcoming(Date.now(), 4).find(p => p.name === 'Full Moon' || p.name === 'New Moon');
  if (Store.broken.length) msgBox({ icon: 'warn', title: 'Grimore', text: `Part of your grimoire could not be read: ${Store.broken.join(', ')}. The damaged file is kept when you next save. If you have a backup, you can restore it from Control Panel.` });
  else setTimeout(() => { if (!layers.length && !WM.wins.length) balloon(`${m.name} in ${SIGNS[m.sign][0]}`, `${PHASES[m.name][0]}. ${next.name} is ${inDays(next.at)}.`, openMoon); }, 700);
}

$('start').addEventListener('click', startMenu);
$('tray').addEventListener('click', openMoon);
phone.addEventListener('pause', () => { Store.flush(); if (Rec.id) Native.stopRecording(); });
phone.addEventListener('error', e => msgBox({ icon: 'error', title: 'Grimore', text: e.detail || 'That did not work.' }));
phone.addEventListener('copied', () => { Native.deleteMedia('copy.png'); msgBox({ title: 'Grimore', text: 'A copy was saved where you chose.' }); });
phone.addEventListener('locked', e => { loginScreen(); if (e.detail === 'away') Native.unlock(); });
addEventListener('resize', onResize);
addEventListener('contextmenu', e => { if (!e.target.closest('input,textarea,.page')) e.preventDefault(); });
setInterval(() => tray(), 15000);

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
