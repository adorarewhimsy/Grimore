// Reminders and the home screen widget. The phone cannot work out the moon by itself, so the app hands it the next year.
const MOON_AHEAD = { day: [0], before: [1], both: [1, 0] }, AHEAD = { 0: ['On the day', 'today'], 1: ['A day before', 'tomorrow'], 3: ['Three days before', 'in 3 days'], 7: ['A week before', 'in a week'] };
/** How many days ahead to be told of a festival. Until it is chosen, it follows the older setting for moons. */
const festAhead = () => Store.settings.remindAhead || MOON_AHEAD[Store.settings.remindWhen];
const MOON_WORDS = { 'Full Moon': 'Good for any spell, charging tools and giving thanks.', 'New Moon': 'Good for setting intentions and quiet work.' };
function almanac() {
  const S = Store.settings, today = new Date(); today.setHours(0, 0, 0, 0);
  const dayAt = n => new Date(today.getFullYear(), today.getMonth(), today.getDate() + n), key = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const end = +dayAt(400), marks = [];
  for (const p of Moon.upcoming(+today - 1, 60)) if (p.at < end && (p.name === 'Full Moon' || p.name === 'New Moon')) marks.push({ at: p.at, name: p.name, kind: p.name === 'Full Moon' ? 'full' : 'new', about: `In ${SIGNS[Moon.at(p.at).sign][0]}, exact at ${fmtTime(p.at)}. ${MOON_WORDS[p.name]}` });
  const y = today.getFullYear();
  // The widget always shows the sabbats. The other wheels are only handed over when reminders want them.
  for (const f of FESTIVALS) if (f.wheel === 'classic' || (S.remind && S[REMIND_WHEEL[f.wheel]])) for (const n of [y - 1, y, y + 1, y + 2]) { const o = festAt(f, n); if (o.at >= +today && o.at < end) marks.push({ at: o.at, name: f.title, kind: f.wheel === 'classic' ? 'sabbat' : 'feast', f, about: f.about }); }
  marks.sort((a, b) => a.at - b.at);
  const alerts = [];
  if (S.remind) for (const m of marks) {
    if (!S[m.f ? REMIND_WHEEL[m.f.wheel] : m.kind === 'full' ? 'remindFull' : 'remindNew']) continue;
    for (const before of m.f ? festAhead() : MOON_AHEAD[S.remindWhen]) {
      const d = new Date(m.at), ready = m.f && before ? m.f.todo.filter(t => t[0] <= before && t[0] > 0).slice(0, 3).map(t => t[1]).join('. ') : '';
      alerts.push({ at: +new Date(d.getFullYear(), d.getMonth(), d.getDate() - before, S.remindHour), title: `${m.name} ${AHEAD[before][1]}`, text: ready ? `To get ready: ${ready}.` : m.about, open: m.f ? 'fest:' + m.f.id : 'moon' });
    }
  }
  if (S.remind && S.remindFamily) for (const x of people()) for (const [k, what] of ANC_DAYS) if (x[k]) for (const from of [+today, +dayAt(366)]) for (const before of festAhead()) {
    const d = new Date(nextYearly(x[k], from)); if (+d >= end) continue;
    alerts.push({ at: +new Date(d.getFullYear(), d.getMonth(), d.getDate() - before, S.remindHour), title: `${nameOf('ancestors', x)}, ${what} ${AHEAD[before][1]}`, text: x.offer ? 'Offerings: ' + x.offer.replace(/\s+/g, ' ').slice(0, 120) : x.foods ? 'Favorite foods: ' + x.foods.replace(/\s+/g, ' ').slice(0, 120) : 'Light a candle and say their name.', open: 'anc:' + x.id });
  }
  return { days: Array.from({ length: 400 }, (_, i) => { const d = Moon.day(dayAt(i)); return [key(dayAt(i)), Math.round(d.exact ? { 'New Moon': 0, 'First Quarter': 90, 'Full Moon': 180, 'Last Quarter': 270 }[d.name] : d.angle), d.name, SIGNS[d.sign][0]]; }),
    marks: marks.map(m => [key(m.at), m.name, m.kind]), alerts: alerts.sort((a, b) => a.at - b.at), theme: S.theme, south: !!S.south };
}
let almanacTimer = 0;
/** Hands over a fresh almanac soon. Call it whenever something in it may have changed. */
function shareAlmanac() { clearTimeout(almanacTimer); almanacTimer = setTimeout(() => Native.putAlmanac(JSON.stringify(almanac())), 600); }

