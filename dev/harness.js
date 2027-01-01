// Runs the app's pages in desktop Chromium with a stand-in for the phone, for checks and screenshots.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const WWW = path.join(__dirname, '../app/assets/www');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', ttf: 'font/ttf', webp: 'image/webp' };

const fakePhone = files => {
  const F = window.__files = files || {}, M = window.__media = {}, tell = (t, d = '') => setTimeout(() => fromNative(t, d), 20);
  window.__calls = []; window.__lock = false;
  window.Native = {
    getText: n => F[n] || '', putText: (n, t) => { F[n] = t; return true; }, saveMedia: (n, b) => { M[n] = b; return true; }, deleteMedia: n => { delete M[n]; },
    startRecording: id => { window.__rec = id; tell('recording', id); }, stopRecording: () => { M[window.__rec] = window.__wav; tell('recorded'); }, level: () => Math.random() * 20000,
    exportBackup: n => { __calls.push(['export', n]); tell('exported'); }, importBackup: () => { __calls.push(['import']); tell(window.__incoming ? 'incoming' : 'cancelled'); }, incoming: () => window.__incoming || '', clearIncoming: () => { __calls.push(['clear']); }, hasMedia: id => !!M[id],
    backupInfo: () => JSON.stringify(window.__backup || { on: false }), chooseFolder: () => { window.__backup = { on: true, at: 0, note: '', folder: 'USB drive, Magic' }; tell('folder'); }, forgetFolder: () => { window.__backup = null; }, backupNow: () => { __calls.push(['now']); tell('backupstep', '1 of 2'); window.__backup.at = Date.now(); tell('backedup', '2'); }, readFolder: f => { __calls.push(['read', f]); tell(window.__incoming ? 'incoming' : 'nobackup'); }, copyOut: (id, n) => { __calls.push(['copy', id, n, !!M[id]]); tell('copied'); },
    isLocked: () => false, lockEnabled: () => window.__lock, unlock: () => tell('unlocked'), lockNow: () => tell('locked'), setLock: on => { window.__lock = on; tell(on ? 'lockon' : 'lockoff'); }, buzz: () => {}, keepAwake: on => { window.__awake = on; }, putAlmanac: j => { window.__almanac = JSON.parse(j); }, notifyInfo: () => JSON.stringify(window.__notify || { can: false, allowed: false, widget: true }),
    askNotify: () => { window.__notify = { can: true, allowed: !window.__deny, widget: true }; tell('notify', window.__deny ? 'no' : 'yes'); }, testReminder: () => __calls.push(['test']), pinWidget: () => __calls.push(['pin']), launchTarget: () => { const t = window.__target || ''; window.__target = ''; return t; }, quit: () => __calls.push(['quit']),
  };
};
// One second of a quiet tone, as a WAV, to stand in for a recording.
function wav() { const n = 8000, b = Buffer.alloc(44 + n * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(8000, 24); b.writeUInt32LE(16000, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40); for (let i = 0; i < n; i++) b.writeInt16LE(Math.sin(i / 3) * 3000, 44 + i * 2); return b.toString('base64'); }

async function launch({ width = 412, height = 840, files, boot = false } = {}) {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2, hasTouch: true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.stack || String(e)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(fakePhone, files); await page.addInitScript(w => { window.__wav = w; }, wav());
  await page.route('https://grimore.local/**', async r => {
    const p = new URL(r.request().url()).pathname.slice(1);
    if (p === 'favicon.ico') return r.fulfill({ status: 204 });
    if (p.startsWith('media/')) { const b = await page.evaluate(n => __media[n], p.slice(6)); return b ? r.fulfill({ body: Buffer.from(b, 'base64'), contentType: p.endsWith('.png') ? 'image/png' : p.endsWith('.m4a') ? 'audio/wav' : 'image/jpeg' }) : r.fulfill({ status: 404 }); }
    const f = path.join(WWW, p); return fs.existsSync(f) ? r.fulfill({ body: fs.readFileSync(f), contentType: TYPES[p.split('.').pop()] }) : r.fulfill({ status: 404 });
  });
  await page.goto('https://grimore.local/index.html');
  if (!boot) { await page.waitForTimeout(150); await page.click('#boot'); await page.waitForTimeout(450); }
  return { browser, page, errors };
}
module.exports = { launch };
