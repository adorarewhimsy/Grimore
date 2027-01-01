// The desktop itself: wallpaper, icons, Start menu, taskbar tray, startup and lock screens.

const EMBLEM = s => `<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><path d="M31 5A27 27 0 0 0 31 59V32H5" fill="none"/><g stroke="#0b0b12" stroke-width="1"><path d="M30 6A26 26 0 0 0 6 30h24z" fill="#f0603c"/><path d="M34 6a26 26 0 0 1 24 24H34z" fill="#7cc142"/><path d="M6 34a26 26 0 0 0 24 24V34z" fill="#4a90e6"/><path d="M58 34a26 26 0 0 1-24 24V34z" fill="#f4bd2c"/></g><path d="M38 14a19 19 0 1 0 0 36 15.500 15.500 0 1 1 0-36z" fill="#fffbe9" stroke="#0b0b12" stroke-width="1"/><path d="${PENTA(41, 32, 7.5)}Z" fill="#fffbe9" stroke="#0b0b12" stroke-width=".6"/></svg>`.replace(/15\.500/g, '15.5');

const APPS = {
  spells: ['Spellbook', 'spellbook', () => openLibrary('spells')],
  ingredients: ['Ingredients', 'ingredients', () => openLibrary('ingredients')],
  journal: ['Journal', 'journal', () => openLibrary('journal')],
  tarot: ['Tarot', 'tarot', () => openTarot()],
  moon: ['Moon Phases', 'moon', () => openMoon()],
  sigil: ['Sigil Generator', 'sigil', () => openSigils()],
  school: ['Sigil School', 'school', () => openSchool()],
  paint: ['Drawing Pages', 'paint', () => openDrawings()],
  pictures: ['My Pictures', 'pictures', () => openPictures()],
  voice: ['Voice Notes', 'voice', () => openVoice()],
  search: ['Search', 'search', () => openSearch()],
  control: ['Control Panel', 'control', () => openControl()],
  bin: ['Recycle Bin', 'bin', () => openBin()],
  help: ['Help', 'help', () => openHelp()],
};
const ON_DESKTOP = ['spells', 'ingredients', 'journal', 'tarot', 'moon', 'sigil', 'school', 'paint', 'pictures', 'voice', 'control', 'bin'];

