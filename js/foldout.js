// Draws a remembered shot (see unfold.js) and unfolds it. One number, k: 0 is the table as played, 1 is every cushion opened out.
// At each cushion a copy of the table, carrying the rest of the path, swings over like a page being turned.
import { R } from './physics.js'; import { flat, bend, STRAIGHT } from './unfold.js'; import { sprite } from './balls.js'; import { C } from './draw.js';
const TAU = Math.PI * 2, CREAM = '#fff7e6', HOT = '#ffc629', WORDS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
const LEAN = 0.32;                                          // seen from slightly to one side, so a copy standing upright still shows its face
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => x * x * (3 - 2 * x), mix = (a, b, f) => a + (b - a) * f;

function plan(run) {                                       // where each copy of the table ends up, and the view that holds them all
  const steps = [], box = [Infinity, Infinity, -Infinity, -Infinity]; let ox = 0, oy = 0, fx = 1, fy = 1;
  for (let j = 0; j <= run.rails.length; j++) {
    box[0] = Math.min(box[0], ox - run.hx); box[1] = Math.min(box[1], oy - run.hy); box[2] = Math.max(box[2], ox + run.hx); box[3] = Math.max(box[3], oy + run.hy);
    const q = run.rails[j], pts = flat(run, j), step = { ox, oy, pts, box: box.slice() }; steps.push(step); if (!q) break;
    step.x = q.x; step.hinge = pts[q.i][q.x ? 0 : 1]; if (q.x) { ox += 2 * fx * run.pts[q.i][0]; fx = -fx; } else { oy += 2 * fy * run.pts[q.i][1]; fy = -fy; }
  }
  return steps;
}

