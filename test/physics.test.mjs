import test from 'node:test'; import assert from 'node:assert/strict';
import { Table, R, findShot, predict, makeBall } from '../js/physics.js'; 
const seed = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const settle = t => { let k = 0; const ev = []; while (t.moving() && k++ < 480 * 40) { t.step(); ev.push(...t.events); t.events.length = 0; } assert(!t.moving(), 'balls must stop'); return { ev, s: k / 480 }; };
const all = [...Array(15)].map((_, i) => i + 1);

test('60 breaks: everything stops, nothing overlaps or escapes, no energy appears', () => {
  let longest = 0, pots = 0;
  for (let i = 1; i <= 60; i++) {
    const t = new Table(); t.rack(all, 0.0006, seed(i * 991)); t.shoot((i - 30) * 0.002, 0.6 + i / 150);
    const e = () => t.balls.reduce((a, b) => a + (b.on ? b.vx ** 2 + b.vy ** 2 + 0.4 * (b.rx ** 2 + b.ry ** 2) : 0), 0);
    const e0 = e(); for (let k = 0; k < 480; k++) { t.step(); assert(e() <= e0 * 1.001); }
    const { s } = settle(t); longest = Math.max(longest, s); pots += t.balls.filter(b => !b.on).length;
    const on = t.balls.filter(b => b.on);
    for (const a of on) { assert(Number.isFinite(a.x) && Math.abs(a.x) < 1.1 && Math.abs(a.y) < 0.6, `escaped ${a.x},${a.y}`);
      for (const b of on) if (a !== b) assert(Math.hypot(a.x - b.x, a.y - b.y) > 2 * R - 0.002); }
  }
  console.log('longest settle', longest.toFixed(1), 's, pots per break', (pots / 60).toFixed(2));
});
test('spin: draw comes back, follow goes on', () => {
  const x = top => { const t = new Table(); t.balls = [makeBall(0, -0.3, 0, 'cue'), makeBall(1, 0, 0)]; t.shoot(0, 0.45, top); for (let k = 0; k < 240; k++) t.step(); return t.cue.x; };
  const [d, s, f] = [x(-1), x(0), x(1)]; console.log('cue ball after 0.5 s: draw', d.toFixed(2), 'centre', s.toFixed(2), 'follow', f.toFixed(2));
  assert(d < s - 0.1 && f > s + 0.07 && d < -0.1);
});
test('same input gives the same result', () => {
  const f = () => { const t = new Table(); t.rack(all, 0.0006, seed(5)); t.shoot(0.01, 0.9); settle(t); return JSON.stringify(t.balls.map(b => [b.x, b.y, b.on])); };
  assert.equal(f(), f());
});
test('the auto player clears tables, so every ball is reachable', () => {
  let shots = 0; for (let i = 1; i <= 6; i++) {
    const t = new Table(); t.rack(all, 0.0006, seed(i * 77)); let n = 0;
    while (t.balls.some(b => b.on && b.kind === 'ball') && n++ < 60) { const s = findShot(t); t.shoot(s.angle, s.power, s.top); settle(t); if (!t.cue.on) t.respotCue(); }
    assert(n < 60); shots += n;
  } console.log('auto player shots per clear', (shots / 6).toFixed(1));
});
test('guard, fork, blocked pocket and magnet hold together', () => {
  for (let i = 1; i <= 25; i++) {
    const t = new Table({ guard: true, fork: true, blast: true, magnet: 2.6, pockets: 1.25, blocked: i % 6 }); t.rack(all, 0.0006, seed(i * 13)); t.shoot(0.02, 0.9);
    const { ev } = settle(t); assert(t.cue.on); assert(!ev.some(e => e.t === 'pot' && e.p === i % 6), 'potted in a blocked pocket');
  }
});
