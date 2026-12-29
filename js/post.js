// Pool by post: the rules and the link. No DOM, so it can be tested on its own.
// A game is one shot plus the table before and after it. The link holds nothing else, and nobody's server is involved.
//
// The table is one fixed shape in metres, always stored lying sideways. Phones only turn the picture.
import { Table, makeGeo, makeBall, TICK } from './physics.js'; import { scatter } from './layout.js';

export const GEO = makeGeo(0.8, 0.55), SPOT = [-0.4, 0], NUMBERS = [0, 1, 2, 3, 5, 8];
export const VISITOR = 1, PREET = 2, LAST_TURN = 4000;
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', VERSION = 1, EDGE = 0.02, FULL = 2 * Math.PI;

/* ---------- numbers as text: 6 bits a letter ---------- */
const put = (v, n) => { let s = ''; for (let i = 0; i < n; i++) { s = ABC[v % 64] + s; v = Math.floor(v / 64); } return s; };
const get = s => [...s].reduce((v, c) => v * 64 + ABC.indexOf(c), 0);
// Every value is rounded to what the link can hold before it is used, so the sender and the reader start from the same numbers.
const scale = (lo, hi, n) => { const top = 64 ** n - 1; return { n, in: v => Math.round((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * top), out: k => lo + k / top * (hi - lo) }; };
const X = scale(-GEO.hx - EDGE, GEO.hx + EDGE, 3), Y = scale(-GEO.hy - EDGE, GEO.hy + EDGE, 3), ANGLE = scale(0, FULL, 4), POWER = scale(0, 1, 2);
const snap = (q, v) => q.out(q.in(v));
export const snapShot = (angle, power) => ({ angle: snap(ANGLE, ((angle % FULL) + FULL) % FULL), power: snap(POWER, power) });

/* ---------- positions: the cue ball, then five balls. `by` is 0 on the table, or whoever potted it ---------- */
const spot = (n, by, x, y) => by ? { n, by, x: 0, y: 0 } : { n, by, x: snap(X, x), y: snap(Y, y) };
export const START = scatter(GEO).map(b => spot(b.n, 0, b.x, b.y));
export const toTable = state => new Table(GEO, state.map(b => Object.assign(makeBall(b.n, b.x, b.y), b.by ? { on: false, sink: 0 } : {})));
export const score = (state, who) => state.filter(b => b.by === who).length;
export const over = state => state.every(b => !b.n || b.by);
export const whoShoots = turn => turn % 2 ? VISITOR : PREET;

// What a finished shot leaves behind. Anything potted goes to the shooter, and a potted cue ball goes back on its spot.
export function result(table, before, who) {
  const t = table.clone(), scratch = !t.cue.on; if (scratch) t.spotCue(...SPOT);
  return { scratch, after: t.balls.map((b, i) => spot(b.n, before[i].by || (b.on ? 0 : who), b.x, b.y)) };
}
export function run(before, shot, each) { const t = toTable(before); t.shoot(shot.angle, shot.power); for (let i = 0; t.moving() && i < 60 / TICK; i++) { t.step(); each?.(t); t.events.length = 0; } return t; }

/* ---------- the link: version, turn, who and scratch, angle, power, before, after, check ---------- */
const packed = s => s.map(b => (b.n ? put(b.by, 1) : '') + (b.by ? put(0, 6) : put(X.in(b.x), 3) + put(Y.in(b.y), 3))).join('');
// Catches links that were cut short or mangled on the way. It isn't meant to stop anyone cheating.
// It always ends in a letter or digit, because mail apps drop a trailing dash.
const check = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 1000003; return ABC[h % 62] + ABC[Math.floor(h / 62) % 62]; };
const STATE = 6 * 6 + 5, LENGTH = 1 + 2 + 1 + 4 + 2 + STATE * 2 + 2;

export function encode(g) {
  const s = put(VERSION, 1) + put(g.turn, 2) + put(g.who + (g.scratch ? 4 : 0), 1) + put(ANGLE.in(g.angle), 4) + put(POWER.in(g.power), 2) + packed(g.before) + packed(g.after);
  return s + check(s);
}

// Links come from strangers. The answer is a game made only of numbers in range, or null.
export function decode(text) {
  if (typeof text !== 'string' || text.length !== LENGTH || !/^[\w-]+$/.test(text)) return null;
  const s = text.slice(0, -2); if (check(s) !== text.slice(-2)) return null;
  let at = 0; const next = n => get(s.slice(at, at += n));
  if (next(1) !== VERSION) return null; const turn = next(2), flags = next(1), who = flags & 3;
  if (turn < 1 || turn > LAST_TURN || flags > 6 || who !== whoShoots(turn)) return null;
  const angle = ANGLE.out(next(4)), power = POWER.out(next(2)), read = () => NUMBERS.map(n => { const by = n ? next(1) : 0, x = X.out(next(3)), y = Y.out(next(3)); return by ? { n, by, x: 0, y: 0 } : { n, by, x, y }; });
  const before = read(), after = read(), apart = q => q.every((a, i) => q.every((b, j) => j <= i || a.by || b.by || Math.hypot(a.x - b.x, a.y - b.y) > 0.055));
  if ([...before, ...after].some(b => b.by > 2) || over(before) || !apart(before) || !apart(after)) return null;
  if (after.some((b, i) => before[i].by ? b.by !== before[i].by : b.by && b.by !== who)) return null;   // potted balls stay potted, new ones belong to the shooter
  return { turn, who, scratch: flags > 3, angle, power, before, after };
}
