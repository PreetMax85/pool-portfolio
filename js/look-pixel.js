// Look 3: low-resolution arcade table over a slow plasma, scaled up with hard pixels. Scanlines are CSS.
import { R } from './physics.js'; import { BallSprites, hole, colorOf } from './balls.js'; import { Look2D } from './look-2d.js';
const TAU = Math.PI * 2, PAL = [[43, 18, 56], [66, 24, 74], [96, 30, 84], [134, 38, 84], [168, 52, 78]];
const DIG = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];
export class LookPixel extends Look2D {
  constructor(c) { super(c); this.sprites = new BallSprites({ pixel: true }); this.still = matchMedia('(prefers-reduced-motion: reduce)').matches; }
  resize(w, h, pad) {
    const real = Math.min((w - pad.l - pad.r) / (w > h ? 2.34 : 1.34), (h - pad.t - pad.b) / (w > h ? 1.34 : 2.34));
    const dp = devicePixelRatio || 1, px = this.px = Math.max(2, Math.round(real * R * 2 * dp / 13)) / dp;    // one ball is about 13 fat pixels wide
    const q = v => v / px; this.w = w; this.h = h;
    this.el.width = Math.ceil(w / px); this.el.height = Math.ceil(h / px); this.el.style.width = this.el.width * px + 'px'; this.el.style.height = this.el.height * px + 'px';
    const aw = q(w - pad.l - pad.r), ah = q(h - pad.t - pad.b); this.d = 1; this.rot = ah > aw;
    this.s = this.rot ? Math.min(aw / 1.34, ah / 2.34) : Math.min(aw / 2.34, ah / 1.34); this.cx = Math.round(q(pad.l) + aw / 2); this.cy = Math.round(q(pad.t) + ah / 2); this.bg = null; this.pl = null;
  }
  project(x, y) { const p = super.project(x, y); return [p[0] * this.px, p[1] * this.px]; }
  unproject(x, y) { return super.unproject(x / this.px, y / this.px); }
  paint(geo) {
    this.geo = geo; const W = this.el.width, H = this.el.height, c = this.bg = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
    const mk = pts => { const p = new Path2D(); pts.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); return p; }, h = mk(hole(geo)), rails = geo.rails.map(mk);
    const set = (i, r, gg, b, a = 255) => { d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = a; };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const [x, y] = Look2D.prototype.unproject.call(this, i + 0.5, j + 0.5), k = (j * W + i) * 4, ax = Math.abs(x), ay = Math.abs(y);
      const [sx, sy] = [(i + .5 - this.cx) / this.s, (j + .5 - this.cy) / this.s], outX = ax - 1.15, outY = ay - 0.65, u = 1 / this.s;
      if (outX > 0 || outY > 0 || (outX > -3 * u && outY > -3 * u && outX + outY > -3.5 * u)) { const X = this.rot ? .65 : 1.15, Y = this.rot ? 1.15 : .65; if (Math.abs(sx - 4 * u) < X && Math.abs(sy - 5 * u) < Y) set(k, 14, 4, 24, 170); continue; }
      let pocket = null; for (const p of geo.pockets) { const q = Math.hypot(x - p.x, y - p.y) - p.r; if (q < 1.6 * u && (!pocket || q < pocket.q)) pocket = { p, q }; }
      const rail = rails.some(p => g.isPointInPath(p, x, y));
      if (rail) { const nose = Math.max(ax - 1, ay - 0.5); nose < 1.4 * u ? set(k, 255, 112, 108) : nose > 0.055 - 1.5 * u ? set(k, 122, 22, 58) : set(k, 206, 48, 78); }
      else if (pocket && pocket.q < 0) geo.pockets[geo.blocked] === pocket.p ? ((i + j) % 6 < 3 ? set(k, 255, 207, 74) : set(k, 30, 12, 34)) : set(k, 16, 5, 24);
      else if (pocket && !(ax < 1 && ay < 0.5)) set(k, 255, 207, 74);
      else if (g.isPointInPath(h, x, y)) { const l = 1 - Math.hypot(x / 1.25, y / 0.85), di = ((i & 1) * 2 + (j & 1) * 3) % 4 / 4 * 0.24; l + di > 0.72 ? set(k, 192, 48, 84) : l + di > 0.34 ? set(k, 172, 38, 78) : set(k, 148, 30, 72); if (Math.abs(x + 0.5) < u * 0.55 && ax < 1 && ay < .5) set(k, 224, 92, 112); }
      else { const e = Math.max(outX, outY); e > -1.5 * u ? set(k, 34, 14, 48) : e > -3 * u ? set(k, 92, 84, 160) : set(k, 56, 44, 108); }
    }
    g.putImageData(im, 0, 0); g.fillStyle = '#ffcf4a';
    for (const s of [-1, 1]) { const dot = (x, y) => { const [a, b] = Look2D.prototype.project.call(this, x, y); g.fillRect(Math.round(a) - 1, Math.round(b) - 1, 2, 2); }; for (const x of [-0.75, -0.5, -0.25, 0.25, 0.5, 0.75]) dot(x, s * 0.605); for (const y of [-0.25, 0, 0.25]) dot(s * 1.105, y); }
  }
  plasma(time) {
    if (this.pl && (this.still || time - this.pt < 90)) return; this.pt = time;
    const w = Math.ceil(this.el.width / 3), h = Math.ceil(this.el.height / 3); if (!this.pl) { this.pl = document.createElement('canvas'); this.pl.width = w; this.pl.height = h; this.pi = new ImageData(w, h); }
    const d = this.pi.data, t = time / 5200;
    for (let j = 0, k = 0; j < h; j++) for (let i = 0; i < w; i++, k += 4) {
      let x = (i - w / 2) / h * 3.4, y = (j - h / 2) / h * 3.4; const r = Math.hypot(x, y), a = Math.atan2(y, x) + r * 0.9 - t * 0.5; x = Math.cos(a) * r; y = Math.sin(a) * r;
      const v = Math.sin(x * 1.9 + Math.sin(y * 1.6 + t * 2.1) * 1.4) + Math.sin(y * 2.2 + Math.cos(x * 1.4 - t * 1.7) * 1.5), c = PAL[Math.max(0, Math.min(4, Math.floor((v + 2) / 4 * 5 + ((i + j) & 1) * 0.34 - 0.17)))];
      d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
    }
    this.pl.getContext('2d').putImageData(this.pi, 0, 0);
  }
  digits(g, n, x, y, col) { const s = String(n), w = s.length * 4 - 1; g.fillStyle = col; [...s].forEach((c, i) => { const m = DIG[+c]; for (let k = 0; k < 15; k++) if (m[k] === '1') g.fillRect(x - (w >> 1) + i * 4 + k % 3, y - 2 + (k / 3 | 0), 1, 1); }); }
  draw(t, aim, fx, time) {
    const g = this.g; if (!this.bg || this.geo !== t.geo) this.paint(t.geo); this.plasma(time); this.sprites.prune(t.balls);
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(this.pl, 0, 0, this.pl.width * 3, this.pl.height * 3); g.drawImage(this.bg, 0, 0);
    const P = (x, y) => Look2D.prototype.project.call(this, x, y);
    const dash = (x0, y0, x1, y1, c, on = 2, off = 3) => { const [a, b] = P(x0, y0), [e, f] = P(x1, y1), l = Math.hypot(e - a, f - b); g.fillStyle = c; for (let i = 0; i < l; i++) if (i % (on + off) < on) g.fillRect(Math.round(a + (e - a) * i / l), Math.round(b + (f - b) * i / l), 1, 1); };
    if (aim) {
      const p = aim.p, len = aim.long ? 1 : 0.3; dash(t.cue.x, t.cue.y, p.x, p.y, '#fff');
      const [a, b] = P(p.x, p.y), r = R * this.s; g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) g.fillRect(Math.round(a + Math.cos(i / 40 * TAU) * r - .5), Math.round(b + Math.sin(i / 40 * TAU) * r - .5), 1, 1);
      if (p.hit) { dash(p.hit.x, p.hit.y, p.hit.x + p.ox * len * p.cut, p.hit.y + p.oy * len * p.cut, '#ffcf4a', 3, 2); const m = len * 0.8 * Math.sqrt(Math.max(0, 1 - p.cut * p.cut)); if (m > 0.03) dash(p.x, p.y, p.x + p.cx * m, p.y + p.cy * m, '#ffb3bd', 1, 2); }
      else if (aim.long) dash(p.x, p.y, p.x + p.cx * 0.5, p.y + p.cy * 0.5, '#ffb3bd', 1, 2);
    }
    const size = Math.max(9, Math.round(R * 2 * this.s) | 1), live = t.balls.filter(b => b.on || b.sink > 0);
    g.fillStyle = 'rgba(40,6,40,.5)'; for (const b of live) if (b.on) { const [x, y] = P(b.x, b.y); g.beginPath(); g.arc(Math.round(x) + 1.5, Math.round(y) + 2.5, size / 2, 0, TAU); g.fill(); }
    for (const b of live) {
      const [x, y] = P(b.x, b.y), X = Math.floor(x), Y = Math.floor(y), s = b.on ? size : Math.max(1, Math.round(size * b.sink)); g.drawImage(this.sprites.get(b, size, this.rot), X - (s >> 1), Y - (s >> 1), s, s);
      if (b.on && b.n && size > 10 && size < 21) { const w = b.n > 9 ? 9 : 5, st = b.n > 8; g.fillStyle = st ? colorOf(b.n) : '#f8f3e6'; g.fillRect(X - (w >> 1), Y - 3, w, 7); this.digits(g, b.n, X, Y, st && b.n > 9 ? '#fff' : '#1a1020'); }
    }
    for (const f of fx) { const [x, y] = P(f.x, f.y), r = (f.r * f.k) * this.s, n = 14; g.fillStyle = f.k < 0.4 ? '#fff' : '#ffcf4a'; for (let i = 0; i < n; i++) g.fillRect(Math.round(x + Math.cos(i / n * TAU + f.x * 9) * r), Math.round(y + Math.sin(i / n * TAU + f.x * 9) * r), f.k < 0.6 ? 2 : 1, f.k < 0.6 ? 2 : 1); }
    if (aim) {
      const o = -R - 0.025 - aim.pull * 0.3, c = Math.cos(aim.angle), s = Math.sin(aim.angle);
      const seg = (a, b, w, col, dy = 0) => { const [x0, y0] = P(t.cue.x + c * (o - a), t.cue.y + s * (o - a)), [x1, y1] = P(t.cue.x + c * (o - b), t.cue.y + s * (o - b)), l = Math.hypot(x1 - x0, y1 - y0); g.fillStyle = col; for (let i = 0; i <= l; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / l - w / 2), Math.round(y0 + (y1 - y0) * i / l - w / 2) + dy, w, w); };
      seg(0, 1.05, 2, 'rgba(30,6,36,.5)', 3); seg(0, 0.65, 2, '#ffd9a0'); seg(0.6, 1.05, 3, '#4b3aa0'); seg(0.6, 0.64, 3, '#ffcf4a'); seg(0, 0.03, 2, '#6fd3ff');
    }
  }
}
