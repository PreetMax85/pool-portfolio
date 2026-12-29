import test from 'node:test'; import assert from 'node:assert/strict';
import { Table, R, makeBall, makeGeo } from '../js/physics.js'; import { watch, follow, settle, flat, bend, good, best, example, STRAIGHT, ALMOST } from '../js/unfold.js';

test('a perfect zigzag unfolds into a perfect line', () => {
  const run = { n: 0, pts: [[0, 0], [1, 0.5], [-1, 1.5], [0, 2]], rails: [{ i: 1, x: true }, { i: 2, x: true }], live: false };
  assert.deepEqual(flat(run), [[0, 0], [1, 0.5], [3, 1.5], [4, 2]]); assert.ok(bend(run) < 1e-12); assert.ok(good(run)); assert.deepEqual(flat(run, 0), run.pts);
});
test('the example shots are real, have three cushions and pass the same rules as a visitor\'s', () => { for (const tall of [true, false]) { const r = example(tall); assert.ok(r, 'example qualifies'); assert.equal(r.rails.length, 3); assert.ok(bend(r) <= ALMOST); } });
test('the remembered path stops when the ball meets another, and the struck ball is followed from there', () => {
  const t = new Table(makeGeo(1.3, 0.7), [makeBall(0, -0.5, 0.2), makeBall(1, 0.3, 0.2)]), w = watch(t); t.shoot(0.02, 0.8); for (let i = 0; i < 6000 && t.moving(); i++) { t.step(); follow(w, t); }
  settle(w); assert.equal(w.runs.length, 2); assert.equal(w.runs[0].rails.length, 0); assert.ok(w.runs[0].met); assert.ok(w.runs[0].pts.at(-1)[0] <= 0.3 - 2 * R + 0.02); assert.equal(w.runs[1].n, 1); assert.ok(w.runs[1].rails.length > 0);
});
test('a path that strays too far is never shown', () => { const run = { n: 0, live: false, pts: [[0, 0], [1, 0.5], [-1, 1.9], [0, 2]], rails: [{ i: 1, x: true }, { i: 2, x: true }] }; assert.ok(bend(run) > ALMOST); assert.equal(best({ runs: [run], hx: 1, hy: 2 }), null); assert.ok(STRAIGHT < ALMOST); });
