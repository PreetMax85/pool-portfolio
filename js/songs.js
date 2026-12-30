// The lounge playlist: five written songs, played in order and then again. Everything here is plain data plus `score()`, which
// turns a song into a list of notes. No sound is made in this file: js/room.js plays it. All five keep to one or two sharps, because the
// soft note each section plays when it opens (B, D, E or F sharp) has to fit whatever is playing.
//
// Melodies are written a bar at a time as "note.length", counted in eighth notes; "-2" is a rest. `l` is how full a section is, 0 to 1.
export const SONGS = [
  { name: 'Corner table', bpm: 92, swing: 0.3, feel: 'swing', comp: 'keys',            // easy swing, G major
    A: { chords: 'Gmaj7|Em9|Am9|D7|Bm7|Em7|Am9 D7|Gmaj7', tune: '-2 B4.1 D5.1 F#5.3 E5.1|D5.4 -1 B4.1 G4.2|-2 A4.1 C5.1 E5.3 D5.1|C5.2 A4.4 -2|-2 D5.1 F#5.1 A5.3 F#5.1|G5.3 E5.1 D5.2 B4.2|C5.2 E5.2 D5.1 C5.1 A4.2|B4.6 -2' },
    B: { chords: 'Cmaj7|Bm7|Am7|Gmaj7|Cmaj7|Bm7|Am9|Dsus', tune: 'E5.3 G5.5|F#5.3 D5.5|E5.2 C5.1 A4.1 C5.4|B4.6 -2|-2 E5.1 G5.1 B5.4|A5.3 F#5.1 D5.4|C5.1 D5.1 E5.2 G5.2 E5.2|D5.5 -3' },
    form: [{ p: 'A', bars: 4, l: 0.35 }, { p: 'A', l: 0.5, lead: 'guitar', o: -12 }, { p: 'A', l: 0.65, lead: 'guitar', fill: 'keys' }, { p: 'B', l: 0.85, lead: 'horn', o: -12, fill: 'guitar' }, { p: 'A', l: 0.55, lead: 'piano', fill: 'guitar' }, { p: 'B', l: 1, lead: 'piano', dbl: 'horn', fill: 'guitar' }, { p: 'A', l: 0.45, lead: 'guitar', o: -12 }] },
  { name: 'Window seat', bpm: 126, swing: 0, feel: 'bossa', comp: 'guitar',           // light bossa, D major
    A: { chords: 'Dmaj7|Dmaj7|Em9|A7|F#m7|Bm7|Em9 A7|Dmaj7', tune: 'F#5.3 E5.3 D5.2|A4.6 -2|G4.1 B4.2 D5.3 F#5.2|E5.3 C#5.5|-2 C#5.1 E5.2 A5.3|F#5.3 D5.3 B4.2|D5.3 B4.1 C#5.3 G4.1|F#4.6 -2' },
    B: { chords: 'Gmaj7|A7|F#m7|Bm7|Em7|A7|D|Asus', tune: 'B4.3 D5.3 F#5.2|E5.6 -2|A4.3 C#5.3 E5.2|D5.6 -2|G4.2 B4.1 D5.2 G5.3|F#5.3 E5.3 C#5.2|D5.3 A4.5|-4 A4.1 B4.1 D5.2' },
    form: [{ p: 'A', bars: 4, l: 0.4 }, { p: 'A', l: 0.6, lead: 'keys' }, { p: 'A', l: 0.7, lead: 'keys', fill: 'piano' }, { p: 'B', l: 0.85, lead: 'horn', fill: 'keys' }, { p: 'A', l: 0.95, lead: 'keys', dbl: 'horn' }, { p: 'B', l: 0.5, lead: 'piano', thin: 1 }, { p: 'B', l: 1, lead: 'horn', dbl: 'piano', fill: 'keys' }, { p: 'A', l: 0.6, lead: 'keys', fill: 'piano' }] },
  { name: 'Last bus home', gain: 1.5, bpm: 62, swing: 0.1, feel: 'ballad', comp: 'piano',         // slow ballad, A minor leaning to E minor
    A: { chords: 'Am9|D7|Gmaj7|Cmaj7|Am9|Bm7|Em9|Em9', tune: '-1 E5.1 G5.1 B5.3 A5.2|F#5.5 E5.1 D5.2|-1 D5.1 F#5.1 A5.3 G5.2|E5.6 -2|-1 C5.1 E5.1 G5.3 E5.2|D5.3 F#5.1 A4.4|B4.6 -2|-8' },
    B: { chords: 'Cmaj7|D|Bm7|Em9|Cmaj7|Bm7|Am9|Bm7', tune: 'G5.4 E5.2 B4.2|A5.4 F#5.2 D5.2|F#5.4 D5.2 A4.2|B4.6 D5.1 E5.1|G5.3 B5.1 A5.2 G5.2|F#5.6 D5.2|E5.3 C5.1 B4.2 A4.2|B4.6 -2' },
    form: [{ p: 'A', bars: 2, l: 0.3, thin: 1 }, { p: 'A', l: 0.5, lead: 'piano', thin: 1 }, { p: 'B', l: 0.8, lead: 'horn', o: -12, fill: 'keys', pad: 1 }, { p: 'A', l: 0.6, lead: 'guitar', o: -12, pad: 1 }] },
  { name: 'One more round', bpm: 88, swing: 0.16, feel: 'soul', comp: 'keys',          // warm soul groove, E minor
    A: { chords: 'Em9|A7|Em9|A7|Cmaj7|Bm7|Am9|Bm7', tune: '-1 B4.1 D5.1 E5.3 G5.2|F#5.1 E5.3 -4|-1 B4.1 D5.1 E5.2 D5.1 B4.2|A4.5 -3|-1 G4.1 B4.1 E5.3 D5.2|D5.1 B4.1 A4.2 F#4.4|-1 A4.1 C5.1 E5.3 G5.2|F#5.3 D5.5' },
    B: { chords: 'G|D|Em7|Cmaj7|Gmaj7|D|Am9|Bm7', tune: 'B5.3 A5.1 G5.4|A5.3 F#5.1 D5.4|G5.3 E5.1 B4.4|E5.2 G5.2 E5.4|B5.3 A5.1 G5.2 B5.2|A5.6 F#5.2|G5.2 E5.2 C5.2 A4.2|B4.6 -2' },
    form: [{ p: 'A', bars: 4, l: 0.45 }, { p: 'A', l: 0.65, lead: 'guitar', fill: 'keys' }, { p: 'A', l: 0.8, lead: 'horn', fill: 'guitar' }, { p: 'B', l: 1, lead: 'horn', o: -12, dbl: 'guitar', pad: 1 }, { p: 'A', bars: 4, l: 0.4, thin: 1 }, { p: 'A', l: 0.75, lead: 'piano', fill: 'guitar' }, { p: 'B', l: 1, lead: 'horn', o: -12, dbl: 'piano', pad: 1 }, { p: 'A', l: 0.6, lead: 'guitar', o: -12, fill: 'keys' }] },
  { name: 'Lights low', bpm: 104, swing: 0.18, feel: 'waltz', comp: 'piano', eighths: 6, // a small waltz, G major
    A: { chords: 'Cmaj7|Bm7|Am7|Gmaj7|Em9|Am7|D7|G', tune: 'E5.4 G5.2|F#5.4 D5.2|C5.3 B4.1 A4.2|B4.6|G4.2 B4.2 E5.2|C5.4 E5.2|D5.3 C5.1 A4.2|G4.4 -2' },
    B: { chords: 'Em9|Em7|Cmaj7|Cmaj7|Am9|Bm7|Cmaj7|D7', tune: '-2 B4.2 E5.2|G5.4 F#5.2|E5.4 G5.2|B5.6|A5.3 G5.1 E5.2|F#5.4 D5.2|E5.2 D5.2 C5.2|A4.4 -2' },
    form: [{ p: 'A', bars: 4, l: 0.35, thin: 1 }, { p: 'A', l: 0.5, lead: 'guitar', o: -12 }, { p: 'A', l: 0.65, lead: 'guitar', fill: 'keys' }, { p: 'B', l: 0.85, lead: 'piano', fill: 'guitar', pad: 1 }, { p: 'A', l: 0.75, lead: 'keys', fill: 'guitar' }, { p: 'B', l: 1, lead: 'horn', o: -12, dbl: 'piano', pad: 1 }, { p: 'A', l: 0.6, lead: 'guitar', fill: 'keys' }, { p: 'A', l: 0.4, lead: 'piano', o: -12, thin: 1 }] },
];

