// Building blocks: making elements, saving entries, sounds, and the window manager.

/** h('button', {class:'btn', onclick}, 'Save', child…). Strings become text, never markup. */
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v; // only ever given markup made by this app
    else if (k === 'value' || k === 'checked' || k === 'disabled') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter(x => x != null && x !== false));
  return e;
}
/** Swaps an element's contents. Takes the same kinds of children as h(). */
function fill(e, ...kids) { e.replaceChildren(...kids.flat(9).filter(x => x != null && x !== false)); }
const pic = (name, size) => h('span', { html: icon(name, size), style: 'display:flex;flex:none' });
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const fmtDate = (t, o) => new Date(t).toLocaleDateString([], o || { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const fmtTime = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const fmtLen = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const plural = (n, w) => `${n} ${n === 1 ? w : w.endsWith('y') ? w.slice(0, -1) + 'ies' : w + 's'}`;

// ---- Messages from the phone ----
const phone = new EventTarget();
window.fromNative = (type, detail) => phone.dispatchEvent(new CustomEvent(type, { detail }));
/** Waits for whichever of these phone messages comes first. */
function waitFor(...types) {
  return new Promise(done => {
    const stop = new AbortController();
    for (const t of types) phone.addEventListener(t, e => { stop.abort(); done({ type: t, detail: e.detail }); }, { signal: stop.signal });
  });
}

// ---- Saving ----
const LISTS = ['spells', 'ingredients', 'journal', 'photos', 'drawings', 'sigils', 'voice', 'readings', 'paths', 'decks', 'layouts', 'ancestors', 'altar', 'oils', 'customs'];
const DEFAULTS = { theme: 'blue', wall: 'hill', south: false, sounds: true, size: 1, name: '', places: {}, penOnly: false, tip: true, tune: 'dream', saver: 'stars', saverWait: 2, remind: null, remindFull: true, remindNew: true, remindSabbat: true, remindWhen: 'day', remindHour: 9, remindAhead: null, remindChristian: false, remindGreek: false, remindNorse: false, remindFamily: true, wheel: 'classic', midpoints: false, season: true };
const Store = {
  data: {}, settings: {}, tarot: {}, practice: {}, wheel: {}, timers: {}, listeners: new Set(), broken: [],
  read(name, fallback) {
    const s = Native.getText(name + '.json');
    if (!s) return fallback;
    try { return JSON.parse(s); } catch (e) { this.broken.push(name); return fallback; }
  },
  load() {
    for (const l of LISTS) this.data[l] = this.read(l, []);
    this.settings = { ...DEFAULTS, ...this.read('settings', {}) };
    this.tarot = this.read('tarot', {});
    this.practice = this.read('practice', {});
    this.wheel = this.read('wheel', {});
  },
  live(list) { return this.data[list].filter(x => !x.deleted); },
  get(list, id) { return this.data[list].find(x => x.id === id); },
  /** Saves soon. Typing makes many changes, so they are gathered up first. */
  save(name) { clearTimeout(this.timers[name]); this.timers[name] = setTimeout(() => this.write(name), 350); },
  write(name) {
    clearTimeout(this.timers[name]); delete this.timers[name];
    if (this.broken.includes(name)) Native.putText(name + '.damaged-' + Date.now(), Native.getText(name + '.json')), this.broken = this.broken.filter(x => x !== name);
    const ok = Native.putText(name + '.json', JSON.stringify(this.data[name] || this[name]));
    if (!ok) msgBox({ icon: 'error', title: 'Could not save', text: 'Your last change was not saved. The phone may be out of storage space.' });
    return ok;
  },
  flush() { for (const n of Object.keys(this.timers)) this.write(n); },
  add(list, item) { const t = Date.now(); const it = { id: uid(), created: t, updated: t, ...item }; this.data[list].push(it); this.save(list); this.changed(); return it; },
  touch(list, item) { item.updated = Date.now(); this.save(list); this.changed(); },
  trash(list, item) { item.deleted = Date.now(); this.save(list); this.changed(); },
  restore(list, item) { delete item.deleted; this.save(list); this.changed(); },
  destroy(list, item) {
    this.data[list] = this.data[list].filter(x => x !== item);
    // Write the list first, so that a list never points at a file that is already gone.
    if (this.write(list)) for (const f of item.files || []) Native.deleteMedia(f);
    this.changed();
  },
  changed() { cancelAnimationFrame(this.frame); this.frame = requestAnimationFrame(() => this.listeners.forEach(f => f())); },
  set(key, value) { this.settings[key] = value; this.save('settings'); this.changed(); },
};
function blobTo64(blob) { return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob); }); }
async function saveCanvas(name, canvas, type = 'image/png', quality = .88) {
  const blob = await new Promise(r => canvas.toBlob(r, type, quality));
  if (!blob || !Native.saveMedia(name, await blobTo64(blob))) throw new Error('not saved');
}
const media = name => '/media/' + name;

