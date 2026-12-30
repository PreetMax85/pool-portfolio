// Opening positions as fractions of the playable half-size. Projects is a slight cut into a pocket, and copying the hint
// still pots it. The others are thin cuts, long shots or blocked, so clearing the table takes some skill.
import { Table, makeGeo, makeBall, pots, R } from './physics.js';
const TALL = { 0: [-0.01, 0.53], 1: [-0.29, 0.16], 2: [0.29, -0.12], 3: [0.53, -0.28], 5: [-0.59, -0.16], 8: [0.47, -0.58] };
const WIDE = { 0: [-0.28, 0.42], 1: [0.57, -0.51], 2: [0.24, 0.5], 3: [0.74, 0.23], 5: [0.21, 0.06], 8: [0.41, 0.64] };
export function geometry(w, h, rim) {                    // pixels in, metres out
  const iw = w - 2 * rim, ih = h - 2 * rim, short = Math.min(iw, ih), metres = short < 480 ? 1.1 : short < 620 ? 1.28 : 1.45, ppm = short / metres;
  return { ppm, geo: makeGeo(iw / ppm / 2, ih / ppm / 2) };
}
const place = (geo, dx = 0, dy = 0) => Object.entries(geo.tall ? TALL : WIDE).map(([n, [x, y]]) => makeBall(+n, x * (geo.hx - R) + (+n ? 0 : dx), y * (geo.hy - R) + (+n ? 0 : dy)));
// Does copying the demo pot Projects, at any sensible power?
const works = (geo, dx, dy) => { const p = pots(new Table(geo, place(geo, dx, dy))).find(p => p.b.n === 1); return !!p && [0.35, 0.5, 0.65, 0.8].every(q => { const t = new Table(geo, place(geo, dx, dy)); t.shoot(p.angle, q); for (let i = 0; i < 9000 && t.moving(); i++) t.step(); return !t.targets.some(b => b.n === 1); }); };
// On very tall, very wide or square windows the usual spot can miss, so the cue ball shifts just enough to make the shot work.
export function scatter(geo) {
  const spots = [[0, 0]]; for (let d = 0.03; d < 0.34; d += 0.03) for (let a = 0; a < 8; a++) spots.push([Math.cos(a * Math.PI / 4) * d, Math.sin(a * Math.PI / 4) * d]);
  const clear = b => Math.abs(b[0].x) < geo.hx - 3 * R && Math.abs(b[0].y) < geo.hy - 3 * R && b.every((q, i) => !i || Math.hypot(q.x - b[0].x, q.y - b[0].y) > 3 * R);
  return place(geo, ...(spots.find(s => clear(place(geo, ...s)) && works(geo, ...s)) || [0, 0]));
}
