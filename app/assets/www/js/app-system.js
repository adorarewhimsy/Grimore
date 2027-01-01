// Control Panel, backup, lock and help.
const THEMES = [['blue', 'Classic XP Blue'], ['purple', 'Purple'], ['red', 'Blood Red'], ['green', 'Toxic Green']];
function openControl() {
  const go = { display: openDisplay, backup: openBackup, lock: openLock, moon: openRegion, saver: openSaver, sound: openSounds, bell: openReminders, shelf: () => openShelf() };
  WM.open({ id: 'control', title: 'Control Panel', icon: 'control', w: 34, h: 36, build: () => h('div', { class: 'scroll' }, h('div', { class: 'group' }, 'Pick a category'), h('div', { class: 'cpl' }, [['display', 'display', 'Display and themes'], ['lock', 'lock', 'Lock'], ['backup', 'disk', 'Backup and restore'], ['bell', 'bell', 'Reminders and widget'], ['sound', 'sound', 'Sounds'], ['saver', 'saver', 'Screensaver'], ['moon', 'moon', 'Name and hemisphere']].map(([k, ic, label]) => h('button', { onclick: go[k] }, pic(ic, 46), label)))) });
}
function openDisplay() {
  WM.open({ id: 'display', title: 'Display Properties', icon: 'display', w: 30, h: 42, build: win => {
    const root = h('div', { class: 'scroll pad' }), S = Store.settings;
    const draw = () => fill(root, 
      h('fieldset', {}, h('legend', {}, 'Theme color'), h('div', { class: 'swatches' }, THEMES.map(([k, n]) => h('button', { class: 'swatch' + (S.theme === k ? ' on' : ''), 'data-theme': k, 'aria-pressed': S.theme === k, onclick: () => { Store.set('theme', k); applyLook(); shareAlmanac(); draw(); } }, h('div', { class: 'mini' }), n)))),
      h('fieldset', {}, h('legend', {}, 'Wallpaper'), check(`Change with the Wheel of the Year (now ${seasonNow()})`, S.season, v => { Store.set('season', v); wallpaper(); draw(); }), h('div', { class: 'walls' }, Object.entries(WALLS).map(([k, n]) => h('button', { class: !S.season && S.wall === k ? 'on' : '', 'aria-pressed': !S.season && S.wall === k, onclick: () => { Store.set('season', false); Store.set('wall', k); wallpaper(); draw(); } }, h('div', { html: scene(k, 'p-' + k + '-') }), n))), h('p', { style: 'color:var(--dim);margin-top:.5rem' }, 'To use your own picture, open it in My Pictures and tap Wallpaper. The moon in these pictures always shows the real phase.')),
      h('fieldset', {}, h('legend', {}, 'Text and icon size'), combo([['0.9', 'Small'], ['1', 'Normal'], ['1.13', 'Large'], ['1.27', 'Extra large']], String(S.size), v => { Store.set('size', +v); applyLook(); layout(); }, 'Size')),
      h('button', { class: 'btn', onclick: () => { Store.set('places', {}); desktopIcons(); } }, 'Line up desktop icons'));
    draw(); return root;
  } });
}
function openRegion() {
  WM.open({ id: 'region', title: 'Name and hemisphere', icon: 'moon', w: 28, h: 28, build: () => h('div', { class: 'scroll pad' },
    h('label', { class: 'f' }, h('b', {}, 'Name on the Start menu'), h('input', { value: Store.settings.name, maxlength: 24, placeholder: 'Your name or craft name', oninput: e => Store.set('name', e.target.value.trim()) })),
    h('label', { class: 'f' }, h('b', {}, 'Where you live'), combo([['n', 'Northern hemisphere'], ['s', 'Southern hemisphere']], Store.settings.south ? 's' : 'n', v => { Store.set('south', v === 's'); wallpaper(); tray(); shareAlmanac(); }, 'Hemisphere')),
    h('p', { style: 'color:var(--dim);margin-bottom:.6rem' }, 'This turns the moon the right way up and sets the dates for the wheel of the year.')) });
}
function openSounds() {
  WM.open({ id: 'sounds', title: 'Sounds', icon: 'sound', w: 28, h: 28, build: () => { const S = Store.settings; return h('div', { class: 'scroll pad' },
    check('Play sounds', S.sounds, v => { Store.set('sounds', v); Sound.play('ding'); }),
    h('label', { class: 'f', style: 'margin-top:.6rem' }, h('b', {}, 'Startup sound'), combo(Object.entries(TUNES).map(([k, t]) => [k, t[0]]), S.tune, v => { Store.set('tune', v); Sound.play(v); }, 'Startup sound')),
    h('button', { class: 'btn', onclick: () => Sound.play(S.tune) }, '▶ Play it')); } });
}
function openLock() {
  WM.open({ id: 'lock', title: 'Lock', icon: 'lock', w: 28, h: 26, build: win => {
    const root = h('div', { class: 'scroll pad' });
    const draw = () => { const on = Native.lockEnabled(); fill(root, h('div', { class: 'msg', style: 'display:flex;gap:.9rem;margin-bottom:1rem' }, pic('lock', 44), h('div', {}, h('b', {}, on ? 'The lock is on' : 'The lock is off'), h('p', { style: 'margin-top:.3rem' }, 'When it is on, Grimore asks for your phone\'s own fingerprint or PIN when it opens, and after a minute away. It also blocks screenshots and hides the app\'s preview.'))), h('button', { class: 'btn' + (on ? '' : ' main'), onclick: () => Native.setLock(!on) }, on ? 'Turn the lock off' : 'Turn the lock on')); };
    for (const t of ['lockon', 'lockoff']) { phone.addEventListener(t, draw); win.cleanups.push(() => phone.removeEventListener(t, draw)); }
    const fail = e => { if (e.detail) msgBox({ icon: 'warn', title: 'Lock', text: e.detail }); };
    phone.addEventListener('lockfail', fail); win.cleanups.push(() => phone.removeEventListener('lockfail', fail));
    draw(); return root;
  } });
}