// ---- Sounds, made on the spot ----
/** Startup sounds, all written for this app. T(pitch, start, length, loudness, shape) plays one note. */
const TUNES = {
  dream: ['Moonrise', T => [[220, 0], [329.6, .18], [440, .36], [523.3, .56], [659.3, .8]].forEach(([f, t]) => { T(f, t, 2.2, .06); T(f * 2, t, 1.4, .018, 'triangle'); })],
  bells: ['Crystal bells', T => [[1046.5, 0], [1318.5, .16], [1568, .32], [2093, .5], [1568, .78], [2637, 1]].forEach(([f, t]) => { T(f, t, 1.5, .035); T(f * 2.76, t, .5, .01); T(f / 2, t, 1.1, .015); })],
  temple: ['Temple gong', T => [[98, 2.9, .1], [146.8, 2.6, .06], [207, 2.1, .035], [295, 1.6, .025], [443, 1.1, .015]].forEach(([f, n, v], i) => { T(f, i * .012, n, v); T(f * 1.007, i * .012, n, v * .7); })],
  box: ['Music box', T => [[880, 0], [1108.7, .2], [1318.5, .4], [1760, .6], [1480, .9], [1318.5, 1.1], [1108.7, 1.3], [1760, 1.6]].forEach(([f, t]) => { T(f, t, .9, .04, 'triangle'); T(f * 3, t, .25, .008); })],
  hearth: ['Warm hearth', T => [[174.6, 0], [220, 0], [261.6, 0], [196, .7], [246.9, .7], [329.6, .7], [130.8, 1.3], [261.6, 1.3], [392, 1.3]].forEach(([f, t]) => { T(f, t, 1.7, .035, 'triangle'); T(f * 1.004, t, 1.7, .02); })],
  none: ['Silence', () => {}],
};
const Sound = {
  ctx: null,
  tone(freq, at, len, vol = .08, type = 'sine') {
    const c = this.ctx, o = c.createOscillator(), v = c.createGain(), t = c.currentTime + at;
    o.type = type; o.frequency.value = freq;
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + .02); v.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(v).connect(c.destination); o.start(t); o.stop(t + len + .05);
  },
  play(name) {
    if (!Store.settings.sounds || document.hidden) return;
    try {
      this.ctx = this.ctx || new AudioContext();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const T = (...a) => this.tone(...a);
      if (name === 'boot') name = Store.settings.tune;
      if (TUNES[name]) TUNES[name][1](T);
      if (name === 'open') T(880, 0, .07, .025, 'triangle');
      if (name === 'ding') { T(587, 0, .5, .08); T(880, .03, .4, .04); }
      if (name === 'off') [[659.3, 0], [523.3, .14], [440, .28], [329.6, .44]].forEach(([f, t]) => T(f, t, .8, .05));
      if (name === 'done') { T(659, 0, .35, .06); T(988, .12, .6, .06); }
    } catch (e) { /* a phone without sound still works */ }
  },
};

