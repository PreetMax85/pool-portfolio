import test from 'node:test'; import assert from 'node:assert/strict';
import { START, GEO, encode, decode, snapShot, run, result, whoShoots, over, score, toTable, VISITOR, PREET } from '../js/post.js'; import { pots, R } from '../js/physics.js';
const take = (state, turn, angle, power) => { const who = whoShoots(turn), shot = snapShot(angle, power); return { turn, who, ...shot, before: state, ...result(run(state, shot), state, who) }; };
const first = () => take(START, 1, 0.4, 0.6);

test('a whole game survives the link exactly, turn after turn, and stays short', () => {
  let state = START, turn = 1, longest = 0; while (!over(state) && turn < 80) {
    const p = pots(toTable(state))[0], g = take(state, turn, p ? p.angle : turn * 1.7, p ? 0.5 : 0.8), code = encode(g), back = decode(code); longest = Math.max(longest, code.length + 5);
    assert.deepEqual(back, g); assert.equal(encode(back), code); assert.match(code, /[A-Za-z0-9]$/);
    const again = result(run(back.before, back), back.before, back.who); assert.deepEqual(again.after, back.after); state = back.after; turn++;
  } assert(over(state)); assert.equal(score(state, VISITOR) + score(state, PREET), 5); assert(longest < 200); console.log('game over after', turn - 1, 'turns, longest link', longest, 'characters after the #');
});
test('500 random shots survive the link, and no ball rests off the table', () => {
  let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, scratches = [];
  for (let i = 0; i < 500; i++) { const g = take(START, 1 + i % 2, rnd() * 9 - 3, rnd()); assert.deepEqual(decode(encode(g)), g); if (g.scratch) scratches.push(g); for (const b of g.after) if (!b.by) assert(Math.abs(b.x) < GEO.hx + 0.011 && Math.abs(b.y) < GEO.hy + 0.011); }
  assert(scratches.length > 0); for (const g of scratches) assert(g.after.every((b, i) => !i || b.by || Math.hypot(b.x - g.after[0].x, b.y - g.after[0].y) > 2 * R));
});
test('damaged, invented and impossible links are refused without throwing', () => {
  const g = first(), ok = encode(g); for (const t of [undefined, null, 7, '', 'x', ok.slice(1), ok.slice(0, -1), ok + 'A', ok.toLowerCase(), '<img src=x onerror=alert(1)>', 'A'.repeat(ok.length), '-'.repeat(ok.length), 'é'.repeat(ok.length), 'A'.repeat(1e5)]) assert.equal(decode(t), null);
  let missed = 0; for (let i = 0; i < ok.length; i++) for (const c of 'A9-_z') if (c !== ok[i]) { const d = decode(ok.slice(0, i) + c + ok.slice(i + 1)); if (d) missed++; } assert(missed < 3, 'one wrong letter got through ' + missed + ' times');
  const on = START.map(b => ({ ...b })), own = (by, list = g.after) => list.map((b, i) => i === 1 ? { ...b, by } : b), refused = x => assert.equal(decode(encode({ ...g, ...x })), null);
  refused({ turn: 0 }); refused({ turn: 4001 }); refused({ who: PREET }); refused({ who: 3 }); refused({ after: own(PREET) }); refused({ after: own(3) }); refused({ before: START.map(b => ({ ...b, by: b.n ? 1 : 0 })) });
  refused({ before: own(VISITOR, on), after: START }); on[1] = { ...on[1], x: on[0].x, y: on[0].y }; refused({ before: on });
});
test('numbers in a link can never leave the table', () => { const g = first(), far = decode(encode({ ...g, power: 99, before: g.before.map((b, i) => i ? b : { ...b, x: 50, y: -50 }) })); assert(far.power <= 1 && Math.abs(far.before[0].x) <= 0.8201 && Math.abs(far.before[0].y) <= 0.5701); });
