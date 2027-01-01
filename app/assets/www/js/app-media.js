// Photos and voice notes.
function chooseFiles(camera) {
  return new Promise(done => {
    const i = h('input', { type: 'file', accept: 'image/*', style: 'display:none' });
    if (camera) i.setAttribute('capture', 'environment'); else i.multiple = true;
    i.addEventListener('change', () => { done([...i.files]); i.remove(); });
    i.addEventListener('cancel', () => { done([]); i.remove(); });
    document.body.append(i); i.click();
  });
}
function scaled(src, w, hgt, max, square) {
  const c = document.createElement('canvas'), x = c.getContext('2d');
  if (square) { const s = Math.min(w, hgt); c.width = c.height = max; x.imageSmoothingQuality = 'high'; x.drawImage(src, (w - s) / 2, (hgt - s) / 2, s, s, 0, 0, max, max); }
  else { const k = Math.min(1, max / Math.max(w, hgt)); c.width = Math.round(w * k); c.height = Math.round(hgt * k); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height); }
  return c;
}
async function addPhotos(camera) {
  const files = await chooseFiles(camera), out = []; let bad = 0;
  for (const f of files) {
    try {
      const b = await createImageBitmap(f, { imageOrientation: 'from-image' }), id = uid(), names = [id + '.jpg', id + '_t.jpg'];
      await saveCanvas(names[0], scaled(b, b.width, b.height, 2400), 'image/jpeg');
      await saveCanvas(names[1], scaled(b, b.width, b.height, 320, true), 'image/jpeg', .8);
      b.close();
      out.push(Store.add('photos', { id, name: '', files: names }));
    } catch (e) { bad++; }
  }
  if (bad) msgBox({ icon: 'error', title: 'My Pictures', text: `${plural(bad, 'photo')} could not be added. The file may be damaged, or the phone may be out of space.` });
  return out;
}
function openPictures() {
  WM.open({ id: 'pictures', title: 'My Pictures', icon: 'pictures', w: 44, h: 42, build: win => {
    const box = h('div', { class: 'scroll' }), status = h('div', { class: 'status' });
    WM.watch(win, () => {
      const all = Store.live('photos').sort((a, b) => b.created - a.created);
      status.textContent = plural(all.length, 'photo');
      fill(box, all.length ? h('div', { class: 'grid' }, all.map(p => h('button', { class: 'thumb', onclick: () => openPhoto(p) }, artOf('photos', p), h('span', {}, p.name || fmtDate(p.created, { day: 'numeric', month: 'short', year: 'numeric' }))))) : empty('pictures', 'Keep photos of altars, herbs, spreads and places. Grimore stores its own copy, out of your gallery.'));
    });
    return h('div', { class: 'pane' }, h('div', { class: 'bar' }, h('button', { class: 'tool', onclick: () => addPhotos(false) }, pic('folder', 22), 'Add from gallery'), h('button', { class: 'tool', onclick: () => addPhotos(true) }, pic('pictures', 22), 'Take photo')), box, status);
  } });
}
function openPhoto(p) {
  WM.open({ id: 'photo', title: 'Picture', icon: 'pictures', w: 44, h: 46, again: w => w.show(p), build: win => {
    const img = h('img', { alt: '', style: 'max-width:100%;max-height:100%;object-fit:contain' }), name = h('input', { placeholder: 'Add a caption', 'aria-label': 'Caption', oninput: e => { p.name = e.target.value; WM.rename(win, p.name || 'Picture'); Store.touch('photos', p); } });
    const all = () => Store.live('photos').sort((a, b) => b.created - a.created);
    const step = n => { const l = all(), i = l.indexOf(p); if (l.length) win.show(l[(i + n + l.length) % l.length]); };
    win.show = x => { p = x; img.src = media(p.files[0]); name.value = p.name; WM.rename(win, p.name || 'Picture'); };
    win.show(p);
    return h('div', { class: 'pane' }, h('div', { class: 'stage', style: 'background:#08080c;touch-action:auto' }, img), h('div', { class: 'bar' }, name,
      h('button', { class: 'tool', 'aria-label': 'Previous', onclick: () => step(-1) }, '◂'), h('button', { class: 'tool', 'aria-label': 'Next', onclick: () => step(1) }, '▸'), h('span', { style: 'flex:1' }),
      h('button', { class: 'tool', onclick: () => { Store.set('season', false); Store.set('wall', 'photo:' + p.id); wallpaper(); } }, pic('display', 20), 'Wallpaper'),
      h('button', { class: 'tool', 'aria-label': 'Move to Recycle Bin', onclick: () => { const gone = p; step(1); Store.trash('photos', gone); if (!all().length || p === gone) WM.closeId('photo'); balloonBin(gone.name || 'Photo', () => Store.restore('photos', gone)); } }, pic('bin', 22))));
  } });
}

