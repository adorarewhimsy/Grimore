// Sigil maths. A drawing is a list of strokes, and a stroke is a list of [x, y] points.
const Sigil = (() => {
  const P = Math.PI;
  const arc = (cx, cy, r, a, b, ry = r, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * P / 180; return [cx + r * Math.cos(t), cy + ry * Math.sin(t)]; });
  const ring = (cx, cy, r, ry) => arc(cx, cy, r, -90, 270, ry, 48);
  const L = (...n) => { const o = []; for (let i = 0; i < n.length; i += 2) o.push([n[i], n[i + 1]]); return o; };

  // Capital letters in a 1 x 1 box
  const LETTERS = {
    A: [L(0, 1, .5, 0, 1, 1), L(.22, .6, .78, .6)], B: [L(0, 0, 0, 1), [...L(0, 0), ...arc(.4, .25, .35, -90, 90, .25), ...L(0, .5)], [...L(0, .5), ...arc(.45, .75, .4, -90, 90, .25), ...L(0, 1)]],
    C: [arc(.55, .5, .5, -50, -310)], D: [[...L(0, 0), ...arc(.3, .5, .6, -90, 90, .5), ...L(0, 1, 0, 0)]], E: [L(.8, 0, 0, 0, 0, 1, .8, 1), L(0, .5, .6, .5)], F: [L(.8, 0, 0, 0, 0, 1), L(0, .5, .6, .5)],
    G: [[...arc(.5, .5, .5, -50, -360), ...L(.55, .5)]], H: [L(0, 0, 0, 1), L(1, 0, 1, 1), L(0, .5, 1, .5)], I: [L(.5, 0, .5, 1)], J: [[...L(.7, 0, .7, .7), ...arc(.4, .7, .3, 0, 180, .3)]],
    K: [L(0, 0, 0, 1), L(.8, 0, 0, .55, .8, 1)], L: [L(0, 0, 0, 1, .8, 1)], M: [L(0, 1, 0, 0, .5, .6, 1, 0, 1, 1)], N: [L(0, 1, 0, 0, 1, 1, 1, 0)], O: [ring(.5, .5, .5)],
    P: [[...L(0, 1, 0, 0), ...arc(.4, .28, .35, -90, 90, .28), ...L(0, .56)]], Q: [ring(.5, .5, .48), L(.6, .6, 1, 1)], R: [[...L(0, 1, 0, 0), ...arc(.4, .28, .35, -90, 90, .28), ...L(0, .56)], L(.35, .56, .85, 1)],
    S: [[...arc(.5, .26, .36, -30, -270, .26), ...arc(.5, .76, .38, -90, 150, .24)]], T: [L(0, 0, 1, 0), L(.5, 0, .5, 1)], U: [[...L(0, 0, 0, .6), ...arc(.5, .6, .5, 180, 0, .4), ...L(1, 0)]], V: [L(0, 0, .5, 1, 1, 0)],
    W: [L(0, 0, .25, 1, .5, .4, .75, 1, 1, 0)], X: [L(0, 0, 1, 1), L(1, 0, 0, 1)], Y: [L(0, 0, .5, .5, 1, 0), L(.5, .5, .5, 1)], Z: [L(0, 0, 1, 0, 0, 1, 1, 1)],
  };

  // Elder Futhark. Runes with one stave keep it at x = 0 so that they can share it in a bindrune.
  const RUNES = [
    ['Fehu', 'F', 'Wealth, cattle, new luck', [L(0, 0, 0, 1), L(0, .38, .6, 0), L(0, .66, .6, .28)]],
    ['Uruz', 'U', 'Strength, health, wild power', [L(0, 1, 0, 0, .6, .3, .6, 1)]],
    ['Thurisaz', 'TH', 'Defence, thorn, breaking through', [L(0, 0, 0, 1), L(0, .25, .45, .5, 0, .75)]],
    ['Ansuz', 'A', 'Wisdom, breath, messages', [L(0, 0, 0, 1), L(0, 0, .55, .28), L(0, .32, .55, .6)]],
    ['Raidho', 'R', 'Journeys, rhythm, right action', [L(0, 1, 0, 0, .5, .25, 0, .5, .6, 1)]],
    ['Kenaz', 'K', 'Torch, skill, creativity', [L(.55, .15, 0, .5, .55, .85)]],
    ['Gebo', 'G', 'Gift, exchange, partnership', [L(0, .1, .8, .9), L(.8, .1, 0, .9)]],
    ['Wunjo', 'W', 'Joy, harmony, belonging', [L(0, 1, 0, 0, .5, .25, 0, .5)]],
    ['Hagalaz', 'H', 'Hail, disruption, clearing', [L(0, 0, 0, 1), L(.7, 0, .7, 1), L(0, .38, .7, .62)]],
    ['Nauthiz', 'N', 'Need, endurance, patience', [L(0, 0, 0, 1), L(-.35, .36, .35, .64)]],
    ['Isa', 'I', 'Ice, stillness, pause', [L(0, 0, 0, 1)]],
    ['Jera', 'J', 'Harvest, the year, reward in time', [L(.45, .05, .05, .32, .45, .6), L(.4, .4, .8, .68, .4, .95)]],
    ['Eihwaz', 'EI', 'Yew, endurance, life and death', [L(.35, .25, 0, 0, 0, 1, -.35, .75)]],
    ['Perthro', 'P', 'Mystery, fate, chance', [L(.6, 0, .35, .25, 0, 0, 0, 1, .35, .75, .6, 1)]],
    ['Algiz', 'Z', 'Protection, guardian, the elk', [L(0, 0, 0, 1), L(-.45, .05, 0, .45, .45, .05)]],
    ['Sowilo', 'S', 'Sun, success, guidance', [L(.5, 0, 0, .35, .5, .62, 0, 1)]],
    ['Tiwaz', 'T', 'Justice, courage, victory', [L(0, 0, 0, 1), L(-.42, .35, 0, 0, .42, .35)]],
    ['Berkano', 'B', 'Birch, birth, renewal', [L(0, 0, .45, .25, 0, .5, .45, .75, 0, 1, 0, 0)]],
    ['Ehwaz', 'E', 'Horse, trust, movement together', [L(0, 1, 0, 0, .4, .3, .8, 0, .8, 1)]],
    ['Mannaz', 'M', 'Humanity, self, community', [L(0, 1, 0, 0, .8, .45), L(.8, 1, .8, 0, 0, .45)]],
    ['Laguz', 'L', 'Water, flow, intuition', [L(0, 1, 0, 0, .5, .32)]],
    ['Ingwaz', 'NG', 'Seed, potential, inner growth', [L(.4, .1, .8, .5, .4, .9, 0, .5, .4, .1)]],
    ['Dagaz', 'D', 'Day, breakthrough, awakening', [L(0, .1, 0, .9, .9, .1, .9, .9, 0, .1)]],
    ['Othala', 'O', 'Home, ancestors, inheritance', [L(0, 1, .7, .35, .4, 0, .1, .35, .8, 1)]],
  ].map(([name, sound, meaning, strokes]) => ({ name, sound, meaning, strokes }));
  const RUNE_FOR = { C: 'K', Q: 'K', V: 'W', X: 'K', Y: 'J' };
  const runeOf = ch => RUNES.find(r => r.sound === (RUNE_FOR[ch] || ch));

  // Traditional planetary squares. Every row, column and diagonal adds up to the same number.
  const SQUARES = {
    Saturn: ['Protection, limits, banishing', [[4, 9, 2], [3, 5, 7], [8, 1, 6]]],
    Jupiter: ['Growth, luck, justice', [[4, 14, 15, 1], [9, 7, 6, 12], [5, 11, 10, 8], [16, 2, 3, 13]]],
    Mars: ['Courage, strength, victory', [[11, 24, 7, 20, 3], [4, 12, 25, 8, 16], [17, 5, 13, 21, 9], [10, 18, 1, 14, 22], [23, 6, 19, 2, 15]]],
    Sun: ['Success, health, confidence', [[6, 32, 3, 34, 35, 1], [7, 11, 27, 28, 8, 30], [19, 14, 16, 15, 23, 24], [18, 20, 22, 21, 17, 13], [25, 29, 10, 9, 26, 12], [36, 5, 33, 4, 2, 31]]],
    Venus: ['Love, beauty, friendship', [[22, 47, 16, 41, 10, 35, 4], [5, 23, 48, 17, 42, 11, 29], [30, 6, 24, 49, 18, 36, 12], [13, 31, 7, 25, 43, 19, 37], [38, 14, 32, 1, 26, 44, 20], [21, 39, 8, 33, 2, 27, 45], [46, 15, 40, 9, 34, 3, 28]]],
  };
  // Larger squares take the letter's place in the alphabet. Smaller ones add its digits, or count round again.
  function squareNumber(ch, size) {
    const n = ch.charCodeAt(0) - 64, max = size * size;
    if (n <= max) return n;
    return size === 3 ? ((n - 1) % 9) + 1 : Math.floor(n / 10) + n % 10;
  }

  // Witch's wheel: vowels and rare letters sit near the middle
  const WHEEL = [['ABCDEFGHIJKL', 1], ['MNOPQRST', .68], ['UVWXYZ', .36]];
  function wheelAt(ch) {
    for (const [row, r] of WHEEL) { const i = row.indexOf(ch); if (i >= 0) { const a = -90 + (i + .5) * 360 / row.length; return [r * .86 * Math.cos(a * P / 180), r * .86 * Math.sin(a * P / 180)]; } }
  }

  // Classic method: strike the vowels, then strike every letter that repeats.
  function reduce(text, keepVowels) {
    const seen = new Set(), steps = [];
    for (const raw of text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()) {
      if (!/[A-Z]/.test(raw)) { steps.push({ ch: raw, out: 'gap' }); continue; }
      const out = !keepVowels && 'AEIOU'.includes(raw) ? 'vowel' : seen.has(raw) ? 'repeat' : '';
      if (!out) seen.add(raw);
      steps.push({ ch: raw, out });
    }
    return { steps, letters: [...seen].join('') };
  }

  // Small seeded generator so that a saved sigil can always be drawn again the same way
  function random(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function bounds(strokes) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const s of strokes) for (const [x, y] of s) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); }
    return [a, b, c, d];
  }
  /** Centers the strokes and scales them to fit a box that reaches `half` from the middle. */
  function fit(strokes, half) {
    if (!strokes.length) return strokes;
    const [a, b, c, d] = bounds(strokes), k = 2 * half / Math.max(c - a, d - b, .001), mx = (a + c) / 2, my = (b + d) / 2;
    return strokes.map(s => s.map(([x, y]) => [(x - mx) * k, (y - my) * k]));
  }

  /** Joins points with a marked start and end, as wheel and square sigils are drawn. */
  function path(pts) {
    const clean = pts.filter((p, i) => !i || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
    if (!clean.length) return [];
    if (clean.length === 1) return [ring(...clean[0], .12)];
    const start = clean[0], next = clean[1], r = .06, da = Math.atan2(next[1] - start[1], next[0] - start[0]);
    const line = [[start[0] + r * Math.cos(da), start[1] + r * Math.sin(da)], ...clean.slice(1)];
    const end = clean[clean.length - 1], prev = clean[clean.length - 2], ea = Math.atan2(end[1] - prev[1], end[0] - prev[0]) + P / 2, w = .09;
    return [ring(...start, r), line, [[end[0] - w * Math.cos(ea), end[1] - w * Math.sin(ea)], [end[0] + w * Math.cos(ea), end[1] + w * Math.sin(ea)]]];
  }

  function fuse(letters, rnd) {
    const out = []; let anchors = [[0, 0]];
    [...letters].forEach((ch, i) => {
      const k = i === 0 ? 1 : .42 + rnd() * .4, turn = (i === 0 ? 0 : Math.floor(rnd() * 8) * 45) * P / 180, flip = rnd() < .5 ? -1 : 1;
      let g = LETTERS[ch].map(s => s.map(([x, y]) => { x = (x - .5) * k * flip; y = (y - .5) * k; return [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)]; }));
      // Hang the new letter from a point already drawn, choosing a spot that keeps the sigil open and centered.
      const ends = g.flatMap(s => [s[0], s[s.length - 1]]);
      const want = 1 + .22 * i; let best = null;
      for (let n = 0; n < 24; n++) {
        const a = anchors[Math.floor(rnd() * anchors.length)], e = ends[Math.floor(rnd() * ends.length)];
        const moved = g.map(s => s.map(([x, y]) => [x + a[0] - e[0], y + a[1] - e[1]]));
        const [x0, y0, x1, y1] = bounds([...out, ...moved]), score = Math.abs(y1 - y0 - want) + Math.abs(x1 - x0 - want * .8) + Math.abs(x0 + x1) * .8;
        if (!best || score < best.score) best = { score, moved };
      }
      g = i ? best.moved : g;
      out.push(...g);
      anchors.push(...g.flatMap(s => [s[0], s[s.length - 1], s[Math.floor(s.length / 2)]]));
      if (i === 0) anchors = anchors.slice(1);
    });
    return out;
  }

  function bind(letters, rnd) {
    const runes = [...new Set([...letters].map(runeOf).filter(Boolean))], out = [];
    const step = .52, tall = (runes.length - 1) * step + 1;
    out.push([[0, 0], [0, tall]]);
    runes.forEach((r, i) => {
      const flip = i % 2 ? -1 : 1, y0 = i * step, mid = ['Gebo', 'Ingwaz'].includes(r.name) ? .4 : 0;
      for (const s of r.strokes) out.push(s.map(([x, y]) => [(x - mid) * flip, y + y0]));
    });
    return { strokes: out, runes };
  }

  function star(points, r, skip) { const o = []; for (let i = 0; i <= points; i++) { const a = -P / 2 + i * skip * 2 * P / points; o.push([r * Math.cos(a), r * Math.sin(a)]); } return o; }
  const crescent = (cx, cy, r, dir) => [[...arc(cx, cy, r, 90, 90 + dir * 180), ...arc(cx, cy, r * .45, 270, 270 + (dir > 0 ? -180 : 180), r)]];
  const FRAMES = {
    none: ['No border', () => [], .86],
    circle: ['Circle', () => [ring(0, 0, .96)], .6],
    double: ['Double circle', () => [ring(0, 0, .97), ring(0, 0, .87)], .55],
    triangle: ['Triangle', () => [L(0, -.97, .9, .6, -.9, .6, 0, -.97)], .37],
    diamond: ['Diamond', () => [L(0, -.97, .97, 0, 0, .97, -.97, 0, 0, -.97)], .45],
    moons: ['Triple moon', () => [ring(0, 0, .66), ...crescent(-.72, 0, .26, 1), ...crescent(.72, 0, .26, -1)], .43],
    rays: ['Sun rays', () => [ring(0, 0, .74), ...Array.from({ length: 12 }, (_, i) => { const a = i * P / 6; return [[.8 * Math.cos(a), .8 * Math.sin(a)], [.97 * Math.cos(a), .97 * Math.sin(a)]]; })], .48],
  };

  /** spec: { letters, method, planet, seed, frame } -> strokes that fit from -1 to 1, plus the guide drawn beneath */
  function build(spec) {
    const letters = spec.letters.replace(/[^A-Z]/g, ''), rnd = random(spec.seed || 1);
    if (!letters) return { strokes: [], guide: null };
    let inner, guide = null, runes = null;
    const [, frame, size] = FRAMES[spec.frame] || FRAMES.none;
    if (spec.method === 'wheel') {
      inner = path([...letters].map(wheelAt)); guide = 'wheel';
    } else if (spec.method === 'square') {
      const sq = SQUARES[spec.planet || 'Saturn'][1], n = sq.length;
      inner = path([...letters].map(c => { const v = squareNumber(c, n), y = sq.findIndex(r => r.includes(v)), x = sq[y].indexOf(v); return [((x + .5) / n - .5) * 1.72, ((y + .5) / n - .5) * 1.72]; })); guide = 'square';
    } else if (spec.method === 'rune') {
      ({ strokes: inner, runes } = bind(letters, rnd));
    } else inner = fuse(letters, rnd);
    // Wheel and square sigils only match their guide when they are left where they were drawn.
    const placed = guide && (spec.frame || 'none') === 'none' ? inner : fit(inner, size);
    return { strokes: [...frame(), ...placed], guide: (spec.frame || 'none') === 'none' ? guide : null, runes };
  }

  // Shapes to practice by tracing
  const sym = (name, meaning, strokes) => ({ name, meaning, strokes });
  const PRACTICE = {
    Basics: [
      sym('Upright line', 'The stave. Connection between above and below.', [L(0, 0, 0, 1)]),
      sym('Crossed lines', 'Meeting point, earth and the four directions.', [L(.5, 0, .5, 1), L(0, .5, 1, .5)]),
      sym('Circle', 'Wholeness, protection and containment.', [ring(.5, .5, .5)]),
      sym('Triangle', 'Focus, rising energy and fire.', [L(.5, 0, 1, .87, 0, .87, .5, 0)]),
      sym('Square', 'Stability, home and the material world.', [L(0, 0, 1, 0, 1, 1, 0, 1, 0, 0)]),
      sym('Crescent', 'Moon, intuition and receiving.', crescent(.5, .5, .5, 1)),
      sym('Spiral', 'Growth, cycles and the journey inward.', [Array.from({ length: 90 }, (_, i) => { const a = i / 89 * 5.5 * P, r = .04 + .46 * i / 89; return [.5 + r * Math.cos(a), .5 + r * Math.sin(a)]; })]),
      sym('Infinity', 'Endless return and balance.', [Array.from({ length: 73 }, (_, i) => { const t = i * 5 * P / 180; return [.5 + .5 * Math.sin(t), .5 + .24 * Math.sin(2 * t)]; })]),
      sym('Pentagram', 'Earth, air, fire, water and spirit.', [star(5, .5, 2)]),
      sym('Pentacle', 'The five elements held in a circle of protection.', [star(5, .5, 2), ring(0, 0, .5)]),
      sym('Hexagram', 'As above, so below.', [star(3, .5, 1), star(3, .5, 1).map(([x, y]) => [x, -y])]),
      sym('Septagram', 'Seven planets, seven days and the fae.', [star(7, .5, 3)]),
    ],
    Elements: [
      sym('Fire', 'Will, passion and change.', [L(.5, 0, 1, .87, 0, .87, .5, 0)]),
      sym('Water', 'Emotion, healing and dreams.', [L(.5, .87, 1, 0, 0, 0, .5, .87)]),
      sym('Air', 'Thought, speech and travel.', [L(.5, 0, 1, .87, 0, .87, .5, 0), L(.15, .55, .85, .55)]),
      sym('Earth', 'Body, home and prosperity.', [L(.5, .87, 1, 0, 0, 0, .5, .87), L(.15, .32, .85, .32)]),
      sym('Salt', 'The body, and preservation.', [ring(.5, .5, .5), L(0, .5, 1, .5)]),
      sym('Sulfur', 'The soul, and the spark.', [L(.5, 0, .9, .6, .1, .6, .5, 0), L(.5, .6, .5, 1.1), L(.28, .85, .72, .85)]),
    ],
    Planets: [
      sym('Sun', 'Success, vitality and the self.', [ring(.5, .5, .5), ring(.5, .5, .05)]),
      sym('Moon', 'Intuition, cycles and dreams.', crescent(.5, .5, .5, 1)),
      sym('Mercury', 'Communication, study and travel.', [arc(.5, -.02, .25, 180, 0), ring(.5, .48, .25), L(.5, .73, .5, 1.15), L(.28, .94, .72, .94)]),
      sym('Venus', 'Love, beauty and harmony.', [ring(.5, .3, .3), L(.5, .6, .5, 1.1), L(.25, .85, .75, .85)]),
      sym('Mars', 'Courage, drive and protection.', [ring(.4, .65, .35), L(.65, .4, 1, .05), L(.7, .05, 1, .05, 1, .35)]),
      sym('Jupiter', 'Luck, growth and justice.', [[...arc(.3, .25, .27, 190, 380, .25), ...L(.05, .7, .9, .7)], L(.7, .15, .7, 1)]),
      sym('Saturn', 'Limits, time and discipline.', [L(.3, 0, .3, .75), L(.08, .2, .55, .2), [...arc(.5, .55, .2, 180, 360, .2), ...L(.55, .85, .6, 1, .78, .95)]]),
    ],
    Runes: RUNES,
  };

  const d = strokes => strokes.map(s => 'M' + s.map(p => p[0].toFixed(3) + ' ' + p[1].toFixed(3)).join('L')).join('');
  function svg(strokes, size, width = .05, color = 'currentColor') {
    return `<svg width="${size}" height="${size}" viewBox="-1.08 -1.08 2.16 2.16" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d(strokes)}"/></svg>`;
  }
  function guideSvg(kind, planet) {
    if (kind === 'wheel') {
      let s = [1.02, .74, .46, .16].map(r => `<circle r="${r * .93}"/>`).join('');
      let t = '';
      for (const [row] of WHEEL) for (const ch of row) { const [x, y] = wheelAt(ch); t += `<text x="${x}" y="${y + .045}">${ch}</text>`; }
      return `<g class="guide"><g fill="none" stroke="currentColor" stroke-width=".007">${s}</g><g fill="currentColor" stroke="none" font-size=".13" text-anchor="middle">${t}</g></g>`;
    }
    const sq = SQUARES[planet][1], n = sq.length, k = 1.72 / n; let s = '', t = '';
    for (let i = 0; i <= n; i++) { const v = -.86 + i * k; s += `M${v} -.86V.86M-.86 ${v}H.86`; }
    sq.forEach((r, y) => r.forEach((v, x) => { t += `<text x="${-.86 + (x + .5) * k}" y="${-.86 + (y + .5) * k + k * .13}">${v}</text>`; }));
    return `<g class="guide"><path d="${s}" fill="none" stroke="currentColor" stroke-width=".007"/><g fill="currentColor" stroke="none" font-size="${k * .36}" text-anchor="middle">${t}</g></g>`;
  }
  return { reduce, build, fit, svg, guideSvg, d, SQUARES, FRAMES, RUNES, PRACTICE, LETTERS };
})();