function wallpaper() {
  const s = Store.settings, box = $('wall');
  if (s.wall.startsWith('photo:')) {
    const p = Store.get('photos', s.wall.slice(6));
    if (p && !p.deleted) { fill(box, h('img', { src: media(p.files[0]), alt: '' })); return; }
  }
  const m = Moon.at(Date.now());
  let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stars = Array.from({ length: 90 }, () => `<circle cx="${(r() * 400).toFixed()}" cy="${(r() * 520).toFixed()}" r="${(.4 + r() * 1.1).toFixed(1)}" opacity="${(.3 + r() * .7).toFixed(2)}"/>`).join('');
  const sky = `<linearGradient id="w1" x2="0" y2="1"><stop offset="0" stop-color="#05050a"/><stop offset=".55" style="stop-color:var(--c)"/><stop offset=".78" style="stop-color:var(--b)"/><stop offset="1" style="stop-color:var(--c)"/></linearGradient>`;
  const scene = {
    hill: () => `<defs>${sky}<linearGradient id="w2" x1=".1" x2=".7" y2="1"><stop offset="0" style="stop-color:var(--a)"/><stop offset=".4" style="stop-color:var(--c)"/><stop offset="1" stop-color="#050508"/></linearGradient><linearGradient id="w3" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c)"/><stop offset="1" stop-color="#030305"/></linearGradient><radialGradient id="w4"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <rect width="400" height="800" fill="url(#w1)"/><g fill="#fff">${stars}</g><circle cx="290" cy="175" r="130" fill="url(#w4)"/><g transform="translate(290 175)">${Moon.svg(m.angle, 104, s.south, true).replace('<svg class="moon"', '<svg x="-52" y="-52"')}</g>
      <g fill="#cfd6ff" opacity=".07"><ellipse cx="90" cy="430" rx="170" ry="16"/><ellipse cx="330" cy="470" rx="190" ry="14"/><ellipse cx="180" cy="505" rx="220" ry="12"/></g>
      <path d="M0 590Q130 500 262 548T400 540V800H0z" fill="url(#w2)"/><path d="M0 590Q130 500 262 548T400 540" fill="none" style="stroke:var(--hi)" stroke-opacity=".45"/>
      <g fill="#040407"><path d="M60 556l3-32 12-2 3 30zM88 545l1-37 13 1 2 32zM118 538l4-30 11 2 0 27zM84 511l2-7 50 3-1 7z"/></g>
      <path d="M0 690Q110 610 250 668T400 640V800H0z" fill="url(#w3)"/>
      <g stroke="#030305" fill="none" stroke-linecap="round"><path d="M352 660q-6-50 2-92" stroke-width="8"/><path d="M353 600q-20-22-36-28M353 590q16-26 32-30M354 572q-8-24-20-36M354 572q6-22 18-34M328 578l-6-16M372 566l12-2M342 548l-10-4M364 552l0-14" stroke-width="2.6"/></g>`,
    circle: () => `<defs>${sky}</defs><rect width="400" height="800" fill="url(#w1)"/><g fill="#fff" opacity=".7">${stars}</g><g transform="translate(200 410)" fill="none" style="stroke:var(--hi)"><g stroke-width="1.6"><circle r="160"/><circle r="150"/><path d="${PENTA(0, 0, 150)}Z"/><circle r="57" stroke-opacity=".5"/></g>${Sigil.RUNES.map((u, i) => `<g transform="rotate(${i * 15}) translate(0 -178) scale(13) translate(-.3 -.5)"><path stroke-width=".11" stroke-opacity=".8" d="${Sigil.d(u.strokes)}"/></g>`).join('')}</g>`,
    plain: () => '<rect width="400" height="800" style="fill:var(--c)"/><rect width="400" height="800" opacity=".45"/>',
  }[s.wall] || null;
  box.innerHTML = `<svg class="scene" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${(scene || (() => ''))()}</svg>`;
  if (!scene) { s.wall = 'hill'; wallpaper(); }
}

function desktopIcons() {
  const r = WM.rem(), { W, H } = WM.area(), cw = 5.7 * r, ch = 5.9 * r, rows = Math.max(1, Math.floor((H - 4) / ch)), cols = Math.max(1, Math.floor((W - 4) / cw));
  const taken = new Set(), cell = {}, key = (c, w) => c + ',' + w;
  for (const a of ON_DESKTOP) { const p = Store.settings.places[a]; if (p && p[0] < cols && p[1] < rows && !taken.has(key(...p))) { cell[a] = p; taken.add(key(...p)); } }
  for (const a of ON_DESKTOP) if (!cell[a]) { outer: for (let c = 0; c < 20; c++) for (let w = 0; w < rows; w++) if (!taken.has(key(c, w))) { cell[a] = [c, w]; taken.add(key(c, w)); break outer; } }
  fill($('icons'), ...ON_DESKTOP.map(a => {
    const [label, ic, run] = APPS[a], [c, w] = cell[a];
    const el = h('button', { class: 'dicon', style: `left:${4 + c * cw}px;top:${4 + w * ch}px` }, pic(ic, Math.round(2.9 * r)), h('span', {}, label));
    let moved = false;
    el.addEventListener('pointerdown', e => {
      const sx = e.clientX, sy = e.clientY, x = el.offsetLeft, y = el.offsetTop; moved = false; el.setPointerCapture(e.pointerId);
      const go = m => { const dx = m.clientX - sx, dy = m.clientY - sy; if (!moved && Math.hypot(dx, dy) < 12) return; moved = true; el.classList.add('drag'); el.style.left = x + dx + 'px'; el.style.top = y + dy + 'px'; };
      const end = () => {
        el.removeEventListener('pointermove', go); el.classList.remove('drag'); if (!moved) return;
        const to = [Math.max(0, Math.min(cols - 1, Math.round((el.offsetLeft - 4) / cw))), Math.max(0, Math.min(rows - 1, Math.round((el.offsetTop - 4) / ch)))];
        const places = Object.fromEntries(ON_DESKTOP.map(k => [k, cell[k]])), other = ON_DESKTOP.find(k => k !== a && String(cell[k]) === String(to));
        if (other) places[other] = cell[a];
        places[a] = to; Store.settings.places = places; Store.save('settings'); desktopIcons();
      };
      el.addEventListener('pointermove', go); el.addEventListener('pointerup', end, { once: true }); el.addEventListener('pointercancel', end, { once: true });
    });
    el.addEventListener('click', () => { if (!moved) run(); });
    return el;
  }));
}

