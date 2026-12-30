// Pool physics in metres and seconds. No DOM. Screen axes: x right, y down, spin axis "up" out of the screen.
//
// The swept contact search and the frictional impact (throw, cushion spin) are adapted from
// Felt & Brass, Copyright (c) 2026 Marat Arguinbaev / Margin Systems, MIT. See THIRD_PARTY.md.
// They follow Alciatore TP A.17 and Mathavan et al. 2010.

export const R = 0.033, TICK = 1 / 240, G = 9.81;
export const K = { slide: 0.2, roll: 0.03, spin: 9, ball: 0.95, rail: 0.73, railGrip: 0.14, stop: 0.012, min: 0.35, max: 5.2, curve: 1.15 };
const KNUCKLE = 0.014, CORNER = 0.103, SIDE = 0.088, LIP = 0.02, EPS = 1e-8;

// The table takes whatever proportions the screen has. Middle pockets go on the longer sides.
export function makeGeo(hx, hy) {
  const tall = hy > hx, pockets = [], knuckles = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    pockets.push({ x: sx * (hx - 0.004), y: sy * (hy - 0.004), r: 0.072, corner: true });
    knuckles.push({ x: sx * hx, y: sy * (hy - CORNER) }, { x: sx * (hx - CORNER), y: sy * hy });
  }
  for (const s of [-1, 1]) {
    pockets.push(tall ? { x: s * (hx + 0.026), y: 0, r: 0.064 } : { x: 0, y: s * (hy + 0.026), r: 0.064 });
    for (const k of [-1, 1]) knuckles.push(tall ? { x: s * hx, y: k * SIDE } : { x: k * SIDE, y: s * hy });
  }
  return { hx, hy, tall, pockets, knuckles, corner: CORNER, side: SIDE };
}

export const makeBall = (n, x, y) => ({ n, x, y, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, on: true, sink: 1, q: n ? [0, 0, 0, 1] : [0.33, 0.12, -0.27, 0.9], rest: 9 });

export class Table {
  constructor(geo, balls = []) { this.geo = geo; this.balls = balls; this.events = []; this.time = 0; }
  get cue() { return this.balls[0]; }
  get targets() { return this.balls.filter(b => b.on && b.n); }
  clone() { return new Table(this.geo, this.balls.map(b => ({ ...b, q: b.q.slice() }))); }
  moving() { return this.balls.some(b => b.on && (b.vx || b.vy || b.wx || b.wz)); }

  resize(geo) {                                          // keep every ball at the same relative spot
    const fx = (geo.hx - R) / (this.geo.hx - R), fy = (geo.hy - R) / (this.geo.hy - R);
    this.geo = geo; for (const b of this.balls) { b.x *= fx; b.y *= fy; } separate(this.balls);
  }

  shoot(angle, power) {
    const v = K.min + (K.max - K.min) * Math.pow(Math.min(1, power), K.curve), c = this.cue;
    c.vx = Math.cos(angle) * v; c.vy = Math.sin(angle) * v; c.wx = c.wy = c.wz = 0; this.time = 0;
  }

  spotCue(x, y) {
    const c = this.cue; Object.assign(c, { vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, on: true, sink: 1 });
    for (let i = 0; i < 600; i++) {                      // spiral out until there is room
      const a = i * 2.4, d = 0.02 * Math.sqrt(i), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
      if (Math.abs(px) > this.geo.hx - 0.12 || Math.abs(py) > this.geo.hy - 0.12) continue;
      if (this.balls.every(b => b === c || !b.on || Math.hypot(b.x - px, b.y - py) > R * 2.6)) { c.x = px; c.y = py; return; }
    }
  }

  step(dt = TICK) {
    this.time += dt; const live = this.balls.filter(b => b.on);
    for (const b of live) cloth(b, dt);
    separate(live);
    let left = dt;
    for (let i = 0; left > 0 && i < 48; i++) {
      const hit = nextContact(live, this.geo, left), go = hit ? hit.time : left;
      for (const b of live) { b.x += b.vx * go; b.y += b.vy * go; }
      if (!hit) break; left -= go;
      const v = impact(hit.a, hit.b, hit.nx, hit.ny);
      if (v > 0.03) this.events.push({ t: hit.b ? 'hit' : 'rail', v, a: hit.a, b: hit.b, x: hit.a.x + hit.nx * R, y: hit.a.y + hit.ny * R });
    }
    for (const b of live) this.pocket(b, dt);
  }

  pocket(b, dt) {
    const { hx, hy, pockets } = this.geo;
    if (Math.abs(b.x) < hx - 0.13 && Math.abs(b.y) < hy - 0.13) return;
    const out = Math.abs(b.x) > hx + 0.01 || Math.abs(b.y) > hy + 0.01; let best = null, bd = 9;
    for (const p of pockets) { const d = Math.hypot(p.x - b.x, p.y - b.y); if (d < bd) { bd = d; best = p; } }
    if (bd < best.r || out) {
      const v = Math.hypot(b.vx, b.vy); Object.assign(b, { on: false, vx: 0, vy: 0, wx: 0, wy: 0, wz: 0, p: best });
      this.events.push({ t: 'pot', b, p: best, v, x: best.x, y: best.y }); return;
    }
    if (bd < best.r + LIP && (b.vx || b.vy)) { const f = 2.6 * (1 - (bd - best.r) / LIP) * dt / bd; b.vx += (best.x - b.x) * f; b.vy += (best.y - b.y) * f; }
  }
}

