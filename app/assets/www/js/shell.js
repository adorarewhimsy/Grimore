// The desktop itself: wallpaper, icons, Start menu, taskbar tray, startup and lock screens.

const EMBLEM = s => `<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true"><path d="M31 5A27 27 0 0 0 31 59V32H5" fill="none"/><g stroke="#0b0b12" stroke-width="1"><path d="M30 6A26 26 0 0 0 6 30h24z" fill="#f0603c"/><path d="M34 6a26 26 0 0 1 24 24H34z" fill="#7cc142"/><path d="M6 34a26 26 0 0 0 24 24V34z" fill="#4a90e6"/><path d="M58 34a26 26 0 0 1-24 24V34z" fill="#f4bd2c"/></g><path d="M38 14a19 19 0 1 0 0 36 15.500 15.500 0 1 1 0-36z" fill="#fffbe9" stroke="#0b0b12" stroke-width="1"/><path d="${PENTA(41, 32, 7.5)}Z" fill="#fffbe9" stroke="#0b0b12" stroke-width=".6"/></svg>`.replace(/15\.500/g, '15.5');

const APPS = {
  spells: ['Spellbook', 'spellbook', () => openLibrary('spells')],
  ingredients: ['Ingredients', 'ingredients', () => openLibrary('ingredients')],
  crystals: ['Crystals', 'crystal', () => openLibrary('crystals')],
  shelf: ['My Supplies', 'shelf', () => openShelf()],
  paths: ['Deities and Paths', 'temple', () => openLibrary('paths')],
  ancestors: ['Ancestors', 'ancestors', () => openAncestors()],
  oils: ['Oils', 'oil', () => openOils()],
  journal: ['Journal', 'journal', () => openLibrary('journal')],
  tarot: ['Tarot', 'tarot', () => openTarot()],
  oracle: ['Oracle', 'oracle', () => openOracle()],
  wheel: ['Wheel of the Year', 'wheel', () => openWheel()],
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
const ON_DESKTOP = ['spells', 'ingredients', 'crystals', 'shelf', 'oils', 'paths', 'ancestors', 'journal', 'tarot', 'oracle', 'wheel', 'moon', 'sigil', 'school', 'paint', 'pictures', 'voice', 'control', 'bin'];

const WALLS = { hill: 'Midnight hill', stones: 'Standing stones', forest: 'Moonlit forest', aurora: 'Northern lights', sea: 'Silver sea', cave: 'Crystal cave', window: 'Witch\'s window', circle: 'Rune circle', plain: 'Plain' };
function wallpaper() {
  const s = Store.settings, box = $('wall');
  if (s.season) { box.innerHTML = scene('season'); return; }
  if (s.wall.startsWith('photo:')) {
    const p = Store.get('photos', s.wall.slice(6));
    if (p && !p.deleted) { fill(box, h('img', { src: media(p.files[0]), alt: '' })); return; }
  }
  if (!WALLS[s.wall]) s.wall = 'hill';
  box.innerHTML = scene(s.wall);
}
/** One wallpaper as a picture. `tag` keeps the parts of several pictures on one page from mixing. */
function scene(name, tag = '', which) {
  const s = Store.settings, m = Moon.at(Date.now());
  let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stars = Array.from({ length: 90 }, () => `<circle cx="${(r() * 400).toFixed()}" cy="${(r() * 520).toFixed()}" r="${(.4 + r() * 1.1).toFixed(1)}" opacity="${(.3 + r() * .7).toFixed(2)}"/>`).join('');
  const sky = `<linearGradient id="w1" x2="0" y2="1"><stop offset="0" stop-color="#05050a"/><stop offset=".55" style="stop-color:var(--c)"/><stop offset=".78" style="stop-color:var(--b)"/><stop offset="1" style="stop-color:var(--c)"/></linearGradient>`;
  const moonAt = (x, y, z) => `<circle cx="${x}" cy="${y}" r="${z * 1.25}" fill="url(#w4)"/><g transform="translate(${x} ${y})">${Moon.svg(m.angle, z, s.south, true).replace('<svg class="moon"', `<svg x="${-z / 2}" y="${-z / 2}"`)}</g>`;
  const glow = '<radialGradient id="w4"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>';
  const grad = (id, ...c) => `<linearGradient id="${id}" x2="0" y2="1">${c.map((v, i) => `<stop offset="${i / (c.length - 1)}" style="stop-color:${v}"/>`).join('')}</linearGradient>`;
  const R = (a, b) => a + r() * (b - a);
  const art = {
    hill: () => `<defs>${sky}<linearGradient id="w2" x1=".1" x2=".7" y2="1"><stop offset="0" style="stop-color:var(--a)"/><stop offset=".4" style="stop-color:var(--c)"/><stop offset="1" stop-color="#050508"/></linearGradient><linearGradient id="w3" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c)"/><stop offset="1" stop-color="#030305"/></linearGradient><radialGradient id="w4"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <rect width="400" height="800" fill="url(#w1)"/><g fill="#fff">${stars}</g><circle cx="290" cy="175" r="130" fill="url(#w4)"/><g transform="translate(290 175)">${Moon.svg(m.angle, 104, s.south, true).replace('<svg class="moon"', '<svg x="-52" y="-52"')}</g>
      <g fill="#cfd6ff" opacity=".07"><ellipse cx="90" cy="430" rx="170" ry="16"/><ellipse cx="330" cy="470" rx="190" ry="14"/><ellipse cx="180" cy="505" rx="220" ry="12"/></g>
      <path d="M0 590Q130 500 262 548T400 540V800H0z" fill="url(#w2)"/><path d="M0 590Q130 500 262 548T400 540" fill="none" style="stroke:var(--hi)" stroke-opacity=".45"/>
      <g fill="#040407"><path d="M60 556l3-32 12-2 3 30zM88 545l1-37 13 1 2 32zM118 538l4-30 11 2 0 27zM84 511l2-7 50 3-1 7z"/></g>
      <path d="M0 690Q110 610 250 668T400 640V800H0z" fill="url(#w3)"/>
      <g stroke="#030305" fill="none" stroke-linecap="round"><path d="M352 660q-6-50 2-92" stroke-width="8"/><path d="M353 600q-20-22-36-28M353 590q16-26 32-30M354 572q-8-24-20-36M354 572q6-22 18-34M328 578l-6-16M372 566l12-2M342 548l-10-4M364 552l0-14" stroke-width="2.6"/></g>`,
    circle: () => `<defs>${sky}</defs><rect width="400" height="800" fill="url(#w1)"/><g fill="#fff" opacity=".7">${stars}</g><g transform="translate(200 410)" fill="none" style="stroke:var(--hi)"><g stroke-width="1.6"><circle r="160"/><circle r="150"/><path d="${PENTA(0, 0, 150)}Z"/><circle r="57" stroke-opacity=".5"/></g>${Sigil.RUNES.map((u, i) => `<g transform="rotate(${i * 15}) translate(0 -178) scale(13) translate(-.3 -.5)"><path stroke-width=".11" stroke-opacity=".8" d="${Sigil.d(u.strokes)}"/></g>`).join('')}</g>`,
    stones: () => `<defs>${sky}${glow}${grad('w5', '#3b3d4c', '#0b0b11')}${grad('w6', 'var(--c)', '#040406')}</defs><rect width="400" height="800" fill="url(#w1)"/><g fill="#fff">${stars}</g>${moonAt(200, 190, 120)}
      <path d="M0 560Q200 500 400 560V800H0z" fill="url(#w6)"/><g fill="url(#w5)" stroke="#000" stroke-opacity=".5"><path d="M28 592l7-118 34-7 7 128zM96 560l5-98 28-4 5 103zM268 560l5-102 27 3 6 100zM326 595l6-126 35 5 7 122z"/><path d="M20 474l62-10 4-18-64 7zM92 458l46-6 2-15-50 5zM262 455l50 5 1-16-50-6zM318 468l60 7 3-19-62-8z"/><path d="M156 545l4-68 20-3 3 72zM218 546l3-70 21 2 3 69zM152 474l98-4 1-13-100 3z"/></g>
      <g style="stroke:var(--hi)" stroke-opacity=".4" fill="none"><path d="M76 467l7 128M134 458l5 103M367 474l7 122M300 461l6 100"/></g><path d="M0 660Q160 590 400 650V800H0z" fill="#050508"/><g stroke="#050508" stroke-width="2">${Array.from({ length: 70 }, () => { const x = R(0, 400), y = 648 - 34 * Math.sin(x / 400 * 3) + R(0, 10); return `<path d="M${x.toFixed()} ${y.toFixed()}l${R(-5, 5).toFixed()} ${(-R(8, 22)).toFixed()}"/>`; }).join('')}</g>`,
    forest: () => { const tree = (x, b, z) => { let d = ''; for (let i = 0; i < 6; i++) { const w = z * (.1 + i * .062), y = b - z + i * z * .15; d += `M${x} ${(y - z * .1).toFixed()}L${(x - w).toFixed()} ${(y + z * .15).toFixed()}H${(x + w).toFixed()}Z`; } return d + `M${x - z * .025} ${b - z * .12}h${z * .05}v${z * .14}h${-z * .05}z`; };
      const row = (n, b, lo, hi) => Array.from({ length: n }, (_, i) => tree(Math.round((i + R(.1, .9)) * 400 / n), b + R(-12, 12), R(lo, hi))).join('');
      return `<defs>${sky}${glow}${grad('w7', 'rgba(255,255,255,0)', 'rgba(210,225,255,.16)', 'rgba(255,255,255,0)')}</defs><rect width="400" height="800" fill="url(#w1)"/><g fill="#fff">${stars}</g>${moonAt(120, 170, 110)}
      <path d="${row(13, 540, 120, 190)}V800z" style="fill:var(--b)" opacity=".55"/><rect y="430" width="400" height="150" fill="url(#w7)"/><path d="${row(8, 640, 170, 250)}" style="fill:var(--c)"/><rect y="600" width="400" height="200" style="fill:var(--c)"/><rect y="520" width="400" height="160" fill="url(#w7)"/><path d="${row(4, 775, 200, 330)}" fill="#050508"/><path d="M0 755Q200 725 400 750V800H0z" fill="#050508"/>
      <g style="fill:var(--hi)">${Array.from({ length: 24 }, () => `<circle cx="${R(10, 390).toFixed()}" cy="${R(480, 740).toFixed()}" r="${R(1, 2.6).toFixed(1)}" opacity="${R(.3, .95).toFixed(2)}"/>`).join('')}</g>`; },
    aurora: () => `<defs>${sky}${glow}<filter id="w8" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter>${grad('w9', 'rgba(0,0,0,0)', 'var(--hi)', 'rgba(0,0,0,0)')}${grad('w10', 'rgba(0,0,0,0)', '#58e6a8', 'rgba(0,0,0,0)')}</defs><rect width="400" height="800" fill="#04050c"/><rect width="400" height="800" fill="url(#w1)" opacity=".5"/><g fill="#fff">${stars}</g>
      <g filter="url(#w8)">${[[60, .5, 'w9'], [150, .42, 'w10'], [235, .5, 'w9']].map(([y, o, f], k) => `<path opacity="${o}" fill="url(#${f})" d="M-20 ${y + 120}C80 ${y - 40} 150 ${y + 190} 240 ${y + 40 + k * 10}S360 ${y + 60} 430 ${y - 30}V${y + 190}C340 ${y + 250} 300 ${y + 170} 230 ${y + 230}S60 ${y + 330} -20 ${y + 300}Z"/>`).join('')}</g>${moonAt(320, 120, 60)}
      <path d="M0 610l60-85 38 40 72-120 62 96 40-46 74 92 54-44V800H0z" fill="#0a0d18"/><path d="M170 445l-26 43 20-8 10 14 14-12 18 16zM272 495l-14 17 14-4 12 12 10-6z" fill="#dfe8ff" opacity=".55"/><path d="M0 690Q200 640 400 690V800H0z" fill="#04050a"/><path d="M0 690Q200 640 400 690" style="stroke:var(--hi)" stroke-opacity=".4" fill="none"/>`,
    sea: () => `<defs>${sky}${glow}${grad('w11', 'var(--b)', 'var(--c)', '#030306')}</defs><rect width="400" height="800" fill="url(#w1)"/><g fill="#fff">${stars}</g>${moonAt(200, 250, 150)}<rect y="470" width="400" height="330" fill="url(#w11)"/>
      <g fill="#fff">${Array.from({ length: 90 }, (_, i) => { const y = 474 + Math.pow(i / 90, 1.5) * 300, w = 14 + (y - 470) * .32, x = 200 + R(-1, 1) * w; return `<rect x="${(x - w * .3).toFixed()}" y="${y.toFixed(1)}" width="${(w * R(.2, .7)).toFixed()}" height="${(1 + (y - 470) / 130).toFixed(1)}" rx="1" opacity="${R(.15, .6).toFixed(2)}"/>`; }).join('')}</g>
      <path d="M0 800V560q30-14 44 20 26-6 34 40 30 0 40 60 30 20 34 120zM400 800V600q-30-8-40 30-26 0-32 50-26 20-30 120z" fill="#040407"/><path d="M0 560q30-14 44 20 26-6 34 40 30 0 40 60" style="stroke:var(--hi)" stroke-opacity=".35" fill="none"/>`,
    cave: () => { const shard = (x, y, a, l, w, o) => `<g transform="translate(${x} ${y}) rotate(${a})" opacity="${o}"><path d="M${-w} 0L${-w * .8} ${-l * .8}L0 ${-l}V0z" style="fill:var(--a)"/><path d="M${w} 0L${w * .8} ${-l * .8}L0 ${-l}V0z" style="fill:var(--b)"/><path d="M${-w * .8} ${-l * .8}L0 ${-l}L${w * .8} ${-l * .8}L0 ${-l * .72}z" style="fill:var(--hi)"/><path d="M${-w * .45} ${-l * .1}V${-l * .7}" stroke="#fff" stroke-opacity=".45" stroke-width="2"/></g>`;
      const pile = (y, n, up, lo, hi, o) => Array.from({ length: n }, (_, i) => shard(Math.round((i + R(.1, .9)) * 440 / n - 20), y + R(-8, 12), (up ? 0 : 180) + R(-26, 26), R(lo, hi), R(11, 24), o)).join('');
      return `<defs><radialGradient id="w12" cy=".52" r=".7"><stop offset="0" style="stop-color:var(--a)" stop-opacity=".75"/><stop offset=".45" style="stop-color:var(--c)"/><stop offset="1" stop-color="#030305"/></radialGradient></defs><rect width="400" height="800" fill="#030305"/><rect width="400" height="800" fill="url(#w12)"/>${pile(20, 8, false, 90, 210, .6)}${pile(700, 9, true, 110, 250, .5)}<path d="M0 0H400V70Q330 20 260 62T120 50 0 90z" fill="#050508"/>${pile(790, 8, true, 110, 220, 1)}<path d="M0 800V745Q90 700 190 750T400 730V800z" fill="#050508"/><g fill="#fff">${Array.from({ length: 30 }, () => `<circle cx="${R(0, 400).toFixed()}" cy="${R(200, 640).toFixed()}" r="${R(.6, 1.9).toFixed(1)}" opacity="${R(.3, .9).toFixed(2)}"/>`).join('')}</g>`; },
    window: () => `<defs>${sky}${glow}<radialGradient id="w13"><stop offset="0" stop-color="#ffc766" stop-opacity=".6"/><stop offset="1" stop-color="#ff9a2e" stop-opacity="0"/></radialGradient>${grad('w14', '#3c2716', '#160c06')}<clipPath id="w15"><path d="M70 590V270a130 130 0 0 1 260 0v320z"/></clipPath></defs><rect width="400" height="800" fill="#0c0a0e"/><rect width="400" height="800" style="fill:var(--c)" opacity=".35"/>
      <g clip-path="url(#w15)"><rect width="400" height="800" fill="url(#w1)"/><g fill="#fff">${stars}</g>${moonAt(245, 265, 96)}<path d="M60 540Q150 480 220 525T340 500V600H60z" fill="#050508"/></g><path d="M70 590V270a130 130 0 0 1 260 0v320zM200 140V590M70 300H330M70 445H330" fill="none" stroke="#2b1a0e" stroke-width="11"/>
      <circle cx="98" cy="520" r="120" fill="url(#w13)"/><circle cx="318" cy="535" r="95" fill="url(#w13)"/><path d="M30 590H370v26H30z" fill="url(#w14)"/><path d="M82 590v-58h32v58z" fill="#efe6cf"/><path d="M98 486q15 19 0 38-15-19 0-38z" fill="#ffd36b"/><path d="M306 590v-38h24v38z" style="fill:var(--a)"/><path d="M318 516q12 15 0 30-12-15 0-30z" fill="#ffd36b"/>
      <path d="M180 590q-22-3-22-25t14-27v-16h28v16q14 5 14 27t-22 25z" style="fill:var(--hi)" opacity=".55"/><path d="M168 522h36v-10h-36z" fill="#8a5a32"/><path d="M232 590q-4-34 14-40l-4-16 12 9 12-9-3 16q16 8 11 40zM274 586q20 0 16-24" fill="#040406" stroke="#040406" stroke-width="5" stroke-linecap="round"/><path d="M230 590h44" stroke="#040406" stroke-width="6"/>
      <g fill="#3f5b34">${[60, 120, 270, 335].map(x => `<path d="M${x} 92v40M${x} 130q-16 20-10 46 10-12 10-46M${x} 130q16 20 10 46-10-12-10-46M${x} 130q-4 34 0 58 4-24 0-58" stroke="#3f5b34" stroke-width="2"/>`).join('')}</g><path d="M0 92H400" stroke="#2b1a0e" stroke-width="7"/><rect y="616" width="400" height="184" fill="#08060a"/>`,
    season: () => seasonScene(r, moonAt, stars, which),
    plain: () => '<rect width="400" height="800" style="fill:var(--c)"/><rect width="400" height="800" opacity=".45"/>',
  }[name] || null;
  const svg = `<svg class="scene" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${art()}</svg>`;
  return tag ? svg.replace(/(id="|url\(#)(w\d+x?)/g, `$1${tag}$2`) : svg;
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
      h('div', { class: 'l' }, ['spells', 'ingredients', 'crystals', 'paths', 'ancestors', 'journal', 'wheel', 'tarot', 'oracle', 'sigil', 'moon'].map(k => b(k, 32)), h('hr'), h('button', { onclick: go(() => openEntry('journal', newEntry('journal'), true)) }, pic('journal', 32), 'Write in journal')),
      h('div', { class: 'r' }, ['shelf', 'paint', 'pictures', 'voice', 'school'].map(k => b(k, 24)), h('hr'), ['search', 'control', 'bin', 'help'].map(k => b(k, 24)))),
    h('footer', {}, Native.lockEnabled() && h('button', { onclick: go(() => { Store.flush(); Native.lockNow(); }) }, pic('lock', 24), 'Lock'), h('button', { onclick: go(turnOff) }, pic('power', 24), 'Turn off'))));
  smenu = layer(shade, () => { smenu = null; $('start').classList.remove('on'); });
  $('start').classList.add('on');
}
async function turnOff() {
  const yes = await dialog({ title: 'Turn off Grimore', body: h('div', { class: 'msg' }, pic('power', 38), h('div', {}, 'Your work is saved. Close the grimoire?')), buttons: [['Turn off', true, true], ['Cancel', null]] });
  if (yes) { Store.flush(); Sound.play('off'); setTimeout(() => Native.quit(), Store.settings.sounds ? 900 : 0); }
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
