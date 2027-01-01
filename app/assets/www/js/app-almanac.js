// Reminders and the home screen widget. The phone cannot work out the moon by itself, so the app hands it the next year.
const MOON_WORDS = { 'Full Moon': 'Good for any spell, charging tools and giving thanks.', 'New Moon': 'Good for setting intentions and quiet work.' };
function almanac() {
  const S = Store.settings, today = new Date(); today.setHours(0, 0, 0, 0);
  const dayAt = n => new Date(today.getFullYear(), today.getMonth(), today.getDate() + n), key = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const end = +dayAt(400), marks = [];
  for (const p of Moon.upcoming(+today - 1, 60)) if (p.at < end && (p.name === 'Full Moon' || p.name === 'New Moon')) marks.push({ at: p.at, name: p.name, kind: p.name === 'Full Moon' ? 'full' : 'new', about: `In ${SIGNS[Moon.at(p.at).sign][0]}, exact at ${fmtTime(p.at)}. ${MOON_WORDS[p.name]}` });
  const y = today.getFullYear();
  for (const s of [y, y + 1, y + 2].flatMap(n => Moon.sabbats(n, S.south))) if (s.at >= +today && s.at < end) marks.push({ at: s.at, name: s.name, kind: 'sabbat', about: `${SABBATS[s.name][0]}. ${SABBATS[s.name][1]}` });
  marks.sort((a, b) => a.at - b.at);
  const alerts = [];
  if (S.remind) for (const m of marks) {
    if (!S[{ full: 'remindFull', new: 'remindNew', sabbat: 'remindSabbat' }[m.kind]]) continue;
    for (const before of { day: [0], before: [1], both: [1, 0] }[S.remindWhen]) { const d = new Date(m.at); alerts.push({ at: +new Date(d.getFullYear(), d.getMonth(), d.getDate() - before, S.remindHour), title: `${m.name} ${before ? 'tomorrow' : 'today'}`, text: m.about }); }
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
      fill(root, h('fieldset', {}, h('legend', {}, 'Moon and sabbat reminders'),
        !on ? [dim('Grimore can send you a notification for full moons, new moons and the eight sabbats.'), h('button', { class: 'btn main', onclick: async () => { await turnOnReminders(); draw(); } }, 'Turn on reminders')]
          : [check('Full moons', S.remindFull, set('remindFull')), check('New moons', S.remindNew, set('remindNew')), check('Sabbats', S.remindSabbat, set('remindSabbat')),
            h('div', { class: 'cols' }, h('label', { class: 'f' }, h('b', {}, 'Remind me'), combo([['day', 'On the day'], ['before', 'The day before'], ['both', 'Both days']], S.remindWhen, set('remindWhen'), 'Remind me')),
              h('label', { class: 'f' }, h('b', {}, 'Around'), combo(Array.from({ length: 24 }, (_, i) => [String(i), fmtTime(new Date(2027, 0, 1, i))]), String(S.remindHour), v => set('remindHour')(+v), 'Around'))),
            dim(next ? `Next: ${next.title.replace(/ (today|tomorrow)$/, '')}. You will hear about it on ${fmtDate(next.at)}, around ${fmtTime(next.at)}.` : 'Nothing is chosen, so no reminders will come.'),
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
  const t = TARGETS[Native.launchTarget()];
  if (t) { Saver.hide(); while (layers.length) layers[layers.length - 1].close(); t(); }
}
phone.addEventListener('open', goToTarget);
phone.addEventListener('unlocked', () => setTimeout(goToTarget, 50));