const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, KINDS = { maj7: [4, 7, 11, 14], m9: [3, 7, 10, 14], m7: [0, 3, 7, 10], 7: [4, 7, 10, 14], sus: [5, 7, 10, 14], '': [0, 4, 7, 14] };
export const midi = s => { const [, n, sharp, o] = s.match(/^([A-G])(#?)(\d)$/); return STEP[n] + (sharp ? 1 : 0) + 12 * (+o + 1); };
export const chord = s => { const [, n, sharp, k] = s.match(/^([A-G])(#?)(.*)$/), pc = STEP[n] + (sharp ? 1 : 0); return { pc, tones: KINDS[k].map(x => (pc + x) % 12), root: 28 + (pc - 4 + 12) % 12, kind: k }; };
export const bars = part => part.tune.split('|').map(b => b.split(' ').map(x => { if (x[0] === '-') return { rest: true, len: +x.slice(1) }; const [n, len] = x.split('.'); return { m: midi(n), len: +len }; }));

// The chord shape nearest to the last one, so inner notes move as little as possible. Never two notes a semitone apart: they beat against each other, which is a wobble.
export function voice(c, was) {
  let best = null; const walk = (i, v) => { if (i === c.tones.length) { const s = [...v].sort((a, b) => a - b); if (s.some((x, k) => k && x - s[k - 1] < 2) || s.at(-1) - s[0] > 16) return; const cost = (was ? s.reduce((a, x) => a + Math.min(...was.map(y => Math.abs(x - y))), 0) : 0) + Math.abs(s.reduce((a, x) => a + x, 0) / s.length - 61.5) * 0.7; if (!best || cost < best.cost) best = { cost, s }; return; } for (let m = 50; m <= 74; m++) if (m % 12 === c.tones[i]) walk(i + 1, [...v, m]); }; walk(0, []); return best.s;
}

// A song as notes: { t, len } in seconds, `m` as a MIDI number, `v` loudness 0 to 1, `on` the instrument. Small human differences each time through.
export function score(song, rnd = Math.random) {
  const E = 30 / song.bpm, per = song.eighths || 8, out = [], marks = [], near = d => (rnd() * 2 - 1) * d, pick = a => a[Math.floor(rnd() * a.length)]; let at = 0.15, was = null;
  const time = i => at + (i + (Math.abs(i % 2 - 1) < 0.01 ? song.swing : 0)) * E, add = (on, m, i, len, v, late = 0) => out.push({ on, m, t: Math.max(0, time(i) + late + near(0.007)), len: len * E, v: Math.max(0.05, Math.min(1, v * (1 + near(0.08)))) });
  song.form.forEach((s, k) => {
    const part = song[s.p], names = part.chords.split('|'), tune = bars(part), n = s.bars || names.length, l = s.l, next = song.form[k + 1]; marks.push({ t: at, l, name: k ? s.p : 'intro' });
    for (let b = 0; b < n; b++) {
      const cs = names[b].split(' ').map(chord), then = chord((names[b + 1] || (next ? song[next.p].chords : song.A.chords).split('|')[0]).split(' ')[0]), half = per / cs.length, rise = l * (0.92 + 0.16 * b / n);
      cs.forEach((c, j) => {
        const o = j * half, r = c.root, up = r + 7 > 45 ? r - 5 : r + 7, split = cs.length > 1, v = was = voice(c, was), strum = (i, len, x) => v.forEach((m, q) => add(song.comp, m, o + i, len, x * (q ? 0.92 : 1), q * (song.comp === 'guitar' ? 0.011 : 0.006)));
        const low = (m, i, len, x = 1) => add('bass', m, o + i, len, x * (0.55 + 0.45 * l));
        if (song.feel === 'swing') {
          if (l > 0.6 && !split) { const third = r + (c.tones.includes((c.pc + 3) % 12) ? 3 : 4); low(r, 0, 1.9); low(third, 2, 1.9, 0.8); low(r + 7, 4, 1.9, 0.9); low(then.root + pick([-1, 2]), 6, 1.8, 0.75); } else { low(r, 0, half - 0.4); if (!split) low(up, 4, 3.2, 0.8); }
          const g = split ? [[0, 3]] : l < 0.5 ? [[0, 6]] : pick([[[0, 3], [5, 2]], [[1, 2.5], [6, 1.6]], [[0, 2], [3, 3]]]); for (const [i, len] of g) strum(i, len, rise * 0.62);
        } else if (song.feel === 'bossa') {
          low(r, 0, 2.6); if (!split) { low(up, 3, 1, 0.6); low(up, 4, 2.6, 0.85); low(r, 7, 0.9, 0.55); } else low(up, 2, 1.6, 0.6);
          const g = split ? [[1, 2]] : s.thin ? [[0, 5]] : b % 2 ? [[2, 1.6], [5, 2.4]] : [[0, 1.6], [3, 1.6], [6, 1.6]]; for (const [i, len] of g) strum(i, len, rise * 0.6);
        } else if (song.feel === 'ballad') {
          low(r, 0, 5.5, 0.9); if (l > 0.55) low(up, 5, 2.6, 0.6); v.forEach((m, q) => add(song.comp, m, o + q, 7 - q, rise * (0.62 - q * 0.05))); if (l > 0.55) [2, 1, 3].forEach((q, z) => add(song.comp, v[q], o + 5 + z, 2.6 - z * 0.5, rise * 0.36));
        } else if (song.feel === 'soul') {
          low(r, 0, 1.6); if (s.thin) low(r, 4, 3, 0.7); else { low(r, 3, 0.9, 0.7); low(up, 4, 1.8, 0.85); low(r + pick([10, 12, 7]) - (r > 36 ? 12 : 0), 6, 0.9, 0.6); low(then.root - 2, 7, 0.9, 0.6); }
          const g = s.thin ? [[0, 6]] : pick([[[0, 1.4], [3, 3]], [[0, 1.4], [3, 1.4], [6, 1.6]]]); for (const [i, len] of g) strum(i, len, rise * 0.62);
        } else { low(r, 0, l > 0.6 ? 3.6 : 5.2); if (l > 0.6) low(up, 4, 1.7, 0.65); if (s.thin) v.forEach((m, q) => add(song.comp, m, o + 1 + q, 5 - q, rise * 0.5)); else { strum(2, 1.7, rise * 0.5); strum(4, 1.7, rise * 0.42); } }
        if (s.pad) v.forEach(m => add('pad', m, o, half * 1.04, 0.5 * l));
      });
      if (s.lead) {
        let i = 0; const top = Math.max(...tune.flat().map(x => x.m || 0)); for (const x of tune[b]) {
          if (!x.rest) { const v = (0.5 + 0.42 * l) * (0.86 + 0.14 * Math.min(1, x.len / 4)) * (1 - (top - x.m) * 0.008), o = s.o || 0; add(s.lead, x.m + o, i, x.len * 0.97, v, 0.012); if (s.dbl) add(s.dbl, x.m + (o ? 0 : -12), i, x.len * 0.95, v * 0.5, 0.02); }
          // the tune takes a breath, and somebody answers
          else if (s.fill && i + x.len === per && x.len >= 2 && rnd() < 0.8) { const v = was.map(m => m + 12), from = pick([0, 1]); for (let q = 0; q < Math.min(3, x.len); q++) add(s.fill, v[from + q] ?? v.at(-1), i + q + (x.len > 3 ? 1 : 0), 2, 0.42 * l * (1 - q * 0.1)); }
          i += x.len;
        }
      }
      at += per * E;
    }
  });
  // the last chord, slower and left to ring
  const c = chord(song.A.chords.split('|').at(-1)); at += E * 0.7; add('bass', c.root, 0, 12, 0.55); voice(c, was).forEach((m, q) => add(song.comp, m, q * 0.35, 12, 0.4)); marks.push({ t: at, l: 0.3, name: 'end' });
  out.sort((a, b) => a.t - b.t); return { notes: out, marks, len: at + 7 };
}
