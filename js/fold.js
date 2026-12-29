// The front page. One number, k: 0 is a folded table with a zigzag on it, 1 is four surfaces with one straight line.
// `along` is the way the panels unfold (down on a phone, across on a laptop). `across` is the other way.
import { sprite } from './balls.js';
const TAU = Math.PI * 2, CREAM = '#fff7e6', INK = '#17171b', RED = '#e23d2e', EIGHT = { n: 8, q: [0, 0, 0, 1] };
const WIDE = '(min-width:761px) and (min-aspect-ratio:1/1)', DRAW = 1200, PAUSE = 400, OPEN = 1500;
const clamp = x => Math.max(0, Math.min(1, x)), ease = x => x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2;

export function shape(k, w, h, wide) {                    // all the geometry, in pixels
  const L = wide ? w : h, A = wide ? h : w, r = wide ? 18 : 13, rail = wide ? 16 : 9, pad = rail + r, side = wide ? 46 : 32;
  const d = [1, 2 * k - 1, 1, 2 * k - 1], p = [0]; for (const x of d) p.push(p[p.length - 1] + x);
  const most = Math.max(...p), edge = p.map(x => pad + x / most * (L - 2 * pad)), pts = edge.map((e, i) => { const a = side + i / 4 * (A - 2 * side); return wide ? [e, a] : [a, e]; });
  return { L, A, r, rail, pad, d, edge, pts, side, wide, full: (L - 2 * pad) / 4 };
}

/* ---------- four surfaces: (g, x, y, w, h, s). Flat colours, cream markings, cells that never stretch. ---------- */
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
function table(g, x, y, w, h, s) {
  g.fillStyle = '#0f7a55'; g.fillRect(x, y, w, h); const long = s.wide ? w : h, r = Math.max(11, Math.min(s.wide ? 26 : 19, long * 0.07));
  g.strokeStyle = 'rgba(255,247,230,.28)'; g.lineWidth = 2; g.beginPath(); if (s.wide) { g.moveTo(x + w * 0.75, y); g.lineTo(x + w * 0.75, y + h); } else { g.moveTo(x, y + h * 0.75); g.lineTo(x + w, y + h * 0.75); } g.stroke();
  for (const q of [0, 0.5, 1]) for (const e of [0, 1]) disc(g, x + (s.wide ? q : e) * w, y + (s.wide ? e : q) * h, r, '#04110d');
}
function pawn(g, x, y, u, c) {
  g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - u * 0.3, y + u * 0.36); g.lineTo(x + u * 0.3, y + u * 0.36); g.lineTo(x + u * 0.09, y - u * 0.06); g.lineTo(x - u * 0.09, y - u * 0.06); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(x, y - u * 0.17, u * 0.17, 0, TAU); g.fill(); g.stroke();
}
function chess(g, x, y, w, h, s) {
  const u = s.wide ? h / 8 : s.full / 3, at = (i, j) => [x + (i + 0.5) * u, y + (j + 0.5) * u]; g.fillStyle = CREAM; g.fillRect(x, y, w, h); g.fillStyle = '#c98f4e';
  for (let i = 0; i * u < w; i++) for (let j = 0; j * u < h; j++) if ((i + j) % 2) g.fillRect(x + i * u, y + j * u, u + 0.5, u + 0.5);
  for (const [i, j, c] of s.wide ? [[2, 0, CREAM], [3, 1, INK], [1, 1, INK]] : [[0, 1, INK], [1, 0, CREAM], [1, 2, INK]]) pawn(g, ...at(i, j), u, c);
}
function hexes(g, x, y, w, h, s) {
  const r = s.wide ? s.full / 5.2 : s.full / 3, dx = r * Math.sqrt(3), dy = r * 1.5, tint = ['#f1d9a4', '#ffc629', '#8fb8ff', '#f1d9a4', '#ff9d5c']; g.fillStyle = '#2f5df0'; g.fillRect(x, y, w, h);
  for (let j = 0, cy = y + r * 0.5; cy - r < y + h; j++, cy += dy) for (let i = 0, cx = x + (j % 2 ? 0 : dx / 2); cx - dx < x + w; i++, cx += dx) {
    g.fillStyle = tint[(i * 2 + j * 3) % 5]; g.beginPath(); for (let a = 0; a < 6; a++) g.lineTo(cx + Math.sin(a * TAU / 6) * r * 0.94, cy + Math.cos(a * TAU / 6) * r * 0.94); g.fill();
    const n = 1 + (i * 3 + j * 2) % 5, o = r * 0.13; disc(g, cx, cy, r * 0.42, CREAM); for (let q = 0; q < n; q++) disc(g, cx + (q - (n - 1) / 2) * o, cy, o * 0.36, INK);
  }
}
function cricket(g, x, y, w, h, s) {
  const u = s.wide ? s.A / 12 : s.A / 10; g.fillStyle = '#4da35a'; g.fillRect(x, y, w, h); g.fillStyle = '#5bb168'; if (s.wide) for (let q = 0; q * u < h; q += 2) g.fillRect(x, y + q * u, w, u); else for (let q = 0; q * u < w; q += 2) g.fillRect(x + q * u, y, u, h);
  const cx = x + w / 2, cy = y + h / 2, ring = (m, dash) => { if (w < m * 2.2 || h < m * 2.2) return; g.setLineDash(dash); g.beginPath(); g.ellipse(cx, cy, w / 2 - m, h / 2 - m, 0, 0, TAU); g.stroke(); g.setLineDash([]); };
  g.strokeStyle = CREAM; g.lineWidth = s.wide ? 4 : 3; ring(s.wide ? 14 : 8, []); g.lineWidth = 2; ring(s.wide ? 74 : 26, [6, 7]);
  const l = s.wide ? 150 : 84, b = s.wide ? 40 : 22, [pw, ph] = s.wide ? [b, l] : [l, b]; if (w < pw || h < ph) return; g.fillStyle = '#f1d9a4'; g.fillRect(cx - pw / 2, cy - ph / 2, pw, ph); g.fillStyle = CREAM; for (const q of [-0.4, 0.4]) s.wide ? g.fillRect(cx - pw / 2, cy + q * ph - 1.5, pw, 3) : g.fillRect(cx + q * pw - 1.5, cy - ph / 2, 3, ph);
}
const SURFACES = [table, chess, hexes, cricket];

