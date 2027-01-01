// The drawing surface, drawing pages, the sigil generator and Sigil School.

const PAPERS = { black: 'Black', parchment: 'Parchment', white: 'White', lined: 'Lined, for handwriting', grid: 'Grid' };
function drawPaper(c, kind, w, hh) {
  c.fillStyle = { black: '#0b0b10', white: '#fafafa', lined: '#f5efdc', grid: '#0f1016' }[kind] || '#e6d3a3';
  c.fillRect(0, 0, w, hh);
  if (kind === 'parchment') {
    const r = c.createRadialGradient(w / 2, hh * .45, w * .2, w / 2, hh / 2, hh * .75); r.addColorStop(0, '#efe0b8'); r.addColorStop(.7, '#d9c18b'); r.addColorStop(1, '#a98650'); c.fillStyle = r; c.fillRect(0, 0, w, hh);
    let s = 5; const n = () => (s = s * 16807 % 2147483647) / 2147483647; c.fillStyle = 'rgba(96,64,20,.07)';
    for (let i = 0; i < 260; i++) { c.beginPath(); c.ellipse(n() * w, n() * hh, 2 + n() * 16, 1 + n() * 5, n() * 3, 0, 7); c.fill(); }
  }
  if (kind === 'lined') { c.fillStyle = '#a9bad4'; for (let y = 130; y < hh; y += 78) c.fillRect(0, y, w, 2); c.fillStyle = '#d99'; c.fillRect(110, 0, 2, hh); }
  if (kind === 'grid') { c.fillStyle = '#2b2f3f'; for (let y = 0; y < hh; y += 80) c.fillRect(0, y, w, 2); for (let x = 0; x < w; x += 80) c.fillRect(x, 0, 2, hh); }
}