let smenu = null;
function startMenu() {
  if (smenu) { smenu.close(); return; }
  const go = f => () => { smenu.close(); f(); };
  const b = (k, size) => h('button', { onclick: go(APPS[k][2]) }, pic(APPS[k][1], size), APPS[k][0]);
  const shade = h('div', { class: 'shade' });
  shade.addEventListener('pointerdown', e => { if (e.target === shade) { e.preventDefault(); smenu.close(); } });
  const m = Moon.day(new Date());
  shade.append(h('div', { id: 'smenu' },
    h('header', {}, h('div', { class: 'pic', html: EMBLEM(40) }), h('div', {}, Store.settings.name || 'Grimore', h('div', { style: 'font-size:.84rem;font-weight:400' }, `${m.name}, moon in ${SIGNS[m.sign][0]}`))),
    h('div', { class: 'two' },
      h('div', { class: 'l' }, ['spells', 'ingredients', 'journal', 'tarot', 'sigil', 'moon'].map(k => b(k, 32)), h('hr'), h('button', { onclick: go(() => openEntry('journal', newEntry('journal'), true)) }, pic('journal', 32), 'Write in journal')),
      h('div', { class: 'r' }, ['paint', 'pictures', 'voice', 'school'].map(k => b(k, 24)), h('hr'), ['search', 'control', 'bin', 'help'].map(k => b(k, 24)))),
    h('footer', {}, Native.lockEnabled() && h('button', { onclick: go(() => { Store.flush(); Native.lockNow(); }) }, pic('lock', 24), 'Lock'), h('button', { onclick: go(turnOff) }, pic('power', 24), 'Turn off'))));
  smenu = layer(shade, () => { smenu = null; $('start').classList.remove('on'); });
  $('start').classList.add('on');
}
async function turnOff() {
  const yes = await dialog({ title: 'Turn off Grimore', body: h('div', { class: 'msg' }, pic('power', 38), h('div', {}, 'Your work is saved. Close the grimoire?')), buttons: [['Turn off', true, true], ['Cancel', null]] });
  if (yes) { Store.flush(); Native.quit(); }
}

function tray() {
  const m = Moon.at(Date.now());
  $('traymoon').innerHTML = Moon.svg(m.angle, 20, Store.settings.south);
  $('clock').textContent = fmtTime(Date.now());
}
function balloon(title, text, run, ic = 'moon') {
  const el = h('button', { class: 'balloon' }, h('b', {}, pic(ic, 22), title), text);
  $('layer').append(el);
  const t = setTimeout(() => el.remove(), 9000);
  el.addEventListener('click', () => { clearTimeout(t); el.remove(); if (run) run(); });
}

function applyLook() {
  document.body.dataset.theme = Store.settings.theme;
  document.documentElement.style.fontSize = 15 * Store.settings.size + 'px';
}
function bootScreen() {
  const b = $('boot');
  fill(b, h('div', { class: 'logo' }, h('div', { html: EMBLEM(120) }), h('h1', {}, 'Grimore', h('sup', {}, 'XP'))), h('div', { class: 'prog' }, h('i')));
  return new Promise(done => {
    const end = () => { clearTimeout(t); b.style.opacity = 0; setTimeout(() => { fill(b); b.style.opacity = ''; }, 350); done(); };
    const t = setTimeout(end, 1900); b.addEventListener('click', end, { once: true });
  });
}
function loginScreen() {
  const b = $('boot');
  if ($('login')) return;
  fill(b, h('div', { id: 'login' }, h('div', { html: EMBLEM(92) }), h('h1', {}, 'Grimore'), h('button', { onclick: () => Native.unlock() }, pic('lock', 44), 'Tap to unlock')));
}
