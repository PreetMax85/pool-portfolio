// Opening positions as fractions of the playable half-size. The first shot is dead straight on purpose:
// cue ball, Projects and a pocket share one line, so copying the hint pots a ball.
import { makeGeo, makeBall, R } from './physics.js';
const TALL = { cue: [0, 0.5], line: 0.56, pocket: 5, rest: { 2: [-0.6, 0.2], 3: [0.34, -0.2], 5: [-0.52, -0.13], 8: [0.66, -0.52] } };
const WIDE = { cue: [-0.34, 0.42], line: 0.56, pocket: 2, rest: { 2: [0.7, 0.26], 3: [0.14, 0.4], 5: [-0.74, 0.5], 8: [0.8, -0.3] } };
export function geometry(w, h, rim) {                    // pixels in, metres out
  const iw = w - 2 * rim, ih = h - 2 * rim, short = Math.min(iw, ih), metres = short < 480 ? 1.1 : short < 620 ? 1.28 : 1.45, ppm = short / metres;
  return { ppm, geo: makeGeo(iw / ppm / 2, ih / ppm / 2) };
}
export function scatter(geo) {
  const L = geo.tall ? TALL : WIDE, fx = geo.hx - R, fy = geo.hy - R, cx = L.cue[0] * fx, cy = L.cue[1] * fy, p = geo.pockets[L.pocket];
  return [makeBall(0, cx, cy), makeBall(1, cx + (p.x - cx) * L.line, cy + (p.y - cy) * L.line), ...Object.entries(L.rest).map(([n, [x, y]]) => makeBall(+n, x * fx, y * fy))];
}