/** A page that can be drawn on. Strokes are kept as points, so undo simply draws them again. */
class Surface {
  constructor({ w, h: hh, paper = 'black', onchange, onpen }) {
    Object.assign(this, { w, h: hh, paper, onchange, onpen, tool: 'pen', color: '#ffffff', size: 9, sym: 'off', ops: [], undone: [], base: null, penOnly: Store.settings.penOnly });
    const cv = () => { const c = document.createElement('canvas'); c.width = w; c.height = hh; return c; };
    this.back = cv(); this.ink = cv(); this.top = cv();
    this.x = this.ink.getContext('2d'); this.t = this.top.getContext('2d');
    this.guideBox = h('div', { style: 'pointer-events:none;color:#7d8fb5' });
    this.sheet = h('div', { class: 'sheet' }, this.back, this.guideBox, this.ink, this.top);
    this.el = h('div', { class: 'stage' }, this.sheet);
    new ResizeObserver(() => this.fit()).observe(this.el);
    this.setPaper(paper);
    this.top.addEventListener('pointerdown', e => this.down(e));
    this.top.addEventListener('pointermove', e => this.move(e));
    for (const t of ['pointerup', 'pointercancel']) this.top.addEventListener(t, e => this.up(e));
    this.el.addEventListener('contextmenu', e => e.preventDefault());
  }
  fit() { const k = Math.min((this.el.clientWidth - 8) / this.w, (this.el.clientHeight - 8) / this.h); if (k > 0) { this.sheet.style.width = this.w * k + 'px'; this.sheet.style.height = this.h * k + 'px'; } }
  setPaper(p) { this.paper = p; drawPaper(this.back.getContext('2d'), p, this.w, this.h); }
  guide(strokes) { // strokes run from -1 to 1 and are centered on the page
    const r = this.h / this.w;
    this.guideBox.innerHTML = strokes ? `<svg width="100%" height="100%" viewBox="-1.08 ${-1.08 * r} 2.16 ${2.16 * r}" fill="none" stroke="currentColor" stroke-width=".035" stroke-linecap="round" stroke-linejoin="round" opacity=".6"><path d="${Sigil.d(strokes)}"/></svg>` : '';
  }
  point(e) { const r = this.top.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * this.w, (e.clientY - r.top) / r.height * this.h, e.pointerType === 'pen' ? e.pressure : .5]; }
  down(e) {
    if (e.pointerType === 'pen' && !this.penOnly && !this.sawPen) { this.sawPen = true; this.penOnly = true; if (this.onpen) this.onpen(); if (this.op) this.cancel(); }
    if ((this.penOnly && e.pointerType === 'touch') || this.op) return;
    e.preventDefault(); this.top.setPointerCapture(e.pointerId); this.pid = e.pointerId;
    const rub = e.pointerType === 'pen' && (e.buttons & 2 || e.buttons & 32);
    this.op = { tool: rub ? 'eraser' : this.tool, color: this.color, size: this.size, sym: this.sym, pts: [this.point(e)] };
    this.preview();
  }
  move(e) {
    if (!this.op || e.pointerId !== this.pid) return;
    const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [], pts = this.op.pts, shape = this.op.tool === 'line' || this.op.tool === 'circle';
    for (const q of list.length ? list : [e]) {
      const p = this.point(q), last = pts[pts.length - 1];
      if (shape) { pts[1] = p; continue; }
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 1.2) continue;
      pts.push(p); this.segment(this.x, this.op, pts.length - 1);
    }
    if (shape) this.preview();
  }
  up(e) {
    if (!this.op || e.pointerId !== this.pid) return;
    const op = this.op; this.op = null; this.t.clearRect(0, 0, this.w, this.h);
    if (e.type === 'pointercancel' && op.pts.length < 3) { this.redraw(); return; }
    if (op.tool === 'line' || op.tool === 'circle') { if (op.pts.length > 1) this.whole(this.x, op); else return; } else this.tail(this.x, op);
    this.ops.push(op); this.undone = []; if (this.onchange) this.onchange();
  }
  cancel() { this.op = null; this.t.clearRect(0, 0, this.w, this.h); this.redraw(); }
  preview() { if (this.op.tool === 'line' || this.op.tool === 'circle') { this.t.clearRect(0, 0, this.w, this.h); if (this.op.pts[1]) this.whole(this.t, this.op); } }

  /** Runs `draw` once for each copy the symmetry setting asks for. */
  copies(c, op, draw) {
    const cx = this.w / 2, cy = this.h / 2, n = op.sym === 'mirror' ? 2 : +op.sym || 1;
    for (let i = 0; i < n; i++) {
      c.save(); c.translate(cx, cy); if (op.sym === 'mirror') { if (i) c.scale(-1, 1); } else c.rotate(i * 2 * Math.PI / n); c.translate(-cx, -cy);
      c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = op.color;
      if (op.tool === 'eraser') c.globalCompositeOperation = 'destination-out';
      if (op.tool === 'glow') { c.shadowColor = op.color; c.shadowBlur = op.size * 2.4; }
      draw(c); c.restore();
    }
  }
  width(op, p) { return op.tool === 'eraser' ? op.size * 3.2 : op.tool === 'brush' ? op.size * (.15 + 3.4 * p * p * 1.15) : op.size * (.4 + 1.2 * p); }
  segment(c, op, i) {
    const a = op.pts[i - 2], b = op.pts[i - 1], d = op.pts[i], from = a ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : b, to = [(b[0] + d[0]) / 2, (b[1] + d[1]) / 2];
    this.copies(c, op, k => { k.lineWidth = this.width(op, (b[2] + d[2]) / 2); k.beginPath(); k.moveTo(...from); k.quadraticCurveTo(b[0], b[1], ...to); k.stroke(); });
  }
  tail(c, op) {
    const n = op.pts.length, a = op.pts[n - 2], b = op.pts[n - 1];
    this.copies(c, op, k => { k.lineWidth = this.width(op, b[2]); k.beginPath(); if (a) { k.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); k.lineTo(b[0], b[1]); } else { k.moveTo(b[0], b[1]); k.lineTo(b[0] + .1, b[1]); } k.stroke(); });
  }
  whole(c, op) {
    if (op.tool === 'line' || op.tool === 'circle') {
      const [a, b] = op.pts;
      this.copies(c, op, k => { k.lineWidth = op.size; k.beginPath(); if (op.tool === 'line') { k.moveTo(a[0], a[1]); k.lineTo(b[0], b[1]); } else k.arc(a[0], a[1], Math.hypot(b[0] - a[0], b[1] - a[1]), 0, 7); k.stroke(); });
    } else { for (let i = 1; i < op.pts.length; i++) this.segment(c, op, i); this.tail(c, op); }
  }
  redraw() { this.x.clearRect(0, 0, this.w, this.h); if (this.base) this.x.drawImage(this.base, 0, 0); for (const op of this.ops) op.tool === 'clear' ? this.x.clearRect(0, 0, this.w, this.h) : this.whole(this.x, op); }
  undo() { if (!this.ops.length) return; this.undone.push(this.ops.pop()); this.redraw(); this.onchange && this.onchange(); }
  redo() { if (!this.undone.length) return; this.ops.push(this.undone.pop()); this.redraw(); this.onchange && this.onchange(); }
  clear() { this.ops.push({ tool: 'clear', pts: [] }); this.undone = []; this.redraw(); this.onchange && this.onchange(); }
  flat() { const c = document.createElement('canvas'); c.width = this.w; c.height = this.h; const x = c.getContext('2d'); x.drawImage(this.back, 0, 0); x.drawImage(this.ink, 0, 0); return c; }
}

