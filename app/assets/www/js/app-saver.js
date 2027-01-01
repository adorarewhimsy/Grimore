// The screensaver. Every style is drawn live on one canvas.
const SAVERS = { stars: 'Through the stars', runes: 'Falling runes', ribbons: 'Ribbons of light', emblem: 'Wandering moon', none: 'Off' };
const Saver = {
  last: Date.now(), el: null,
  awake(on) { if (this.held !== on) { this.held = on; Native.keepAwake(on); } },
  /** Somebody touched the screen or a key. */
  poke() { this.last = Date.now(); if (!this.el) this.awake(Store.settings.saver !== 'none'); },
  tick() {
    const S = Store.settings, off = !S.saver || S.saver === 'none';
    if (off || document.hidden || $('login')) { this.awake(false); return; }
    const idle = Date.now() - this.last;
    if (this.el) { if (idle > (S.saverWait + 5) * 60000) this.awake(false); return; } // then the phone may sleep as usual
    const busy = $('boot').firstChild || $('busy') || document.body.classList.contains('kb') || Rec.id || Playing.size;
    if (busy) this.last = Date.now(); else if (idle > S.saverWait * 60000) this.show(S.saver);
  },
  show(style) {
    if (this.el || !SAVER_ART[style]) return;
    const canvas = h('canvas'), el = this.el = h('div', { id: 'saver', role: 'button', 'aria-label': 'Screensaver. Tap to close.' }, canvas);
    document.body.append(el);
    const r = Math.min(devicePixelRatio || 1, 2), c = canvas.getContext('2d');
    let W, H, draw, then = 0;
    const size = () => { W = el.clientWidth; H = el.clientHeight; canvas.width = W * r; canvas.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); draw = SAVER_ART[style](c, W, H, getComputedStyle(document.body)); };
    size(); this.resize = size; addEventListener('resize', size);
    const frame = t => { if (this.el !== el) return; if (t - then > 30) { draw(Math.min(.1, then ? (t - then) / 1000 : .03)); then = t; } requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
    // The touch that wakes the screen must not also press whatever is underneath.
    el.addEventListener('click', () => this.hide());
  },
  hide() { if (!this.el) return false; removeEventListener('resize', this.resize); this.el.remove(); this.el = null; this.poke(); return true; },
};
const SAVER_ART = {
  stars(c, W, H, css) {
    const hi = css.getPropertyValue('--hi'), S = Array.from({ length: 260 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random(), k: Math.random() })), R = Math.max(W, H);
    return dt => {
      c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, W, H);
      for (const s of S) {
        s.z -= dt * .12; if (s.z <= .02) Object.assign(s, { x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: 1, k: Math.random() });
        const x = W / 2 + s.x / s.z * R * .35, y = H / 2 + s.y / s.z * R * .35, q = (1 - s.z) * 3.2; if (x < -20 || y < -20 || x > W + 20 || y > H + 20) { s.z = 0; continue; }
        c.globalAlpha = Math.min(1, (1 - s.z) * 1.6); c.fillStyle = c.strokeStyle = s.k > .8 ? hi : '#fff';
        if (s.k > .93) { c.lineWidth = .5 + q * .35; c.stroke(new Path2D(PENTA(x, y, 2 + q * 3) + 'Z')); } else { c.beginPath(); c.arc(x, y, .4 + q * .6, 0, 7); c.fill(); }
      }
      c.globalAlpha = 1;
    };
  },
  runes(c, W, H, css) {
    const hi = css.getPropertyValue('--hi'), a = css.getPropertyValue('--a'), z = 24, P = Sigil.RUNES.map(r => new Path2D(Sigil.d(r.strokes))), pick = () => P[Math.floor(Math.random() * P.length)];
    const cols = Array.from({ length: Math.floor(W / z) }, () => ({ y: Math.random() * H * 1.5 - H, v: 70 + Math.random() * 130, last: -1 }));
    const rune = (x, y, col, blur) => { c.save(); c.translate(x + 7, y); c.scale(15, 15); c.strokeStyle = col; c.lineWidth = .1; c.lineCap = 'round'; c.shadowColor = hi; c.shadowBlur = blur; c.stroke(pick()); c.restore(); };
    return dt => {
      c.fillStyle = `rgba(0,0,0,${dt * 1.1})`; c.fillRect(0, 0, W, H);
      cols.forEach((k, i) => { k.y += k.v * dt; const row = Math.floor(k.y / z); if (row !== k.last) { if (k.last >= 0) rune(i * z, k.last * z, a, 0); k.last = row; rune(i * z, row * z, '#f4fff0', 9); } if (k.y > H + z * 4) Object.assign(k, { y: -Math.random() * H * .5, v: 70 + Math.random() * 130, last: -1 }); });
    };
  },
  ribbons(c, W, H, css) {
    const pt = () => { const d = Math.random() * 6.28, v = 60 + Math.random() * 90; return { x: Math.random() * W, y: Math.random() * H, vx: Math.cos(d) * v, vy: Math.sin(d) * v }; };
    const B = [css.getPropertyValue('--hi'), '#ffd766', css.getPropertyValue('--s1')].map(col => ({ col, p: [pt(), pt(), pt(), pt()], old: [] }));
    return dt => {
      c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
      for (const b of B) {
        for (const p of b.p) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.x < 0 || p.x > W) { p.vx = Math.abs(p.vx) * (p.x < 0 ? 1 : -1); } if (p.y < 0 || p.y > H) { p.vy = Math.abs(p.vy) * (p.y < 0 ? 1 : -1); } }
        b.old.push(b.p.map(p => [p.x, p.y])); if (b.old.length > 26) b.old.shift();
        b.old.forEach((q, i) => { c.globalAlpha = (i + 1) / b.old.length * .8; c.strokeStyle = b.col; c.lineWidth = 1.1; c.beginPath(); c.moveTo((q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2); q.forEach((u, k) => { const n = q[(k + 1) % 4]; c.quadraticCurveTo(u[0], u[1], (u[0] + n[0]) / 2, (u[1] + n[1]) / 2); }); c.stroke(); });
      }
      c.globalAlpha = 1;
    };
  },
  emblem(c, W, H, css) {
    const m = Moon.at(Date.now()), R = Math.min(W, H) * .17, lit = new Path2D(Moon.litPath(m.angle, R, Store.settings.south)), hi = css.getPropertyValue('--hi');
    const stars = Array.from({ length: 110 }, () => [Math.random() * W, Math.random() * H, Math.random() * 1.3 + .3, Math.random() * 6]);
    let x = W / 2, y = H / 3, vx = 32, vy = 26, t = 0;
    return dt => {
      t += dt; c.fillStyle = '#030308'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff';
      for (const s of stars) { c.globalAlpha = .35 + .35 * Math.sin(t * 1.3 + s[3]); c.beginPath(); c.arc(s[0], s[1], s[2], 0, 7); c.fill(); }
      c.globalAlpha = 1; x += vx * dt; y += vy * dt;
      if (x < R * 1.2 || x > W - R * 1.2) vx = Math.abs(vx) * (x < R * 1.2 ? 1 : -1); if (y < R * 1.2 || y > H - R * 1.9) vy = Math.abs(vy) * (y < R * 1.2 ? 1 : -1);
      const glow = c.createRadialGradient(x, y, R * .8, x, y, R * 1.9); glow.addColorStop(0, hi + '55'); glow.addColorStop(1, hi + '00'); c.fillStyle = glow; c.fillRect(x - R * 2, y - R * 2, R * 4, R * 4);
      c.save(); c.translate(x, y); c.fillStyle = '#171722'; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.fillStyle = '#efe9d6'; c.fill(lit); c.restore();
      c.fillStyle = hi; c.font = `${Math.round(R * .27)}px TahomaW, sans-serif`; c.textAlign = 'center'; c.fillText(Moon.day(Date.now()).name, x, y + R * 1.5);
    };
  },
};
/** Sounds that are playing now. A recording that is being listened to keeps the screensaver away. */
const Playing = new Set();
for (const e of ['pointerdown', 'pointermove', 'keydown', 'input', 'wheel']) addEventListener(e, () => Saver.poke(), { capture: true, passive: true });
setInterval(() => { if (Store.settings.saver) Saver.tick(); }, 3000);

function openSaver() {
  WM.open({ id: 'saver-set', title: 'Screensaver', icon: 'saver', w: 30, h: 32, build: win => {
    const S = Store.settings, root = h('div', { class: 'scroll pad' });
    const draw = () => fill(root, h('label', { class: 'f' }, h('b', {}, 'Style'), combo(Object.entries(SAVERS), S.saver, v => { Store.set('saver', v); Saver.poke(); draw(); }, 'Style')),
      S.saver !== 'none' && [h('label', { class: 'f' }, h('b', {}, 'Wait'), combo([['1', '1 minute'], ['2', '2 minutes'], ['5', '5 minutes'], ['10', '10 minutes']], String(S.saverWait), v => Store.set('saverWait', +v), 'Wait')),
        h('button', { class: 'btn', onclick: () => Saver.show(S.saver) }, 'Preview'),
        h('p', { style: 'color:var(--dim);margin-top:.9rem' }, 'While Grimore is open, your screen stays on until the screensaver appears, and for five minutes after that. This also keeps it lit while you read a spell.')]);
    draw(); return root;
  } });
}
