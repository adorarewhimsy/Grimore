// Walks through the app the way a person would. Run: NODE_PATH=$(npm root -g) node dev/test.js
const { launch } = require('./harness.js'); const assert = require('assert');
const tests = {
  async 'starter entries load, search and link'({ page }) {
    await page.evaluate(() => openLibrary('spells'));
    assert.equal(await page.locator('.win .row').count(), 125);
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
    await page.click('.win:not(.off) [aria-label="Move to Recycle Bin"]'); await page.waitForTimeout(150); assert.equal(await page.evaluate(() => Store.live('spells').length), 125);
    await page.evaluate(() => openBin()); await page.click('text=Restore'); await page.waitForTimeout(100); assert.equal(await page.evaluate(() => Store.live('spells').length), 126);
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
  async 'the tarot diary logs pulled cards, and finds them again'({ page }) {
    await page.evaluate(() => openTarot()); await page.click('.tool:has-text("New entry")'); await page.waitForTimeout(450); assert.equal(await page.evaluate(() => Store.data.readings.length), 0);
    await page.selectOption('[aria-label=Spread]', 'sao'); await page.click('text=Tap pictures'); await page.click('[aria-label="The Star"]'); await page.click('.check:has-text("upside down")'); await page.click('[aria-label="The Moon"]');
    await page.fill('[aria-label="Find a card"]', 'two of cups'); await page.click('[aria-label="Two of Cups"]'); await page.click('.btn:has-text("Add 3 cards")');
    await page.fill('[aria-label="Note for Obstacle"]', 'It looked back'); await page.fill('input[type=datetime-local]', '2026-12-24T21:30'); await page.selectOption('[aria-label=Mood]', 'Hopeful'); await page.locator('input[type=datetime-local]').blur(); await page.fill('.f:has-text("How it turned out") textarea', 'All was well');
    await page.locator('.pulled').nth(1).locator('[aria-label="Move earlier"]').click(); await page.locator('.pulled').nth(2).locator('text=Remove').click(); await page.click('text=Tap pictures'); assert.ok(await page.locator('[aria-label="The Star"]').last().isDisabled()); await page.click('[aria-label="The Sun"]'); await page.click('.btn:has-text("Add 1 card")'); await page.waitForTimeout(450);
    const r = await page.evaluate(() => JSON.parse(__files['readings.json'])[0]); assert.deepEqual(r.cards.map(c => [c.id, c.rev, c.note]), [['m18', true, 'It looked back'], ['m17', false, undefined], ['m19', false, undefined]].map(x => x.map(v => v === undefined ? null : v)).map((x, i) => i ? [x[0], x[1], undefined] : x));
    assert.equal(new Date(r.when).getHours(), 21); assert.equal(await page.locator('[aria-label="Name of place 1"]').inputValue(), 'Situation');
    await page.click('.win:not(.off) .tool:has-text("Read")'); await page.waitForTimeout(100); assert.ok(await page.locator('.win:not(.off) h2:has-text("1. Situation: The Moon (reversed)")').isVisible());
    await page.evaluate(() => WM.close(WM.active)); await page.fill('[aria-label="Search diary"]', 'looked back'); assert.equal(await page.locator('.win .row').count(), 1); await page.fill('[aria-label="Search diary"]', 'nothing like it'); assert.equal(await page.locator('.win .row').count(), 0); await page.fill('[aria-label="Search diary"]', '');
    await page.evaluate(() => openCard(TAROT_BY.m18)); assert.ok(await page.locator('h2:text-is("In my diary, once")').isVisible());
    await page.evaluate(() => { calAt = new Date(2026, 11, 1); calSel = +new Date(2026, 11, 24); openMoon(); }); await page.click('[role=tab]:has-text("Calendar")'); assert.ok(await page.locator('.win:not(.off) .row:has-text("The Moon (reversed)")').isVisible());
  },
  async 'readings and card notes from an older version stay in the diary'() {
    const old = [{ id: 'r1', created: +new Date(2026, 11, 20, 12), updated: 1, spread: 'three', question: '', cards: [{ id: 'm17', rev: false }, { id: 'c01', rev: true }, { id: 'm13', rev: false }], notes: 'hello' }];
    const a = await launch({ files: { 'readings.json': JSON.stringify(old), 'tarot.json': '{"m17":"my star"}', 'settings.json': '{"seeded":4}' } });
    try {
      await a.page.evaluate(() => openTarot()); await a.page.click('.row:has-text("Past, present, future")'); await a.page.click('.win:not(.off) .tool:has-text("Edit")'); await a.page.fill('[aria-label="Note for Present"]', 'new note'); await a.page.waitForTimeout(450);
      const r = await a.page.evaluate(() => JSON.parse(__files['readings.json'])); assert.equal(r.length, 1); assert.equal(r[0].notes, 'hello'); assert.equal(r[0].cards[1].note, 'new note'); assert.equal(r[0].created, old[0].created);
      assert.equal(await a.page.evaluate(() => Store.tarot.m17), 'my star'); assert.deepEqual(a.errors, []);
    } finally { await a.browser.close(); }
  },
  async 'a deck keeps its own meanings, and patterns count the cards'({ page }) {
    const files = n => page.evaluate(n => JSON.parse(__files[n + '.json']), n), name = async n => { await page.fill('[role=dialog] input', n); await page.click('.btn:text-is("OK")'); };
    await page.evaluate(() => { Store.data.readings.push({ id: 'x', created: 1, updated: 1, when: Date.now() - 50 * 864e5, spread: '', question: 'Long ago', cards: [{ id: 'c02', rev: false }], notes: '', attach: [] }); openTarot(); });
    await page.click('.tool:has-text("New entry")'); await page.selectOption('[aria-label=Deck]', '+'); await name('Wild');
    await page.click('text=Type names'); await page.fill('[aria-label="Find a card"]', '2 cups'); assert.equal(await page.locator('.pick button').count(), 1); await page.click('.check:has-text("upside down")'); await page.click('.pick button'); await page.click('.btn:has-text("Add 1 card")');
    assert.ok(await page.locator('.pulled .mean').first().textContent()); await page.fill('.pulled .f textarea', 'Two wolves'); await page.waitForTimeout(450);
    const d = (await files('decks'))[0]; assert.deepEqual([d.kind, d.name, d.cards[0].id, d.cards[0].rev, d.cards[0].up], ['tarot', 'Wild', 'c02', 'Two wolves', '']); assert.equal((await files('readings')).at(-1).deckId, d.id);
    await page.click('.win:not(.off) .tool:has-text("Read")'); await page.waitForTimeout(100); assert.ok((await page.locator('.win:not(.off) .page').textContent()).includes('In Wild: Two wolves'));
    await page.evaluate(() => openTarot('patterns')); await page.locator('.win:not(.off) button.tally').first().waitFor(); assert.equal(await page.locator('.win:not(.off) button.tally b').first().textContent(), '2'); await page.selectOption('[aria-label=Time]', '30'); assert.equal(await page.locator('.win:not(.off) button.tally b').first().textContent(), '1'); await page.selectOption('[aria-label=Time]', '0');
    await page.click('.win:not(.off) button.tally'); assert.ok(await page.locator('h2:text-is("In my diary, 2 times")').isVisible());
    await page.evaluate(id => Store.trash('decks', Store.get('decks', id)), d.id); await page.evaluate(() => openBin()); await page.waitForTimeout(80); assert.ok(await page.locator('.row:has-text("Wild")').last().isVisible()); await page.evaluate(() => Store.destroy('decks', Store.data.decks[0]));
    await page.evaluate(() => { WM.closeId('reading:' + Store.data.readings.at(-1).id); openReading(Store.data.readings.at(-1), true); }); await page.waitForTimeout(80); assert.ok((await page.locator('.win:not(.off) .pulled').textContent()).includes('Two of Cups (reversed)'));
  },
  async 'oracle has its own diary, decks and cards'({ page }) {
    await page.evaluate(() => openOracle()); await page.click('.tool:has-text("New entry")'); await page.click('text=Tap pictures'); await page.fill('[role=dialog] input', 'Moon deck'); await page.click('.btn:text-is("OK")');
    for (const n of ['New Moon', '<i>Full</i> Moon']) { await page.fill('[aria-label="Find a card"]', n); await page.click('.btn:has-text("to Moon deck")'); } await page.click('.btn:has-text("Add 2 cards")');
    await page.fill('.pulled >> nth=1 >> .f textarea', 'Release'); await page.waitForTimeout(450); const d = await page.evaluate(() => JSON.parse(__files['decks.json'])[0]); assert.deepEqual(d.cards.map(c => [c.name, c.up]), [['New Moon', ''], ['<i>Full</i> Moon', 'Release']]);
    await page.evaluate(() => openDeck(Store.data.decks[0])); await page.click('.win:not(.off) .btn:has-text("Add cards")'); await page.fill('[aria-label="Card names"]', 'Eclipse\nnew moon\n\nComet'); await page.click('[role=dialog] .btn:text-is("Add")'); await page.waitForTimeout(100); assert.equal(await page.evaluate(() => Store.data.decks[0].cards.length), 4);
    await page.click('[aria-label="<i>Full</i> Moon"]'); assert.ok(await page.locator('h2:text-is("In my diary, once")').isVisible());
    await page.evaluate(() => { const d = Store.data.decks[0]; d.cards = d.cards.slice(0, 1); openTarot('diary'); }); await page.waitForTimeout(80); assert.equal(await page.locator('.win:not(.off) .row').count(), 0); await page.evaluate(() => openOracle('diary')); await page.waitForTimeout(80); assert.ok((await page.locator('.win:not(.off) .row').textContent()).includes('<i>Full</i> Moon'));
    await page.evaluate(() => openSearch()); await page.fill('[aria-label="Search everything"]', 'moon deck'); assert.ok(await page.locator('.win:not(.off) .row').count() >= 2);
  },
  async 'a spread can be made, arranged and used'({ page }) {
    await page.evaluate(() => openTarot('spreads')); await page.click('.tool:has-text("Make a spread")'); await page.fill('[role=dialog] input', 'Crossroads'); await page.click('.btn:text-is("OK")'); await page.click('text=Add a card'); await page.fill('[aria-label="Place 4"]', 'The way out');
    await page.locator('[aria-label="Card 1"]').scrollIntoViewIfNeeded(); const b = await page.locator('[aria-label="Card 1"]').boundingBox(); await page.mouse.move(b.x + 20, b.y + 20); await page.mouse.down(); await page.mouse.move(b.x + 20 + b.width * 3, b.y + 20 + b.height * 1.1, { steps: 5 }); await page.mouse.up(); await page.locator('[aria-label="Card 2"]').dblclick(); await page.waitForTimeout(450);
    const l = await page.evaluate(() => JSON.parse(__files['layouts.json'])[0]); assert.equal(l.pos[3], 'The way out'); assert.ok(l.at[0][0] >= 2 && l.at[0][1] === 1, String(l.at[0])); assert.equal(l.at[1][2], 1);
    await page.click('.win:not(.off) .tool:has-text("New entry with it")'); assert.equal(await page.locator('.pulled').count(), 4); await page.click('text=Tap pictures'); for (const c of ['The Fool', 'The Magician', 'The Empress', 'Death']) await page.click(`.pick [aria-label="${c}"]`); await page.click('.btn:has-text("Add 4 cards")');
    await page.click('.win:not(.off) .tool:has-text("Read")'); await page.waitForTimeout(100); assert.equal(await page.locator('.win:not(.off) .board .on').count(), 4); await page.evaluate(() => { Store.destroy('layouts', Store.data.layouts[0]); }); await page.waitForTimeout(100); assert.equal(await page.locator('.win:not(.off) h1').textContent(), 'Crossroads'); assert.ok(await page.locator('h2:has-text("4. The way out: Death")').isVisible());
  },
  async 'every spread is laid out without cards on top of each other'({ page }) {
    const bad = await page.evaluate(() => { const out = [], ids = new Set(); for (const s of SPREADS) { if (ids.has(s.id)) out.push('twice ' + s.id); ids.add(s.id); if (!s.group || !s.name || !s.hint || s.pos.some(p => !p)) out.push('gap ' + s.id); if (!s.at) continue; if (s.at.length !== s.pos.length) out.push('count ' + s.id);
      s.at.forEach((a, i) => { if (!(a[0] >= 0 && a[0] <= 4 && a[1] >= 0 && a[1] <= 3)) out.push('edge ' + s.id); s.at.slice(0, i).forEach(b => { if (!a[2] && !b[2] && Math.abs(a[0] - b[0]) < .88 && Math.abs(a[1] - b[1]) < .9) out.push('overlap ' + s.id + ' ' + i); }); }); }
      for (const p of [...Object.keys(PHASES), ...FESTIVALS.filter(f => f.wheel === 'classic').map(f => f.id)]) if (SPREADS.filter(s => s.forPage === p).length !== 1) out.push('page ' + p); return out; });
    assert.deepEqual(bad, []); console.log('     spreads: ' + await page.evaluate(() => SPREADS.length));
  },
  async 'festivals, the moon and the spread list offer the right spread'({ page }) {
    await page.evaluate(() => openFestival(FESTIVALS.find(f => f.id === 'samhain'), 'do')); await page.click('.btn:text-is("Samhain spread")'); await page.click('[role=menuitem]:has-text("Oracle")'); assert.equal(await page.locator('.pulled').count(), 6); assert.equal(await page.locator('[aria-label="Name of place 2"]').inputValue(), 'Who speaks from beyond');
    await page.evaluate(() => { WM.closeId(WM.active.id); openFestival(FESTIVALS.find(f => f.wheel === 'norse'), 'do'); }); assert.ok(await page.locator('.win:not(.off) .btn:text-is("Any festival")').isVisible());
    await page.evaluate(() => openMoon()); assert.ok(await page.locator('.win:not(.off) .btn:has-text("spread")').isVisible());
    await page.evaluate(() => openTarot('spreads')); assert.equal(await page.locator('.win:not(.off) .row').count(), await page.evaluate(() => SPREADS.length + 2));
    await page.click('.win:not(.off) .row:has-text("The whole wheel")'); assert.equal(await page.locator('.win:not(.off) .board .on').count(), 9); await page.screenshot({ path: '/tmp/p/s-wheel.png' });
  },
  async 'ancestors: a profile, an offering, a reading and a letter belong together'({ page }) {
    await page.evaluate(() => openAncestors()); await page.click('text=Add the first one'); await page.waitForTimeout(150); await page.fill('.win:not(.off) .f:has-text("Name") input', 'Nonna <b>Test</b>'); await page.selectOption('[aria-label="Side of the family"]', "Father's side");
    await page.selectOption('[aria-label="Birthday, month"]', '02'); await page.selectOption('[aria-label="Birthday, day"]', '29'); await page.fill('.f:has-text("Favorite foods") textarea', 'Figs'); await page.waitForTimeout(450);
    const x = await page.evaluate(() => JSON.parse(__files['ancestors.json'])[0]); assert.deepEqual([x.title, x.side, x.bornDay, x.foods], ['Nonna <b>Test</b>', "Father's side", '02-29', 'Figs']);
    await page.click('.win:not(.off) .tool:has-text("Read")'); await page.click('.win:not(.off) .btn:text-is("Make an offering")'); await page.fill('.f:has-text("What I gave") textarea', 'Coffee'); await page.fill('.f:has-text("What I felt") textarea', 'Warm'); await page.waitForTimeout(450); await page.evaluate(() => WM.close(WM.active)); await page.waitForTimeout(80);
    await page.click('.win:not(.off) .btn:text-is("Pull cards")'); await page.click('.win:not(.off) .tool:has-text("Read")').catch(() => {}); await page.evaluate(() => { const r = newReading(); Object.assign(r, { anc: Store.data.ancestors[0].id, question: 'Asked her' }); delete r.isNew; Store.data.readings.push(r); WM.close(WM.active); });
    await page.waitForTimeout(80); await page.click('.win:not(.off) .btn:text-is("Write a letter")'); await page.fill('.f:has-text("What happened") textarea', 'Dear you'); await page.waitForTimeout(100); await page.evaluate(() => WM.close(WM.active)); await page.waitForTimeout(80);
    const t = await page.locator('.win:not(.off) .page').textContent(); for (const w of ['Offerings', 'Warm', 'Asked her', 'Letter to Nonna', 'Figs']) assert.ok(t.includes(w), w);
    await page.evaluate(() => openAncestors('altar')); assert.ok(await page.locator('.win:not(.off) .row:has-text("Warm")').isVisible());
    assert.deepEqual(await page.evaluate(() => [nextYearly('02-29', +new Date(2027, 2, 1)), nextYearly('02-29', +new Date(2027, 1, 10)), nextYearly('01-08', +new Date(2027, 0, 8, 15))].map(t => new Date(t).toDateString())), ['Tue Feb 29 2028', 'Sun Feb 28 2027', 'Fri Jan 08 2027']);
  },
  async 'the family tree links people and refuses loops'({ page }) {
    await page.evaluate(() => openAncestors('tree')); const name = async n => { await page.click('text=Write a new profile'); await page.fill('[role=dialog] input', n); await page.click('.btn:text-is("OK")'); await page.waitForTimeout(60); };
    for (const [n, item] of [['Ma', 'Add a parent'], ['Pa', 'Add the other parent']]) { await page.click('[aria-label="Add family to me"]'); await page.click(`text=${item}`); await name(n); }
    await page.click('[aria-label="Add family to Ma"]'); await page.click('text=Add a parent'); await name('Gran'); await page.click('[aria-label="Add family to Gran"]'); await page.click('text=Add a child'); await name('Aunt');
    const r = await page.evaluate(() => { const id = n => Store.data.ancestors.find(x => x.title === n).id, t = treeLayout(), c = Object.fromEntries(t.cards.map(x => [x.x.title, x])); return { n: t.cards.length, gens: ['Me', 'Ma', 'Pa', 'Gran', 'Aunt'].map(k => c[k].gen), loop: belowOf(id('Gran')).includes(id('Ma')), me: people().length,
      clash: t.cards.some((a, i) => t.cards.slice(0, i).some(b => a.gen === b.gen && Math.abs(a.cx - b.cx) < 104)) }; });
    assert.deepEqual(r, { n: 5, gens: [0, 1, 1, 2, 1], loop: true, me: 4, clash: false });
    // A big, tangled family still draws: cousins who married, a loop from a bad backup, half brothers.
    const big = await page.evaluate(() => { const A = (id, o) => Store.data.ancestors.push({ id, title: id, kind: 'Family', attach: [], updated: 2, created: 1, ...o }); Store.data.ancestors = []; A('me', { kind: 'Me', p1: 'a', p2: 'b' }); A('a', { p1: 'c', p2: 'd', partner: 'b' }); A('b', { p1: 'e', p2: 'd' }); A('c', { p1: 'a' }); A('d', { partner: 'c' }); A('e', {}); A('h', { p1: 'd' }); A('k', { p1: 'h' }); A('me2', { p1: 'me' }); A('z', { p1: 'z' });
      const t = treeLayout(); Store.changed(); return [t.cards.length, t.left.map(x => x.id), new Set(t.cards.map(c => c.x.id)).size, t.cards.some((a, i) => t.cards.slice(0, i).some(b => a.gen === b.gen && Math.abs(a.cx - b.cx) < 104))]; });
    assert.deepEqual(big, [9, ['z'], 9, false]);
  },
  async 'birthdays and anniversaries become reminders and calendar days'({ page }) {
    const r = await page.evaluate(() => { const d = new Date(Date.now() + 5 * 864e5), md = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; Store.add('ancestors', { id: 'n', title: 'Nonna', kind: 'Family', attach: [], bornDay: md, foods: 'Figs' }); Object.assign(Store.settings, { remind: true, remindAhead: [3, 0] });
      const a = almanac().alerts.filter(x => x.open === 'anc:n'); Store.settings.remindFamily = false; const off = almanac().alerts.filter(x => x.open === 'anc:n').length; return { t: a.map(x => x.title), text: a[0].text, off, on: peopleOn(+d).length, days: a.map(x => Math.round((new Date(x.at).setHours(0, 0, 0, 0) - dayStart(Date.now())) / 864e5)) }; });
    assert.deepEqual([...new Set(r.t)].sort(), ['Nonna, birthday in 3 days', 'Nonna, birthday today']); assert.deepEqual(r.days.slice(0, 2), [2, 5]); assert.equal(r.text, 'Favorite foods: Figs'); assert.equal(r.off, 0); assert.equal(r.on, 1);
    await page.evaluate(() => { __target = 'anc:n'; fromNative('open', ''); }); assert.ok(await page.locator('.win:not(.off) h1:text-is("Nonna")').isVisible());
  },
  async 'traditions, ancestor spells and oils are complete, and your own can be added'({ page }) {
    const bad = await page.evaluate(() => { const out = []; for (const x of Store.data.customs) for (const k of ['title', 'culture', 'when', 'about', 'old', 'newer', 'how', 'respect', 'source']) if (!x[k] || (k === 'culture' && !CULTURES.includes(x[k]))) out.push(x.title + ':' + k); for (const x of Store.data.oils.filter(o => o.kind === 'Ancestors')) for (const k of ['title', 'purpose', 'base', 'ingredients', 'steps', 'use', 'safety']) if (!x[k]) out.push(x.title + ':' + k); return [out, Store.data.customs.length, Store.data.oils.length, Store.data.spells.filter(s => s.category === 'Ancestors').length]; });
    assert.deepEqual(bad, [[], 28, 61, 15]); await page.evaluate(() => openAncestors('customs')); await page.selectOption('[aria-label=Show]', 'French'); assert.equal(await page.locator('.win:not(.off) .row').count(), 10); await page.click('.tool:has-text("Write our own")'); await page.fill('.win:not(.off) .f:has-text("Name") input', 'Sunday lunch'); await page.waitForTimeout(450); assert.equal(await page.evaluate(() => JSON.parse(__files['customs.json']).at(-1).culture), 'French');
    await page.evaluate(() => openSearch()); await page.fill('[aria-label="Search everything"]', 'anaon'); assert.ok(await page.locator('.win:not(.off) .row b:text-is("Night of the Anaon")').isVisible());
  },
  async 'every oil recipe is complete, within skin limits, and linked to the oils it needs'({ page }) {
    const bad = await page.evaluate(() => { const out = [], names = new Set(Store.data.ingredients.map(i => i.title)); if (Store.data.oils.length !== 61) out.push('count');
      for (const x of Store.data.oils) { for (const k of ['title', 'purpose', 'base', 'ingredients', 'steps', 'use']) if (!x[k]) out.push(x.title + ':' + k); if (!OIL_KINDS.includes(x.kind)) out.push(x.title + ':kind'); const s = strengthOf(x); if (x.title !== 'Hearth and Kitchen Oil' && (!s || !s.ml || s.over.length || s.pct > 2.1 || s.unknown.length)) out.push(x.title + ' strength');
        for (const l of oilLines(x)) { const i = ingredientFor(l); if (!i || (dropOf(l) && !/ essential oil$/.test(i.title))) out.push(x.title + ':' + l); } if (/undefined|\[object/.test(readPage('oils', x).textContent)) out.push(x.title + ' page'); }
      for (const r of OIL_INGR) { for (const s of r[7].split(', ')) if (!names.has(s)) out.push(r[0] + '>' + s); if (/undefined|NaN/.test(r.join())) out.push(r[0]); } for (const k of OIL_KINDS) if (k !== 'Other' && !Store.data.oils.some(x => x.kind === k)) out.push(k); return out; }); assert.deepEqual(bad, []);
  },
  async 'blend strength is worked out and unsafe ones are caught'({ page }) {
    const r = await page.evaluate(() => { const f = (base, ingredients) => { const s = strengthOf({ base, ingredients }); return s && [s.ml, +s.pct.toFixed(2), s.over.length, s.care.length, s.unknown.join()]; };
      return [f('2 tablespoons olive oil', 'Lavender, 12 drops'), f('2 tbsp jojoba', 'Clove, 4 drops'), f('10 ml olive oil', 'Clove, 1 drop'), f('10 ml olive oil', 'Clove essential oil, 2 drops'), f('olive oil', 'Lemon, 3 drops'), f('1/2 cup olive oil', '5 drops of lavender oil\n1 tablespoon castor oil'), f('1 oz sunflower oil', 'Pennyroyal, 1 drop\nUnicorn, 2 drops'), f('2 tablespoons olive oil', 'Cinnamon, 3 drops'), f('2 tablespoons olive oil', 'Rosemary, dried')]; });
    assert.deepEqual(r, [[30, 1.96, 0, 0, ''], [30, .66, 1, 1, ''], [10, .5, 0, 1, ''], [10, .99, 1, 1, ''], [0, 0, 0, 1, ''], [135, .18, 0, 0, ''], [30, .5, 1, 0, 'Unicorn'], [30, .5, 1, 2, ''], null]);
  },
  async 'a blend from the mixer is saved as your own, and supplies decide what can be made'({ page }) {
    await page.evaluate(() => openOils('mix')); await page.selectOption('[aria-label="What it is for"]', 'Love'); for (const n of ['Rose', 'Geranium', 'Geranium', 'Geranium', 'Geranium']) await page.click(`[aria-label="More ${n}"]`); await page.click('[aria-label="Less Geranium"]'); assert.ok(await page.locator('.mixtop:has-text("4 drops")').isVisible());
    for (let i = 0; i < 3; i++) await page.click('[aria-label="More Rose"]'); assert.ok(await page.locator('.strength.bad:has-text("Rose is too strong")').isVisible()); await page.click('[aria-label="Less Rose"]'); await page.click('.btn:text-is("Save as my blend")'); await page.fill('.win:not(.off) .f:has-text("Name") input', 'Test Blend'); await page.waitForTimeout(450);
    const x = await page.evaluate(() => JSON.parse(__files['oils.json']).at(-1)); assert.deepEqual([x.title, x.kind, x.base, x.ingredients, x.starter], ['Test Blend', 'Love', '2 tablespoons olive oil', 'Rose, 3 drops\nGeranium, 3 drops', undefined]);
    await page.click('.win:not(.off) .tool:has-text("Read")'); await page.click('.btn:text-is("I made it today")'); assert.ok(await page.locator('.win:not(.off) p:has-text("Best before")').isVisible());
    await page.evaluate(() => openOils('recipes')); await page.selectOption('[aria-label="Show oils"]', 'My own blends'); assert.equal(await page.locator('.win:not(.off) .row').count(), 1);
    const st = await page.evaluate(() => { const own = (...t) => { Store.data.ingredients.forEach(i => { i.star = t.includes(i.title); }); return oilState(Store.data.oils.at(-1)).worst; }; return [own('Rose', 'Geranium', 'Olive oil'), own('Rose essential oil', 'Geranium essential oil', 'Olive oil'), own('Rose essential oil', 'Geranium essential oil', 'Jojoba oil'), own('Rose essential oil', 'Geranium essential oil', 'Honey')]; }); assert.deepEqual(st, [2, 0, 1, 2]);
    await page.evaluate(() => { Store.changed(); openOils('can'); }); assert.ok(await page.locator('.win:not(.off) .group:has-text("Missing one thing")').isVisible());
  },
  async 'updating from 1.6 adds the oils and leaves ancestors alone'() {
    const a = await launch({ files: { 'settings.json': '{"seeded":5}', 'oils.json': '[{"id":"o0","title":"Mine now","kind":"Ancestors","notes":"kept"},{"id":"z","title":"lion heart oil","kind":"Other"}]', 'customs.json': '[]', 'ingredients.json': '[{"id":"q","title":"Lavender Essential Oil","kind":"Other","star":true}]', 'spells.json': '[]', 'ancestors.json': '[{"id":"n","title":"Nonna","kind":"Family"}]' } });
    const r = await a.page.evaluate(() => [Store.data.oils.length, Store.data.oils[0].notes, Store.data.oils[2].id, Store.data.ingredients.length, Store.data.ingredients[0].star, Store.data.customs.length, Store.data.spells.length, Store.data.ancestors.length, Store.settings.seeded, ingredientFor('Lavender, 3 drops').id, new Set(Store.data.ingredients.map(i => i.id)).size]);
    assert.deepEqual(r, [2 + 53 - 1, 'kept', 'o8', 39, true, 0, 0, 1, 6, 'q', 39]); assert.deepEqual(a.errors, []); await a.browser.close();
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
    await page.evaluate(() => openMoon()); for (const t of ['Calendar', 'Phases']) { await page.click(`[role=tab]:has-text("${t}")`); assert.ok(!/undefined|\[object/.test(await page.locator('.win').innerText())); await page.screenshot({ path: `/tmp/p/t-${t.split(' ')[0]}.png` }); }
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
      assert.ok(r.crystals.includes('mine') && r.crystals.includes('i22') && !r.crystals.includes('i0')); assert.equal(r.i.length, 4 + 185 - from - (step === 1 ? 1 : 0)); assert.equal(r.crystals.length + r.herbs, r.i.length - 1);
      assert.deepEqual(r.s.slice(0, 2), spells); assert.equal(r.s.length, 2 + 33 - 1 + 50 + 15); assert.equal(r.p.length, 104); assert.equal(r.j, undefined); assert.equal(r.set.seeded, 6); assert.equal(r.set.theme, 'red');
      assert.equal(new Set(r.i.map(x => x.id)).size, r.i.length); assert.ok(await a.page.locator('.win .row:has-text("fluorite") img').isVisible());
      const again = await a.page.evaluate(() => { const n = Object.values(Store.data).map(l => l.length).join(); seedOnce(); return n === Object.values(Store.data).map(l => l.length).join(); }); assert.ok(again); assert.deepEqual(a.errors, []); await a.browser.close();
    }
  },
  async 'updating from 1.2 only adds the festival and ancestor spells'() {
    const a = await launch({ files: { 'settings.json': '{"seeded":3,"wall":"cave","remind":true,"remindWhen":"both"}', 'spells.json': '[{"id":"s0","title":"Mine","updated":9},{"id":"q","title":"yule log wish","steps":"my way"}]', 'paths.json': '[{"id":"p3","title":"Kept","path":"Greek","kind":"God"}]', 'ingredients.json': '[{"id":"i2","title":"Mugwort","kind":"Herb","swap":"","star":true}]' } });
    const r = await a.page.evaluate(() => ({ s: JSON.parse(__files['spells.json']), p: Store.data.paths.length, i: Store.data.ingredients.length, set: Store.settings, ahead: festAhead(), at: spellNamed('Yule Log Wish').steps, scene: !!document.querySelector('#wall svg') }));
    assert.equal(r.s.length, 66); assert.equal(r.s[0].title, 'Mine'); assert.equal(r.s[2].id, 's60'); assert.equal(r.at, 'my way'); assert.equal(r.p, 1); assert.equal(r.i, 1 + 39); assert.equal(r.set.seeded, 6); assert.equal(r.set.wall, 'cave'); assert.ok(r.set.season && r.scene); assert.deepEqual(r.ahead, [1, 0]); assert.deepEqual(a.errors, []); await a.browser.close();
  },
  async 'festivals fall on the right days'({ page }) {
    const r = await page.evaluate(() => { const d = (id, y) => { const t = new Date(festAt(festivalBy(id), y).at); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; };
      const bad = []; for (const f of FESTIVALS) for (let y = 2024; y < 2045; y++) { const a = festAt(f, y), b = festAt(f, y + 1), n = (b.at - a.at) / 864e5; if (!(n > 325 && n < 400) || a.end < a.at - 43200000) bad.push(f.id + y); } for (const f of FESTIVALS) for (let i = 0; i < 400; i += 9) { const t = Date.now() + i * 864e5, o = festNext(f, t); if (dayStart(o.end) < dayStart(t) || dayStart(festAt(f, o.year - 1).end) >= dayStart(t)) bad.push(f.id + '+' + i); }
      return { bad, e: [2025, 2026, 2027, 2028, 2038].map(y => d('easter', y)), adv: d('advent', 2027), lent: d('lent', 2027), pen: d('pentecost', 2027), win: [2023, 2027].map(y => d('winternights', y)), tho: d('thorri', 2027), sig: d('sigrblot', 2027), cats: FESTIVALS.every(f => f.spells.every(spellNamed) && f.needs.every(ingredientFor) && WHEEL_ART[f.art]), seasons: [[0, 15], [0, 25], [2, 15], [5, 1], [6, 23], [10, 9], [11, 12]].map(([m, n]) => seasonNow(+new Date(2027, m, n, 12))) }; });
    assert.deepEqual(r.bad, []); assert.deepEqual(r.e, ['2025-4-20', '2026-4-5', '2027-3-28', '2028-4-16', '2038-4-25']); assert.equal(r.adv, '2027-11-28'); assert.equal(r.lent, '2027-2-10'); assert.equal(r.pen, '2027-5-16'); assert.deepEqual(r.win, ['2023-10-28', '2027-10-23']); assert.equal(r.tho, '2027-1-22'); assert.equal(r.sig, '2027-4-22'); assert.ok(r.cats); assert.deepEqual(r.seasons, ['Yule', 'Imbolc', 'Ostara', 'Beltane', 'Lughnasadh', 'Samhain', 'Yule']);
  },
  async 'the wheel spins, settles on a festival and opens one'({ page }) {
    await page.evaluate(() => openWheel()); await page.waitForTimeout(300); const name = () => page.locator('.festcard h1').textContent(), first = await name();
    await page.click('[aria-label="Later festival"]'); await page.waitForTimeout(600); const second = await name(); assert.notEqual(first, second); await page.click('[aria-label="Earlier festival"]'); await page.waitForTimeout(600); assert.equal(await name(), first);
    const b = await page.locator('.yearwheel > svg').boundingBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2, r = b.width * .35; await page.mouse.move(cx, cy - r); await page.mouse.down(); for (let i = 1; i <= 8; i++) await page.mouse.move(cx - r * Math.sin(i * .2), cy - r * Math.cos(i * .2)); await page.waitForTimeout(150); await page.mouse.up(); await page.waitForTimeout(700);
    const turn = +(await page.locator('.rotor').getAttribute('transform')).match(/rotate\((-?[\d.]+)/)[1]; assert.ok(Math.abs(turn / 45 - Math.round(turn / 45)) < .01, 'settled at ' + turn); assert.notEqual(await name(), first); assert.equal(await page.locator('.win').count(), 1);
    for (const w of ['Christian', 'Greek', 'Norse', 'Classic eight']) { await page.click(`[role=tab]:has-text("${w}")`); await page.waitForTimeout(60); assert.ok(!/undefined|NaN/.test(await page.locator('.win').innerHTML())); }
    await page.mouse.click(cx, cy - r); await page.waitForTimeout(500); assert.ok(await page.locator('.festhead h1').isVisible()); assert.equal(await page.locator('.festhead h1').textContent(), first);
    await page.evaluate(() => { for (const f of FESTIVALS) { openFestival(f); const w = WM.active; for (const t of ['about', 'do', 'list', 'notes']) { w.tabs.show(t); if (/undefined|\[object|NaN|Invalid/.test(w.el.textContent) || w.tabs.querySelector('.scroll').textContent.length < 90) throw new Error(f.id + t); } WM.close(w); } });
  },
  async 'festival lists, supplies and yearly notes are kept'({ page }) {
    await page.evaluate(() => openFestival(festivalBy('samhain'), 'list')); await page.click('text=Carve the lantern'); await page.click('text=Add something'); await page.fill('.dlg input', 'Call Gran'); await page.click('.dlg .btn.main'); await page.click('.check:has-text("Call Gran")'); await page.click('[aria-label="I have Apple"]'); await page.waitForTimeout(450);
    const y = await page.evaluate(() => festFocus(festivalBy('samhain')).year), w = JSON.parse(await page.evaluate(() => __files['wheel.json'])); assert.deepEqual(w, { ['samhain:' + y]: ['Carve the lantern', 'Call Gran'], samhain: { tasks: ['Call Gran'] } }); assert.ok(await page.evaluate(() => ingredientFor('Apple').star && !isFresh()));
    await page.click('[role=tab]:has-text("My notes")'); await page.fill('[placeholder^="Your own customs"]', 'Always soup'); await page.click('text=Add photo, voice or drawing'); await page.click('text=Record a voice note'); await page.click('.btn.rec'); await page.waitForTimeout(400); await page.click('.btn.rec'); await page.waitForTimeout(400);
    await page.evaluate(() => { Store.data.journal.push({ id: 'old', title: 'Samhain before', kind: 'Festival', fest: 'samhain', year: 2025, when: +new Date(2025, 9, 31), body: 'It rained', attach: [] }); Store.changed(); WM.closeId('voice'); }); await page.waitForTimeout(450);
    const j = (await page.evaluate(() => JSON.parse(__files['journal.json']))).find(x => x.fest && x.id !== 'old'); assert.equal(j.year, y); assert.equal(j.attach[0].t, 'voice'); assert.ok(!j.isNew); assert.equal(await page.locator('.yearnote').count(), 2); assert.ok(await page.locator('h2:has-text("October 31, 2025")').isVisible()); assert.equal(await page.evaluate(() => JSON.parse(__files['wheel.json']).samhain.mine), 'Always soup');
    await page.click('.btn:text-is("Write a note")'); await page.fill('.f:has-text("What happened") textarea', 'Quiet night'); await page.waitForTimeout(450); assert.equal(await page.evaluate(() => Store.live('journal').filter(x => x.fest === 'samhain').length), 3);
    const m = await page.evaluate(() => { window.__incoming = JSON.stringify({ 'spells.json': '[]', 'wheel.json': '{"yule":{"mine":"x"},"samhain":{"mine":"older"}}' }); mergeBackup(false); return Store.wheel; }); assert.equal(m.yule.mine, 'x'); assert.equal(m.samhain.mine, 'Always soup');
  },
  async 'festival reminders follow the chosen wheels and days ahead'({ page }) {
    await page.evaluate(() => { __notify = { can: true, allowed: true, widget: true }; Store.set('remind', true); openReminders(); });
    await page.click('.check:has-text("Greek")'); await page.click('.check:has-text("A week before")'); await page.click('.check:has-text("Three days before")'); await page.selectOption('[aria-label="Remind me"]', 'before'); await page.waitForTimeout(800);
    const r = await page.evaluate(() => ({ al: __almanac.alerts, ahead: Store.settings.remindAhead, sam: festNext(festivalBy('samhain')).at, kinds: [...new Set(__almanac.marks.map(m => m[2]))].sort() })), s = r.al.filter(x => x.title.startsWith('Samhain'));
    assert.deepEqual(r.ahead, [7, 3, 0]); assert.deepEqual(r.kinds, ['feast', 'full', 'new', 'sabbat']); assert.deepEqual(s.map(x => x.title), ['Samhain in a week', 'Samhain in 3 days', 'Samhain today']); assert.equal(Math.round((r.sam - s[0].at) / 864e5), 7); assert.ok(s[0].text.startsWith('To get ready: Find photos')); assert.equal(s[0].open, 'fest:samhain'); assert.ok(r.al.some(x => x.title.startsWith('Anthesteria')) && !r.al.some(x => /^(Easter|Jol)/.test(x.title))); assert.ok(r.al.some(x => x.title === 'Full Moon tomorrow') && !r.al.some(x => x.title === 'Full Moon today'));
    await page.evaluate(() => { __target = 'fest:jol'; fromNative('open', ''); }); assert.equal(await page.locator('.festhead h1').textContent(), 'Jol');
    await page.evaluate(() => openDisplay()); await page.click('.check:has-text("Change with the Wheel")'); assert.equal(await page.evaluate(() => Store.settings.season), false); await page.click('.walls button:has-text("Crystal cave")'); await page.click('.check:has-text("Change with the Wheel")'); assert.deepEqual(await page.evaluate(() => [Store.settings.season, Store.settings.wall]), [true, 'cave']);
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
    assert.ok((await page.evaluate(() => __files['ingredients.json'])).includes('"star":true')); assert.ok(await page.locator('.status:has-text("You have 1 of 185")').isVisible());
    await page.click('[role=tab]:has-text("Spells I can do")'); assert.ok(await page.locator('.group:has-text("Ready to cast")').isVisible()); await page.evaluate(() => openLibrary('spells', READY)); const n = await page.locator('.win:not(.off) .row').count(); assert.ok(n > 3 && n < 110);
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
    assert.ok(r.same); assert.equal(r.n, 126); assert.equal(r.a, 'written here'); assert.equal(r.b, 'from backup'); assert.notEqual(r.theme, 'green'); assert.equal(r.res.added, 2); assert.equal(r.res.lost, 1); assert.equal(r.again.added, 1); assert.deepEqual(r.bad, [null, null, null, null]); assert.ok(r.safe);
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
