import test from 'node:test'; import assert from 'node:assert/strict'; import { pluck } from '../js/room.js'; import { SONGS, score, bars, chord, voice, midi } from '../js/songs.js';
const G = new Set([0, 2, 4, 6, 7, 9, 11]), D = new Set([1, 2, 4, 6, 7, 9, 11]);
test('three songs, every bar adds up, and the tunes stay in key and fit their chords', () => {
  assert.equal(SONGS.length, 3);
  for (const s of SONGS) for (const p of ['A', 'B']) {
    const b = bars(s[p]), c = s[p].chords.split('|'); assert.equal(b.length, 8, s.name); assert.equal(c.length, 8, s.name);
    b.forEach((x, i) => { assert.equal(x.reduce((a, n) => a + n.len, 0), s.eighths || 8, `${s.name} ${p}${i + 1}`); let at = 0; const cs = c[i].split(' ').map(chord);
      for (const n of x) { if (!n.rest) { assert(G.has(n.m % 12) || D.has(n.m % 12)); const now = cs[Math.floor(at / (s.eighths || 8) * cs.length)]; if (n.len >= 3) assert(!now.tones.some(t => (n.m - t + 120) % 12 === 1), `${s.name} ${p}${i + 1}: a long note rubs against ${c[i]}`); } at += n.len; } });
  }
});
test('no chord has two notes a semitone apart, which would beat like a wobble', () => { for (const s of SONGS) for (const c of (s.A.chords + '|' + s.B.chords).split(/[| ]/)) { const v = voice(chord(c)); v.forEach((m, i) => i && assert(m - v[i - 1] >= 2, c)); } });
test('each song rises and falls, and lasts one to four minutes', () => { let all = 0; for (const s of SONGS) { const q = score(s), l = s.form.map(f => f.l); all += q.len; assert(Math.max(...l) - Math.min(...l) >= 0.5, s.name); assert(q.len > 60 && q.len < 240, `${s.name} ${q.len}`); assert(q.notes.every(n => n.t >= 0 && n.m >= 26 && n.m <= midi('C6'))); console.log(s.name.padEnd(16), Math.round(q.len) + ' s,', q.notes.length, 'notes'); } console.log('playlist', (all / 60).toFixed(1), 'minutes'); });

test('every note starts softly and only ever fades: no tick, no wobble', () => { for (const on of ['keys', 'piano', 'guitar', 'bass']) for (const m of on === 'bass' ? [28, 34, 40] : [52, 60, 69, 78]) { const d = pluck(on, m), W = 1600, r = []; assert(Math.abs(d[0]) < 1e-6); for (let i = 1600; i + W < d.length; i += W) { let e = 0; for (let j = i; j < i + W; j++) e += d[j] * d[j]; r.push(Math.sqrt(e / W)); } r.forEach((x, i) => i && assert(x <= r[i - 1] * 1.03 + 1e-4, `${on} ${m} swells at ${i * 50} ms`)); } });
