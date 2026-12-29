// Software sphere renderer shared by all looks: colours a point on a ball, and rasterises whole balls.
export const COLORS = ['#f6f1e4', '#f7b90f', '#1c4fd0', '#d9252b', '#5c2c91', '#f26a1b', '#0f7d4b', '#7f1a2b', '#17171a'];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const RGB = COLORS.map(rgb), CREAM = rgb('#f8f3e6'), INK = [22, 22, 26], RED = [214, 40, 44], FORK = [140, 214, 255];
export const colorOf = n => COLORS[n > 8 ? n - 8 : n];
const N = 64, glyphs = {};
function glyph(n) {
  if (glyphs[n]) return glyphs[n];
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true });
  g.font = `800 ${n > 9 ? 38 : 44}px "Schibsted Grotesk", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const m = g.measureText(n); g.fillText(n, N / 2, N / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  const d = g.getImageData(0, 0, N, N).data, a = new Float32Array(N * N);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255;
  return glyphs[n] = a;
}
export const resetGlyphs = () => { for (const k in glyphs) delete glyphs[k]; };
const DISC = 0.47, out = [0, 0, 0];
// x,y,z: unit vector in the ball's own frame. The number sits on +y and -y.
export function surface(n, x, y, z, disc = true, fork = false) {
  let c;
  if (n === 0) c = fork ? FORK : Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) > 0.976 ? RED : CREAM;
  else c = n > 8 && Math.abs(z) > 0.6 ? CREAM : RGB[n > 8 ? n - 8 : n];
  out[0] = c[0]; out[1] = c[1]; out[2] = c[2];
  if (n && disc && x * x + z * z < DISC * DISC) {
    const u = ((y > 0 ? x : -x) / DISC * 0.5 + 0.5) * N | 0, v = (z / DISC * 0.5 + 0.5) * N | 0, a = glyph(n)[v * N + u] || 0;
    for (let i = 0; i < 3; i++) out[i] = CREAM[i] + (INK[i] - CREAM[i]) * a;
  }
  return out;
}
// Draws into ctx's ImageData. rot: table is turned a quarter for tall screens.
export function raster(img, n, q, rot, { pixel = false, fork = false } = {}) {
  const S = img.width, r = S / 2 - (pixel ? 0 : 1), d = img.data, [qx, qy, qz, qw] = [-q[0], -q[1], -q[2], q[3]];
  for (let j = 0, i = 0; j < S; j++) for (let k = 0; k < S; k++, i += 4) {
    const sx = (k + 0.5 - S / 2) / r, sy = (j + 0.5 - S / 2) / r, d2 = sx * sx + sy * sy;
    if (d2 > (pixel ? 1.02 : 1 + 2 / r)) { d[i + 3] = 0; continue; }
    const up = Math.sqrt(Math.max(0, 1 - d2)), x = rot ? -sy : sx, z = rot ? sx : sy;
    const tx = 2 * (qy * z - qz * up), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * up - qy * x);
    const c = surface(n, x + qw * tx + qy * tz - qz * ty, up + qw * ty + qz * tx - qx * tz, z + qw * tz + qx * ty - qy * tx, !pixel || S > 20, fork);
    let l = Math.max(0, -0.42 * sx - 0.5 * sy + 0.757 * up), hx = -0.23, hy = -0.27, s = Math.max(0, hx * sx + hy * sy + 0.935 * up);
    if (pixel) {
      l = l > 0.78 ? 1.08 : l > 0.42 ? 0.86 : 0.56; s = s > 0.992 ? 1 : 0;
      for (let m = 0; m < 3; m++) d[i + m] = Math.min(255, c[m] * l + s * 255);
      d[i + 3] = 255;
    } else {
      const rim = Math.pow(1 - up, 3) * 0.28; l = 0.36 + 0.72 * l - rim; s = Math.pow(s, 90) * 0.95 + Math.pow(s, 14) * 0.1;
      for (let m = 0; m < 3; m++) d[i + m] = Math.min(255, c[m] * l + s * 255);
      d[i + 3] = 255 * Math.min(1, Math.max(0, (1 - Math.sqrt(d2)) * r + 0.6));
    }
  }
}
const UP = [0, 0, 0, 1];
export function icon(n, size = 64) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), im = g.createImageData(size, size);
  raster(im, n, UP, false); g.putImageData(im, 0, 0); return c;
}
export class BallSprites {                                // caches one sprite per ball, redrawn only when it turns
  constructor(opts) { this.m = new Map(); this.o = opts; }
  get(b, size, rot) {
    let e = this.m.get(b);
    if (!e || e.size !== size) {
      const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
      e = { c, g, im: g.createImageData(size, size), size, key: '' }; this.m.set(b, e);
    }
    const key = b.q.map(v => v.toFixed(3)).join() + rot;
    if (key !== e.key) { e.key = key; raster(e.im, b.n, b.q, rot, { ...this.o, fork: b.kind === 'fork' }); e.g.putImageData(e.im, 0, 0); }
    return e.c;
  }
  prune(balls) { for (const k of this.m.keys()) if (!balls.includes(k)) this.m.delete(k); }
}
// Outline of the slate: the rectangle behind the rails, merged with the six pocket circles.
export function hole(geo, grow = 0) {
  const X = 1 + geo.D + grow, Y = 0.5 + geo.D + grow, pts = [];
  for (let i = 0; i < 900; i++) {
    const a = i / 900 * Math.PI * 2, cx = Math.cos(a), cy = Math.sin(a);
    let r = Math.min(X / Math.abs(cx), Y / Math.abs(cy));
    for (const p of geo.pockets) { const b = p.x * cx + p.y * cy, R = p.r + grow, k = b * b - p.x * p.x - p.y * p.y + R * R; if (b > 0 && k > 0) r = Math.max(r, b + Math.sqrt(k)); }
    pts.push([cx * r, cy * r]);
  }
  return pts;
}
