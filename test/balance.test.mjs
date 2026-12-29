import test from 'node:test'; import assert from 'node:assert/strict';
import { Table, R, findShot, predict, makeBall } from '../js/physics.js'; import { Run } from '../js/run.js';
const seed = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const settle = t => { let k = 0; const ev = []; while (t.moving() && k++ < 480 * 40) { t.step(); ev.push(...t.events); t.events.length = 0; } assert(!t.moving(), 'balls must stop'); return { ev, s: k / 480 }; };

// Win rates for a player with aim error, used to tune targets.
const play = (sd, rnd, pick) => { const g = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(6.283 * rnd());
  const run = new Run(rnd); let t = new Table(run.opts()); t.rack(run.nums(), 0.0006, rnd);
  for (;;) { const left = t.balls.filter(b => b.on && b.kind === 'ball').map(b => b.n); const s = findShot(t, 25);
    const e = run.has('hyde') ? 0.7 : 1; t.shoot(s.angle + g() * sd * e, s.power, s.top); const { ev } = settle(t);
    const pots = ev.filter(e => e.t === 'pot' && e.b.kind === 'ball').map(e => ({ n: e.b.n, p: e.p })); const scratch = !t.cue.on;
    run.settle(pots, scratch, left); t.balls = t.balls.filter(b => b.kind !== 'fork'); if (scratch) t.respotCue();
    if (run.state === 'lost') return run.level; if (run.state === 'won') return 3;
    if (run.state === 'draft') { run.take(run.offer()[0].id); t = new Table(run.opts()); t.rack(run.nums(), 0.0006, rnd); } else { t.opts = run.opts(); t.regeo(); } } };
test('run balance', () => {
  for (const [who, sd] of [['good aim', 0.008], ['average', 0.02], ['first-timer', 0.045]]) {
    const n = 24, r = [0, 0, 0, 0]; for (let i = 1; i <= n; i++) r[play(sd, seed(i * 4241))]++;
    console.log(who, 'lost on table 1/2/3, won:', r.join(' / '));
  }
});