export function paint(g, w, h, k, wide, drawn = 1) {
  const s = shape(k, w, h, wide), { L, A, r, rail, edge, pts, d } = s, end = L - s.pad, box = (a, b) => wide ? [a, rail, b - a, A - 2 * rail] : [rail, a, A - 2 * rail, b - a];
  g.fillStyle = '#06402e'; g.fillRect(0, 0, w, h);
  for (let i = 1; i < 12; i++) for (const e of [rail / 2, A - rail / 2]) { const q = L * i / 12; disc(g, wide ? q : e, wide ? e : q, rail * 0.17, 'rgba(255,247,230,.75)'); }
  for (let i = 3; i >= 0; i--) if (d[i] > 0) {            // the cloth runs on by one ball at the ends, so the ball touches the rail and never crosses it
    const a = edge[i] - (i ? 0 : r), b = edge[i + 1] + r * clamp(1 - (end - edge[i + 1]) / (r * 3)), q = box(a, b); if (b - a < 0.5) continue;
    g.save(); g.beginPath(); g.rect(...q); g.clip(); SURFACES[i](g, ...q, s); if (d[i] < 1) { g.fillStyle = `rgba(23,23,27,${0.5 * (1 - d[i])})`; g.fillRect(...q); } g.restore();
    if (b < end) { g.fillStyle = INK; g.fillRect(...(wide ? [b - 1, rail, 2, A - 2 * rail] : [rail, b - 1, A - 2 * rail, 2])); }
  }
  const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let left = drawn * len.reduce((a, b) => a + b), head = pts[0]; const path = [head];
  for (let i = 0; i < 4 && left > 0; i++) { const f = Math.min(1, left / len[i]); head = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; path.push(head); left -= len[i]; }
  g.lineCap = g.lineJoin = 'round'; for (const [c, t] of [[INK, wide ? 11 : 8], [RED, wide ? 6 : 4.5]]) { g.strokeStyle = c; g.lineWidth = t; g.beginPath(); for (const p of path) g.lineTo(...p); g.stroke(); }
  disc(g, ...head, r + 2, CREAM); const px = Math.ceil(r * 2 * (g.canvas.width / w)) + 2; g.drawImage(sprite(EIGHT, px), head[0] - r, head[1] - r, r * 2, r * 2); return s;
}

/* ---------- the page around it ---------- */
let k = 0, played = false, raf = 0, watch = null;
export function stop() { if (raf) k = 1; cancelAnimationFrame(raf); raf = 0; watch?.disconnect(); watch = null; }
export function start(root, calm) {
  stop(); const cv = root.querySelector('canvas'), g = cv.getContext('2d'), slider = root.querySelector('input'), stage = root.querySelector('.unfold'), cap = root.querySelector('.cap'), wide = matchMedia(WIDE); let drawn = 1;
  const show = () => {
    const w = stage.clientWidth, h = stage.clientHeight, q = Math.min(3, devicePixelRatio || 1); if (!w || !h) return; const W = Math.round(w * q), H = Math.round(h * q); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    g.setTransform(q, 0, 0, q, 0, 0); const s = paint(g, w, h, k, wide.matches, drawn); stage.style.setProperty('--pad', s.pad + 'px'); stage.style.setProperty('--rail', s.rail + 'px'); stage.style.setProperty('--side', s.side + 'px'); stage.classList.toggle('open', k > 0.98 && drawn === 1);
    const text = cap.dataset[k < 0.5 ? 'folded' : 'open']; if (cap.textContent !== text) cap.textContent = text; if (+slider.value !== k) slider.value = k;
  };
  const finish = to => { cancelAnimationFrame(raf); raf = 0; played = true; drawn = 1; k = to; show(); };
  slider.addEventListener('input', () => finish(+slider.value));
  root.querySelector('.front').addEventListener('click', e => { if (raf && !e.target.closest('a')) finish(1); });
  root.querySelector('.front').addEventListener('keydown', e => { if (raf && e.key === 'Escape') finish(1); });
  watch = new ResizeObserver(show); watch.observe(stage);
  if (played) { show(); return; } if (calm) { finish(1); return; }
  played = true; let t0 = 0; const tick = now => {
    t0 ||= now; const t = now - t0; drawn = clamp(t / DRAW); k = ease(clamp((t - DRAW - PAUSE) / OPEN)); if (t >= DRAW + PAUSE + OPEN) { finish(1); return; } show(); raf = requestAnimationFrame(tick);
  }; drawn = 0; k = 0; show(); raf = requestAnimationFrame(tick);
}
