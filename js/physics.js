// Deterministic top-down pool physics. No DOM, no renderer: every look draws this same state.
// Units: the playing surface is 2 x 1, centred on 0,0. x runs along the table, y across it.
// Each ball carries v (velocity) and r ("roll": the velocity its spin would give it if it gripped the
// cloth). While v and r differ the ball slides and friction pulls them together, which is what
// produces follow, draw and stun without any special cases.

export const R = 0.036, DT = 1 / 480, HX = 1, HY = 0.5;
const SLIDE = 1.7, ROLL = 0.32, E_BALL = 0.95, E_RAIL = 0.76, STOP = 0.014, DEPTH = 0.055;

export function makeGeo(scale = 1, blocked = -1) {
  const c = 0.098 * scale, s = 0.077 * scale;            // half-openings at the rail nose
  const ct = c - 0.045, st = s - 0.014;                  // the throat is tighter than the mouth
  const rails = [], X = HX, Y = HY, D = DEPTH;
  for (const k of [-1, 1]) {                             // long rails, two per side
    rails.push([[-X + c, k * Y], [-s, k * Y], [-st, k * (Y + D)], [-X + ct, k * (Y + D)]]);
    rails.push([[s, k * Y], [X - c, k * Y], [X - ct, k * (Y + D)], [st, k * (Y + D)]]);
  }
  for (const k of [-1, 1])                               // short rails
    rails.push([[k * X, -Y + c], [k * X, Y - c], [k * (X + D), Y - ct], [k * (X + D), -Y + ct]]);
  const g = 0.5 + scale / 2, o = 0.024;
  const pockets = [
    { x: -X - o, y: -Y - o, r: 0.078 * g, corner: true }, { x: 0, y: -Y - 0.05, r: 0.066 * g },
    { x: X + o, y: -Y - o, r: 0.078 * g, corner: true }, { x: X + o, y: Y + o, r: 0.078 * g, corner: true },
    { x: 0, y: Y + 0.05, r: 0.066 * g }, { x: -X - o, y: Y + o, r: 0.078 * g, corner: true }];
  const segs = [];
  for (const q of rails) segs.push([q[0], q[1]], [q[1], q[2]], [q[3], q[0]]);
  const mouth = p => p.corner
    ? [[Math.sign(p.x) * (X - c), Math.sign(p.y) * Y], [Math.sign(p.x) * X, Math.sign(p.y) * (Y - c)]]
    : [[-s, Math.sign(p.y) * Y], [s, Math.sign(p.y) * Y]];
  let cover = null;                                      // one-sided, so nothing can end up behind it
  if (blocked >= 0) {
    const [a, b] = mouth(pockets[blocked]), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    if (nx * a[0] + ny * a[1] > 0) { nx = -nx; ny = -ny; }
    cover = { a, nx, ny, tx: (b[0] - a[0]) / l, ty: (b[1] - a[1]) / l, l };
  }
  return { rails, pockets, blocked, scale, segs, mouth, cover, D };
}

export const makeBall = (n, x, y, kind = 'ball') =>
  ({ n, x, y, vx: 0, vy: 0, rx: 0, ry: 0, w: 0, on: true, kind, sink: 1, q: [0, 0, 0, 1] });

export class Table {
  constructor(opts = {}) {
    this.balls = []; this.opts = opts; this.events = []; this.time = 0;
    this.geo = makeGeo(opts.pockets || 1, opts.blocked ?? -1);
  }
  get cue() { return this.balls[0]; }
  regeo() { this.geo = makeGeo(this.opts.pockets || 1, this.opts.blocked ?? -1); for (const b of this.balls) if (b.on) this.rails(b); }

  clone() {
    const t = Object.create(Table.prototype);
    t.balls = this.balls.map(b => ({ ...b, q: b.q.slice() }));
    t.opts = { ...this.opts }; t.geo = this.geo; t.events = []; t.time = 0;
    return t;
  }

  // Tight triangle, apex on the foot spot. A hair of jitter keeps every break different.
  rack(nums, jitter = 0.0006, rnd = Math.random) {
    this.balls = [makeBall(0, -0.5, 0, 'cue')];
    const gap = R * 2 + 0.0008; let i = 0;
    for (let row = 0; i < nums.length; row++)
      for (let k = 0; k <= row && i < nums.length; k++, i++)
        this.balls.push(makeBall(nums[i], 0.42 + row * gap * 0.8662 + (rnd() - 0.5) * jitter,
          (k - row / 2) * gap + (rnd() - 0.5) * jitter));
  }

  moving() { return this.balls.some(b => b.on && (b.vx || b.vy || b.rx || b.ry)); }

