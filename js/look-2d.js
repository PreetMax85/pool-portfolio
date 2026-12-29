// Look 2: polished flat top-down table, in the spirit of mobile 8-ball games.
import { R } from './physics.js'; import { BallSprites, hole } from './balls.js';
const W = 0.15, TAU = Math.PI * 2;
export class Look2D {
  constructor(canvas) { this.el = canvas; this.g = canvas.getContext('2d'); this.sprites = new BallSprites({}); }
  resize(w, h, pad) {
    const d = this.d = Math.min(2, devicePixelRatio || 1); this.w = w; this.h = h; this.el.width = w * d; this.el.height = h * d;
    const aw = w - pad.l - pad.r, ah = h - pad.t - pad.b, L = 2 + 2 * W + 0.04, S = 1 + 2 * W + 0.04;
    this.rot = ah > aw; this.s = this.rot ? Math.min(aw / S, ah / L) : Math.min(aw / L, ah / S);
    this.cx = pad.l + aw / 2; this.cy = pad.t + ah / 2; this.bg = null;
  }
  project(x, y) { return this.rot ? [this.cx + y * this.s, this.cy - x * this.s] : [this.cx + x * this.s, this.cy + y * this.s]; }
  unproject(px, py) { const a = (px - this.cx) / this.s, b = (py - this.cy) / this.s; return this.rot ? [-b, a] : [a, b]; }
  space(g) { const k = this.s * this.d; this.rot ? g.setTransform(0, -k, k, 0, this.cx * this.d, this.cy * this.d) : g.setTransform(k, 0, 0, k, this.cx * this.d, this.cy * this.d); }
  poly(g, p) { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }
  paint(geo) {                                             // everything that does not move, drawn once
    this.geo = geo; const c = this.bg = document.createElement('canvas'); c.width = this.el.width; c.height = this.el.height;
    const g = c.getContext('2d'), X = 1 + W, Y = 0.5 + W, k = this.s * this.d; this.space(g);
    const sh = (b, x, y, a = 0.5) => { g.shadowColor = `rgba(3,10,40,${a})`; g.shadowBlur = b * k; g.shadowOffsetX = x * k; g.shadowOffsetY = y * k; }, no = () => { g.shadowColor = 'transparent'; };
    sh(0.14, 0.02, 0.06, 0.65); g.fillStyle = '#5a2712'; g.beginPath(); g.roundRect(-X, -Y, 2 * X, 2 * Y, 0.11); g.fill(); no();
    const wood = g.createLinearGradient(0, -Y, 0, Y); wood.addColorStop(0, '#a9542a'); wood.addColorStop(0.1, '#7c3818'); wood.addColorStop(0.9, '#6a2e13'); wood.addColorStop(1, '#4a1e0c');
    g.fillStyle = wood; g.beginPath(); g.roundRect(-X + 0.008, -Y + 0.008, 2 * X - 0.016, 2 * Y - 0.016, 0.1); g.fill();
    g.save(); g.clip(); g.lineWidth = 0.0022;
    for (let i = 0; i < 90; i++) { const y = -Y + i / 90 * 2 * Y; g.strokeStyle = `rgba(${i % 3 ? '40,14,4' : '255,190,130'},${0.05 + (i * 7 % 5) * 0.018})`; g.beginPath(); g.moveTo(-X, y); g.bezierCurveTo(-0.4, y + Math.sin(i * 1.7) * 0.02, 0.4, y - Math.cos(i * 2.3) * 0.02, X, y); g.stroke(); }
    g.restore();
    for (const p of geo.pockets) {                          // metal pocket collars
      g.fillStyle = '#e8c15a'; g.beginPath(); g.arc(p.x, p.y, p.r + 0.028, 0, TAU); g.fill();
      g.fillStyle = '#9a6d1c'; g.beginPath(); g.arc(p.x, p.y, p.r + 0.017, 0, TAU); g.fill();
    }
    const h = hole(geo); g.save(); this.poly(g, h); g.clip();
    const [lx, ly] = [0, 0], cloth = g.createRadialGradient(lx, ly, 0.05, 0, 0, 1.15); cloth.addColorStop(0, '#22b573'); cloth.addColorStop(0.6, '#119257'); cloth.addColorStop(1, '#0a6a40');
    g.fillStyle = cloth; g.fillRect(-1.3, -0.8, 2.6, 1.6);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-0.5015, -0.5, 0.003, 1); g.beginPath(); g.arc(0.42, 0, 0.008, 0, TAU); g.arc(-0.5, 0, 0.008, 0, TAU); g.fill();
    for (const p of geo.pockets) { const gr = g.createRadialGradient(p.x, p.y, p.r * 0.35, p.x, p.y, p.r); gr.addColorStop(0, '#020403'); gr.addColorStop(0.85, '#0a120e'); gr.addColorStop(1, '#1b2a22'); g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); }
    g.restore();
    for (const q of geo.rails) {
      const mid = q.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]), long = Math.abs(mid[1]) > 0.45, s = Math.sign(long ? mid[1] : mid[0]);
      const gr = long ? g.createLinearGradient(0, s * 0.5, 0, s * 0.555) : g.createLinearGradient(s, 0, s * 1.055, 0);
      gr.addColorStop(0, '#2fce87'); gr.addColorStop(0.25, '#17a463'); gr.addColorStop(1, '#0b7043');
      sh(0.035, 0.008, 0.016, 0.45); g.fillStyle = gr; this.poly(g, q); g.fill(); no();
    }
    g.fillStyle = '#fbe9b7'; const dia = (x, y) => { g.beginPath(); g.moveTo(x - 0.011, y); g.lineTo(x, y - 0.011); g.lineTo(x + 0.011, y); g.lineTo(x, y + 0.011); g.fill(); };
    for (const s of [-1, 1]) { for (const x of [-0.75, -0.5, -0.25, 0.25, 0.5, 0.75]) dia(x, s * 0.605); for (const y of [-0.25, 0, 0.25]) dia(s * 1.105, y); }
    if (geo.blocked >= 0) { const p = geo.pockets[geo.blocked]; g.fillStyle = '#c4202a'; g.beginPath(); g.arc(p.x, p.y, p.r, 0, TAU); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 0.02; const a = p.r * 0.42; g.beginPath(); g.moveTo(p.x - a, p.y - a); g.lineTo(p.x + a, p.y + a); g.moveTo(p.x + a, p.y - a); g.lineTo(p.x - a, p.y + a); g.stroke(); }
  }
  draw(t, aim, fx) {
    const g = this.g, k = this.s * this.d; if (!this.bg || this.geo !== t.geo) this.paint(t.geo);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.el.width, this.el.height); g.drawImage(this.bg, 0, 0); this.space(g);
    this.sprites.prune(t.balls);
    if (aim) {
      const p = aim.p, c = t.cue, len = aim.long ? 1.0 : 0.3; g.lineCap = 'round'; g.lineWidth = 0.006; g.strokeStyle = 'rgba(255,255,255,.85)';
      const l = (x, y, X, Y) => { g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); }; l(c.x, c.y, p.x, p.y);
      g.beginPath(); g.arc(p.x, p.y, R - 0.003, 0, TAU); g.stroke();
      if (p.hit) { l(p.hit.x, p.hit.y, p.hit.x + p.ox * len * p.cut, p.hit.y + p.oy * len * p.cut); g.strokeStyle = 'rgba(255,255,255,.45)'; const m = len * 0.8 * Math.sqrt(Math.max(0, 1 - p.cut * p.cut)); if (m > 0.03) l(p.x, p.y, p.x + p.cx * m, p.y + p.cy * m); }
      else if (aim.long) { g.strokeStyle = 'rgba(255,255,255,.45)'; l(p.x, p.y, p.x + p.cx * 0.5, p.y + p.cy * 0.5); }
    }
    const live = t.balls.filter(b => b.on || b.sink > 0);
    g.fillStyle = 'rgba(2,30,16,.42)'; for (const b of live) if (b.on) { const [ox, oy] = this.rot ? [-0.014, 0.009] : [0.009, 0.014]; g.beginPath(); g.arc(b.x + ox, b.y + oy, R * 1.02, 0, TAU); g.fill(); }
    g.setTransform(1, 0, 0, 1, 0, 0);
    for (const b of live) {
      const size = Math.ceil(R * 2 * k) + 2, s = size * (b.on ? 1 : 0.55 + 0.45 * b.sink), [x, y] = this.project(b.x, b.y); g.globalAlpha = b.on ? 1 : b.sink;
      g.drawImage(this.sprites.get(b, size, this.rot), x * this.d - s / 2, y * this.d - s / 2, s, s);
    }
    g.globalAlpha = 1; this.space(g);
    for (const f of fx) { g.strokeStyle = f.color || `rgba(255,255,255,${1 - f.k})`; g.globalAlpha = 1 - f.k; g.lineWidth = 0.012 * (1 - f.k); g.beginPath(); g.arc(f.x, f.y, f.r * f.k + 0.01, 0, TAU); g.stroke(); } g.globalAlpha = 1;
    if (aim) {                                              // the cue
      g.save(); g.translate(t.cue.x, t.cue.y); g.rotate(aim.angle); const o = -R - 0.02 - aim.pull * 0.3;
      g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 0.02 * k; g.shadowOffsetY = 0.03 * k;
      const s = (a, b, w0, w1, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(o - a, -w0); g.lineTo(o - b, -w1); g.lineTo(o - b, w1); g.lineTo(o - a, w0); g.fill(); };
      s(0, 1.05, 0.0075, 0.016, '#e9c98d'); g.shadowColor = 'transparent';
      s(0, 0.014, 0.0075, 0.0076, '#2f7fd1'); s(0.014, 0.04, 0.0076, 0.0078, '#fbf6ea'); s(0.62, 1.05, 0.0125, 0.016, '#3a1420'); s(0.6, 0.625, 0.0123, 0.0125, '#f2d06b'); s(1.02, 1.05, 0.0158, 0.016, '#f2d06b');
      g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(o - 1.05, -0.006, 1.03, 0.003); g.restore();
    }
  }
}
