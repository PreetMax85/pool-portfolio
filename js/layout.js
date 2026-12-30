// Opening positions as fractions of the playable half-size. Projects is a slight cut into a pocket, and copying the hint
// still pots it. The others are thin cuts, long shots or blocked, so clearing the table takes some skill.
import { makeGeo, makeBall, R } from './physics.js';
const TALL = { 0: [-0.01, 0.53], 1: [-0.29, 0.16], 2: [0.29, -0.12], 3: [0.53, -0.28], 5: [-0.59, -0.16], 8: [0.47, -0.58] };
const WIDE = { 0: [-0.28, 0.42], 1: [0.57, -0.51], 2: [0.24, 0.5], 3: [0.74, 0.23], 5: [0.21, 0.06], 8: [0.41, 0.64] };
export function geometry(w, h, rim) {                    // pixels in, metres out
  const iw = w - 2 * rim, ih = h - 2 * rim, short = Math.min(iw, ih), metres = short < 480 ? 1.1 : short < 620 ? 1.28 : 1.45, ppm = short / metres;
  return { ppm, geo: makeGeo(iw / ppm / 2, ih / ppm / 2) };
}
export function scatter(geo) {
  return Object.entries(geo.tall ? TALL : WIDE).map(([n, [x, y]]) => makeBall(+n, x * (geo.hx - R), y * (geo.hy - R)));
}