function cloth(b, dt) {
  if (!(b.vx || b.vy || b.wx || b.wz || b.wy)) return;
  const sx = b.vx + b.wz * R, sy = b.vy - b.wx * R, slip = Math.hypot(sx, sy);
  if (slip > 0.015) {                                    // sliding: friction trades speed for spin
    const nx = sx / slip, ny = sy / slip, dv = Math.min(K.slide * G * dt, slip / 3.5), dw = 2.5 * dv / R;
    b.vx -= nx * dv; b.vy -= ny * dv; b.wz -= nx * dw; b.wx += ny * dw;
  } else {
    const v = Math.hypot(b.vx, b.vy);
    if (v > K.stop) {
      // Real cloth lets a slow ball creep for many seconds. Ease the last few centimetres so play stays quick.
      const drag = K.roll * G * dt * (v < 0.3 ? 1 + (0.3 - v) * 5 : 1), f = Math.max(0, v - drag) / v;
      b.vx *= f; b.vy *= f; b.wx = b.vy / R; b.wz = -b.vx / R;
    } else b.vx = b.vy = b.wx = b.wz = 0;
  }
  b.wy = Math.sign(b.wy) * Math.max(0, Math.abs(b.wy) - K.spin * dt);
}

function separate(balls) {
  for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
    const a = balls[i], b = balls[j]; if (!a.on || !b.on) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 >= 4 * R * R - 1e-12) continue;
    const d = Math.sqrt(d2), nx = d ? dx / d : 1, ny = d ? dy / d : 0, s = R - d / 2;
    a.x -= nx * s; a.y -= ny * s; b.x += nx * s; b.y += ny * s;
  }
}

// Exact time at which two discs meet, so fast balls and thin cuts are never missed.
function sweep(dx, dy, vx, vy, radius, limit) {
  const closing = dx * vx + dy * vy; if (closing <= EPS) return Infinity;
  const gap = dx * dx + dy * dy - radius * radius; if (gap <= 0) return 0;
  const disc = closing * closing - (vx * vx + vy * vy) * gap, t = disc > 0 ? gap / (closing + Math.sqrt(disc)) : Infinity;
  return t <= limit ? t : Infinity;
}
function nextContact(live, g, limit) {
  let hit = null; const mx = g.hx - R, my = g.hy - R;
  const disc = (t, a, b, c) => { const dx = c.x - a.x + ((b ? b.vx : 0) - a.vx) * t, dy = c.y - a.y + ((b ? b.vy : 0) - a.vy) * t, d = Math.hypot(dx, dy) || 1; hit = { time: t, a, b, nx: dx / d, ny: dy / d }; limit = t; };
  for (let i = 0; i < live.length; i++) {
    const a = live[i];
    for (let j = i + 1; j < live.length; j++) {
      const b = live[j]; if (a.vx === b.vx && a.vy === b.vy) continue;
      const t = sweep(b.x - a.x, b.y - a.y, a.vx - b.vx, a.vy - b.vy, 2 * R, limit); if (t <= limit) disc(t, a, b, b);
    }
    if (!a.vx && !a.vy) continue;
    if (Math.abs(a.x) + Math.abs(a.vx) * limit < mx - KNUCKLE && Math.abs(a.y) + Math.abs(a.vy) * limit < my - KNUCKLE) continue;
    for (const k of g.knuckles) { const t = sweep(k.x - a.x, k.y - a.y, a.vx, a.vy, R + KNUCKLE * 0.2, limit); if (t <= limit) disc(t, a, null, k); }
    if (Math.abs(a.vx) > EPS) {
      const nx = Math.sign(a.vx), t = Math.max(0, (nx * mx - a.x) / a.vx), y = Math.abs(a.y + t * a.vy);
      if (t <= limit && y <= g.hy - CORNER && (!g.tall || y >= SIDE)) { hit = { time: t, a, b: null, nx, ny: 0 }; limit = t; }
    }
    if (Math.abs(a.vy) > EPS) {
      const ny = Math.sign(a.vy), t = Math.max(0, (ny * my - a.y) / a.vy), x = Math.abs(a.x + t * a.vx);
      if (t <= limit && x <= g.hx - CORNER && (g.tall || x >= SIDE)) { hit = { time: t, a, b: null, nx: 0, ny }; limit = t; }
    }
  }
  return hit;
}
// Unit mass. Surface slip at the contact includes rolling spin and side spin, so cut balls get "thrown".
function impact(a, b, nx, ny) {
  const vx = a.vx - (b ? b.vx : 0), vy = a.vy - (b ? b.vy : 0), speed = nx * vx + ny * vy; if (speed <= 0) return 0;
  const inv = b ? 2 : 1, normal = speed * (1 + (b ? K.ball : K.rail)) / inv;
  const slip = -ny * vx + nx * vy - R * a.wy - (b ? R * b.wy : 0);
  const vert = R * (a.wz * nx - a.wx * ny) + (b ? R * (b.wz * nx - b.wx * ny) : 0), surf = Math.hypot(slip, vert);
  const mu = b ? 0.009951 + 0.108 * Math.exp(-0.77 * surf) : K.railGrip;
  const grip = Math.min(1 / (3.5 * inv), mu * normal / Math.max(EPS, surf)), tan = grip * slip, up = grip * vert;
  const jx = normal * nx - tan * ny, jy = normal * ny + tan * nx, f = 2.5 / R;
  a.vx -= jx; a.vy -= jy; if (b) { b.vx += jx; b.vy += jy; }
  for (const o of b ? [a, b] : [a]) { o.wy += tan * f; o.wx += ny * up * f; o.wz -= nx * up * f; }
  return speed;
}