// ---- Voice notes ----
const Rec = { id: null, started: 0, levels: [], timer: 0 };
function openVoice(play) {
  WM.open({ id: 'voice', title: 'Voice Notes', icon: 'voice', w: 32, h: 42, again: w => play && w.play(play), build: win => {
    const canvas = h('canvas', { class: 'wave' }), time = h('div', { class: 'time' }, '0:00'), note = h('div', { style: 'color:var(--dim);min-height:1.4em' }, 'Tap Record and speak.');
    win.cleanups.push(() => { Rec.give = null; }); const audio = new Audio(); let current = null, url = null;
    const btn = h('button', { class: 'btn rec', style: 'flex:1;min-height:3rem' }, '● Record'), playBtn = h('button', { class: 'btn', style: 'flex:1;min-height:3rem', disabled: true }, '▶ Play');
    const list = h('div', { class: 'scroll' });
    const paint = (levels, at = 1) => {
      const c = canvas, w = c.width = c.clientWidth * devicePixelRatio, hh = c.height = c.clientHeight * devicePixelRatio, x = c.getContext('2d');
      x.fillStyle = '#123a22'; x.fillRect(0, hh / 2, w, 1);
      const n = Math.max(60, levels.length), bw = w / n;
      levels.forEach((l, i) => { x.fillStyle = i / levels.length <= at ? '#4dff88' : '#1c7a3e'; const a = Math.max(1, l * hh * .46); x.fillRect(i * bw, hh / 2 - a, Math.max(1, bw * .7), a * 2); });
    };
    const squash = l => { const n = 90; if (l.length <= n) return l.map(v => +v.toFixed(2)); return Array.from({ length: n }, (_, i) => +Math.max(...l.slice(Math.floor(i * l.length / n), Math.floor((i + 1) * l.length / n))).toFixed(2)); };
    const idle = () => { btn.textContent = '● Record'; playBtn.disabled = !current; playBtn.textContent = audio.paused ? '▶ Play' : '❚❚ Pause'; };
    const stopRec = () => { if (Rec.id) Native.stopRecording(); };
    const finish = async () => {
      if (!Rec.id) return;
      clearInterval(Rec.timer); const file = Rec.id, len = (Date.now() - Rec.started) / 1000; Rec.id = null;
      const v = Store.add('voice', { name: 'Voice note, ' + fmtDate(Date.now(), { day: 'numeric', month: 'short' }) + ' ' + fmtTime(Date.now()), files: [file], length: len, wave: squash(Rec.levels), notes: '' });
      Store.write('voice'); note.textContent = 'Saved.'; if (Rec.give) { Rec.give(v); Rec.give = null; } await win.play(v, true);
    };
    const on = (t, f) => { const g = e => f(e.detail); phone.addEventListener(t, g); win.cleanups.push(() => phone.removeEventListener(t, g)); };
    on('recording', () => {
      Rec.started = Date.now(); Rec.levels = []; btn.textContent = '■ Stop'; playBtn.disabled = true; note.textContent = 'Recording. Leaving the app stops and saves it.';
      Rec.timer = setInterval(() => { Rec.levels.push(Math.min(1, Math.sqrt(Native.level() / 32767) * 1.2)); paint(Rec.levels.slice(-90)); time.textContent = fmtLen((Date.now() - Rec.started) / 1000); }, 90);
    });
    on('recorded', finish);
    on('recfail', m => { clearInterval(Rec.timer); if (Rec.id) Native.deleteMedia(Rec.id); Rec.id = null; idle(); note.textContent = 'Tap Record and speak.'; msgBox({ icon: 'error', title: 'Voice Notes', text: m || 'That recording was too short to save.' }); });
    btn.addEventListener('click', () => { if (Rec.id) { stopRec(); return; } audio.pause(); Rec.id = uid() + '.m4a'; Rec.started = Date.now(); note.textContent = 'Starting the microphone.'; Native.startRecording(Rec.id); });
    playBtn.addEventListener('click', () => { if (audio.paused) audio.play(); else audio.pause(); });
    for (const e of ['play', 'pause', 'ended']) audio.addEventListener(e, () => { if (audio.paused || audio.ended) Playing.delete(audio); else Playing.add(audio); idle(); if (e === 'ended') paint(current.wave); });
    audio.addEventListener('timeupdate', () => { if (!current || Rec.id) return; time.textContent = `${fmtLen(audio.currentTime)} / ${fmtLen(current.length)}`; paint(current.wave, audio.currentTime / current.length); });
    audio.addEventListener('error', () => { if (audio.src && url) msgBox({ icon: 'error', title: 'Voice Notes', text: 'This recording could not be played.' }); });
    canvas.addEventListener('click', e => { if (current && !Rec.id) { const r = canvas.getBoundingClientRect(); audio.currentTime = Math.min(current.length - .1, (e.clientX - r.left) / r.width * Math.max(60, current.wave.length) / current.wave.length * current.length); } });
    win.play = async (v, quiet) => {
      if (Rec.id) return; current = v; if (url) URL.revokeObjectURL(url);
      // Loaded whole, because the recording can only be skipped through when it is all in memory.
      const r = await fetch(media(v.files[0])); if (!r.ok) { msgBox({ icon: 'error', title: 'Voice Notes', text: 'This recording is missing.' }); return; }
      url = URL.createObjectURL(await r.blob()); audio.src = url; time.textContent = '0:00 / ' + fmtLen(v.length); paint(v.wave); idle(); draw();
      if (!quiet) { note.textContent = v.name; audio.play().catch(() => {}); }
    };
    const draw = () => {
      const all = Store.live('voice').sort((a, b) => b.created - a.created);
      if (current && current.deleted) { audio.pause(); current = null; idle(); }
      fill(list, ...(all.length ? all.map(v => h('div', { class: 'row', role: 'button', style: v === current ? 'background:var(--c)' : null, onclick: () => win.play(v) }, pic('voice', 28), h('div', {}, h('b', {}, v.name), h('small', {}, `${fmtLen(v.length)}, ${fmtDate(v.created)}`)),
        h('button', { class: 'btn', 'aria-label': 'More for ' + v.name, onclick: e => { e.stopPropagation(); menu([
          { icon: 'journal', label: 'Rename', do: async () => { const n = await ask('Rename', 'Name', v.name); if (n) { v.name = n; Store.touch('voice', v); } } },
          { icon: 'spellbook', label: 'Write a journal entry about it', do: () => openEntry('journal', Store.add('journal', { kind: 'Journal', when: v.created, title: v.name, body: '', attach: [{ t: 'voice', id: v.id }] }), true) },
          '-', { icon: 'bin', label: 'Move to Recycle Bin', do: () => { Store.trash('voice', v); balloonBin(v.name, () => Store.restore('voice', v)); } }], ...under(e)); } }, '⋯'))) : [empty('voice', 'No voice notes yet.')]));
    };
    WM.watch(win, draw);
    win.cleanups.push(() => { audio.pause(); Playing.delete(audio); if (url) URL.revokeObjectURL(url); });
    win.onclose = () => { if (!Rec.id) return; msgBox({ title: 'Voice Notes', text: 'Stop the recording first.' }); return false; };
    setTimeout(() => { paint([]); if (play && play.files) win.play(play); }, 60);
    return h('div', { class: 'pane' }, h('div', { class: 'pad', style: 'display:grid;gap:.6rem;border-bottom:1px solid var(--line)' }, canvas, h('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:1rem' }, time, note), h('div', { class: 'btns', style: 'flex-wrap:nowrap' }, btn, playBtn)), list);
  } });
}
