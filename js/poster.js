// The visitor's own game, drawn the way coaching books draw one: numbered cue-ball positions, ball tracks, cushion marks.
import { R } from './physics.js'; import { PAINT } from './balls.js';
const CREAM = '#fff7e6', TAU = Math.PI * 2;
export const newGame = geo => ({ hx: geo.hx, hy: geo.hy, shots: [] });
export function begin(g, t) { const lines = {}; for (const b of t.balls) if (b.on) lines[b.n] = [[b.x, b.y]]; g.shots.push({ from: [t.cue.x, t.cue.y], lines, rails: [], pots: [] }); }
export function track(g, t) { const s = g.shots.at(-1); for (const b of t.balls) { const l = b.on && s.lines[b.n]; if (l) { const [x, y] = l.at(-1); if (Math.hypot(b.x - x, b.y - y) > 0.015) l.push([b.x, b.y]); } } }
export function mark(g, e) { const s = g.shots.at(-1); if (e.t === 'rail') s.rails.push([e.x, e.y]); if (e.t === 'pot') { s.lines[e.b.n]?.push([e.x, e.y]); s.pots.push([e.b.n, e.x, e.y]); } }
export function turn(g, geo) { const f = ([x, y]) => [y / g.hy * geo.hx, x / g.hx * geo.hy]; for (const s of g.shots) { s.from = f(s.from); s.rails = s.rails.map(f); s.pots = s.pots.map(([n, x, y]) => [n, ...f([x, y])]); for (const k in s.lines) s.lines[k] = s.lines[k].map(f); } g.hx = geo.hx; g.hy = geo.hy; }
const many = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`;
export function tally(g) { const n = g.shots.length, miss = g.shots.filter(s => !s.pots.some(p => p[0])).length; return { n, miss, scratch: g.shots.filter(s => s.pots.some(p => !p[0])).length, rails: g.shots.reduce((a, s) => a + s.rails.length, 0) }; }
export function headline(g) { const { n, miss, scratch } = tally(g); return n === 1 && !miss ? ['One', 'shot.'] : !miss && !scratch ? ['Ran the', 'table.'] : ['Cleared', `in ${n}.`]; }

export function paintPoster(cv, g, { mood, when, host }) {
  const W = cv.width = 1080, H = cv.height = 1350, M = 64, c = cv.getContext('2d'), font = (w, s) => { c.font = `${w} ${s}px "Schibsted Grotesk", Arial, sans-serif`; }, q = tally(g);
  c.fillStyle = mood.cloth; c.fillRect(0, 0, W, H);
  // a phone's upright table is laid on its side, so every poster in the series has the same shape
  const flip = g.hy > g.hx, hx = flip ? g.hy : g.hx, hy = flip ? g.hx : g.hy, k = Math.min((W - 2 * M) / 2 / hx, 320 / hy), cx = W / 2, cy = 540 + 300, P = ([x, y]) => flip ? [cx + y * k, cy - x * k] : [cx + x * k, cy + y * k], r = R * k;
  c.fillStyle = CREAM; font(800, 252); c.letterSpacing = '-13px'; c.textBaseline = 'alphabetic'; const [a, b] = headline(g); c.fillText(a, M - 14, 254); c.fillText(b, M - 14, 460); c.letterSpacing = '0px';
  c.strokeStyle = CREAM; c.lineWidth = 3; c.strokeRect(cx - hx * k, cy - hy * k, hx * 2 * k, hy * 2 * k);
  for (const x of flip || hx > hy ? [-1, 0, 1] : [-1, 1]) for (const y of hx > hy ? [-1, 1] : [-1, 0, 1]) { c.beginPath(); c.arc(cx + x * hx * k, cy + y * hy * k, r * 1.9, 0, TAU); c.fillStyle = mood.cloth; c.fill(); c.stroke(); }
  c.lineJoin = c.lineCap = 'round';
  for (const s of g.shots) for (const n in s.lines) { const l = s.lines[n]; if (l.length < 3) continue; c.beginPath(); l.map(P).forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); if (n === '8') { c.globalAlpha = 0.55; c.strokeStyle = CREAM; c.lineWidth = 11; c.stroke(); } c.globalAlpha = +n ? 1 : 0.62; c.strokeStyle = PAINT[n]; c.lineWidth = +n ? 7 : 3.5; c.stroke(); }
  c.globalAlpha = 1; c.fillStyle = CREAM; for (const s of g.shots) for (const p of s.rails) { const [x, y] = P(p); c.beginPath(); c.arc(x, y, 5.5, 0, TAU); c.fill(); }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  g.shots.forEach((s, i) => { const [x, y] = P(s.from); c.fillStyle = mood.cloth; c.strokeStyle = CREAM; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 18, 0, TAU); c.fill(); c.stroke(); c.fillStyle = CREAM; font(700, 19); c.fillText(i + 1, x, y + 1.5); });
  const full = []; for (const s of g.shots) for (const [n, x0, y0] of s.pots) if (n) { let [x, y] = P([x0, y0]); const same = full.filter(q => Math.hypot(q[0] - x, q[1] - y) < 9).length; full.push([x, y]); x += same * 40 * (x > cx + 9 ? -1 : 1);   // balls that share a pocket line up along the rail
    c.fillStyle = PAINT[n]; c.beginPath(); c.arc(x, y, 25, 0, TAU); c.fill(); c.fillStyle = CREAM; c.beginPath(); c.arc(x, y, 14, 0, TAU); c.fill(); c.fillStyle = '#17171b'; font(800, 21); c.fillText(n, x, y + 1.5); }
  c.fillStyle = CREAM; c.textBaseline = 'alphabetic'; c.textAlign = 'left'; font(800, 38); c.fillText('Preet Jain', M, H - 108); font(500, 28); c.fillText(host || 'A portfolio you play', M, H - 66);
  c.textAlign = 'right'; c.fillText([many(q.n, 'shot'), q.miss ? many(q.miss, 'miss', 'misses') : '', q.scratch ? many(q.scratch, 'scratch', 'scratches') : '', many(q.rails, 'cushion')].filter(Boolean).join(', '), W - M, H - 110);
  c.fillText(`${mood.name} cloth, ${when.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}, ${when.toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}`, W - M, H - 66);
}