// ---- Window manager ----
const $ = id => document.getElementById(id);
const WM = {
  wins: [], z: 1,
  area() { return { W: $('desktop').clientWidth, H: $('desktop').clientHeight }; },
  rem() { return parseFloat(getComputedStyle(document.documentElement).fontSize); },

  /** opts: id, title, icon, w, h (in rem), max, build(win) -> element, onclose(win), back(win) -> handled? */
  open(opts) {
    const had = this.wins.find(w => w.id === opts.id);
    if (had) { this.focus(had); if (opts.again) opts.again(had); return had; }
    document.querySelectorAll('.balloon').forEach(b => b.remove());
    const { W, H } = this.area(), r = this.rem(), phoneSize = W < 620, n = this.wins.filter(w => !w.min).length % 5;
    const win = { ...opts, max: !!opts.max, min: false, cleanups: [] };
    win.w = Math.min(W - 10, phoneSize ? W - 18 : (opts.w || 34) * r);
    win.h = Math.min(H - 10, (opts.h || 42) * r, phoneSize ? H * .9 : H);
    win.x = phoneSize ? 4 + n * 2.5 : Math.min(W - win.w - 4, 20 + n * 26);
    win.y = phoneSize ? Math.min(4 + n * 13, H - win.h - 4) : Math.min(H - win.h, 10 + n * 24);
    win.name = h('span', { class: 'name' }, opts.title);
    win.pane = h('div', { class: 'pane' });
    const bar = h('div', { class: 'title' }, pic(opts.icon, 20), win.name,
      h('button', { 'aria-label': 'Minimize', onclick: () => this.minimize(win), html: '<svg width="12" height="12"><path d="M1 10h7" stroke="#fff" stroke-width="3"/></svg>' }),
      h('button', { 'aria-label': 'Maximize', onclick: () => this.toggleMax(win), html: '<svg width="13" height="13"><path d="M1.5 2v9.5h10V2" fill="none" stroke="#fff" stroke-width="1.5"/><path d="M.8 2.5h11.5" stroke="#fff" stroke-width="3"/></svg>' }),
      h('button', { class: 'x', 'aria-label': 'Close', onclick: () => this.close(win), html: '<svg width="13" height="13"><path d="M2 2l9 9M11 2l-9 9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>' }));
    const grip = h('div', { class: 'grip' });
    win.el = h('section', { class: 'win opening', 'aria-label': opts.title }, bar, win.pane, grip);
    win.el.addEventListener('animationend', () => win.el.classList.remove('opening'), { once: true });
    win.el.addEventListener('pointerdown', () => this.focus(win), true);
    win.tab = h('button', { onclick: () => this.active === win && !win.min ? this.minimize(win) : this.focus(win) }, pic(opts.icon, 18), h('span', {}, opts.title));
    this.drag(bar, win, (o, dx, dy) => { win.x = o.x + dx; win.y = o.y + dy; });
    this.drag(grip, win, (o, dx, dy) => { win.w = Math.max(15 * r, o.w + dx); win.h = Math.max(12 * r, o.h + dy); });
    let tapped = 0;
    bar.addEventListener('click', e => { if (e.target.closest('button') || win.dragged) return; const t = e.timeStamp; if (t - tapped < 350) { this.toggleMax(win); tapped = 0; } else tapped = t; });
    this.wins.push(win);
    $('windows').append(win.el); $('tasks').append(win.tab);
    this.focus(win);
    win.pane.append(opts.build(win));
    Sound.play('open');
    return win;
  },
  drag(handle, win, move) {
    handle.addEventListener('pointerdown', e => {
      win.dragged = false;
      if (e.target.closest('button') || win.max || e.button) return;
      const from = { x: win.x, y: win.y, w: win.el.offsetWidth, h: win.el.offsetHeight }, sx = e.clientX, sy = e.clientY;
      handle.setPointerCapture(e.pointerId);
      const go = m => { if (Math.hypot(m.clientX - sx, m.clientY - sy) > 6) win.dragged = true; if (win.dragged) move(from, m.clientX - sx, m.clientY - sy); this.place(win); };
      const end = () => { handle.removeEventListener('pointermove', go); if (win.resized) win.resized(); };
      handle.addEventListener('pointermove', go);
      handle.addEventListener('pointerup', end, { once: true }); handle.addEventListener('pointercancel', end, { once: true });
    });
  },
  /** Fits the wanted position into the space there is now. The wish itself is kept, so closing the keyboard restores it. */
  place(win) {
    const { W, H } = this.area(), s = win.el.style, r = this.rem();
    win.el.classList.toggle('max', win.max); win.el.classList.toggle('min', win.min);
    if (win.max) { Object.assign(s, { left: 0, top: 0, width: '100%', height: '100%' }); return; }
    const typing = document.body.classList.contains('kb'), wd = Math.min(win.w, W), ht = Math.min(win.h, H);
    win.x = Math.max(5 * r - wd, Math.min(win.x, W - 5 * r));
    const y = Math.max(0, Math.min(win.y, typing ? H - ht : H - 2.4 * r));
    if (!typing) win.y = y;
    Object.assign(s, { left: win.x + 'px', top: y + 'px', width: wd + 'px', height: ht + 'px' });
  },
  placeAll() { this.wins.forEach(w => { this.place(w); if (w.resized) w.resized(); }); },
  focus(win) {
    if (win.min) { win.min = false; }
    if (this.active !== win) win.el.style.zIndex = ++this.z;
    this.active = win; this.place(win); this.paint();
  },
  paint() { for (const w of this.wins) { const on = w === this.active && !w.min; w.el.classList.toggle('off', !on); w.tab.classList.toggle('on', on); } if (this.active) this.active.tab.scrollIntoView({ block: 'nearest', inline: 'nearest' }); },
  next() { this.active = this.wins.filter(w => !w.min).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0] || null; this.paint(); },
  minimize(win) { win.min = true; this.place(win); if (this.active === win) this.next(); },
  toggleMax(win) { win.max = !win.max; this.place(win); if (win.resized) win.resized(); },
  rename(win, title) { win.name.textContent = title; win.tab.lastChild.textContent = title; },
  async close(win) {
    if (win.closing) return; win.closing = true;
    try { if (win.onclose && await win.onclose(win) === false) return; } finally { win.closing = false; }
    win.cleanups.forEach(f => f());
    win.el.remove(); win.tab.remove();
    this.wins = this.wins.filter(w => w !== win);
    if (this.active === win) this.next();
  },
  closeId(id) { const w = this.wins.find(x => x.id === id); if (w) { w.onclose = null; this.close(w); } },
  /** Redraws part of a window whenever saved entries change, until the window closes. */
  watch(win, fn) { Store.listeners.add(fn); win.cleanups.push(() => Store.listeners.delete(fn)); fn(); },
};