async function turnOnReminders() {
  const p = waitFor('notify'); Native.askNotify();
  const ok = (await p).detail === 'yes';
  Store.set('remind', ok); shareAlmanac();
  if (!ok) msgBox({ icon: 'warn', title: 'Reminders', text: 'The phone is not letting Grimore send notifications. You can allow them in the phone\'s Settings, under Apps, Grimore, Notifications.' });
  return ok;
}
function openReminders() {
  WM.open({ id: 'remind', title: 'Reminders and widget', icon: 'bell', w: 32, h: 44, build: win => {
    const S = Store.settings, root = h('div', { class: 'scroll pad' }), dim = t => h('p', { style: 'color:var(--dim);margin:.3rem 0 .7rem' }, t);
    const set = k => v => { Store.set(k, v); shareAlmanac(); draw(); };
    const draw = () => {
      const info = JSON.parse(Native.notifyInfo()), on = S.remind && info.allowed, next = on ? almanac().alerts.find(a => a.at > Date.now()) : null;
      fill(root, h('fieldset', {}, h('legend', {}, 'Reminders'),
        !on ? [dim('Grimore can send you a notification for full moons, new moons and the festivals you choose.'), h('button', { class: 'btn main', onclick: async () => { await turnOnReminders(); draw(); } }, 'Turn on reminders')]
          : [check('Full moons', S.remindFull, set('remindFull')), check('New moons', S.remindNew, set('remindNew')), 
            h('div', { class: 'cols' }, h('label', { class: 'f' }, h('b', {}, 'Moons'), combo([['day', 'On the day'], ['before', 'The day before'], ['both', 'Both days']], S.remindWhen, v => { Store.set('remindAhead', festAhead()); set('remindWhen')(v); }, 'Remind me')),
              h('label', { class: 'f' }, h('b', {}, 'Around'), combo(Array.from({ length: 24 }, (_, i) => [String(i), fmtTime(new Date(2027, 0, 1, i))]), String(S.remindHour), v => set('remindHour')(+v), 'Around'))),
            h('h3', { style: 'margin:.4rem 0' }, 'Festivals'), Object.entries(WHEELS).map(([k, n]) => check(n, S[REMIND_WHEEL[k]], set(REMIND_WHEEL[k]))),
            h('h3', { style: 'margin:.7rem 0 .4rem' }, 'Ancestors'), check('Birthdays and death anniversaries', S.remindFamily, set('remindFamily')), dim('Their names show in the notification.'),
            h('h3', { style: 'margin:.7rem 0 .4rem' }, 'How far ahead'), dim('Pick as many as you like.'), [7, 3, 1, 0].map(d => check(AHEAD[d][0], festAhead().includes(d), v => set('remindAhead')([...festAhead().filter(x => x !== d), ...(v ? [d] : [])].sort((a, b) => b - a)))),
            dim(next ? `Next: ${next.title.replace(/ (today|tomorrow|in 3 days|in a week)$/, '')}. You will hear about it on ${fmtDate(next.at)}, around ${fmtTime(next.at)}.` : 'Nothing is chosen, so no reminders will come.'),
            h('div', { class: 'btns' }, h('button', { class: 'btn', onclick: () => Native.testReminder() }, 'Send a test'), h('button', { class: 'btn', onclick: () => set('remind')(false) }, 'Turn off'))]),
        h('fieldset', {}, h('legend', {}, 'Home screen widget'), dim('Shows tonight\'s moon, what is coming up, and shortcuts for a new spell, journal entry or voice note.'),
          info.widget ? h('button', { class: 'btn', onclick: () => Native.pinWidget() }, 'Add to Home screen') : dim('To add it, hold an empty part of your Home screen, then tap Widgets and Grimore.')),
        dim('Open Grimore at least once a year, so that it can work out the dates ahead.'));
    };
    const back = () => draw(); phone.addEventListener('resume', back); win.cleanups.push(() => phone.removeEventListener('resume', back));
    draw(); return root;
  } });
}

// ---- Opening straight to something, from the widget or a notification ----
const TARGETS = { moon: () => openMoon(), spell: () => openEntry('spells', newEntry('spells'), true), journal: () => openEntry('journal', newEntry('journal'), true), voice: () => openVoice(), sigil: () => openSigils() };
let started = false;
function goToTarget() {
  if (!started || $('login') || Native.isLocked()) return;
  const want = Native.launchTarget(), fest = want.startsWith('fest:') && festivalBy(want.slice(5)), who = want.startsWith('anc:') && person(want.slice(4)), t = who ? () => openEntry('ancestors', who) : fest ? () => openFestival(fest) : TARGETS[want];
  if (t) { Saver.hide(); while (layers.length) layers[layers.length - 1].close(); t(); }
}
phone.addEventListener('open', goToTarget);
phone.addEventListener('unlocked', () => setTimeout(goToTarget, 50));