// ---- Backup. Works the way Video a Day does: a weekly copy to a folder, or one file when you want it. ----
const untouched = x => x.starter && x.updated === x.created && !x.deleted && !x.star;
const isFresh = () => LISTS.every(l => Store.data[l].every(untouched)) && !Object.keys(Store.tarot).length && !Object.keys(Store.practice).length && !Object.keys(Store.wheel).length;
/**
 * Adds what a backup has and this grimoire does not. Anything already written here is left alone.
 * With `dry`, changes nothing and only counts. Returns null when the backup cannot be read.
 */
function mergeBackup(dry) {
  let inc;
  try { const raw = JSON.parse(Native.incoming()); inc = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k.replace('.json', ''), JSON.parse(v)])); if (!Array.isArray(inc.spells)) return null; } catch (e) { return null; }
  const fresh = isFresh(), next = {}; let added = 0, lost = 0;
  for (const l of LISTS) {
    const here = new Map(Store.data[l].map(x => [x.id, x])), out = fresh && Array.isArray(inc[l]) ? [] : [...Store.data[l]];
    for (const x of Array.isArray(inc[l]) ? inc[l] : []) {
      const mine = here.get(x.id), news = !mine || (untouched(mine) && !untouched(x));
      if (!news && !fresh) continue;
      if (!dry && (x.files || []).some(f => !Native.hasMedia(f))) { lost++; continue; }
      if (mine && !fresh) out[out.indexOf(mine)] = x; else out.push(x);
      if (news && !x.deleted && !untouched(x)) added++;
    }
    next[l] = out;
  }
  for (const k of ['tarot', 'practice', 'wheel']) { next[k] = { ...inc[k], ...Store[k] }; added += Object.keys(next[k]).length - Object.keys(Store[k]).length; }
  if (!dry) {
    for (const l of LISTS) Store.data[l] = next[l];
    Store.tarot = next.tarot; Store.practice = next.practice; Store.wheel = next.wheel;
    if (fresh && inc.settings) Store.settings = { ...DEFAULTS, ...inc.settings };
    // Settings go last. They say which starter entries have been added, so the lists must be safe first.
    if (![...LISTS, 'tarot', 'practice', 'wheel', 'settings'].every(n => Store.write(n))) return null;
    Native.clearIncoming();
  }
  return { added, lost };
}
function busy(text) {
  const label = h('div', {}, text), el = h('div', { class: 'shade dim', id: 'busy' }, h('section', { class: 'win', role: 'status' }, h('div', { class: 'title' }, h('span', { class: 'name' }, 'Backup')), h('div', { class: 'dlg' }, h('div', { class: 'msg', style: 'margin:0' }, pic('disk', 38), label))));
  const step = e => { label.textContent = `${text} ${e.detail}`; };
  phone.addEventListener('backupstep', step); $('layer').append(el);
  return () => { phone.removeEventListener('backupstep', step); el.remove(); };
}
async function waitBusy(text, run, ...types) { const done = busy(text), p = waitFor(...types, 'error', 'cancelled'); run(); const r = await p; done(); return r; }
/** Puts a backup that has just been read into the grimoire, then starts the app again so every window is up to date. */
function finishRestore() {
  const r = mergeBackup(false);
  if (!r) return msgBox({ icon: 'error', title: 'Restore', text: 'That backup could not be read, so nothing was changed.' });
  const n = plural(r.added, 'entry');
  sessionStorage.setItem('restored', (r.added ? `${n} restored.` : 'Everything in that backup is already in your grimoire.') + (r.lost ? ` ${r.lost} of your photos, drawings or recordings could not be brought back, because the copy is missing or damaged.` : ''));
  Store.timers = {}; location.reload();
}
async function folderBackup() {
  Store.flush();
  const r = await waitBusy('Backing up', () => Native.backupNow(), 'backedup', 'backupfail');
  if (r.type === 'backedup') msgBox({ icon: 'disk', title: 'Backup', text: +r.detail ? `Backup finished. ${plural(+r.detail, 'new file')} copied, along with everything you have written.` : 'Backup finished. Everything you have written is saved, and there were no new photos, drawings or recordings.' });
  else if (r.type === 'backupfail') msgBox({ icon: 'error', title: 'Backup', text: JSON.parse(Native.backupInfo()).note || 'A backup is already running.' });
}
async function folderRestore() { Store.flush(); const r = await waitBusy('Restoring', () => Native.readFolder(true), 'incoming', 'nobackup'); if (r.type === 'incoming') finishRestore(); if (r.type === 'nobackup') msgBox({ title: 'Restore', text: 'There is no Grimore backup in that folder.' }); }
async function chooseFolder() {
  const p = waitFor('folder', 'error', 'cancelled'); Native.chooseFolder();
  if ((await p).type !== 'folder') return;
  const r = await waitBusy('Checking the folder', () => Native.readFolder(false), 'incoming', 'nobackup');
  const m = r.type === 'incoming' ? mergeBackup(true) : null; Native.clearIncoming();
  if (m && m.added) {
    if (await msgBox({ icon: 'disk', title: 'Backup', text: `This folder already has a Grimore backup, with ${plural(m.added, 'entry')} that this phone does not have. Bring back what is missing?`, buttons: [['Bring back', true, true], ['Not now', null]] })) await folderRestore();
  } else if (r.type !== 'error' && !isFresh()) await folderBackup();
}
function openBackup() {
  WM.open({ id: 'backup', title: 'Backup and restore', icon: 'disk', w: 32, h: 42, build: () => {
    const root = h('div', { class: 'scroll pad' }), dim = t => h('p', { style: 'color:var(--dim);margin-bottom:.7rem' }, t);
    const act = f => async () => { await f(); draw(); };
    const draw = () => {
      const b = JSON.parse(Native.backupInfo());
      fill(root,
        h('fieldset', {}, h('legend', {}, 'Weekly backup'), !b.on ? [
          dim('Copies everything you have written, and any new photos, drawings and recordings, to a folder you choose, once a week. The copies do not show up in your gallery.'),
          dim('A folder on this phone does not help if the phone is lost, so a USB drive is best.'),
          h('button', { class: 'btn main', onclick: act(chooseFolder) }, 'Choose a folder'),
        ] : [
          h('b', {}, b.at ? `Last backup: ${fmtDate(b.at)}, ${fmtTime(b.at)}` : 'Not backed up yet'),
          dim('Folder: ' + b.folder), b.phone && dim('This folder is on the phone, so it does not help if the phone is lost. A USB drive is safer.'),
          b.note && h('div', { class: 'note', style: 'margin-bottom:.8rem' }, pic('warn', 20), h('div', {}, b.note)),
          h('button', { class: 'btn main', style: 'width:100%;margin-bottom:.5rem', onclick: act(folderBackup) }, 'Back up now'),
          h('div', { class: 'btns' }, h('button', { class: 'btn', onclick: act(folderRestore) }, 'Bring back'), h('button', { class: 'btn', onclick: act(chooseFolder) }, 'Change folder'),
            h('button', { class: 'btn', onclick: act(async () => { if (await msgBox({ icon: 'warn', title: 'Weekly backup', text: 'Stop the weekly backup? The copy already in the folder stays there.', buttons: [['Turn off', true, true], ['Cancel', null]] })) Native.forgetFolder(); }) }, 'Turn off')),
        ]),
        h('fieldset', {}, h('legend', {}, 'Backup file'), dim('Puts everything in one file that you can keep somewhere safe.'),
          h('div', { class: 'btns' }, h('button', { class: 'btn', onclick: act(async () => {
            Store.flush(); const d = new Date(), name = `Grimore backup ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.zip`;
            const r = await waitBusy('Backing up', () => Native.exportBackup(name), 'exported'); if (r.type === 'exported') msgBox({ icon: 'disk', title: 'Backup', text: 'Backup finished. It has everything in your grimoire.' });
          }) }, 'Back up'), h('button', { class: 'btn', onclick: act(async () => { Store.flush(); const r = await waitBusy('Restoring', () => Native.importBackup(), 'incoming'); if (r.type === 'incoming') finishRestore(); }) }, 'Restore'))),
        dim('Restoring adds what is missing and leaves what is already here alone. Backups are not locked, so keep them somewhere private.'));
    };
    draw(); return root;
  } });
}
function openHelp() {
  const T = (t, ...p) => [h('h2', {}, t), ...p.map(x => h('div', { class: 'text', style: 'margin-bottom:.4rem' }, x))];
  WM.open({ id: 'help', title: 'Help', icon: 'help', w: 36, h: 42, build: () => h('div', { class: 'scroll page pad' },
    T('Windows', 'Drag a window by its title bar, and resize it from the bottom right corner. Double tap the title bar to fill the screen. The phone\'s Back button closes whatever is on top.'),
    T('Desktop', 'Tap an icon to open it, or drag it somewhere else. Hold an empty part of the desktop for more choices.'),
    T('Writing', 'Everything saves as you type. The starter spells and ingredients are yours to edit or delete, and a star marks your favorites.'),
    T('Crystals and ingredients', 'Each one shows its uses, element, planet, substitutes and safety notes. Tap a picture to see it larger. Attach a photo of your own to replace it.'),
    T('My Supplies', 'Tick what you own. Grimore then shows which spells you can do now, which work with a substitute, and what is worth getting next.'),
    T('Reminders and widget', 'Turn on notifications for moons and festivals in Control Panel. The home screen widget is there too.'),
    T('Wheel of the Year', 'Spin the wheel and tap a festival. Each one has its history, traditions, spells, a to-do list and your own notes, kept year by year.'),
    T('Tarot and Oracle', 'Pull cards from your own deck, then log them by tapping pictures, typing names or taking a photo. Under My decks, add each deck you use and write what its cards mean. Under Spreads, find one for a question, a moon phase or a festival, or make your own. Patterns shows which cards keep coming up.'),
    T('Ancestors', 'Write a profile for each ancestor and pet, and link them on the family tree by tapping +. Log offerings on the Altar tab, and read the traditions for ways to honor them. The first photo you attach becomes their portrait.'),
    T('Oils', 'Find a recipe by purpose, or see what you can make from the oils you have ticked in My Supplies. In the Mixer, add drops to make your own blend, and Grimore checks how strong it is for skin. Read the Guide before your first one.'),
    T('S Pen', 'Press harder for a thicker line, and hold the pen\'s button to erase. Once Grimore sees the pen, it ignores your hand on drawing pages. You can switch that off on the page.'),
    T('Learning sigils', 'Sigil School explains how sigils work and lets you trace runes, planets and symbols for a score. The Sigil Generator shows each step it takes, and "Draw over it" puts the result under your own pen.'),
    T('Privacy', 'Grimore has no internet permission, so it cannot send your writing anywhere. Turn on the weekly backup in Control Panel, so that losing the phone does not lose your grimoire.'),
    T('About', 'Version 1.7. Tarot pictures are the original 1909 Rider-Waite-Smith deck by Pamela Colman Smith, scanned by Holly Voley, via Taro\'s Tarot. The interface font is Wine Tahoma, used under the LGPL. Crystal photos are from the Smithsonian National Museum of Natural History, and plant photos are by contributors to iNaturalist. Other pictures, wallpapers and sounds were made for this app.'),
    h('button', { class: 'btn', style: 'margin:.6rem 0', onclick: openCredits }, 'Photo credits')) });
}
function openCredits() {
  const LINK = { 'CC-BY': 'Creative Commons Attribution 4.0 (creativecommons.org/licenses/by/4.0)', CC0: 'free of copyright (CC0)' };
  WM.open({ id: 'credits', title: 'Photo credits', icon: 'pictures', w: 36, h: 42, build: () => h('div', { class: 'scroll page pad' }, h('p', { style: 'color:var(--dim);margin-bottom:.8rem' }, 'All photos were cropped and made smaller.'), PIC_CREDITS.map(([t, what, by, lic, link]) => h('div', { style: 'margin-bottom:.8rem;overflow-wrap:anywhere' }, h('b', {}, t), h('div', {}, `${what}. ${by}, ${LINK[lic] || lic}.`), h('small', { style: 'color:var(--dim)' }, link)))) });
}
