// All drawing. Flat shapes, one light direction. `v` is the view: { w, h, d, ppm, geo, rim }.
import { R } from './physics.js'; import { sprite } from './balls.js';
const TAU = Math.PI * 2, CREAM = '#fff7e6', HOT = '#ffc629';
export const C = {};                                      // cloth colours, set from the current mood

export function paintTable(cv, v) {                        // rails and pockets: only on resize
  const { w, h, d, rim, geo, ppm } = v; cv.width = w * d; cv.height = h * d; const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  const cx = w / 2, cy = h / 2, L = cx - geo.hx * ppm, T = cy - geo.hy * ppm, B = h - T, RR = w - L, f = Math.max(5, Math.min(rim * 0.42, Math.min(L, T) * 0.45));
  g.fillStyle = C.frame; g.beginPath(); g.rect(0, 0, w, h); g.rect(L, T, RR - L, B - T); g.fill('evenodd');
  // cushions: six slabs with mitred ends, and the soft shadow they throw on the cloth
  const c = geo.corner * ppm, s = geo.side * ppm, m = (L - f) * 0.7, slabs = [];
  const across = (x0, x1, y, o, e0, e1) => slabs.push([[x0, y], [x1, y], [x1 + e1, y + o], [x0 - e0, y + o]]), down = (y0, y1, x, o, e0, e1) => slabs.push([[x, y0], [x, y1], [x + o, y1 + e1], [x + o, y0 - e0]]);
  const e = m * 0.8, t = m * 0.3; for (const [y, o] of [[T, -(T - f)], [B, h - B - f]]) if (geo.tall) across(L + c, RR - c, y, o, e, e); else { across(L + c, cx - s, y, o, e, t); across(cx + s, RR - c, y, o, t, e); }
  for (const [x, o] of [[L, -(L - f)], [RR, w - RR - f]]) if (geo.tall) { down(T + c, cy - s, x, o, e, t); down(cy + s, B - c, x, o, t, e); } else down(T + c, B - c, x, o, e, e);
  const poly = p => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  g.save(); g.beginPath(); g.rect(L, T, RR - L, B - T); g.clip(); g.fillStyle = C.shade; g.globalAlpha = 0.8; for (const p of slabs) { poly(p.map(([x, y]) => [x + 5, y + 7])); g.fill(); } g.restore();
  // mouths: cloth runs into each pocket, then the hole
  for (const p of geo.pockets) { g.fillStyle = C.cloth; g.beginPath(); g.arc(cx + p.x * ppm, cy + p.y * ppm, p.r * ppm * 1.12, 0, TAU); g.fill(); }
  g.fillStyle = C.rail; for (const p of slabs) { poly(p); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 1.5; for (const p of slabs) { g.beginPath(); g.moveTo(...p[0]); g.lineTo(...p[1]); g.stroke(); }
  for (const p of geo.pockets) { const x = cx + p.x * ppm, y = cy + p.y * ppm, r = p.r * ppm; g.fillStyle = C.hole; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.save(); g.clip(); g.fillStyle = C.frame; g.beginPath(); g.rect(x - r * 2, y - r * 2, r * 4, r * 4); g.arc(x + r * 0.1, y + r * 0.14, r * 0.98, 0, TAU, true); g.fill(); g.restore(); }
  g.fillStyle = 'rgba(255,247,230,.7)'; v.sights = []; const dot = (x, y) => { v.sights.push([x, y]); g.beginPath(); g.arc(x, y, Math.max(1.3, f * 0.2), 0, TAU); g.fill(); };   // sights
  for (const k of [-0.5, 0.5]) for (const q of [0.25, 0.75]) { const lx = cx + (k * 2) * q * geo.hx * ppm, ly = cy + (k * 2) * q * geo.hy * ppm; dot(lx, f * 0.52); dot(lx, h - f * 0.52); dot(f * 0.52, ly); dot(w - f * 0.52, ly); }
}

export function drawTable(cv, v, t, s) {                   // everything that moves
  const { w, h, d, ppm } = v, g = cv.getContext('2d'); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
  g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); const X = x => w / 2 + x * ppm, Y = y => h / 2 + y * ppm, r = R * ppm, live = t.balls.filter(b => b.on || b.sink > 0);
  const dot = (x, y, q, a) => { g.globalAlpha = a; g.beginPath(); g.arc(X(x), Y(y), q, 0, TAU); g.fill(); };
  // flat cast shadows
  g.strokeStyle = C.shade; g.lineCap = 'round'; g.lineWidth = r * 2; for (const b of live) if (b.on) { const [sx, sy] = C.sun === 'lamp' ? [b.x / v.geo.hx * 1.5, b.y / v.geo.hy * 1.5 + 0.2] : C.sun; g.beginPath(); g.moveTo(X(b.x) + sx * r * 0.15, Y(b.y) + sy * r * 0.15); g.lineTo(X(b.x) + sx * r, Y(b.y) + sy * r); g.stroke(); }
  const a = s.aim, c = t.cue;
  if (a) {
    const p = a.path, gap = Math.max(0.034, 9.5 / ppm), hot = a.pull >= 1; g.fillStyle = CREAM; let off = R + gap * 0.9 + (a.flow || 0) * gap;
    for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1], [x1, y1] = p[i], l = Math.hypot(x1 - x0, y1 - y0) || 1e-6; for (; off < l - (i === p.length - 1 && a.ball ? R : 0); off += gap) dot(x0 + (x1 - x0) * off / l, y0 + (y1 - y0) * off / l, Math.max(1.5, r * 0.14), i > 1 ? 0.5 : 0.95); off -= l; if (off < 0) off = gap; }
    const [ex, ey] = p[p.length - 1]; g.globalAlpha = 1;
    if (a.ball) {
      g.strokeStyle = CREAM; g.lineWidth = Math.max(1.6, r * 0.13); g.beginPath(); g.arc(X(ex), Y(ey), r - g.lineWidth / 2, 0, TAU); g.stroke();
      const reach = 0.12 + a.pull * 0.5, trail = (x, y, dx, dy, len, col, q) => { g.fillStyle = col; const n = Math.floor(len / gap); for (let i = 1; i <= n; i++) { const px = x + dx * (R + i * gap), py = y + dy * (R + i * gap); if (v.geo.pockets.some(p => Math.hypot(p.x - px, p.y - py) < p.r) || Math.abs(px) > v.geo.hx || Math.abs(py) > v.geo.hy) break; dot(x + dx * (R + i * gap), y + dy * (R + i * gap), q * (1 - i / (n + 2) * 0.55), 1 - i / (n + 1) * 0.75); } };
      trail(a.ball.x, a.ball.y, a.ox, a.oy, reach * (0.35 + a.cut * 0.65), HOT, Math.max(2, r * 0.2)); trail(ex, ey, a.cx, a.cy, reach * 0.55 * Math.sqrt(Math.max(0, 1 - a.cut * a.cut)), CREAM, Math.max(1.4, r * 0.13));
    }
    g.globalAlpha = 1;
    // power ring: an empty track that closes into a full circle at maximum
    const q = r + Math.max(9, r * 0.85), lw = Math.max(4, r * 0.34), from = a.angle + Math.PI; g.lineCap = 'round'; g.lineWidth = lw; g.strokeStyle = 'rgba(255,247,230,.2)'; g.beginPath(); g.arc(X(c.x), Y(c.y), q, 0, TAU); g.stroke();
    if (a.pull > 0.005) { g.strokeStyle = hot ? HOT : CREAM; g.lineWidth = lw * (hot ? 1.25 : 1); g.beginPath(); hot ? g.arc(X(c.x), Y(c.y), q, 0, TAU) : g.arc(X(c.x), Y(c.y), q, from - a.pull * Math.PI, from + a.pull * Math.PI); g.stroke(); }
  }
  for (const b of live) { const z = b.on ? 1 : 0.35 + 0.65 * b.sink, size = Math.ceil((r * 2) * d) + 2, k = size / d * z; g.globalAlpha = b.on ? 1 : Math.min(1, b.sink * 1.6); g.drawImage(sprite(b, size), X(b.x) - k / 2, Y(b.y) - k / 2, k, k); } g.globalAlpha = 1;
  if (C.name === 'Black' || C.name === 'Midnight') for (const b of live) if (b.n === 8 && b.on) { g.strokeStyle = CREAM; g.globalAlpha = 0.55; g.lineWidth = 1.5; g.beginPath(); g.arc(X(b.x), Y(b.y), r - 0.5, 0, TAU); g.stroke(); g.globalAlpha = 1; }   // or the 8 would vanish
  if (a && a.stick > 0) {                                   // the cue
    const q = r + Math.max(9, r * 0.85) + Math.max(5, r * 0.4), o = a.lunge ? r + 1 : q + a.pull * r * 3.2, L = Math.max(w, h) * 0.62; g.save(); g.globalAlpha = a.stick; g.translate(X(c.x), Y(c.y)); g.rotate(a.angle + Math.PI);
    const seg = (x0, x1, col, dy = 0) => { const y = x => r * (0.2 + 0.3 * x / L); g.fillStyle = col; g.beginPath(); g.moveTo(o + x0, -y(x0) + dy); g.lineTo(o + x1, -y(x1) + dy); g.lineTo(o + x1, y(x1) + dy); g.lineTo(o + x0, y(x0) + dy); g.fill(); };
    const cue = () => {
      g.save(); g.rotate(-a.angle - Math.PI); g.translate(r * 0.5, r * 0.75); g.rotate(a.angle + Math.PI); seg(0, L, C.shade); g.restore();
    seg(0, r * 0.32, '#2f5df0'); seg(r * 0.32, r * 1.1, CREAM); seg(r * 1.1, L * 0.62, '#e9b872'); seg(L * 0.62, L * 0.645, CREAM); seg(L * 0.645, L, '#17171b');
    };
    if (!a.fade) cue(); else for (let i = 0; i < 14; i++) { g.save(); g.beginPath(); g.rect(o + a.fade * i / 14, -r * 4, a.fade / 14, r * 8); g.clip(); g.globalAlpha = 1 - i / 14; cue(); g.restore(); }   // the demo's cue is a ghost: it fades out before it reaches any text
    g.restore();
  }
  if (s.grip) grip(g, s.grip);
  for (const f of s.fx) if (f.sight) { g.globalAlpha = 1 - f.k; g.fillStyle = HOT; g.beginPath(); g.arc(...f.sight, 5.5 - f.k * 2, 0, TAU); g.fill(); } else { g.globalAlpha = 1 - f.k; g.strokeStyle = f.c || CREAM; g.lineWidth = 3 * (1 - f.k) + 0.5; g.beginPath(); g.arc(X(f.x), Y(f.y), f.r * ppm * (0.4 + f.k), 0, TAU); g.stroke(); } g.globalAlpha = 1;
}
// What the hand is holding. A dashed ring with a × marks where the drag began: let go inside it to cancel. A band stretches from it to
// the thumb. It lags and wobbles like elastic, the ring turns faster with power, and at full power everything goes yellow and trembles.
const DEAD = 22, back = k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
function grip(g, h) {
  const full = h.pull >= 1, col = full ? HOT : CREAM, dx = h.x - h.x0, dy = h.y - h.y0, l = Math.hypot(dx, dy), pop = back(Math.min(1, h.age / 0.24)), out = h.out || 0, shake = full && !h.calm ? Math.sin(h.age * 85) * 0.9 : 0;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.translate(h.x0, h.y0); const see = h.al * (1 - out);
  // ring and ×: the × grows when letting go would cancel, and the ring bursts when the shot goes
  const Q = Math.max(0, DEAD * pop * (h.shot ? 1 + out * 0.9 : 1 - out * 0.7)), z = Q * (l < DEAD && !h.shot ? 0.42 : 0.26); g.globalAlpha = see; g.strokeStyle = col; g.lineWidth = 2.5;
  g.save(); g.rotate(h.spin); g.setLineDash([Q * TAU / 8 * 0.56, Q * TAU / 8 * 0.44]); g.beginPath(); g.arc(0, 0, Q, 0, TAU); g.stroke(); g.restore(); g.setLineDash([]);
  if (!h.shot) { g.lineWidth = l < DEAD ? 3 : 2.5; g.beginPath(); g.moveTo(-z, -z); g.lineTo(z, z); g.moveTo(z, -z); g.lineTo(-z, z); g.stroke(); }
  // band: on release its far end flies back into the ring
  const k = h.shot ? Math.max(0, 1 - out * 2.4) : 1, ex = dx * k, ey = dy * k, mx = (h.cx - h.x0) * k, my = (h.cy - h.y0) * k, end = Math.hypot(ex, ey); g.fillStyle = col;
  if (end > DEAD + 4) {
    const P = u => [2 * u * (1 - u) * (2 * mx - ex / 2) + u * u * ex, 2 * u * (1 - u) * (2 * my - ey / 2) + u * u * ey], L = [], M = []; g.globalAlpha = h.al;
    for (let i = 0; i <= 18; i++) { const u = (DEAD + 5) / end + (1 - (DEAD + 5) / end) * i / 18, [x, y] = P(u), [p, q] = P(u + 0.01), t = Math.hypot(p - x, q - y) || 1, w = 1.5 + 3.4 * u * u + shake * 0.5, nx = -(q - y) / t * w, ny = (p - x) / t * w; L.push([x + nx, y + ny]); M.unshift([x - nx, y - ny]); }
    g.beginPath(); for (const [x, y] of [...L, ...M]) g.lineTo(x, y); g.fill();
  }
  // thumb: wide enough to show around a real one
  if (!h.shot || k > 0) { const T = Math.max(0, h.size * pop * (h.shot ? 0.4 + 0.6 * k : 1) + shake * 1.6); g.globalAlpha = see * 0.28; g.fillStyle = CREAM; g.beginPath(); g.arc(ex, ey, T, 0, TAU); g.fill(); g.globalAlpha = see; g.strokeStyle = col; g.lineWidth = full ? 4 : 3; g.stroke(); g.fillStyle = col; g.beginPath(); g.arc(ex, ey, h.size * 0.28, 0, TAU); g.fill(); }
  g.restore();
}
