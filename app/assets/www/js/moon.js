// Moon and sun positions, after Meeus, "Astronomical Algorithms". Good to about a minute for phases.
const Moon = (() => {
  const R = Math.PI / 180, sin = d => Math.sin(d * R), cos = d => Math.cos(d * R);
  const mod = (a, n) => ((a % n) + n) % n;
  const JD = t => t / 86400000 + 2440587.5;
  // Terrestrial time runs slightly ahead of clock time; about 69 seconds in this era.
  const DT = 69 / 86400;
  const fromJDE = j => (j - DT - 2440587.5) * 86400000;

  const LON = [[0, 0, 1, 0, 6.288774], [2, 0, -1, 0, 1.274027], [2, 0, 0, 0, .658314], [0, 0, 2, 0, .213618], [0, 1, 0, 0, -.185116], [0, 0, 0, 2, -.114332], [2, 0, -2, 0, .058793], [2, -1, -1, 0, .057066], [2, 0, 1, 0, .053322], [2, -1, 0, 0, .045758], [0, 1, -1, 0, -.040923], [1, 0, 0, 0, -.03472], [0, 1, 1, 0, -.030383], [2, 0, 0, -2, .015327], [0, 0, 1, 2, -.012528], [0, 0, 1, -2, .01098], [4, 0, -1, 0, .010675], [0, 0, 3, 0, .010034], [4, 0, -2, 0, .008548], [2, 1, -1, 0, -.007888], [2, 1, 0, 0, -.006766], [1, 0, -1, 0, -.005163], [1, 1, 0, 0, .004987], [2, -1, 1, 0, .004036], [2, 0, 2, 0, .003994], [4, 0, 0, 0, .003861], [2, 0, -3, 0, .003665]];

  function sunLon(t) {
    const T = (JD(t) + DT - 2451545) / 36525;
    const L = 280.46646 + 36000.76983 * T + .0003032 * T * T, M = 357.52911 + 35999.05029 * T;
    return mod(L + (1.914602 - .004817 * T) * sin(M) + .019993 * sin(2 * M) + .000289 * sin(3 * M) - .00569 - .00478 * sin(125.04 - 1934.136 * T), 360);
  }
  function moonLon(t) {
    const T = (JD(t) + DT - 2451545) / 36525;
    const L = 218.3164477 + 481267.88123421 * T - .0015786 * T * T, D = 297.8501921 + 445267.1114034 * T - .0018819 * T * T;
    const M = 357.5291092 + 35999.0502909 * T, N = 134.9633964 + 477198.8675055 * T + .0087414 * T * T, F = 93.272095 + 483202.0175233 * T - .0036539 * T * T;
    let s = 0;
    for (const [d, m, n, f, c] of LON) s += c * sin(d * D + m * M + n * N + f * F);
    return mod(L + s - .00478 * sin(125.04 - 1934.136 * T), 360);
  }

  // Exact moment of the phase numbered k (whole = new, .25 first quarter, .5 full, .75 last quarter)
  function phaseTime(k) {
    const T = k / 1236.85, E = 1 - .002516 * T;
    const J = 2451550.09766 + 29.530588861 * k + .00015437 * T * T;
    const M = 2.5534 + 29.1053567 * k, N = 201.5643 + 385.81693528 * k + .0107582 * T * T, F = 160.7108 + 390.67050284 * k - .0016118 * T * T, O = 124.7746 - 1.56375588 * k;
    const q = mod(Math.round(k * 4), 4); let c;
    if (q % 2 === 0) {
      const a = q === 0 ? [-.4072, .17241, .01608, .01039, .00739, -.00514, .00208] : [-.40614, .17302, .01614, .01043, .00734, -.00515, .00209];
      c = a[0] * sin(N) + a[1] * E * sin(M) + a[2] * sin(2 * N) + a[3] * sin(2 * F) + a[4] * E * sin(N - M) + a[5] * E * sin(N + M) + a[6] * E * E * sin(2 * M)
        - .00111 * sin(N - 2 * F) - .00057 * sin(N + 2 * F) + .00056 * E * sin(2 * N + M) - .00042 * sin(3 * N) + .00042 * E * sin(M + 2 * F) + .00038 * E * sin(M - 2 * F) - .00024 * E * sin(2 * N - M) - .00017 * sin(O);
    } else {
      c = -.62801 * sin(N) + .17172 * E * sin(M) - .01183 * E * sin(N + M) + .00862 * sin(2 * N) + .00804 * sin(2 * F) + .00454 * E * sin(N - M) + .00204 * E * E * sin(2 * M)
        - .0018 * sin(N - 2 * F) - .0007 * sin(N + 2 * F) - .0004 * sin(3 * N) - .00034 * E * sin(2 * N - M) + .00032 * E * sin(M + 2 * F) + .00032 * E * sin(M - 2 * F) - .00028 * E * E * sin(N + 2 * M) + .00027 * E * sin(2 * N + M) - .00017 * sin(O);
      const W = .00306 - .00038 * E * cos(M) + .00026 * cos(N) - .00002 * cos(N - M) + .00002 * cos(N + M) + .00002 * cos(2 * F);
      c += q === 1 ? W : -W;
    }
    return fromJDE(J + c);
  }

  const MAIN = ['New Moon', 'First Quarter', 'Full Moon', 'Last Quarter'];
  const BETWEEN = ['Waxing Crescent', 'Waxing Gibbous', 'Waning Gibbous', 'Waning Crescent'];
  const near = t => Math.floor((JD(t) - 2451550.1) / 29.530588861 * 4) / 4;

  function upcoming(t, n = 4) {
    const out = [];
    for (let k = near(t) - .5; out.length < n; k += .25) {
      const at = phaseTime(k);
      if (at > t) out.push({ name: MAIN[mod(Math.round(k * 4), 4)], at });
    }
    return out;
  }
  function at(t) {
    const angle = mod(moonLon(t) - sunLon(t), 360), lon = moonLon(t);
    return { angle, lit: (1 - cos(angle)) / 2, sign: Math.floor(lon / 30), lon };
  }
  // A calendar day is named for the main phase if that phase falls on it, as printed calendars do.
  function day(date) {
    const a = new Date(date); a.setHours(0, 0, 0, 0);
    const b = new Date(a); b.setDate(b.getDate() + 1);
    const noon = at((+a + +b) / 2), next = upcoming(+a - 1, 1)[0];
    const exact = next.at < +b ? next : null;
    return { ...noon, name: exact ? exact.name : BETWEEN[Math.floor(noon.angle / 90) % 4], exact };
  }

  // When the sun next reaches a longitude: 0 = March equinox, 90 = June solstice, and so on.
  function sunAt(year, lon) {
    let t = Date.UTC(year, 2 + lon / 30, 20);
    for (let i = 0; i < 6; i++) t += (mod(lon - sunLon(t) + 180, 360) - 180) * 365.2422 / 360 * 86400000;
    return t;
  }
  /** The eight sabbats. Solstices and equinoxes are exact. `mid` also puts the four between them at the sun's true halfway points. */
  function sabbats(year, south, mid) {
    const d = (m, n) => +new Date(year, m, n, 12), s = l => sunAt(year, l);
    const half = { 1: () => sunAt(year - 1, 315), 4: () => s(45), 7: () => s(135), 9: () => s(225) }, c = (m, n) => mid ? half[m]() : d(m, n);
    return (south
      ? [['Lughnasadh', c(1, 2), 0, half[1]], ['Mabon', s(0), 1], ['Samhain', c(4, 1), 0, half[4]], ['Yule', s(90), 1], ['Imbolc', c(7, 1), 0, half[7]], ['Ostara', s(180), 1], ['Beltane', c(9, 31), 0, half[9]], ['Litha', s(270), 1]]
      : [['Imbolc', c(1, 1), 0, half[1]], ['Ostara', s(0), 1], ['Beltane', c(4, 1), 0, half[4]], ['Litha', s(90), 1], ['Lughnasadh', c(7, 1), 0, half[7]], ['Mabon', s(180), 1], ['Samhain', c(9, 31), 0, half[9]], ['Yule', s(270), 1]]
    ).map(([name, at, solar, h]) => ({ name, at, solar: !!solar || !!mid, half: h && h() }));
  }

  // The lit part as an SVG path in a circle of radius r around 0,0
  function litPath(angle, r, south) {
    const c = Math.cos(angle * R) * r, side = (angle < 180) !== !!south ? 1 : 0; // 1 = lit on the right
    // Outer edge down the lit side, then back up along the shadow line, which bulges toward the light when crescent.
    return `M0 ${-r}A${r} ${r} 0 0 ${side} 0 ${r}A${Math.abs(c).toFixed(2)} ${r} 0 0 ${c > 0 ? 1 - side : side} 0 ${-r}Z`;
  }
  let uid = 0;
  const CRATERS = [[-28, -38, 22], [8, -30, 15], [30, -12, 17], [-40, 2, 20], [-14, 26, 11], [22, 28, 9], [-52, -22, 11], [6, 58, 7], [44, 20, 7]];
  function svg(angle, size, south, detail) {
    const id = 'mn' + (++uid);
    const craters = detail ? `<g fill="#6d6a78" opacity=".5"${south ? ' transform="rotate(180)"' : ''}>${CRATERS.map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}"/>`).join('')}<g fill="#fff" opacity=".7"><circle cx="-10" cy="74" r="3.5"/><circle cx="-38" cy="44" r="2.5"/><circle cx="56" cy="-34" r="3"/></g></g>` : '';
    return `<svg class="moon" width="${size}" height="${size}" viewBox="-104 -104 208 208" aria-hidden="true"><defs><radialGradient id="${id}" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#fffdf2"/><stop offset=".7" stop-color="#dcd6c4"/><stop offset="1" stop-color="#a8a294"/></radialGradient><clipPath id="${id}c"><path d="${litPath(angle, 100, south)}"/></clipPath></defs><circle r="100" fill="#1b1b26" stroke="#4a4a5c" stroke-width="3"/>${detail ? `<g opacity=".16"><circle r="98" fill="#aab"/>${craters}</g>` : ''}<g clip-path="url(#${id}c)"><circle r="100" fill="url(#${id})"/>${craters}</g></svg>`;
  }
  return { at, day, upcoming, sabbats, svg, litPath, sunAt, moonLon, phaseTime };
})();
