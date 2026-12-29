// Flat, two-tone balls that still roll in true 3D: each pixel looks up the ball's painted surface.
export const PAINT = { 0: '#fff7e6', 1: '#ffc629', 2: '#2f5df0', 3: '#e23d2e', 5: '#ff7a2f', 8: '#17171b' };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), RGB = Object.fromEntries(Object.entries(PAINT).map(([k, v]) => [k, rgb(v)]));
const CREAM = [255, 250, 240], INK = [23, 23, 27], SPOT = [226, 61, 46], N = 72, DISC = 0.56, glyphs = {};
function glyph(n) {
  if (glyphs[n]) return glyphs[n]; const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true });
  g.font = '800 58px "Schibsted Grotesk", Arial, sans-serif'; g.textAlign = 'center'; const m = g.measureText(n); g.fillText(n, N / 2, N / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  const d = g.getImageData(0, 0, N, N).data, a = new Float32Array(N * N); for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255; return glyphs[n] = a;
}
const step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, c = [0, 0, 0];
function raster(img, n, q) {
  const S = img.width, r = S / 2 - 1, d = img.data, [qx, qy, qz, qw] = [-q[0], -q[1], -q[2], q[3]], aa = 1.2 / r;
  for (let j = 0, i = 0; j < S; j++) for (let k = 0; k < S; k++, i += 4) {
    const sx = (k + 0.5 - S / 2) / r, sy = (j + 0.5 - S / 2) / r, d2 = sx * sx + sy * sy; if (d2 > 1 + 2.4 / r) { d[i + 3] = 0; continue; }
    const up = Math.sqrt(Math.max(0, 1 - d2)), tx = 2 * (qy * sy - qz * up), ty = 2 * (qz * sx - qx * sy), tz = 2 * (qx * up - qy * sx);
    const x = sx + qw * tx + qy * tz - qz * ty, y = up + qw * ty + qz * tx - qx * tz, z = sy + qw * tz + qx * ty - qy * tx, base = RGB[n];
    if (n) {
      const e = Math.sqrt(x * x + z * z), disc = 1 - step(DISC - aa, DISC + aa, e); let ink = 0;
      if (disc > 0) { const fu = ((y > 0 ? x : -x) / DISC * 0.5 + 0.5) * N - 0.5, fv = (z / DISC * 0.5 + 0.5) * N - 0.5, u = fu | 0, v = fv | 0; if (u >= 0 && v >= 0 && u < N - 1 && v < N - 1) { const a = glyph(n), p = v * N + u, s = fu - u, t = fv - v; ink = (a[p] * (1 - s) + a[p + 1] * s) * (1 - t) + (a[p + N] * (1 - s) + a[p + N + 1] * s) * t; } }
      for (let m = 0; m < 3; m++) c[m] = base[m] + (CREAM[m] + (INK[m] - CREAM[m]) * ink - base[m]) * disc;
    } else { const f = step(0.955 - aa * 0.3, 0.955 + aa * 0.3, Math.max(Math.abs(x), Math.abs(y), Math.abs(z))); for (let m = 0; m < 3; m++) c[m] = base[m] + (SPOT[m] - base[m]) * f; }
    // one crisp shadow crescent and one small highlight, lit from the top left
    const far = Math.hypot(sx + 0.3, sy + 0.34), dark = step(1.02 - aa, 1.02 + aa, far) * (n === 8 ? 0.45 : 0.2), hi = (1 - step(0.13 - aa, 0.13 + aa, Math.hypot(sx + 0.47, sy + 0.52))) * 0.85;
    for (let m = 0; m < 3; m++) { const v = c[m] * (1 - dark); d[i + m] = v + (255 - v) * hi; }
    d[i + 3] = 255 * Math.min(1, Math.max(0, (1 - Math.sqrt(d2)) * r + 0.6));
  }
}
const cache = new WeakMap();
export function sprite(b, size) {
  let e = cache.get(b); if (!e || e.size !== size) { const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d'); e = { cv, g, im: g.createImageData(size, size), size, key: '' }; cache.set(b, e); }
  const key = b.q.map(v => v.toFixed(3)).join(); if (key !== e.key) { e.key = key; raster(e.im, b.n, b.q); e.g.putImageData(e.im, 0, 0); } return e.cv;
}