/* ---------- aiming ---------- */
// Follows the cue ball's centre until it meets a ball, a pocket, or its second cushion.
export function trace(t, angle, bounces = 1) {
  const g = t.geo, c = t.cue, path = [[c.x, c.y]]; let x = c.x, y = c.y, dx = Math.cos(angle), dy = Math.sin(angle);
  for (let n = 0; ; n++) {
    let d = Infinity, ball = null, pocket = null;
    for (const b of t.targets) { const s = sweep(b.x - x, b.y - y, dx, dy, 2 * R, Infinity); if (s < d) { d = s; ball = b; } }
    for (const p of g.pockets) { const s = sweep(p.x - x, p.y - y, dx, dy, p.r, Infinity); if (s < d) { d = s; ball = null; pocket = p; } }
    const tx = dx ? (Math.sign(dx) * (g.hx - R) - x) / dx : Infinity, ty = dy ? (Math.sign(dy) * (g.hy - R) - y) / dy : Infinity, w = Math.max(0, Math.min(tx, ty));
    if (d <= w + 0.02 && (ball || pocket)) {
      x += dx * d; y += dy * d; path.push([x, y]); if (pocket) return { path, pocket };
      const ox = (ball.x - x) / (2 * R), oy = (ball.y - y) / (2 * R), cut = dx * ox + dy * oy, cx = dx - cut * ox, cy = dy - cut * oy, l = Math.hypot(cx, cy) || 1;
      return { path, ball, ox, oy, cut, cx: cx / l, cy: cy / l };
    }
    x += dx * w; y += dy * w; path.push([x, y]); if (n >= bounces) return { path };
    if (tx < ty) dx = -dx; else dy = -dy;
  }
}
const clear = (t, x0, y0, x1, y1, skip) => { const ex = x1 - x0, ey = y1 - y0, l = ex * ex + ey * ey; return t.targets.every(b => { if (b === skip) return true; const k = Math.max(0, Math.min(1, ((b.x - x0) * ex + (b.y - y0) * ey) / l)); return Math.hypot(b.x - x0 - ex * k, b.y - y0 - ey * k) > 2 * R; }); };
// Every direct pot that is on right now.
export function pots(t) {
  const c = t.cue, list = [];
  for (const b of t.targets) for (const p of t.geo.pockets) {
    const px = p.x - b.x, py = p.y - b.y, pd = Math.hypot(px, py), nx = px / pd, ny = py / pd, gx = b.x - nx * 2 * R, gy = b.y - ny * 2 * R, qx = gx - c.x, qy = gy - c.y, qd = Math.hypot(qx, qy), cut = (qx * nx + qy * ny) / qd;
    if (cut < 0.3 || (!p.corner && Math.abs(t.geo.tall ? nx : ny) < 0.6) || !clear(t, c.x, c.y, gx, gy, b) || !clear(t, b.x, b.y, p.x, p.y, b)) continue;
    list.push({ b, p, angle: Math.atan2(qy, qx), rank: cut * 2 - pd * 0.4 - qd * 0.2 });
  }
  return list.sort((a, b) => b.rank - a.rank);
}
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// A light touch for thumbs: within about a degree of a real pot, lean towards it.
export function assist(t, angle, reach = 0.02) {
  let best = null; for (const p of pots(t)) { const d = wrap(p.angle - angle); if (Math.abs(d) < reach && (!best || Math.abs(d) < Math.abs(best))) best = d; }
  return best === null ? angle : angle + best * 0.8;
}

/* ---------- visuals only ---------- */
export function turnBalls(t, dt, settle) {
  for (const b of t.balls) {
    const l = Math.hypot(b.wx, b.wy, b.wz);
    if (l > 0.05) { const k = Math.sin(l * dt / 2) / l; b.q = norm(mul([b.wx * k, -b.wy * k, b.wz * k, Math.cos(l * dt / 2)], b.q)); b.rest = 0; }
    else if (settle && b.n && b.rest < 1.4) { b.rest += dt; const f = Math.min(1, dt * 7), z = b.q[3] < 0 ? -1 : 1; b.q = norm(b.q.map((v, i) => v + ((i === 3 ? z : 0) - v) * f)); }
  }
}
const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const norm = q => { const l = Math.hypot(...q) || 1; return q.map(v => v / l); };
