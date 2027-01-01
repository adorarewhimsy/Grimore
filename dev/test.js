// Walks through the app the way a person would. Run: NODE_PATH=$(npm root -g) node dev/test.js
const { launch } = require('./harness.js'); const assert = require('assert');
const tests = {
  async 'starter entries load, search and link'({ page }) {
    await page.evaluate(() => openLibrary('spells'));
    assert.equal(await page.locator('.win .row').count(), 60);
    await page.fill('[aria-label="Search Spellbook"]', 'salt thresh'); assert.ok(await page.locator('.win .row').count() < 4);
    await page.click('.win .row:has-text("Salt Threshold Ward")'); await page.click('text=Rosemary, dried');
    assert.ok(await page.locator('.win h1:text-is("Rosemary")').isVisible());
    assert.ok(await page.locator('.link:text-is("Salt Threshold Ward")').isVisible());
  },
  async 'a new spell saves as it is typed, can be cast, binned and restored'({ page }) {
    await page.evaluate(() => openLibrary('spells')); await page.click('.win .tool:has-text("New")');
    await page.fill('.f:has-text("Name") input', '<b>My</b> spell'); await page.fill('.f:has-text("Steps") textarea', 'One\nTwo'); await page.waitForTimeout(500);
    const saved = () => page.evaluate(() => JSON.parse(__files['spells.json'])); assert.equal((await saved()).at(-1).title, '<b>My</b> spell');
    await page.click('.tool:has-text("Read")'); assert.equal(await page.locator('.page ol li').count(), 2); assert.equal(await page.locator('.page h1').textContent(), '<b>My</b> spell');
    await page.click('.tool:has-text("Cast it")'); await page.fill('.f:has-text("What happened") textarea', 'It went well'); await page.waitForTimeout(500);
    assert.ok((await page.evaluate(() => __files['journal.json'])).includes('It went well'));
    await page.evaluate(() => WM.close(WM.active)); await page.waitForTimeout(100); assert.ok(await page.locator('h2:text-is("Cast once")').isVisible());
    await page.click('.win:not(.off) [aria-label="Move to Recycle Bin"]'); await page.waitForTimeout(150); assert.equal(await page.evaluate(() => Store.live('spells').length), 60);
    await page.evaluate(() => openBin()); await page.click('text=Restore'); await page.waitForTimeout(100); assert.equal(await page.evaluate(() => Store.live('spells').length), 61);
  },
  async 'an empty new entry leaves nothing behind'({ page }) { await page.evaluate(() => openEntry('journal', newEntry('journal'), true)); await page.evaluate(() => goBack_()); await page.waitForTimeout(450); assert.equal(await page.evaluate(() => Store.data.journal.length), 1); },
  async 'windows drag, resize, maximize, minimize and close with Back'({ page }) {
    await page.evaluate(() => openLibrary('journal')); await page.waitForTimeout(250); const box = () => page.locator('.win').boundingBox(), a = await box();
    const g = await page.locator('.grip').boundingBox(); await page.mouse.move(g.x + 20, g.y + 20); await page.mouse.down(); await page.mouse.move(g.x - 60, g.y - 130, { steps: 4 }); await page.mouse.up(); const c = await box(); assert.ok(Math.abs(c.width - a.width + 80) < 2, 'resize');
    await page.mouse.move(a.x + 120, a.y + 15); await page.mouse.down(); await page.mouse.move(a.x + 150, a.y + 115, { steps: 4 }); await page.mouse.up(); const b = await box(); assert.ok(Math.abs(b.y - a.y - 100) < 2 && Math.abs(b.x - a.x - 30) < 2, 'drag');
    await page.dblclick('.win .title .name'); assert.equal((await box()).width, 412); await page.click('[aria-label="Maximize"]'); assert.ok(Math.abs((await box()).width - c.width) < 2);
    await page.click('[aria-label="Minimize"]'); assert.ok(!await page.locator('.win').isVisible()); await page.click('#tasks button'); assert.ok(await page.locator('.win').isVisible());
    assert.equal(await page.evaluate(() => goBack_()), true); await page.waitForTimeout(50); assert.equal(await page.locator('.win').count(), 0); assert.equal(await page.evaluate(() => goBack_()), false);
  },
  async 'typing keeps the field above the keyboard'({ page }) {
    await page.evaluate(() => openEntry('spells', Store.data.spells[0], true)); const f = page.locator('.f:has-text("Notes") textarea'); await f.click(); const h0 = (await page.locator('.win').boundingBox()).height;
    await page.setViewportSize({ width: 412, height: 480 }); await page.waitForTimeout(250); const b = await f.boundingBox(); assert.ok(b.y >= 0 && b.y + 40 < 480, 'visible at ' + b.y); assert.ok(!await page.locator('#taskbar').isVisible());
    await page.setViewportSize({ width: 412, height: 840 }); await page.waitForTimeout(200); assert.ok(Math.abs((await page.locator('.win').boundingBox()).height - h0) < 2); assert.ok(await page.locator('#taskbar').isVisible());
  },
  async 'tarot deals ten different cards, flips and saves'({ page }) {
    await page.evaluate(() => openTarot()); await page.fill('[aria-label=Question]', 'What now?'); await page.selectOption('[aria-label=Spread]', 'celtic'); await page.click('text=Shuffle and deal');
    assert.ok(await page.locator('.tool:has-text("Save reading")').isDisabled());
    for (let i = 0; i < 10; i++) await page.locator('.tcard').nth(i).click(); assert.equal(await page.locator('.tcard.up').count(), 10);
    await page.waitForTimeout(650); await page.screenshot({ path: '/tmp/p/t-celtic.png' });
    await page.click('.tool:has-text("Save reading")'); await page.click('.win:not(.off) .tool:has-text("Copy to journal")'); await page.waitForTimeout(450);
    const r = await page.evaluate(() => Store.data.readings[0]); assert.equal(new Set(r.cards.map(c => c.id)).size, 10); assert.ok((await page.evaluate(() => __files['journal.json'])).includes('Hopes and fears'));
  },
  async 'sigils generate, save, draw over and copy out'({ page }) {
    await page.evaluate(() => openSigils()); await page.fill('[aria-label="Your intention"]', 'I am safe and protected'); assert.equal(await page.locator('.letters .keep').count(), 9);
    for (const m of ['wheel', 'square', 'rune', 'fuse']) { await page.selectOption('[aria-label=Method]', m); assert.ok((await page.locator('.sigbox path').last().getAttribute('d')).length > 50, m); }
    await page.locator('.sigbox').scrollIntoViewIfNeeded(); await page.screenshot({ path: '/tmp/p/t-sigil.png' });
    await page.click('text=Save sigil'); await page.click('.win:not(.off) >> text=Show the intention'); await page.click('.win:not(.off) >> text=Save a copy'); await page.waitForTimeout(600); assert.ok((await page.evaluate(() => __calls)).some(c => c[0] === 'copy' && c[3]));
    await page.click('.dlg .btn.main'); await page.click('.win:not(.off) .tool:has-text("Draw over")'); await page.waitForTimeout(200); assert.ok(await page.locator('.sheet svg path').count());
  },
  async 'drawing, symmetry, undo, redo, saving and reopening'({ page }) {
    await page.evaluate(() => openPaint()); await page.waitForTimeout(200); const b = await page.locator('.sheet').boundingBox(), P = (x, y) => [b.x + b.width * x, b.y + b.height * y];
    const stroke = async (...pts) => { await page.mouse.move(...P(...pts[0])); await page.mouse.down(); for (const p of pts.slice(1)) await page.mouse.move(...P(...p), { steps: 6 }); await page.mouse.up(); };
    const ink = () => page.evaluate(() => { const c = document.querySelectorAll('.sheet canvas')[1], d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; });
    await stroke([.2, .2], [.4, .5], [.2, .7]); const one = await ink(); assert.ok(one > 500);
    await page.click('[aria-label=More]'); await page.click('text=Symmetry: Off'); await page.click('.menu >> text=6 ways'); await page.click('[aria-label="Glowing pen"]'); await page.click('[aria-label="Color #b67cff"]'); await stroke([.5, .3], [.6, .35], [.5, .45]); const two = await ink(); assert.ok(two > one * 2);
    await page.click('[aria-label=Undo]'); assert.ok(Math.abs(await ink() - one) < 60); await page.click('[aria-label=Redo]'); assert.ok(Math.abs(await ink() - two) < 3000); await page.click('[aria-label=Circle]'); await stroke([.5, .8], [.6, .8]);
    await page.screenshot({ path: '/tmp/p/t-paint.png' }); await page.evaluate(() => goBack_()); await page.waitForFunction(() => Store.data.drawings.length === 1 && !WM.wins.length); const before = await page.evaluate(() => Object.keys(__media).length); assert.equal(before, 3);
    await page.evaluate(() => openDrawings()); await page.click('.thumb'); await page.waitForTimeout(500); assert.ok(await ink() > two);
  },
  async 'S Pen pressure changes the line, and touch is ignored after it'({ page }) {
    await page.evaluate(() => openPaint()); await page.waitForTimeout(200);
    const r = await page.evaluate(() => {
      const c = document.querySelectorAll('.sheet canvas')[2], b = c.getBoundingClientRect(); c.setPointerCapture = () => {};
      const ev = (t, type, x, y, pressure, buttons = 1) => c.dispatchEvent(new PointerEvent(t, { pointerId: 5, pointerType: type, clientX: b.x + x, clientY: b.y + y, pressure, buttons, bubbles: true }));
      const ink = () => { const k = document.querySelectorAll('.sheet canvas')[1], d = k.getContext('2d').getImageData(0, 0, k.width, k.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; };
      const line = (type, y, p, btn) => { ev('pointerdown', type, 30, y, p, btn); for (let x = 30; x < 200; x += 10) ev('pointermove', type, x, y, p, btn); ev('pointerup', type, 200, y, 0, 0); return ink(); };
      const light = line('pen', 50, .1), hard = line('pen', 150, 1) - light, all = ink(), touch = line('touch', 250, .5); return { light, hard, touchAdds: touch - all, rubbed: line('pen', 150, .5, 2) < all };
    });
    assert.ok(r.hard > r.light * 2, JSON.stringify(r)); assert.equal(r.touchAdds, 0); assert.ok(r.rubbed);
  },
  async 'practice scores a good trace high and a scribble low'({ page }) {
    const r = await page.evaluate(() => { const s = Sigil.fit(Sigil.PRACTICE.Basics[8].strokes, .8); const wob = s.map(k => k.map(([x, y], i) => [x + .03 * Math.sin(i), y + .03])); return [traceScore(s, wob), traceScore(s, [[[-.8, -.8], [-.7, .8]]]), traceScore(s, wob.map(k => k.map(([x, y]) => [x * .5 + .3, y * .5])), true)]; });
    assert.ok(r[0] > 90 && r[1] < 20 && r[2] > 85, String(r)); await page.evaluate(() => openSchool()); await page.click('[role=tab]:has-text("Practice")'); await page.click('.thumb:has-text("Algiz")'); await page.click('text=Check'); await page.screenshot({ path: '/tmp/p/t-practice.png' });
  },
  async 'voice notes record, play back and delete'({ page }) {
    await page.evaluate(() => openVoice()); await page.click('.btn.rec'); await page.waitForTimeout(700); assert.ok((await page.locator('.btn.rec').textContent()).includes('Stop')); await page.evaluate(() => goBack_()); await page.waitForTimeout(80); assert.ok(await page.locator('.dlg').isVisible()); await page.click('.dlg .btn.main');
    await page.click('.btn.rec'); await page.waitForTimeout(400); assert.equal(await page.evaluate(() => Store.live('voice').length), 1); await page.click('text=▶ Play'); await page.click('text=Pause'); await page.screenshot({ path: '/tmp/p/t-voice.png' });
    await page.click('[aria-label^="More for"]'); await page.click('.menu >> text=Recycle'); await page.waitForTimeout(100); await page.evaluate(() => openBin()); await page.click('text=Empty Recycle Bin'); await page.click('.dlg .btn.main'); await page.waitForTimeout(200); assert.equal(await page.evaluate(() => Object.keys(__media).length), 0);
  },
  async 'photos import, attach to a spell and become wallpaper'({ page }) {
    await page.evaluate(() => openPictures()); const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.click('text=Add from gallery')]); await fc.setFiles([__dirname + '/../app/res/mipmap-xxxhdpi/ic_launcher.png']); await page.waitForFunction(() => Store.live('photos').length === 1);
    await page.click('.thumb'); await page.fill('[aria-label=Caption]', 'Altar'); await page.click('text=Wallpaper'); await page.waitForTimeout(150); assert.equal(await page.locator('#wall img').count(), 1);
    await page.evaluate(() => openEntry('spells', Store.data.spells[0], true)); await page.click('text=Attach something'); await page.click('text=Something already in Grimore'); await page.click('.dlg .thumb'); await page.click('.win:not(.off) .tool:has-text("Read")'); await page.waitForTimeout(100); assert.ok(await page.locator('.win:not(.off) .thumb img').count());
    await page.evaluate(() => Store.trash('photos', Store.data.photos[0])); await page.waitForTimeout(100); assert.equal(await page.locator('.win:not(.off) .thumb').count(), 0);
  },
  async 'moon, settings, search, backup and lock windows work'({ page }) {
    await page.evaluate(() => openMoon()); for (const t of ['Calendar', 'Phases', 'Year wheel']) { await page.click(`[role=tab]:has-text("${t}")`); assert.ok(!/undefined|\[object/.test(await page.locator('.win').innerText())); await page.screenshot({ path: `/tmp/p/t-${t.split(' ')[0]}.png` }); }
    await page.evaluate(() => { Store.set('south', true); openDisplay(); }); await page.click('.swatch:has-text("Blood Red")'); await page.selectOption('[aria-label=Size]', '1.27'); await page.click('.walls button:has-text("Rune circle")'); assert.equal(await page.evaluate(() => document.body.dataset.theme), 'red');
    await page.evaluate(() => openSearch()); await page.fill('[aria-label="Search everything"]', 'moon'); assert.ok(await page.locator('.win:not(.off) .group').count() >= 3);
    await page.evaluate(() => openBackup()); await page.click('.btn:text-is("Back up")'); await page.click('.dlg .btn.main'); assert.ok((await page.evaluate(() => __calls.map(c => c[0]))).includes('export')); await page.screenshot({ path: '/tmp/p/t-backup0.png' });
    await page.evaluate(() => openLock()); await page.click('text=Turn the lock on'); await page.waitForTimeout(80); await page.click('#start'); await page.click('#smenu footer >> text=Lock'); await page.waitForTimeout(80); assert.ok(await page.locator('#login').isVisible()); await page.click('#login button'); await page.waitForTimeout(80); assert.equal(await page.locator('#login').count(), 0);
  },
  async 'a damaged file is kept and reported'(_, ctx) {
    const a = await launch({ files: { 'settings.json': '{"seeded":2}', 'journal.json': '[{"id":' } }); await a.page.waitForTimeout(200); assert.ok(await a.page.locator('.dlg').isVisible()); await a.page.evaluate(() => { Store.add('journal', { title: 'x', when: 1 }); Store.flush(); }); assert.ok((await a.page.evaluate(() => Object.keys(__files))).some(n => n.startsWith('journal.damaged'))); await a.browser.close();
  },
  async 'updating from 1.0 and 1.1 adds what is new and keeps what was there'() {
    const old = [{ id: 'i0', title: 'Rosemary', kind: 'Herb', notes: 'from my garden', swap: '' }, { id: 'i1', title: 'Lavender', kind: 'Herb', deleted: 5, swap: 'x' }, { id: 'mine', title: 'fluorite ', kind: 'Crystal', uses: 'my own words' }, { id: 'i22', title: 'Amethyst', kind: 'Crystal', uses: 'edited', star: true }];
    const spells = [{ id: 's0', title: 'Salt Threshold Ward', notes: 'mine now', ingredients: '' }, { id: 'x', title: 'Worry Jar', steps: 'my version' }];
    for (const [step, from] of [[1, 62], [2, 146]]) {
      const a = await launch({ files: { 'settings.json': `{"seeded":${step},"theme":"red","places":{"tarot":[0,0]}}`, 'ingredients.json': JSON.stringify(old), 'spells.json': JSON.stringify(spells) } });
      const r = await a.page.evaluate(() => { openLibrary('crystals'); return { i: JSON.parse(__files['ingredients.json']), s: JSON.parse(__files['spells.json']), p: JSON.parse(__files['paths.json']), set: JSON.parse(__files['settings.json']), crystals: rowsOf('crystals').map(x => x.id), herbs: rowsOf('ingredients').length, j: __files['journal.json'] }; });
      assert.deepEqual(r.i.slice(0, 2), old.slice(0, 2)); assert.deepEqual({ ...r.i[2], swap: undefined }, { ...old[2], swap: undefined }); assert.ok(r.i[2].swap.includes('Sodalite')); assert.equal(r.i[3].uses, 'edited'); assert.ok(r.i[3].star && r.i[3].swap);
      assert.ok(r.crystals.includes('mine') && r.crystals.includes('i22') && !r.crystals.includes('i0')); assert.equal(r.i.length, 4 + 146 - from - (step === 1 ? 1 : 0)); assert.equal(r.crystals.length + r.herbs, r.i.length - 1);
      assert.deepEqual(r.s.slice(0, 2), spells); assert.equal(r.s.length, 2 + 33 - 1); assert.equal(r.p.length, 104); assert.equal(r.j, undefined); assert.equal(r.set.seeded, 3); assert.equal(r.set.theme, 'red');
      assert.equal(new Set(r.i.map(x => x.id)).size, r.i.length); assert.ok(await a.page.locator('.win .row:has-text("fluorite") img').isVisible());
      const again = await a.page.evaluate(() => { const n = Object.values(Store.data).map(l => l.length).join(); seedOnce(); return n === Object.values(Store.data).map(l => l.length).join(); }); assert.ok(again); assert.deepEqual(a.errors, []); await a.browser.close();
    }
  },
  async 'every picture, substitute and credit is in place'({ page }) {
    const r = await page.evaluate(async () => { const bad = []; for (const [t] of SEED_INGR) { const i = new Image(); i.src = `pics/${slug(t)}.webp`; await i.decode().catch(() => bad.push(t)); for (const s of (SWAPS[t] || 'none').split(', ')) { const hit = ingredientFor(s); if (!hit || hit.title !== s) bad.push(t + ': ' + s); } } for (const [t] of PIC_CREDITS) if (!SEED_INGR.some(x => x[0] === t)) bad.push(t); return bad; }); assert.deepEqual(r, []);
    await page.evaluate(() => openEntry('ingredients', Store.data.ingredients.find(x => x.title === 'Malachite'))); await page.click('.bpic'); assert.ok(await page.locator('.dlg:has-text("Smithsonian")').isVisible());
  },
  async 'supplies decide which spells can be cast'({ page }) {
    const r = await page.evaluate(() => {
      const own = (...t) => Store.data.ingredients.forEach(x => { x.star = t.includes(x.title); }), st = (ingredients, ...t) => { own(...t); const s = spellState({ ingredients }); return s.worst + (s.miss.length ? ':' + s.miss.map(x => x.title) : ''); };
      return [st('Salt\nSmall bowl'), st('Salt\nSmall bowl', 'Salt'), st('Salt', 'Eggshell'), st('Blue or white candle', 'White candle'), st('Blue or white candle', 'Blue candle'), st('Clover or chamomile'), st('Citrine or a coin'), st('Epsom or sea salt, one cup', 'Salt'), st('Black candle and white candle', 'Black candle', 'White candle'), st('Black candle and white candle', 'Black candle'), st('Paper and pen'), st(''), st('Elderberry and elder flower', 'Elderberry and elder flower'), st('Rosemary\nMandrake', 'Rosemary')];
    });
    assert.deepEqual(r, ['2:Salt', 0, 1, 0, 0, '2:Clover', 0, 0, 0, '2:White candle', 0, 0, 0, '2:Mandrake'].map(String));
    await page.evaluate(() => { Store.data.ingredients.forEach(x => { x.star = false; }); openShelf(); }); await page.fill('[aria-label="Search supplies"]', 'black tourm'); await page.click('[aria-label="I have Black tourmaline"]'); await page.waitForTimeout(450);
    assert.ok((await page.evaluate(() => __files['ingredients.json'])).includes('"star":true')); assert.ok(await page.locator('.status:has-text("You have 1 of 146")').isVisible());
    await page.click('[role=tab]:has-text("Spells I can do")'); assert.ok(await page.locator('.group:has-text("Ready to cast")').isVisible()); await page.evaluate(() => openLibrary('spells', READY)); const n = await page.locator('.win:not(.off) .row').count(); assert.ok(n > 3 && n < 60);
  },
  async 'deities and paths open, and new pages can be added'({ page }) {
    await page.evaluate(() => openLibrary('paths')); assert.equal(await page.locator('.win .row').count(), 104); assert.equal(await page.locator('.win .row').first().locator('b').textContent(), 'About Wicca and modern witchcraft');
    await page.selectOption('.win select', 'Catholic'); await page.click('.row:has-text("The Virgin Mary")'); assert.ok((await page.locator('.words').textContent()).includes('full of grace,\n')); await page.evaluate(() => goBack_());
    await page.click('.win .tool:has-text("New")'); await page.fill('.f:has-text("Name") input', 'Saint Nobody'); await page.waitForTimeout(450); const p = (await page.evaluate(() => JSON.parse(__files['paths.json']))).at(-1); assert.equal(p.title, 'Saint Nobody'); assert.equal(p.path, 'Catholic');
    await page.evaluate(() => { const all = [...rowsOf('paths'), ...rowsOf('crystals').slice(0, 9)]; for (const x of all) { const el = readPage(x.path ? 'paths' : 'ingredients', x); if (/undefined|\[object| \/ /.test(el.textContent)) throw new Error(x.title); } });
  },
  async 'reminders are offered once, and land at the right time'() {
    const a = await launch({ boot: true }), p = a.page; await p.evaluate(() => { __notify = { can: true, allowed: false, widget: true }; }); await p.click('#boot'); await p.click('.dlg .btn.main:has-text("Turn on")'); await p.waitForTimeout(900);
    const r = await p.evaluate(() => { const al = __almanac, bad = al.alerts.filter(x => new Date(x.at).getHours() !== 9); const full = Moon.upcoming(Date.now(), 8).find(m => m.name === 'Full Moon'); return { bad, n: al.alerts.length, days: al.days.length, today: al.days[0], marks: al.marks.length, hit: al.alerts.some(x => x.title === 'Full Moon today' && new Date(x.at).toDateString() === new Date(full.at).toDateString()), sab: al.alerts.filter(x => x.title.startsWith('Imbolc')).length }; });
    assert.deepEqual(r.bad, []); assert.equal(r.days, 400); assert.equal(r.today.length, 4); assert.ok(r.n >= 34 && r.n <= 38, 'alerts ' + r.n); assert.equal(r.n, r.marks); assert.ok(r.hit && r.sab >= 1);
    await p.evaluate(() => openReminders()); await p.click('text=New moons'); await p.selectOption('[aria-label="Remind me"]', 'both'); await p.selectOption('[aria-label=Around]', '18'); await p.waitForTimeout(800);
    const q = await p.evaluate(() => __almanac.alerts); assert.ok(!q.some(x => x.title.startsWith('New Moon'))); assert.ok(q.some(x => x.title === 'Full Moon tomorrow')); assert.ok(q.every(x => new Date(x.at).getHours() === 18)); await p.click('text=Send a test'); await p.click('text=Add to Home screen'); assert.deepEqual((await p.evaluate(() => __calls)).slice(-2), [['test'], ['pin']]);
    await p.click('.btn:has-text("Turn off")'); await p.waitForTimeout(800); assert.equal(await p.evaluate(() => __almanac.alerts.length), 0); await p.evaluate(() => { __deny = true; }); await p.click('text=Turn on reminders'); await p.waitForSelector('.dlg:has-text("not letting Grimore")'); assert.deepEqual(a.errors, []); await a.browser.close();
  },
  async 'the screensaver comes after a wait and a touch only closes it'({ page }) {
    const idle = () => page.evaluate(() => { Saver.last -= 121000; Saver.tick(); return !!Saver.el; });
    assert.equal(await page.evaluate(() => __awake), true); await page.evaluate(() => { Rec.id = 'x'; }); assert.equal(await idle(), false); await page.evaluate(() => { Rec.id = null; }); assert.equal(await idle(), true);
    await page.waitForTimeout(150); const b = await page.locator('.dicon').first().boundingBox(); await page.mouse.click(b.x + 20, b.y + 20); await page.waitForTimeout(80); assert.equal(await page.locator('#saver').count(), 0); assert.equal(await page.locator('.win').count(), 0);
    await idle(); await page.evaluate(() => { Saver.last -= 9 * 60000; Saver.tick(); }); assert.equal(await page.evaluate(() => __awake), false); assert.equal(await page.evaluate(() => goBack_()), true); assert.equal(await page.locator('#saver').count(), 0);
    for (const s of ['stars', 'runes', 'ribbons', 'emblem']) { await page.evaluate(k => Saver.show(k), s); await page.waitForTimeout(200); await page.evaluate(() => Saver.hide()); }
    await page.evaluate(() => { Store.set('saver', 'none'); }); assert.equal(await idle(), false); assert.equal(await page.evaluate(() => __awake), false);
  },
  async 'the widget opens the right window, and sounds and wallpapers change'({ page }) {
    await page.evaluate(() => { __target = 'journal'; fromNative('open', ''); }); assert.ok(await page.locator('.win:has-text("What happened")').isVisible()); await page.evaluate(() => { __target = 'nonsense'; fromNative('open', ''); WM.wins.slice().forEach(w => WM.close(w)); });
    await page.evaluate(() => openDisplay()); for (const w of ['Silver sea', 'Crystal cave', 'Rune circle']) await page.click(`.walls button:has-text("${w}")`); assert.equal(await page.evaluate(() => Store.settings.wall), 'circle'); assert.ok(!(await page.locator('.walls').innerHTML()).match(/NaN|undefined/));
    await page.evaluate(() => openSounds()); for (const t of ['bells', 'temple', 'box', 'hearth', 'none']) await page.selectOption('[aria-label="Startup sound"]', t); assert.equal(await page.evaluate(() => Store.settings.tune), 'none');
  },
  async 'the weekly backup turns on, runs and turns off'({ page }) {
    const calls = () => page.evaluate(() => __calls.map(c => c[0]));
    await page.evaluate(() => openBackup()); await page.click('text=Choose a folder'); await page.waitForSelector('text=Not backed up yet'); assert.ok(!(await calls()).includes('now'), 'an untouched grimoire is not backed up');
    await page.click('text=Back up now'); await page.waitForSelector('text=2 new files copied'); await page.click('.dlg .btn.main'); await page.waitForSelector('text=Last backup'); await page.screenshot({ path: '/tmp/p/t-backup.png' });
    await page.click('text=Turn off'); await page.click('.dlg .btn.main'); await page.waitForSelector('text=Choose a folder');
    await page.evaluate(() => Store.add('journal', { title: 'Mine', when: 1 })); await page.click('text=Choose a folder'); await page.waitForSelector('text=Backup finished'); assert.equal((await calls()).filter(c => c === 'now').length, 2);
    assert.equal(await page.locator('#busy').count(), 0);
  },
  async 'restoring adds what is missing and leaves the rest alone'({ page }) {
    const r = await page.evaluate(() => {
      const copy = x => JSON.parse(JSON.stringify(x)), sp = copy(Store.data.spells);
      sp[0].notes = 'from backup'; sp[0].updated++; sp[1].notes = 'from backup'; sp[1].updated++; sp.push({ id: 'n1', title: 'New', created: 1, updated: 1 });
      window.__incoming = JSON.stringify({ 'spells.json': JSON.stringify(sp), 'photos.json': JSON.stringify([{ id: 'p1', title: 'Gone', files: ['gone.jpg'] }]), 'settings.json': '{"theme":"green","seeded":1}' });
      Store.data.spells[0].notes = 'written here'; Store.data.spells[0].updated += 9; const before = JSON.stringify(Store.data);
      const dry = mergeBackup(true), same = before === JSON.stringify(Store.data), res = mergeBackup(false), again = mergeBackup(true);
      const s = Store.data.spells, out = { dry, same, res, again, n: s.length, a: s[0].notes, b: s[1].notes, theme: Store.settings.theme, lists: Object.keys(Store.data) };
      const kept = JSON.stringify(Store.data); out.bad = ['', '{', '{}', '{"spells.json":"[{"}'].map(t => { window.__incoming = t; return mergeBackup(false); }); out.safe = kept === JSON.stringify(Store.data); return out;
    });
    assert.ok(r.same); assert.equal(r.n, 61); assert.equal(r.a, 'written here'); assert.equal(r.b, 'from backup'); assert.notEqual(r.theme, 'green'); assert.equal(r.res.added, 2); assert.equal(r.res.lost, 1); assert.equal(r.again.added, 1); assert.deepEqual(r.bad, [null, null, null, null]); assert.ok(r.safe);
    const a = await launch(); assert.equal(await a.page.evaluate(() => { window.__incoming = JSON.stringify({ 'spells.json': '[{"id":"n1","title":"My own","created":1,"updated":2}]' }); mergeBackup(false); return Store.data.paths.length; }), 104); await a.browser.close();
  },
  async 'a new phone is offered the backup in the folder and gets all of it'({ page }) {
    await page.evaluate(() => { window.__incoming = JSON.stringify({ 'spells.json': JSON.stringify([{ id: 'n1', title: 'My own', created: 1, updated: 2 }]), 'settings.json': '{"theme":"green","seeded":1}' }); openBackup(); });
    await page.click('text=Choose a folder'); await page.waitForSelector('text=Bring back what is missing?'); await page.screenshot({ path: '/tmp/p/t-bring.png' });
    await page.evaluate(() => { const w = Store.write; Store.write = (...a) => { const ok = w.apply(Store, a); sessionStorage.setItem('files', JSON.stringify(__files)); return ok; }; });
    await page.click('.dlg .btn.main'); await page.waitForSelector('#boot'); await page.click('#boot').catch(() => {}); await page.waitForSelector('text=1 entry restored');
    const f = JSON.parse(await page.evaluate(() => sessionStorage.getItem('files'))); assert.deepEqual(JSON.parse(f['spells.json']).map(x => x.title), ['My own']); assert.equal(JSON.parse(f['settings.json']).theme, 'green');
  },
  async 'landscape and large screens lay out'({ page }) { await page.setViewportSize({ width: 915, height: 412 }); await page.waitForTimeout(150); await page.evaluate(() => { openLibrary('ingredients'); }); await page.click('[aria-label=Maximize]'); assert.ok(await page.locator('.tasks').isVisible()); await page.screenshot({ path: '/tmp/p/t-land.png' }); },
};
(async () => {
  require('fs').mkdirSync('/tmp/p', { recursive: true });
  const names = Object.keys(tests).filter(n => !process.argv[2] || n.includes(process.argv[2])); let bad = 0;
  const run = async n => { const c = await launch(); c.page.setDefaultTimeout(5000); try { await tests[n](c, c); assert.deepEqual(c.errors, []); console.log('ok   ' + n); } catch (e) { bad++; console.log('FAIL ' + n + '\n     ' + String(e.stack).split('\n').slice(0, 9).join('\n     ')); await c.page.screenshot({ path: '/tmp/p/fail.png' }).catch(() => {}); } await c.browser.close(); };
  const q = [...names]; await Promise.all([0, 1, 2].map(async () => { while (q.length) await run(q.shift()); }));
  console.log(`${names.length - bad} of ${names.length} passed`); process.exit(bad ? 1 : 0);
})();
