// Control Panel, backup, lock and help.
const THEMES = [['blue', 'Classic XP Blue'], ['purple', 'Purple'], ['red', 'Blood Red'], ['green', 'Toxic Green']];
function openControl() {
  const go = { display: openDisplay, backup: openBackup, lock: openLock, moon: openRegion };
  WM.open({ id: 'control', title: 'Control Panel', icon: 'control', w: 34, h: 30, build: () => h('div', { class: 'scroll' }, h('div', { class: 'group' }, 'Pick a category'), h('div', { class: 'cpl' }, [['display', 'display', 'Display and themes'], ['lock', 'lock', 'Lock'], ['backup', 'disk', 'Backup and restore'], ['moon', 'moon', 'Name, moon and sound']].map(([k, ic, label]) => h('button', { onclick: go[k] }, pic(ic, 46), label)))) });
}
function openDisplay() {
  WM.open({ id: 'display', title: 'Display Properties', icon: 'display', w: 30, h: 42, build: win => {
    const root = h('div', { class: 'scroll pad' }), S = Store.settings;
    const draw = () => fill(root, 
      h('fieldset', {}, h('legend', {}, 'Theme color'), h('div', { class: 'swatches' }, THEMES.map(([k, n]) => h('button', { class: 'swatch' + (S.theme === k ? ' on' : ''), 'data-theme': k, 'aria-pressed': S.theme === k, onclick: () => { Store.set('theme', k); applyLook(); draw(); } }, h('div', { class: 'mini' }), n)))),
      h('fieldset', {}, h('legend', {}, 'Wallpaper'), combo([['hill', 'Midnight hill'], ['circle', 'Rune circle'], ['plain', 'Plain'], ...(S.wall.startsWith('photo:') ? [[S.wall, 'Your photo']] : [])], S.wall, v => { Store.set('wall', v); wallpaper(); draw(); }, 'Wallpaper'), h('p', { style: 'color:var(--dim);margin-top:.5rem' }, 'To use your own picture, open it in My Pictures and tap Wallpaper. The moon on the hill always shows the real phase.')),
      h('fieldset', {}, h('legend', {}, 'Text and icon size'), combo([['0.9', 'Small'], ['1', 'Normal'], ['1.13', 'Large'], ['1.27', 'Extra large']], String(S.size), v => { Store.set('size', +v); applyLook(); layout(); }, 'Size')),
      h('button', { class: 'btn', onclick: () => { Store.set('places', {}); desktopIcons(); } }, 'Line up desktop icons'));
    draw(); return root;
  } });
}
function openRegion() {
  WM.open({ id: 'region', title: 'Name, moon and sound', icon: 'moon', w: 28, h: 28, build: () => h('div', { class: 'scroll pad' },
    h('label', { class: 'f' }, h('b', {}, 'Name on the Start menu'), h('input', { value: Store.settings.name, maxlength: 24, placeholder: 'Your name or craft name', oninput: e => Store.set('name', e.target.value.trim()) })),
    h('label', { class: 'f' }, h('b', {}, 'Where you live'), combo([['n', 'Northern hemisphere'], ['s', 'Southern hemisphere']], Store.settings.south ? 's' : 'n', v => { Store.set('south', v === 's'); wallpaper(); tray(); }, 'Hemisphere')),
    h('p', { style: 'color:var(--dim);margin-bottom:.6rem' }, 'This turns the moon the right way up and sets the dates for the wheel of the year.'),
    check('Play sounds', Store.settings.sounds, v => { Store.set('sounds', v); Sound.play('ding'); })) });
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
function openBackup() {
  WM.open({ id: 'backup', title: 'Backup and restore', icon: 'disk', w: 30, h: 36, build: () => {
    const last = h('p', { style: 'color:var(--hi);margin:.6rem 0' }), say = () => { last.textContent = Store.settings.backup ? 'Last backup: ' + fmtDate(Store.settings.backup) : 'You have not made a backup yet.'; };
    say();
    return h('div', { class: 'scroll pad' },
      h('fieldset', {}, h('legend', {}, 'Make a backup'), h('p', {}, 'Your grimoire lives only on this phone. If the phone is lost, or the app is uninstalled, everything in it goes too. A backup is one file holding all of it, and you choose where it is kept.'), last,
        h('button', { class: 'btn main', onclick: async () => {
          Store.flush(); const p = waitFor('exported', 'error', 'cancelled'), d = new Date(); Native.exportBackup(`Grimore backup ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.zip`);
          const r = await p; if (r.type === 'exported') { Store.set('backup', Date.now()); say(); msgBox({ title: 'Backup', text: 'Your backup is saved. It is not locked, so keep it somewhere private.' }); }
        } }, 'Save a backup file')),
      h('fieldset', {}, h('legend', {}, 'Restore'), h('p', { style: 'margin-bottom:.7rem' }, 'Restoring replaces everything in the app now with what is in the backup.'),
        h('button', { class: 'btn', onclick: async () => {
          if (!await msgBox({ icon: 'warn', title: 'Restore', text: 'Replace everything in Grimore now with a backup? Anything newer than the backup will be lost.', buttons: [['Choose backup', true, true], ['Cancel', null]] })) return;
          Store.flush(); const p = waitFor('imported', 'error', 'cancelled'); Native.importBackup();
          if ((await p).type === 'imported') { Store.timers = {}; Store.write = () => true; location.reload(); }
        } }, 'Restore from a file')));
  } });
}
function openHelp() {
  const T = (t, ...p) => [h('h2', {}, t), ...p.map(x => h('div', { class: 'text', style: 'margin-bottom:.4rem' }, x))];
  WM.open({ id: 'help', title: 'Help', icon: 'help', w: 36, h: 42, build: () => h('div', { class: 'scroll page pad' },
    T('Windows', 'Drag a window by its title bar, and resize it from the bottom right corner. Double tap the title bar to fill the screen. The phone\'s Back button closes whatever is on top.'),
    T('Desktop', 'Tap an icon to open it, or drag it somewhere else. Hold an empty part of the desktop for more choices.'),
    T('Writing', 'Everything saves as you type. The starter spells and ingredients are yours to edit or delete, and a star marks your favorites.'),
    T('S Pen', 'Press harder for a thicker line, and hold the pen\'s button to erase. Once Grimore sees the pen, it ignores your hand on drawing pages. You can switch that off on the page.'),
    T('Learning sigils', 'Sigil School explains how sigils work and lets you trace runes, planets and symbols for a score. The Sigil Generator shows each step it takes, and "Draw over it" puts the result under your own pen.'),
    T('Privacy', 'Grimore has no internet permission, so it cannot send your writing anywhere. Make a backup now and then from Control Panel.'),
    T('About', 'Version 1.0. Tarot pictures are the original 1909 Rider-Waite-Smith deck by Pamela Colman Smith, scanned by Holly Voley, via Taro\'s Tarot. The interface font is Wine Tahoma, used under the LGPL.')) });
}