// ---- Menus and dialogs. `layers` is what the phone's Back button closes first. ----
const layers = [];
function layer(el, close) { const l = { el, close: () => { const i = layers.indexOf(l); if (i < 0) return; layers.splice(i, 1); el.remove(); if (close) close(); } }; layers.push(l); $('layer').append(el); return l; }
function menu(items, x, y) {
  const shade = h('div', { class: 'shade' });
  const box = h('div', { class: 'menu', role: 'menu' }, items.filter(Boolean).map(i => i === '-' ? h('hr') : h('button', { role: 'menuitem', class: i.on ? 'on' : '', onclick: () => { l.close(); i.do(); } }, i.icon && pic(i.icon, 22), i.label)));
  shade.append(box);
  const l = layer(shade);
  shade.addEventListener('pointerdown', e => { if (e.target === shade) { e.preventDefault(); l.close(); } });
  box.style.left = Math.max(4, Math.min(x, innerWidth - box.offsetWidth - 4)) + 'px';
  box.style.top = Math.max(4, Math.min(y, innerHeight - box.offsetHeight - 4)) + 'px';
}
const under = e => { const r = e.currentTarget.getBoundingClientRect(); return [r.left, r.bottom + 2]; };
/** A dialog that resolves with the chosen button's value, or null when dismissed. */
function dialog({ title, body, buttons, width }) {
  return new Promise(done => {
    let result = null;
    const choose = v => { result = v; l.close(); };
    const el = h('div', { class: 'shade dim' }, h('section', { class: 'win', role: 'dialog', 'aria-label': title, style: width ? `width:min(${width}rem,100%)` : null },
      h('div', { class: 'title' }, h('span', { class: 'name' }, title), h('button', { class: 'x', 'aria-label': 'Close', onclick: () => choose(null), html: '<svg width="13" height="13"><path d="M2 2l9 9M11 2l-9 9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>' })),
      h('div', { class: 'dlg' }, typeof body === 'function' ? body(choose) : body, buttons && h('div', { class: 'btns' }, buttons.map(([label, v, main]) => h('button', { class: 'btn' + (main ? ' main' : ''), onclick: () => choose(typeof v === 'function' ? v() : v) }, label))))));
    const l = layer(el, () => done(result));
  });
}
function msgBox({ title, text, icon: ic = 'info', buttons = [['OK', true, true]] }) { Sound.play('ding'); return dialog({ title, body: h('div', { class: 'msg' }, pic(ic, 38), h('div', {}, text)), buttons }); }
function ask(title, label, value = '') {
  const input = h('input', { value, 'aria-label': label });
  const p = dialog({ title, body: h('label', { class: 'f' }, h('b', {}, label), input), buttons: [['OK', () => input.value.trim(), true], ['Cancel', null]] });
  setTimeout(() => input.focus(), 60);
  return p;
}

// ---- Form pieces ----
const combo = (options, value, onchange, label) => h('span', { class: 'sel' }, h('select', { 'aria-label': label, onchange: e => onchange(e.target.value) }, options.map(function one(o) { if (o.group) return h('optgroup', { label: o.group }, o.items.map(one)); const [v, t] = Array.isArray(o) ? o : [o, o]; const el = h('option', { value: v }, t); el.selected = v === value; return el; })));
const check = (label, value, onchange) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: !!value, onchange: e => onchange(e.target.checked) }), h('span', {}, label));
function growing(props) {
  const t = h('textarea', { rows: 2, ...props }), fit = () => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px'; };
  t.addEventListener('input', fit); new ResizeObserver(fit).observe(t);
  return t;
}
function tabs(list, start) {
  const head = h('div', { class: 'tabs', role: 'tablist' }), body = h('div', { class: 'pane' });
  const show = k => { [...head.children].forEach((b, i) => { b.classList.toggle('on', list[i][0] === k); b.setAttribute('aria-selected', list[i][0] === k); }); fill(body, list.find(t => t[0] === k)[2]()); el.current = k; const on = head.querySelector('.on'); head.scrollLeft = on.offsetLeft - head.offsetLeft - (head.clientWidth - on.offsetWidth) / 2; };
  head.append(...list.map(([k, label]) => h('button', { role: 'tab', onclick: () => show(k) }, label)));
  const el = h('div', { class: 'pane' }, head, body);
  el.show = show; show(start || list[0][0]);
  return el;
}
const empty = (ic, text, ...btns) => h('div', { class: 'empty' }, pic(ic, 48), h('p', {}, text), ...btns);