  // top: -1 (draw) .. 1 (follow), side: -1 .. 1
  shoot(angle, power, top = 0, side = 0) {
    const c = this.cue, v = 0.3 + Math.pow(power, 1.35) * 5.2, x = Math.cos(angle), y = Math.sin(angle);
    c.vx = v * x; c.vy = v * y; c.rx = v * x * top * 1.1; c.ry = v * y * top * 1.1; c.w = side * v * 0.6;
    this.firstHit = false; this.time = 0;
  }

  free(x, y, skip) {
    return Math.abs(x) <= HX - R && Math.abs(y) <= HY - R &&
      this.balls.every(b => b === skip || !b.on || Math.hypot(b.x - x, b.y - y) > R * 2.02);
  }
  respotCue() {
    const c = this.cue;
    Object.assign(c, { vx: 0, vy: 0, rx: 0, ry: 0, w: 0, on: true, sink: 1 });
    for (let i = 0; i < 400; i++) {                     // spiral out from the head spot
      const a = i * 2.4, d = 0.012 * Math.sqrt(i) * 1.6, x = -0.5 + Math.cos(a) * d, y = Math.sin(a) * d;
      if (this.free(x, y, c)) { c.x = x; c.y = y; return; }
    }
    c.x = -0.5; c.y = 0;
  }

