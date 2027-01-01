// When each festival falls. Everything here is worked out on the phone, for any year.
const WheelDates = (() => {
  const noon = (y, m, d) => +new Date(y, m, d, 12), plus = (t, n) => { const d = new Date(t); return noon(d.getFullYear(), d.getMonth(), d.getDate() + n); };
  /** Western Easter Sunday, by the anonymous Gregorian method. */
  function easter(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return noon(y, Math.floor(n / 31) - 1, n % 31 + 1);
  }
  /** The first of these weekdays (0 = Sunday) on or after a date. */
  const weekday = (t, w) => plus(t, (w - new Date(t).getDay() + 7) % 7);

  // The Athenian months were moons. A month opens two days after the exact new moon, when the new crescent can be seen,
  // and the year opens with the first such month after the summer solstice.
  const starts = {};
  function yearMoon(y) {
    if (starts[y]) return starts[y];
    const sun = Moon.sunAt(y, 90); let k = Math.floor((y + .45 - 2000) * 12.3685) - 1;
    while (Moon.phaseTime(k) < sun) k++;
    return starts[y] = k;
  }
  const opens = k => plus(Moon.phaseTime(k), 2);
  /** A day of an Athenian month in calendar year y. Months 1 to 6 follow midsummer. Months 7 to 12 are counted back from the next one, which leaves room for the extra month of a long year. */
  const attic = (month, day) => y => plus(opens(month <= 6 ? yearMoon(y) + month - 1 : yearMoon(y) - (13 - month)), day - 1);
  /** The next day of Hekate's Deipnon (the last of a month) and of the Noumenia after it. */
  function monthly(now) { for (let k = Math.floor((new Date(now).getFullYear() - 2000) * 12.3685) - 2; ; k++) { const n = opens(k); if (plus(n, 1) > now) return { deipnon: plus(n, -1), noumenia: n }; } }

  // The old Icelandic calendar: summer opens on a Thursday, and winter is the 180 days before it.
  const summer = y => weekday(noon(y, 3, 19), 4), winter = y => plus(summer(y + 1), -180);
  /** The first full moon from January 28 on. Olof Rudbeck wrote this rule down in 1679, and these are his dates in today's calendar. */
  function disting(y) { let k = Math.floor((y - 2000) * 12.3685) - 1.5; while (Moon.phaseTime(k) < new Date(y, 0, 28)) k++; return Moon.phaseTime(k); }

  const fixed = (m, d) => y => noon(y, m - 1, d), fromEaster = n => y => plus(easter(y), n);
  return { plus, easter, weekday, attic, monthly, summer, winter, disting, fixed, fromEaster, thorri: y => plus(winter(y - 1), 90), advent: y => plus(weekday(noon(y, 11, 18), 0), -21) };
})();
