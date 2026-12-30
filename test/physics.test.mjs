import test from 'node:test'; import assert from 'node:assert/strict';
import { Table, R, K, G, makeBall, makeGeo, pots, trace, assist, wrap } from '../js/physics.js'; import { geometry, scatter } from '../js/layout.js'; import { trick } from '../js/trick.js';
const run = t => { let k = 0; const ev = []; while (t.moving() && k++ < 240 * 60) { t.step(); ev.push(...t.events); t.events.length = 0; } assert(!t.moving()); return { ev, s: k / 240 }; };
const SCREENS = { 'small phone': [320, 568, 20], iPhone: [390, 760, 22], 'tall Android': [412, 915, 22], 'phone sideways': [844, 390, 20], tablet: [820, 1180, 30], laptop: [1280, 720, 32], monitor: [1920, 1080, 36], pane: [720, 800, 28] };
const table = s => { const { geo } = geometry(...SCREENS[s]); return new Table(geo, scatter(geo)); };

test('on every screen the hinted first shot pots Projects, at any sensible power', () => {
  for (const s in SCREENS) for (const power of [0.35, 0.5, 0.65, 0.8]) {
    const t = table(s), a = pots(t).find(p => p.b.n === 1).angle; assert.equal(trace(t, a).ball?.n, 1, s + ' line is blocked');
    t.shoot(a, power); const { ev } = run(t); assert(ev.some(e => e.t === 'pot' && e.b.n === 1), `${s} at ${power}`);
  }
});
test('opening balls never touch, and all five can be cleared', () => {
  for (const s in SCREENS) {
    const t = table(s); for (const a of t.balls) for (const b of t.balls) if (a !== b) assert(Math.hypot(a.x - b.x, a.y - b.y) > 3 * R, s);
    let n = 0; while (t.targets.length && n++ < 40) { const p = pots(t)[0]; t.shoot(p ? p.angle : n, p ? 0.55 : 0.7); run(t); if (!t.cue.on) t.spotCue(0, 0); } assert(n <= 40, s); console.log(s.padEnd(15), 'cleared in', n, 'shots');
  }
});
test('300 hard shots: all stop, stay on the table, gain nothing beyond the pocket lip pull', () => {
  let max = 0, sum = 0; for (let i = 0; i < 300; i++) {
    const t = table(i % 2 ? 'iPhone' : 'laptop'); t.shoot(i * 0.0209, 0.5 + i % 50 / 100);
    const e = () => t.balls.reduce((a, b) => a + (b.on ? b.vx ** 2 + b.vy ** 2 + 0.4 * R * R * (b.wx ** 2 + b.wy ** 2 + b.wz ** 2) : 0), 0); let p = e(); for (let k = 0; k < 240; k++) { t.step(); const q = e(); assert(q <= p + 0.0109 * 2 * 5.2, `gain ${q - p}`); p = q; }
    const { s } = run(t); max = Math.max(max, s + 1); sum += s + 1; for (const b of t.balls) if (b.on) assert(Math.abs(b.x) < t.geo.hx + 0.01 && Math.abs(b.y) < t.geo.hy + 0.01);
  } console.log('shot length: average', (sum / 300).toFixed(1), 's, longest', max.toFixed(1), 's');
});
test('matches textbook pool', () => {
  const g = makeGeo(5, 3), one = v => { const t = new Table(g, [makeBall(0, -4, 0)]); t.cue.vx = v; return t; };
  let t = one(2); while (Math.abs(t.cue.vx + t.cue.wz * R) > 0.016) t.step(); assert(Math.abs(t.cue.vx - 2 * 5 / 7) < 0.03, 'a sliding ball rolls at 5/7 of its speed');
  const v0 = t.cue.vx; for (let k = 0; k < 240; k++) t.step(); assert(Math.abs(v0 - t.cue.vx - K.roll * G) < 0.01, 'rolling drag');
  t = new Table(g, [makeBall(0, -0.15, 0), makeBall(1, 0, 0)]); t.cue.vx = 3; for (let k = 0; k < 24; k++) t.step(); assert(Math.abs(t.cue.vx) < 0.3 && t.balls[1].vx > 2.5, 'full hit passes the speed on');
  t = new Table(g, [makeBall(0, -0.3, R), makeBall(1, 0, 0)]); t.cue.vx = 3; while (!t.events.length) t.step(); const [a, b] = t.balls, ang = Math.abs(wrap(Math.atan2(a.vy, a.vx) - Math.atan2(b.vy, b.vx))) * 180 / Math.PI; assert(ang > 80 && ang < 95, 'balls part at about 90 degrees: ' + ang);
});
test('aim assist only leans when nearly right', () => { const t = table('iPhone'), p = pots(t)[0]; assert(Math.abs(wrap(assist(t, p.angle + 0.012) - p.angle)) < 0.004); assert.equal(assist(new Table(t.geo, [t.balls[0]]), 1), 1); });
test('the trick rack: one straight, hard shot pots all five', async () => {
  const more = { 'small window': [790, 613, 34], 'squarer window': [900, 650, 34], 'side panel': [1000, 700, 34], 'old iPad': [1024, 768, 34], 'half screen': [1200, 796, 34], 'squarish window': [1000, 900, 34] };
  for (const s of ['small phone', 'iPhone', 'tall Android', 'phone sideways', 'tablet', 'laptop', 'monitor', 'pane', ...Object.keys(more)]) {
    const { geo } = geometry(...(SCREENS[s] || more[s])), f = await trick(geo, 6000); assert(f, `${s}: no setup found`);
    for (const off of [-0.004, 0, 0.004]) { const t = new Table(geo, f()); t.shoot((geo.tall ? -Math.PI / 2 : 0) + off, 1); run(t); assert.equal(t.targets.length, 0, s); }
  }
});