  step(dt = DT) {
    const B = this.balls, o = this.opts, P = this.geo.pockets;
    this.time += dt;
    for (const b of B) {
      if (!b.on) continue;
      if (o.magnet && b.kind === 'ball' && (b.vx || b.vy))
        for (let i = 0; i < 6; i++) if (i !== this.geo.blocked) {
          const p = P[i], dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy);
          if (d < 0.3) { const f = o.magnet * dt * (1 - d / 0.3) / d; b.vx += dx * f; b.vy += dy * f; }
        }
      if (!(b.vx || b.vy || b.rx || b.ry)) continue;
      const ux = b.vx - b.rx, uy = b.vy - b.ry, u = Math.hypot(ux, uy), k = SLIDE * dt;
      if (u > 3.5 * k) {
        b.vx -= ux / u * k; b.vy -= uy / u * k;
        b.rx += ux / u * k * 2.5; b.ry += uy / u * k * 2.5;
      } else {
        const x = (5 * b.vx + 2 * b.rx) / 7, y = (5 * b.vy + 2 * b.ry) / 7, v = Math.hypot(x, y);
        const f = v > STOP ? Math.max(0, 1 - (ROLL * (o.cloth || 1)) * dt / v) : 0;
        b.vx = b.rx = x * f; b.vy = b.ry = y * f;
      }
      b.w *= 1 - 0.9 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      this.rails(b); this.pocket(b);
    }
    for (let i = 0; i < B.length; i++) {
      const a = B[i]; if (!a.on) continue;
      for (let j = i + 1; j < B.length; j++) {
        const b = B[j]; if (!b.on) continue;
        const dx = b.x - a.x; if (dx > 2 * R || dx < -2 * R) continue;
        const dy = b.y - a.y, d2 = dx * dx + dy * dy;
        if (d2 >= 4 * R * R || d2 === 0) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, push = (2 * R - d) / 2 + 1e-6;
        a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
        const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (rel <= 0) continue;
        const p = rel * (1 + E_BALL) / 2;
        a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny;
        this.events.push({ t: 'hit', a, b, v: rel, x: a.x + nx * R, y: a.y + ny * R });
        if (!this.firstHit && (a.kind === 'cue' || b.kind === 'cue')) { this.firstHit = true; this.onFirstHit(a, b); }
      }
    }
  }

  onFirstHit(a, b) {
    const o = this.opts, target = a.kind === 'cue' ? b : a, cue = this.cue;
    if (o.blast) {
      this.events.push({ t: 'blast', x: target.x, y: target.y });
      for (const q of this.balls) if (q !== target && q.on && q.kind === 'ball') {
        const dx = q.x - target.x, dy = q.y - target.y, d = Math.hypot(dx, dy);
        if (d < 0.34) { const f = 1.5 * (1 - d / 0.34) + 0.25; q.vx += dx / d * f; q.vy += dy / d * f; }
      }
    }
    if (o.fork) {                                        // a second cue ball leaves on the mirrored line
      const s = Math.hypot(cue.vx, cue.vy) || 1, tx = -cue.vy / s, ty = cue.vx / s;
      for (const k of [1, -1]) {
        const x = cue.x + tx * k * R * 2.1, y = cue.y + ty * k * R * 2.1;
        if (!this.free(x, y)) continue;
        const f = makeBall(0, x, y, 'fork'), hx = target.x - cue.x, hy = target.y - cue.y;
        const v = Math.max(0.9, s * 0.8), a2 = Math.atan2(hy, hx) + k * 0.5;
        f.vx = f.rx = Math.cos(a2) * v; f.vy = f.ry = Math.sin(a2) * v;
        this.balls.push(f); this.events.push({ t: 'fork', x, y }); break;
      }
    }
  }

  rails(b) {
    if (Math.abs(b.x) < HX - R && Math.abs(b.y) < HY - R) return;
    const C = this.geo.cover;
    if (C) {
      const x = b.x - C.a[0], y = b.y - C.a[1], s = x * C.nx + y * C.ny, k = x * C.tx + y * C.ty;
      if (s < R && k > -R && k < C.l + R) {
        b.x += C.nx * (R - s); b.y += C.ny * (R - s);
        const vn = b.vx * C.nx + b.vy * C.ny;
        if (vn < 0) {
          b.vx -= C.nx * vn * 1.7; b.vy -= C.ny * vn * 1.7; b.rx = b.vx; b.ry = b.vy;
          this.events.push({ t: 'rail', b, v: -vn, x: b.x, y: b.y });
        }
      }
    }
    for (const [p, q] of this.geo.segs) {
      const ex = q[0] - p[0], ey = q[1] - p[1];
      const t = Math.max(0, Math.min(1, ((b.x - p[0]) * ex + (b.y - p[1]) * ey) / (ex * ex + ey * ey)));
      const dx = b.x - p[0] - ex * t, dy = b.y - p[1] - ey * t, d = Math.hypot(dx, dy);
      if (d >= R || d === 0) continue;
      const nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny;
      b.x += nx * (R - d); b.y += ny * (R - d);
      if (vn >= 0) continue;
      const tx = -ny, ty = nx, vt = (b.vx * tx + b.vy * ty) * 0.95 + b.w * 0.45, n = -vn * E_RAIL;
      b.vx = nx * n + tx * vt; b.vy = ny * n + ty * vt;
      const rn = b.rx * nx + b.ry * ny, rt = b.rx * tx + b.ry * ty;
      b.rx = -rn * 0.5 * nx + rt * tx; b.ry = -rn * 0.5 * ny + rt * ty; b.w *= 0.55;
      this.events.push({ t: 'rail', b, v: -vn, x: b.x - nx * R, y: b.y - ny * R });
    }
  }

  pocket(b) {
    const P = this.geo.pockets, out = Math.abs(b.x) > HX + 0.12 || Math.abs(b.y) > HY + 0.12;
    for (let i = 0; i < 6; i++) {
      if (i === this.geo.blocked) continue;
      const p = P[i], dx = b.x - p.x, dy = b.y - p.y;
      if (!out && dx * dx + dy * dy > p.r * p.r) continue;
      if (out && Math.hypot(dx, dy) > 0.6 && i < 5) continue;
      if (this.opts.guard && b.kind === 'cue') {         // Guardrails: the pocket rejects the cue ball
        const m = this.geo.mouth(p), mx = (m[0][0] + m[1][0]) / 2, my = (m[0][1] + m[1][1]) / 2;
        const l = Math.hypot(mx, my), s = Math.max(0.5, Math.hypot(b.vx, b.vy) * 0.6);
        b.x = mx - mx / l * R * 1.2; b.y = my - my / l * R * 1.2;
        b.vx = b.rx = -mx / l * s; b.vy = b.ry = -my / l * s;
        this.events.push({ t: 'guard', x: b.x, y: b.y }); return;
      }
      b.on = false; b.vx = b.vy = b.rx = b.ry = b.w = 0; b.pocket = i;
      this.events.push({ t: 'pot', b, p: i, x: p.x, y: p.y }); return;
    }
  }
}

// Where the cue ball will first touch something on this line, and what happens next.
export function predict(t, angle) {
  const c = t.cue, dx = Math.cos(angle), dy = Math.sin(angle);
  let best = Infinity, hit = null;
  for (const b of t.balls) {
    if (b === c || !b.on) continue;
    const fx = b.x - c.x, fy = b.y - c.y, along = fx * dx + fy * dy; if (along <= 0) continue;
    const off2 = fx * fx + fy * fy - along * along; if (off2 >= 4 * R * R) continue;
    const d = along - Math.sqrt(4 * R * R - off2); if (d < best) { best = d; hit = b; }
  }
  const tx = dx ? ((dx > 0 ? HX - R : -HX + R) - c.x) / dx : Infinity;
  const ty = dy ? ((dy > 0 ? HY - R : -HY + R) - c.y) / dy : Infinity, tr = Math.max(0, Math.min(tx, ty));
  if (!hit || best > tr + R) {
    const flipX = tx < ty;
    return { x: c.x + dx * tr, y: c.y + dy * tr, hit: null, cx: flipX ? -dx : dx, cy: flipX ? dy : -dy, cut: 1 };
  }
  best = Math.max(0, best);
  const x = c.x + dx * best, y = c.y + dy * best, ox = (hit.x - x) / (2 * R), oy = (hit.y - y) / (2 * R);
  const cut = dx * ox + dy * oy, cx = dx - cut * ox, cy = dy - cut * oy, l = Math.hypot(cx, cy) || 1;
  return { x, y, hit, ox, oy, cut, cx: cx / l, cy: cy / l };
}

