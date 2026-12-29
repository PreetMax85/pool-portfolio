// Your own bank shot, unfolded: remembering a shot, and measuring how straight it really is. No DOM. foldout.js draws it.
// A cushion acts like a mirror, so mirroring the table at each cushion a ball touched turns its zigzag into (nearly) one line.
import { R, Table } from './physics.js'; import { geometry, scatter } from './layout.js';

/* ---------- remembering ---------- */
// Follows two balls, tick by tick: the cue ball until it meets a ball, and the first ball it hits until that meets another.
export const watch = t => ({ hx: t.geo.hx - R, hy: t.geo.hy - R, seen: 0, runs: [{ n: 0, pts: [[t.cue.x, t.cue.y]], rails: [], live: true }] });
export function follow(w, t) {                            // call after every t.step(), before t.events is emptied
  for (; w.seen < t.events.length; w.seen++) {
    const e = t.events[w.seen];
    for (const r of w.runs) {
      if (!r.live) continue;
      if (e.t === 'pot' && e.b.n === r.n) { r.live = false; continue; }
      if (e.t === 'pot' || (e.a.n !== r.n && e.b?.n !== r.n)) continue;
      if (e.t === 'hit') { r.live = false; r.met = true; continue; }
      // e.x, e.y is where the ball touched. A straight cushion is a mirror; the rounded lip of a pocket is not, so stop there.
      const sx = Math.abs(Math.abs(e.x) - w.hx - R) < 1e-6, sy = Math.abs(Math.abs(e.y) - w.hy - R) < 1e-6;
      if (sx === sy) { r.live = false; r.lip = true; continue; }
      const p = sx ? [Math.sign(e.x) * w.hx, e.y] : [e.x, Math.sign(e.y) * w.hy]; r.rails.push({ i: r.pts.length, x: sx, s: Math.sign(sx ? e.x : e.y) }); r.pts.push(p);
    }
    if (e.t === 'hit' && w.runs.length === 1 && (!e.a.n || !e.b.n)) { const b = e.a.n ? e.a : e.b; w.runs.push({ n: b.n, pts: [[b.x, b.y]], rails: [], live: true }); }
  }
  for (const r of w.runs) { const b = r.live && t.balls.find(b => b.n === r.n); if (!b) continue; const [x, y] = r.pts.at(-1); if (Math.hypot(b.x - x, b.y - y) > 0.012) r.pts.push([b.x, b.y]); }
}

/* ---------- unfolding ---------- */
// flat(run, k): points after unfolding, where k is how many cushions have been opened (k = rails.length is fully open).
export function flat(run, upto = run.rails.length) {
  let ox = 0, oy = 0, fx = 1, fy = 1, c = 0; const out = [];
  run.pts.forEach(([x, y], i) => {
    out.push([ox + fx * x, oy + fy * y]);
    const q = run.rails[c]; if (q && q.i === i) { if (c < upto) { if (q.x) { ox += 2 * fx * x; fx = -fx; } else { oy += 2 * fy * y; fy = -fy; } } c++; }
  });
  return out;
}
// How far the unfolded path strays from the straight line between its two ends, as a share of that line's length.
export function bend(run) {
  const p = flat(run), [ax, ay] = p[0], [bx, by] = p.at(-1), l = Math.hypot(bx - ax, by - ay) || 1e-9;
  return Math.max(...p.map(([x, y]) => Math.abs((x - ax) * (by - ay) - (y - ay) * (bx - ax)))) / l / l;
}
// Honest limits: up to STRAIGHT it is called one straight line, up to ALMOST it is called almost one, beyond that it isn't shown.
export const STRAIGHT = 0.012, ALMOST = 0.04, LEG = 0.15;
export function good(run) {
  const n = run.rails.length; if (run.live || n < 2 || n > 6) return false;
  const at = [run.pts[0], ...run.rails.map(r => run.pts[r.i]), run.pts.at(-1)]; if (at.some((p, i) => i && Math.hypot(p[0] - at[i - 1][0], p[1] - at[i - 1][1]) < LEG)) return false;   // too short to see
  const x = run.pts.map(p => p[0]), y = run.pts.map(p => p[1]); if (Math.min(Math.max(...x) - Math.min(...x), Math.max(...y) - Math.min(...y)) < 0.2) return false;   // straight up and down: it draws over itself
  return bend(run) <= ALMOST;
}
// The stretch to show from one shot: the one with more cushions, or nothing.
export const best = w => { const r = w ? w.runs.filter(good).sort((a, b) => b.rails.length - a.rails.length)[0] : null; return r ? { ...r, hx: w.hx, hy: w.hy } : null; };
export function settle(w) { for (const r of w.runs) r.live = false; }   // the shot is over

/* ---------- an example, for visitors who haven't played a bank shot: a real shot with the same physics ---------- */
export const EXAMPLE = { tall: [4.5, 0.8], wide: [3.5, 0.7] };        // angle, pull
export function example(tall) {
  const { geo } = tall ? geometry(390, 760, 22) : geometry(1440, 810, 34), t = new Table(geo, scatter(geo)), w = watch(t); t.shoot(...EXAMPLE[tall ? 'tall' : 'wide']);
  for (let i = 0; i < 4000 && w.runs[0].live && t.moving(); i++) { t.step(); follow(w, t); }
  settle(w); w.runs.length = 1; return best(w);
}