const TOOL_ICON = {
  pen: 'M4 20l2-6L17 3l4 4L10 18zM14 6l4 4', brush: 'M21 3L10 14M10 14q-5-1-5 4 0 2-2 3 8 1 9-4z', glow: 'M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2 2M16.4 16.4l2 2M5.6 18.4l2-2M16.4 7.6l2-2M12 9a3 3 0 1 0 .1 0',
  eraser: 'M8 20L3 15 14 4l7 7-9 9zM8 9.5l7 7M8 20h13', line: 'M4 20L20 4', circle: 'M12 4a8 8 0 1 0 .1 0', undo: 'M9 5L4 10l5 5M4 10h10q6 0 6 6v3', redo: 'M15 5l5 5-5 5M20 10H10q-6 0-6 6v3', more: 'M5 12h.1M12 12h.1M19 12h.1',
};
const glyph = k => h('span', { style: 'display:flex', html: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k === 'more' ? 4 : 2}" stroke-linecap="round" stroke-linejoin="round"><path d="${TOOL_ICON[k]}"/></svg>` });
const PALETTE = ['#ffffff', '#9a9ca8', '#000000', '#6fb0ff', '#1f4fd0', '#b67cff', '#ff4d5a', '#8c0f1c', '#ff9a3c', '#ffd84d', '#8dff4a', '#1f8a3a'];

function openDrawings() {
  WM.open({ id: 'drawings', title: 'Drawing Pages', icon: 'paint', w: 42, h: 42, build: win => {
    const box = h('div', { class: 'scroll' });
    WM.watch(win, () => { const all = Store.live('drawings').sort((a, b) => b.updated - a.updated); fill(box, all.length ? h('div', { class: 'grid' }, all.map(d => h('button', { class: 'thumb', onclick: () => openPaint(d) }, artOf('drawings', d), h('span', {}, d.name)))) : empty('paint', 'Draw sigils, sketch your altar, or handwrite a page with the S Pen.', h('button', { class: 'btn main', onclick: () => openPaint() }, 'Start a page'))); });
    return h('div', { class: 'pane' }, h('div', { class: 'bar' }, h('button', { class: 'tool', onclick: () => openPaint() }, pic('paint', 22), 'New drawing'), h('button', { class: 'tool', onclick: () => openPaint(null, { paper: 'lined' }) }, pic('journal', 22), 'New written page')), box);
  } });
}

/** opts: paper, guide (strokes to draw over), name, kind, onsave(drawing) after the first save */
function openPaint(d, opts = {}) {
  const key = d ? d.id : uid();
  WM.open({ id: 'paint:' + key, title: d ? d.name : opts.name || 'New drawing', icon: 'paint', w: 46, h: 50, max: WM.area().W < 620, build: win => {
    const paper = d ? d.paper : opts.paper || 'black', guide = d ? d.guide : opts.guide;
    let dirty = false, timer = 0, chain = Promise.resolve(), showGuide = !!guide;
    const status = h('span', {}, d ? 'Saved' : 'Saves as you draw');
    const s = new Surface({ w: 1200, h: 1600, paper, onchange: () => mark(), onpen: () => { status.textContent = 'S Pen found. Touch is ignored on this page.'; } });
    if (paper === 'lined') { s.color = '#1b2f6b'; s.size = 5; } else if (paper === 'white' || paper === 'parchment') s.color = '#000000';
    if (guide) s.guide(guide);
    const mark = () => { dirty = true; un.disabled = !s.ops.length; re.disabled = !s.undone.length; clearTimeout(timer); timer = setTimeout(save, 1800); };
    const save = () => chain = chain.then(async () => {
      clearTimeout(timer); if (!dirty) return; dirty = false;
      try {
        const files = [key + '.png', key + '_t.jpg', key + '_i.png'], flat = s.flat();
        await saveCanvas(files[2], s.ink); await saveCanvas(files[0], flat); await saveCanvas(files[1], scaled(flat, s.w, s.h, 320, true), 'image/jpeg', .85);
        if (d) { d.paper = s.paper; Store.touch('drawings', d); }
        else { d = Store.add('drawings', { id: key, name: opts.name || (s.paper === 'lined' ? 'Written page' : 'Drawing') + ', ' + fmtDate(Date.now(), { day: 'numeric', month: 'short' }), kind: opts.kind || 'Page', paper: s.paper, guide: guide || null, files }); WM.rename(win, d.name); if (opts.onsave) opts.onsave(d); }
        status.textContent = 'Saved on this phone';
      } catch (e) { dirty = true; msgBox({ icon: 'error', title: 'Could not save', text: 'This drawing was not saved. The phone may be out of storage space.' }); }
    });
    if (d) { const img = new Image(); img.onload = () => { s.base = img; s.redraw(); }; img.src = media(d.files[2]) + '?' + d.updated; }
    const tools = ['pen', 'brush', 'glow', 'eraser', 'line', 'circle'].map(t => h('button', { class: 'tool', 'aria-label': { pen: 'Pen', brush: 'Brush', glow: 'Glowing pen', eraser: 'Eraser', line: 'Straight line', circle: 'Circle' }[t], onclick: () => { s.tool = t; showTool(); } }, glyph(t)));
    const showTool = () => tools.forEach((b, i) => b.classList.toggle('on', ['pen', 'brush', 'glow', 'eraser', 'line', 'circle'][i] === s.tool));
    const un = h('button', { class: 'tool', 'aria-label': 'Undo', disabled: true, onclick: () => s.undo() }, glyph('undo')), re = h('button', { class: 'tool', 'aria-label': 'Redo', disabled: true, onclick: () => s.redo() }, glyph('redo'));
    const pal = h('div', { class: 'pal' }, PALETTE.map(c => h('button', { style: 'background:' + c, 'aria-label': 'Color ' + c, onclick: () => { s.color = c; if (s.tool === 'eraser') { s.tool = 'pen'; showTool(); } showColor(); } })));
    const showColor = () => [...pal.children].forEach((b, i) => b.classList.toggle('on', PALETTE[i] === s.color));
    const more = e => { const at = under(e); menu([
      { icon: 'journal', label: 'Paper: ' + PAPERS[s.paper].split(',')[0], do: () => menu(Object.entries(PAPERS).map(([k, n]) => ({ label: n, on: k === s.paper, do: () => { s.setPaper(k); mark(); } })), ...at) },
      { icon: 'sigil', label: 'Symmetry: ' + SYM[s.sym], do: () => menu(Object.entries(SYM).map(([k, n]) => ({ label: n, on: k === s.sym, do: () => { s.sym = k; status.textContent = 'Symmetry: ' + n; } })), ...at) },
      { icon: 'paint', label: s.penOnly ? 'Allow finger drawing' : 'Ignore touch, S Pen only', do: () => { s.penOnly = !s.penOnly; s.sawPen = true; Store.set('penOnly', s.penOnly); status.textContent = s.penOnly ? 'Only the S Pen draws now.' : 'Fingers can draw now.'; } },
      guide && { icon: 'school', label: showGuide ? 'Hide the guide' : 'Show the guide', do: () => { showGuide = !showGuide; s.guide(showGuide ? guide : null); } },
      '-',
      { icon: 'folder', label: 'Rename', do: async () => { const n = await ask('Rename', 'Name', d ? d.name : ''); if (!n) return; if (!d) { dirty = true; await save(); } d.name = n; Store.touch('drawings', d); WM.rename(win, n); } },
      { icon: 'disk', label: 'Save a copy outside Grimore', do: async () => { dirty = dirty || !d; await save(); await chain; Native.copyOut(d.files[0], d.name.replace(/[\\/:*?"<>|]/g, '') + '.png'); } },
      { icon: 'warn', label: 'Clear the page', do: () => s.clear() },
      d && { icon: 'bin', label: 'Move to Recycle Bin', do: async () => { await save(); await chain; const x = d; Store.trash('drawings', x); win.onclose = null; WM.close(win); balloonBin(x.name, () => Store.restore('drawings', x)); } },
    ], ...at); };
    const SYM = { off: 'Off', mirror: 'Mirror', 3: '3 ways', 4: '4 ways', 5: '5 ways', 6: '6 ways', 8: '8 ways' };
    win.onclose = async () => { await save(); };
    const pause = () => save(); phone.addEventListener('pause', pause); win.cleanups.push(() => phone.removeEventListener('pause', pause));
    showTool(); showColor();
    return h('div', { class: 'pane' }, h('div', { class: 'bar tight' }, tools, h('span', { style: 'flex:1' }), un, re, h('button', { class: 'tool', 'aria-label': 'More', onclick: more }, glyph('more'))),
      s.el, h('div', { class: 'bar' }, pal, h('label', { style: 'flex:1;min-width:8rem;display:flex;align-items:center;gap:.5rem' }, 'Size', h('input', { type: 'range', min: 2, max: 40, value: s.size, oninput: e => { s.size = +e.target.value; } }))), h('div', { class: 'status' }, status));
  } });
}

// ---- Sigil generator ----
const METHODS = {
  fuse: ['Letter fusion', 'The classic method. The letters left over are turned, flipped and joined into one shape. Nobody else can read it.'],
  wheel: ['Witch\'s wheel', 'Each letter has a place on the wheel. A line joins them in order, from the small circle to the crossbar.'],
  square: ['Planetary square', 'Letters become numbers, and a line joins them on a square that belongs to a planet. Choose the planet that suits your aim.'],
  rune: ['Bindrune', 'Letters become Elder Futhark runes that share one upright stave.'],
};
const sig = { text: '', vowels: false, method: 'fuse', planet: 'Saturn', frame: 'circle', seed: 1 };
const sigSpec = () => ({ text: sig.text.trim(), letters: Sigil.reduce(sig.text, sig.vowels).letters, method: sig.method, planet: sig.planet, frame: sig.frame, seed: sig.seed });
function sigilArt(spec, guide) {
  const b = Sigil.build(spec);
  let svg = Sigil.svg(b.strokes, 300, .042);
  if (guide && b.guide) svg = svg.replace('<path', Sigil.guideSvg(b.guide, spec.planet) + '<path');
  return svg;
}
async function copySigil(spec, name) {
  const c = document.createElement('canvas'); c.width = c.height = 1400; const x = c.getContext('2d');
  x.fillStyle = '#0b0b10'; x.fillRect(0, 0, 1400, 1400); x.translate(700, 700); x.scale(600, 600); x.lineWidth = .045; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = getComputedStyle(document.body).getPropertyValue('--hi').trim();
  x.stroke(new Path2D(Sigil.d(Sigil.build(spec).strokes)));
  try { await saveCanvas('copy.png', c); Native.copyOut('copy.png', (name || 'Sigil').replace(/[\\/:*?"<>|]/g, '') + '.png'); } catch (e) { msgBox({ icon: 'error', title: 'Sigil', text: 'The copy could not be made. The phone may be out of space.' }); }
}
function openSigils() {
  WM.open({ id: 'sigils', title: 'Sigil Generator', icon: 'sigil', w: 44, h: 48, build: win => {
    const t = tabs([['make', 'Create', sigilMaker], ['mine', 'My sigils', sigilsMine]]);
    const f = () => { if (t.current === 'mine') t.show('mine'); }; Store.listeners.add(f); win.cleanups.push(() => Store.listeners.delete(f));
    return t;
  } });
}
function sigilMaker() {
  const letters = h('div', { class: 'letters' }), said = h('p', { style: 'color:var(--dim);margin-top:.5rem' }), art = h('div', { class: 'sigbox' }), about = h('p', { style: 'color:var(--dim);margin:.5rem 0' }), planet = h('div'), runes = h('div', { style: 'margin-top:.6rem;color:var(--dim)' });
  const again = h('button', { class: 'btn', onclick: () => { sig.seed++; draw(); Native.buzz(10); } }, 'Try another shape'), save = h('button', { class: 'btn main', onclick: async () => { const spec = sigSpec(); const x = Store.add('sigils', { name: spec.text.length > 40 ? spec.text.slice(0, 38) + '…' : spec.text, spec, charged: null, notes: '' }); Sound.play('done'); openSigil(x); } }, 'Save sigil'),
    over = h('button', { class: 'btn', onclick: () => { const sp = sigSpec(); openPaint(null, { guide: Sigil.fit(Sigil.build(sp).strokes, .8), name: 'Sigil, ' + fmtDate(Date.now(), { day: 'numeric', month: 'short' }), kind: 'Sigil' }); } }, 'Draw over it');
  const draw = () => {
    const r = Sigil.reduce(sig.text, sig.vowels), spec = sigSpec(), b = Sigil.build(spec);
    fill(letters, ...r.steps.map(s => h('span', { class: s.out || 'keep' }, s.ch.trim())));
    said.textContent = r.letters ? `${r.letters.length} ${r.letters.length === 1 ? 'letter' : 'letters'} to work with: ${[...r.letters].join(' ')}` : sig.text.trim() ? 'No letters are left. Add a few more words, or keep the vowels.' : 'Crossed out letters are vowels and repeats.';
    art.innerHTML = r.letters ? sigilArt(spec, true) : `<span style="color:var(--dim);padding:2rem;text-align:center">Your sigil appears here</span>`;
    about.textContent = METHODS[sig.method][1];
    fill(planet, sig.method === 'square' ? h('label', { class: 'f' }, h('b', {}, 'Planet'), combo(Object.entries(Sigil.SQUARES).map(([k, v]) => [k, `${k}: ${v[0].toLowerCase()}`]), sig.planet, v => { sig.planet = v; draw(); }, 'Planet')) : '');
    fill(runes, ...(b.runes ? b.runes.map(u => h('div', {}, h('b', { style: 'color:var(--hi)' }, u.name), ': ' + u.meaning)) : []));
    again.style.display = sig.method === 'fuse' ? '' : 'none'; save.disabled = over.disabled = again.disabled = !r.letters;
  };
  const el = h('div', { class: 'scroll pad' },
    h('fieldset', {}, h('legend', {}, '1. Your intention'), growing({ value: sig.text, placeholder: 'I am safe and protected', 'aria-label': 'Your intention', maxlength: 200, oninput: e => { sig.text = e.target.value; sig.seed = 1; draw(); } }), h('p', { style: 'color:var(--dim);margin-top:.5rem' }, 'Write it in the present tense, as though it is already true.')),
    h('fieldset', {}, h('legend', {}, '2. Strike out letters'), letters, said, check('Keep the vowels', sig.vowels, v => { sig.vowels = v; draw(); })),
    h('fieldset', {}, h('legend', {}, '3. Make the shape'), combo(Object.entries(METHODS).map(([k, v]) => [k, v[0]]), sig.method, v => { sig.method = v; draw(); }, 'Method'), about, planet,
      h('label', { class: 'f' }, h('b', {}, 'Border'), combo(Object.entries(Sigil.FRAMES).map(([k, v]) => [k, v[0]]), sig.frame, v => { sig.frame = v; draw(); }, 'Border')), art, runes,
      h('div', { class: 'btns', style: 'margin-top:.8rem' }, save, over, again)));
  draw();
  return el;
}
function sigilsMine() {
  const all = [...Store.live('sigils').map(x => ['sigils', x]), ...Store.live('drawings').filter(d => d.kind === 'Sigil').map(x => ['drawings', x])].sort((a, b) => b[1].created - a[1].created);
  return h('div', { class: 'scroll' }, all.length ? h('div', { class: 'grid' }, all.map(([l, x]) => h('button', { class: 'thumb', onclick: () => openMedia(l, x) }, artOf(l, x), h('span', {}, x.name)))) : empty('sigil', 'Sigils you save will appear here, along with any you draw by hand over a generated one.'));
}
function openSigil(x) {
  WM.open({ id: 'sigil:' + x.id, title: 'Sigil', icon: 'sigil', w: 32, h: 46, build: win => {
    let shown = false; const root = h('div', { class: 'pane' });
    const draw = () => fill(root, 
      h('div', { class: 'bar' }, h('button', { class: 'tool', onclick: () => openPaint(null, { guide: Sigil.fit(Sigil.build(x.spec).strokes, .8), name: 'Sigil, ' + fmtDate(Date.now(), { day: 'numeric', month: 'short' }), kind: 'Sigil' }) }, pic('paint', 20), 'Draw over'), h('button', { class: 'tool', onclick: () => copySigil(x.spec, 'Sigil') }, pic('disk', 20), 'Save a copy'), h('span', { style: 'flex:1' }), h('button', { class: 'tool', 'aria-label': 'Move to Recycle Bin', onclick: () => { Store.trash('sigils', x); WM.closeId(win.id); balloonBin(x.name, () => Store.restore('sigils', x)); } }, pic('bin', 22))),
      h('div', { class: 'scroll pad page' }, h('div', { class: 'sigbox', html: sigilArt(x.spec) }),
        h('h2', {}, 'Intention'), shown ? h('div', { class: 'text' }, x.spec.text) : h('button', { class: 'btn', onclick: () => { shown = true; draw(); } }, 'Show the intention'), !shown && h('p', { style: 'color:var(--dim);margin-top:.4rem' }, 'Hidden, because many practitioners prefer to forget the words and let the sigil work.'),
        h('h2', {}, 'How it was made'), h('div', { class: 'text' }, `${METHODS[x.spec.method][0]}${x.spec.method === 'square' ? ', ' + x.spec.planet : ''}. Created ${fmtDate(x.created)}.`),
        h('h2', {}, 'Charging'), x.charged ? h('div', { class: 'text' }, `Charged ${fmtDate(x.charged)}, ${Moon.day(x.charged).name.toLowerCase()}.`) : h('p', { style: 'margin-bottom:.5rem' }, 'Charge it with breath, candlelight, moonlight or movement, then mark it here.'), h('button', { class: 'btn', onclick: () => { x.charged = x.charged ? null : Date.now(); Store.touch('sigils', x); if (x.charged) Sound.play('done'); draw(); } }, x.charged ? 'Undo' : 'Mark as charged'),
        h('h2', {}, 'Notes'), growing({ rows: 3, value: x.notes, placeholder: 'Where you used it, and what came of it', oninput: e => { x.notes = e.target.value; Store.save('sigils'); } })));
    draw(); return root;
  } });
}

// ---- Sigil School ----
const LESSONS = [
  ['What a sigil is', 'A sigil is a symbol that carries one intention. You turn a wish into words, the words into a shape, and the shape into something your mind can hold without worrying at it.\n\nThe modern letter method is usually credited to the English artist Austin Osman Spare, in the early 1900s. Older traditions have their own symbols, including planetary seals and runes.'],
  ['Write a clear intention', 'Use the present tense and say what you want, not what you fear. "I am calm when I speak" gives you more to hold than "I will stop being nervous".\n\nKeep it to one goal and one short sentence. If it has the word "and" in it, think about making two sigils.'],
  ['Reduce the letters', 'Cross out the vowels, then cross out every letter you have already used. "I am safe" leaves M, S and F.\n\nFewer letters make a cleaner shape. Keep the vowels if your sentence is very short.'],
  ['Design the shape', 'Draw the letters large, then start overlapping them. Share lines wherever you can: the upright of an F can also be the side of an M. Turn letters on their side and flip them over.\n\nKeep going until you no longer see letters. Then tidy it up, and add a circle, dots or crossbars if they feel right.'],
  ['Charge and release', 'Charging means giving the sigil your full attention for a moment. Hold it by candlelight, breathe on it, dance, sing, or leave it beneath the full moon.\n\nThen release it. Burn the paper safely, wash it away, or put it out of sight. Some sigils are kept instead, such as a protective one by the door.'],
  ['Use your sigils', 'Carve one into a candle, draw it in the steam on a mirror, stir it into your coffee or tuck it under your phone case.\n\nWrite the date and the moon phase in your journal, then look back a month later. Your own results are your best teacher.'],
  ['Trace with the S Pen', 'Open the Practice tab and choose a shape. Trace the faint guide slowly, in as few strokes as you can, and tap Check.\n\nOnce you score above 80, switch to "From memory" and draw it without the guide.'],
];
function openSchool() {
  WM.open({ id: 'school', title: 'Sigil School', icon: 'school', w: 44, h: 46, build: win => {
    const t = tabs([['learn', 'Lessons', () => h('div', { class: 'scroll page pad' }, LESSONS.map(([n, text], i) => h('div', { style: 'margin-bottom:1.5rem' }, h('h1', { style: 'margin-bottom:.4rem;color:var(--hi)' }, `${i + 1}. ${n}`), h('div', { class: 'text' }, text))), h('div', { class: 'btns' }, h('button', { class: 'btn main', onclick: () => t.show('practice') }, 'Practice shapes'), h('button', { class: 'btn', onclick: openSigils }, 'Open the generator')))],
      ['practice', 'Practice', () => h('div', { class: 'scroll' }, Object.entries(Sigil.PRACTICE).map(([cat, items]) => [h('div', { class: 'group' }, cat), h('div', { class: 'grid' }, items.map((p, i) => { const r = Store.practice[cat + ':' + p.name]; return h('button', { class: 'thumb', onclick: () => openPractice(cat, i) }, h('div', { class: 'art', html: Sigil.svg(Sigil.fit(p.strokes, .85), 90, .06) }), h('span', {}, p.name), h('span', { style: 'color:var(--hi)' }, r ? `Best ${r.best}` : ' ')); }))]))]]);
    const f = () => { if (t.current === 'practice') { const y = t.querySelector('.scroll').scrollTop; t.show('practice'); t.querySelector('.scroll').scrollTop = y; } }; Store.listeners.add(f); win.cleanups.push(() => Store.listeners.delete(f));
    return t;
  } });
}
function resample(strokes, gap) { const o = []; for (const s of strokes) { o.push(s[0]); for (let i = 1; i < s.length; i++) { const [a, b] = [s[i - 1], s[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / gap); for (let k = 1; k <= n; k++) o.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } } return o; }
/** 0 to 100: how much of the shape was covered, times how much of the drawing was on the shape. */
function traceScore(target, drawn, memory) {
  if (!drawn.length) return 0;
  const tol = memory ? .15 : .085, a = resample(target, .03), b = resample(memory ? Sigil.fit(drawn, .8) : drawn, .03);
  const part = (p, q) => p.filter(([x, y]) => q.some(([u, v]) => (x - u) ** 2 + (y - v) ** 2 < tol * tol)).length / p.length;
  return Math.round(100 * part(a, b) * part(b, a));
}
function openPractice(cat, index) {
  WM.open({ id: 'practice', title: 'Practice', icon: 'school', w: 36, h: 46, again: w => w.load(cat, index), build: win => {
    const s = new Surface({ w: 1000, h: 1000, onchange: () => { result.textContent = 'Tap Check when you are done.'; }, onpen: () => {} }), head = h('div', { class: 'pad', style: 'padding-bottom:.4rem' }), result = h('div', { style: 'text-align:center;padding:.5rem;font-size:1.1rem;min-height:2.6rem' });
    s.color = '#ffd84d'; s.size = 20; let memory = false, item, strokes;
    const reset = () => { s.ops = []; s.undone = []; s.redraw(); s.guide(memory ? null : strokes); result.textContent = memory ? 'Draw it from memory.' : 'Trace the faint shape.'; };
    win.load = (c, i) => { cat = c; const all = Sigil.PRACTICE[c]; index = (i + all.length) % all.length; item = all[index]; strokes = Sigil.fit(item.strokes, .8); WM.rename(win, item.name); fill(head, h('b', { style: 'font-size:1.2rem' }, item.name + (item.sound ? ` (${item.sound})` : '')), h('div', { style: 'color:var(--dim)' }, item.meaning)); reset(); };
    const checkIt = () => {
      const drawn = s.ops.filter(o => o.tool !== 'eraser' && o.pts.length).map(o => o.pts.map(p => [(p[0] / 500 - 1) * 1.08, (p[1] / 500 - 1) * 1.08]));
      if (!drawn.length) { result.textContent = 'Draw the shape first.'; return; }
      const n = traceScore(strokes, drawn, memory), k = cat + ':' + item.name, was = Store.practice[k] || { best: 0, tries: 0 };
      Store.practice[k] = { best: Math.max(was.best, n), tries: was.tries + 1 }; Store.save('practice'); Store.changed(); Sound.play(n >= 80 ? 'done' : 'ding'); s.guide(strokes);
      result.textContent = `${n} out of 100. ${n >= 90 ? 'Beautiful work.' : n >= 80 ? 'Steady hand. Try it from memory.' : n >= 55 ? 'Close. Slow down on the curves and corners.' : 'Keep going. Follow the whole line from end to end.'}`;
    };
    win.load(cat, index);
    return h('div', { class: 'pane' }, head, s.el, result, h('div', { class: 'bar' }, h('button', { class: 'btn', 'aria-label': 'Previous shape', onclick: () => win.load(cat, index - 1) }, '◂'), h('button', { class: 'btn main', style: 'flex:1', onclick: checkIt }, 'Check'), h('button', { class: 'btn', onclick: reset }, 'Clear'), h('button', { class: 'btn', 'aria-label': 'Next shape', onclick: () => win.load(cat, index + 1) }, '▸'), h('div', { style: 'width:100%' }, check('From memory', false, v => { memory = v; reset(); }))));
  } });
}