export function paint(g, w, h, run, steps, k) {
  const n = run.rails.length, at = Math.min(n, k * n), j = Math.min(n - 1, Math.floor(at)), f = ease(at - j), S = steps[j], turn = f * Math.PI, a = S.box, b = steps[j + 1].box;
  const out = Math.sign(S.hinge - (S.x ? S.ox : S.oy)) * LEAN, lx = S.x ? out : LEAN / 2, ly = S.x ? -LEAN / 2 : out;   // the copy leans the way it opens
  const v = a.map((q, i) => mix(q, b[i], f)), pad = 14, mx = (v[0] + v[2]) / 2, my = (v[1] + v[3]) / 2, far = 5 * Math.max(run.hx, run.hy) * 2;
  let rx = (v[2] - v[0]) / 2, ry = (v[3] - v[1]) / 2; if (f > 0) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {   // make room for the copy while it is up in the air
    let X = S.ox + x * run.hx, Y = S.oy + y * run.hy; const d = (S.x ? X : Y) - S.hinge, z = Math.abs(d) * Math.sin(turn), m = far / (far - z), q = S.hinge + d * Math.cos(turn); if (S.x) X = q; else Y = q; rx = Math.max(rx, Math.abs(X - mx + z * lx) * m); ry = Math.max(ry, Math.abs(Y - my + z * ly) * m);
  }
  for (let i = 0; i <= j; i++) { rx = Math.max(rx, Math.abs(steps[i].ox - mx) + run.hx); ry = Math.max(ry, Math.abs(steps[i].oy - my) + run.hy); }
  const s = Math.min((w / 2 - pad) / rx, (h / 2 - pad) / ry);
  const P = ([x, y], z = 0) => { const m = s * far / (far - z); return [w / 2 + (x - mx + z * lx) * m, h / 2 + (y - my + z * ly) * m]; };
  const lift = ([x, y]) => { const d = (S.x ? x : y) - S.hinge, q = S.hinge + d * Math.cos(turn), z = Math.abs(d) * Math.sin(turn); return P(S.x ? [q, y] : [x, q], z); };
  const line = (pts, to = P) => { g.beginPath(); for (const p of pts) g.lineTo(...to(p)); }, { hx, hy } = run, tall = hy > hx, r = Math.max(2.5, 0.05 * s);
  const table = (ox, oy, to, alpha, dim = 0) => {
    const e = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [ox + x * hx, oy + y * hy]); g.globalAlpha = alpha; g.fillStyle = C.cloth; line(e, to); g.closePath(); g.fill(); if (dim) { g.globalAlpha = dim; g.fillStyle = '#05080c'; g.fill(); } g.globalAlpha = Math.min(1, alpha * 3); g.strokeStyle = CREAM; g.lineWidth = 2; g.stroke();
    g.fillStyle = C.hole; for (const x of tall ? [-1, 1] : [-1, 0, 1]) for (const y of tall ? [-1, 0, 1] : [-1, 1]) { line(Array.from({ length: 16 }, (_, i) => [ox + x * hx + Math.cos(i / 16 * TAU) * r / s, oy + y * hy + Math.sin(i / 16 * TAU) * r / s]), to); g.fill(); } g.globalAlpha = 1;
  };
  g.clearRect(0, 0, w, h); g.lineJoin = g.lineCap = 'round';
  const done = at >= n, last = done ? n : j; for (let i = 0; i <= last; i++) table(steps[i].ox, steps[i].oy, P, 1);
  const pts = done ? steps[n].pts : S.pts, cut = done ? pts.length : run.rails[j].i + 1, thick = w > 420 ? 5 : 4, ink = to => { g.strokeStyle = C.hole; g.lineWidth = thick + 4; g.stroke(); g.strokeStyle = CREAM; g.lineWidth = thick; g.stroke(); };
  line(pts.slice(0, cut)); ink();
  if (!done) { if (turn > 0) table(S.ox, S.oy, lift, clamp(f * 2.2), Math.sin(turn) * 0.4); line(pts.slice(cut - 1), lift); ink(); }
  if (done) { g.strokeStyle = HOT; g.lineWidth = 2; g.setLineDash([6, 6]); line([pts[0], pts.at(-1)]); g.stroke(); g.setLineDash([]); }   // the ideal line, over the real one
  // the same numbers on the same cushions, before and after
  const place = i => i < cut ? P(pts[i]) : lift(pts[i]), size = w > 420 ? 11 : 9; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${size * 1.35}px "Schibsted Grotesk", Arial, sans-serif`;
  run.rails.forEach((q, i) => { const [x, y] = place(q.i); g.fillStyle = CREAM; g.strokeStyle = C.hole; g.lineWidth = 2; g.beginPath(); g.arc(x, y, run.plain ? size * 0.5 : size, 0, TAU); g.fill(); g.stroke(); if (!run.plain) { g.fillStyle = '#17171b'; g.fillText(i + 1, x, y + 1); } });
  const br = Math.max(7, R * s), [x0, y0] = P(pts[0]), [x1, y1] = place(pts.length - 1), px = Math.ceil(br * 2 * g.canvas.width / w) + 2;
  g.strokeStyle = CREAM; g.fillStyle = C.cloth; g.lineWidth = 2.5; g.beginPath(); g.arc(x0, y0, br, 0, TAU); g.fill(); g.stroke(); g.fillStyle = C.hole; g.beginPath(); g.arc(x1, y1, br + 1.5, 0, TAU); g.fill(); g.drawImage(sprite({ n: run.n, q: [0, 0, 0, 1] }, px), x1 - br, y1 - br, br * 2, br * 2);
  return { place, size, br };
}

export function captions(run) {
  const n = WORDS[run.rails.length] + ' cushions', whose = run.example ? 'An example shot' : 'Your shot';
  return [`${whose}. ${n}${run.met ? ', then it hit a ball' : run.lip ? ', then a pocket’s edge' : ''}.`, `Unfold the table and it was ${bend(run) <= STRAIGHT ? '' : 'almost '}one straight line.`];
}
export const markup = run => { const [a, b] = captions(run); return `<figure class="unfold" data-unfold><h3>${run.example ? 'A shot' : 'Your shot'}, unfolded</h3><canvas aria-hidden="true"></canvas><figcaption><span>${a}</span><span>${b}</span></figcaption><input type="range" min="0" max="1" step="any" value="0" aria-label="Unfold the shot"></figure>`; };

export function start(root, run, calm, wait = 0) {
  const el = root.querySelector('[data-unfold]'); if (!el) return; const cv = el.querySelector('canvas'), g = cv.getContext('2d'), bar = el.querySelector('input'), steps = plan(run); let k = calm ? 1 : 0, raf = 0, played = calm;
  const show = () => {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (!w || !h) return; const W = Math.round(w * d), H = Math.round(h * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    g.setTransform(d, 0, 0, d, 0, 0); if (run.plain === undefined) run.plain = [0, 1].some(q => { const { place, size, br } = paint(g, w, h, run, steps, q), p = run.rails.map(r => place(r.i)); return p.some((a, i) => p.some((b, m) => m < i && Math.hypot(a[0] - b[0], a[1] - b[1]) < size * 2 + 2) || [0, run.pts.length - 1].some(m => { const e = place(m); return Math.hypot(a[0] - e[0], a[1] - e[1]) < size + br + 1; })); });
    paint(g, w, h, run, steps, k); el.dataset.open = k > 0.995; bar.value = k; bar.setAttribute('aria-valuetext', el.querySelectorAll('span')[+(k > 0.995)].textContent);
  };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; }, finish = () => { stop(); k = 1; show(); };
  const play = () => { played = true; const n = run.rails.length, hold = 450 + wait, ms = Math.min(2200, n * 750); let t0 = 0; const tick = now => { if (!el.isConnected) return; t0 ||= now; k = clamp((now - t0 - hold) / ms); show(); raf = k < 1 ? requestAnimationFrame(tick) : 0; }; raf = requestAnimationFrame(tick); };
  bar.addEventListener('input', () => { stop(); played = true; k = +bar.value; show(); }); root.addEventListener('pointerdown', e => { if (raf && el.isConnected && e.target !== bar) finish(); });
  new ResizeObserver(show).observe(cv); show(); if (!played) new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); if (!played) play(); } }, { threshold: 0.6 }).observe(cv);
}