function clear(t, x0, y0, x1, y1, skip) {
  const ex = x1 - x0, ey = y1 - y0, l2 = ex * ex + ey * ey;
  return t.balls.every(b => {
    if (!b.on || skip.includes(b)) return true;
    const k = Math.max(0, Math.min(1, ((b.x - x0) * ex + (b.y - y0) * ey) / l2));
    return Math.hypot(b.x - x0 - ex * k, b.y - y0 - ey * k) > 2 * R * 0.99;
  });
}

// Plays candidate shots on a copy of the table and returns one that really goes in.
export function findShot(t, budgetMs = 160, now = () => performance.now()) {
  const c = t.cue, list = [], balls = t.balls.filter(b => b.on && b.kind === 'ball');
  if (!balls.length) return null;
  for (const b of balls) t.geo.pockets.forEach((p, i) => {
    if (i === t.geo.blocked) return;
    const m = t.geo.mouth(p), ax = (m[0][0] + m[1][0]) / 2, ay = (m[0][1] + m[1][1]) / 2;
    const px = ax - b.x, py = ay - b.y, pd = Math.hypot(px, py) || 1e-6, nx = px / pd, ny = py / pd;
    const gx = b.x - nx * 2 * R, gy = b.y - ny * 2 * R, qx = gx - c.x, qy = gy - c.y, qd = Math.hypot(qx, qy) || 1e-6;
    const cut = (qx * nx + qy * ny) / qd;
    const face = p.corner ? 1 : Math.abs(ny);
    if (cut < 0.25 || face < 0.45) return;
    if (!clear(t, c.x, c.y, gx, gy, [c, b]) || !clear(t, b.x, b.y, ax, ay, [c, b])) return;
    list.push({ b, angle: Math.atan2(qy, qx), rank: cut * 2 + face - pd * 0.5 - qd * 0.3 });
  });
  list.sort((a, b) => b.rank - a.rank);
  const t0 = now(); let fallback = null;
  for (const s of list) for (const [power, top] of [[0.3, 0], [0.45, -0.5], [0.6, 0.3]]) {
    if (now() - t0 > budgetMs) return fallback || last(t, balls);
    const sim = t.clone(); sim.shoot(s.angle, power, top);
    const i = t.balls.indexOf(s.b);
    for (let k = 0; k < 480 * 9 && sim.moving(); k++) { sim.step(); sim.events.length = 0; if (!sim.cue.on) break; }
    if (sim.balls[i].on) continue;
    const shot = { angle: s.angle, power, top, sure: true };
    if (sim.cue.on) return shot;
    fallback ||= shot;
  }
  return fallback || last(t, balls);
}
const last = (t, balls) => {                             // nothing on: hit the nearest ball firmly
  const c = t.cue, b = balls.slice().sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0];
  return { angle: Math.atan2(b.y - c.y, b.x - c.x), power: balls.length > 9 ? 0.95 : 0.6, top: 0 };
};

// Visual only: turn each ball by how far it rolled. Quaternions are in (x, up, y) space.
export function spinBalls(t, dt, upright, twist) {
  for (const b of t.balls) {
    const s = Math.hypot(b.rx, b.ry);
    if (s > 0.001 || Math.abs(b.w) > 0.01) {
      const wx = b.ry / R, wy = -b.w * 6, wz = -b.rx / R, l = Math.hypot(wx, wy, wz), a = l * dt / 2, k = Math.sin(a) / l;
      b.q = norm(mul([wx * k, wy * k, wz * k, Math.cos(a)], b.q)); b.rest = 0;
    } else if (upright && (b.rest = (b.rest || 0) + dt) < 1.6) {   // numbers settle face-up so they can be read
      const g = twist; let d = b.q[0] * g[0] + b.q[1] * g[1] + b.q[2] * g[2] + b.q[3] * g[3];
      const f = Math.min(1, dt * 6), z = d < 0 ? -1 : 1;
      b.q = norm(b.q.map((v, i) => v + (g[i] * z - v) * f));
    }
  }
}
const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const norm = q => { const l = Math.hypot(...q) || 1; return q.map(v => v / l); };
