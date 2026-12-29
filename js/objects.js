// What the balls turn into, and an object for each project. Flat, two-tone, lit from the top left like the balls: one crisp shadow crescent, one small highlight.
// Everything is drawn in a box from -100 to 100, as a list of shapes. The page turns the list into SVG and the flying ball paints the same list on canvas, so the two always match.
import { PAINT } from './balls.js';
const { 0: CREAM, 1: GOLD, 2: BLUE, 3: RED, 5: ORANGE, 8: INK } = PAINT, TEA = '#c47a3c', FOAM = '#e3a368', TAU = Math.PI * 2, shade = a => `rgba(23,23,27,${a})`, FONT = '"Schibsted Grotesk",Arial,sans-serif', n2 = x => +x.toFixed(2);
const path = (d, f, x = 0, y = 0, o = 1) => ({ d, f, x, y, o }), line = (d, w, s, cap = 'round') => ({ d, s, w, cap, x: 0, y: 0, o: 1 }), round = r => `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`;
const disc = (r, f, x = 0, y = 0, o = 1) => path(round(r), f, x, y, o), ring = (r, w, s, x = 0, y = 0) => ({ d: round(r), s, w, x, y, o: 1 }), text = (t, size, x, y, f = INK) => ({ t: String(t), size, x, y, f }), group = (kids, turn = 0, name = '', x = 0, y = 0) => ({ kids, turn, name, x, y });
const svg = list => list.map(e => e.kids ? `<g${e.name ? ` class="${e.name}"` : ''} transform="translate(${n2(e.x)} ${n2(e.y)}) rotate(${e.turn})">${svg(e.kids)}</g>` : e.t ? `<text x="${e.x}" y="${e.y}" text-anchor="middle" font-family="Schibsted Grotesk,Arial,sans-serif" font-weight="800" font-size="${e.size}" fill="${e.f}">${e.t}</text>`
  : `<path d="${e.d}"${e.x || e.y ? ` transform="translate(${n2(e.x)} ${n2(e.y)})"` : ''} fill="${e.f || 'none'}"${e.s ? ` stroke="${e.s}" stroke-width="${e.w}" stroke-linecap="${e.cap || 'butt'}" stroke-linejoin="round"` : ''}${e.o < 1 ? ` opacity="${e.o}"` : ''}/>`).join('');
const made = new Map, shape = d => made.get(d) || made.set(d, new Path2D(d)).get(d);
function brush(g, list) {
  for (const e of list) { g.save(); g.translate(e.x, e.y); if (e.kids) { g.rotate(e.turn * Math.PI / 180); brush(g, e.kids); } else if (e.t) { g.font = `800 ${e.size}px ${FONT}`; g.textAlign = 'center'; g.fillStyle = e.f; g.fillText(e.t, 0, 0); }
    else { g.globalAlpha *= e.o; if (e.f) { g.fillStyle = e.f; g.fill(shape(e.d)); } if (e.s) { g.strokeStyle = e.s; g.lineWidth = e.w; g.lineCap = e.cap || 'butt'; g.lineJoin = 'round'; g.stroke(shape(e.d)); } } g.restore(); }
}
// The part of a disc that a second, shifted disc doesn't reach. Same light as js/balls.js.
function crescent(r, ox = -0.3, oy = -0.34, k = 1.02) {
  const d = Math.hypot(ox, oy), a = (1 - k * k + d * d) / (2 * d), h = Math.sqrt(1 - a * a), at = s => `${(r * (a * ox - s * h * oy) / d).toFixed(2)} ${(r * (a * oy + s * h * ox) / d).toFixed(2)}`;
  return `M${at(1)}A${r} ${r} 0 ${a > 0 ? 1 : 0} 1 ${at(-1)}A${r * k} ${r * k} 0 ${a > d ? 1 : 0} 0 ${at(1)}Z`;
}
const dark = (r, a = 0.2, x = 0, y = 0) => path(crescent(r), shade(a), x, y), glint = (r, x = 0, y = 0) => disc(r * 0.13, '#fff', x - r * 0.47, y - r * 0.52, 0.85);

/* ---------- what each ball becomes: a disc in the ball's own colour with a new face ---------- */
const EDGE = 96, FACE = 89.6, LEAN = [-3, -3.4], SHINE = line('M-78 -39A87 87 0 0 1 -51 -70', 6, '#fff'), RIM = { 8: 'rgba(255,247,230,.42)' }, rimOf = n => RIM[n] || shade(0.34), around = (n, f) => Array.from({ length: n }, (_, i) => f(i * TAU / n, i)), stamp = r => [disc(r + 2, shade(0.34)), disc(r, CREAM, 1.6, 1.8)];
const PAWN = 'M-31 44H31V33C31 26 21 24 16 18C11 10 9 1 9 -5H16V-14H9.500A20 20 0 1 0 -9.5 -14H-16V-5H-9C-9 1 -11 10 -16 18C-21 24 -31 26 -31 33Z';
const hand = (l, w) => line(`M0 12V${-l}`, w, INK), clock = (h, m) => [...stamp(80), ...around(12, (a, i) => line(`M${n2(Math.sin(a) * (i % 3 ? 68 : 62))} ${n2(-Math.cos(a) * (i % 3 ? 68 : 62))}L${n2(Math.sin(a) * 73)} ${n2(-Math.cos(a) * 73)}`, i % 3 ? 4 : 8, INK)), group([hand(36, 11)], h * 30 + m / 2, 'hour'), group([hand(59, 6.5)], h * 360 + m * 6, 'minute'), disc(7.5, RED)];
const HEX = around(6, a => `${n2(70 * Math.sin(a + TAU / 12))} ${n2(-70 * Math.cos(a + TAU / 12))}`), hexed = k => 'M' + HEX.map(p => p.split(' ').map(q => n2(q * k)).join(' ')).join('L') + 'Z';
const BECOMES = {
  1: { face: [...around(40, a => disc(2.5, shade(0.3), n2(79 * Math.cos(a)), n2(79 * Math.sin(a)))), ...stamp(65), group([line('M-26 -38H28M-26 -19H28M-26 -38H-9C22 -38 22 0 -9 0H-26L13 40', 10.5, INK, 'butt')], 0, '', 1, 1), SHINE] },
  2: { face: clock(3, 0), rest: clock(0, 15), after: { hour: [90, 7.5], minute: [1080, 90] }, ms: 1500 },   // three hours on the dial, wound back to fifteen minutes
  3: { face: [path(hexed(1.03), shade(0.34), 3, 3.5), group([path(hexed(1), CREAM), path(hexed(1), shade(0.2)), disc(58, CREAM), ...[0, 120, 240].map(a => group([line('M0 -39V-49', 6, shade(0.4))], a))], 0, 'turn'), path(crescent(58, 0.1, 0.113, 1), shade(0.12)), SHINE], after: { turn: [-120, 0] }, ms: 620 },
  5: { face: [...around(48, a => line(`M${n2(75 * Math.cos(a))} ${n2(75 * Math.sin(a))}L${n2(82 * Math.cos(a))} ${n2(82 * Math.sin(a))}`, 3, shade(0.34))), ...stamp(64), path(PAWN, INK, 1, 2), SHINE], back: [path('M-46 -178H-6L22 -74H-22Z', BLUE), path('M46 -178H6L-22 -74H22Z', BLUE), path('M46 -178H6L-22 -74H22Z', shade(0.26))], box: '-100 -180 200 280' },
  8: { face: [disc(80, CREAM, 1, 1), text('@', 128, 0, 34)] },
};
const settled = n => [...(BECOMES[n].back ? [group(BECOMES[n].back, 0, 'back')] : []), disc(EDGE, PAINT[n]), disc(EDGE, rimOf(n)), group([disc(FACE, PAINT[n]), ...(BECOMES[n].rest || BECOMES[n].face)], 0, '', ...LEAN)];
export const become = n => `<svg class="thing" data-land viewBox="${BECOMES[n].box || '-100 -100 200 200'}" aria-hidden="true">${svg(settled(n))}</svg>`;

/* ---------- project objects ---------- */
const rect = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
const chai = [disc(96, RED), dark(96), ring(74, 4, shade(0.16)), line('M36 40L58 62', 18, shade(0.24)), line('M34 34L58 58', 17, CREAM), disc(60, shade(0.24), 6, 7), disc(60, CREAM), disc(51, TEA), path(crescent(51, 0.15, 0.17, 0.99), shade(0.26)), ...[[24, 30, 4.4], [33, 21, 3], [15, 37, 2.4], [35, 31, 2]].map(([x, y, r]) => disc(r, FOAM, x, y)), line('M-22 -14A27 27 0 0 1 -8 -24', 7, '#fff')];
// a video player, two minutes and eight seconds in
const player = [path(rect(-91, -63, 190, 142, 16), shade(0.24)), path(rect(-96, -70, 190, 142, 16), INK), path('M-24 -50L34 -17L-24 16Z', CREAM), line('M-78 48H76', 9, 'rgba(255,247,230,.32)'), line('M-78 48H-26', 9, RED), disc(15, RED, -26, 48), glint(15, -26, 48), text('02:08', 27, 52, 34, CREAM)];
// one of three options, picked
const option = (y, on) => [disc(27, INK, -66, y), disc(19.5, CREAM, -66, y), ...(on ? [disc(12, BLUE, -66, y), line(`M-20 ${y}H88`, 17, INK)] : [path(crescent(19.5, 0.12, 0.136, 1), shade(0.2), -66, y), line(`M-20 ${y}H${y < 0 ? 66 : 46}`, 17, shade(0.3))])], radio = [...option(-64), ...option(0, 1), ...option(64)];
// a page of notes: the number in the text, and the same number at the foot
const bar = (x, y, w, c = shade(0.26)) => line(`M${x} ${y}H${x + w}`, 9, c), cite = (r, x, y) => [disc(r, BLUE, x, y), text(1, r * 1.45, x - r * 0.04, y + r * 0.5, CREAM)];
const notes = [path('M-64 -90H46L76 -60V100H-64Z', shade(0.24)), path('M-70 -96H40L70 -66V94H-70Z', CREAM), path('M40 -96L70 -66H40Z', shade(0.3)), bar(-50, -66, 66), bar(-50, -42, 98), bar(-50, -18, 40), ...cite(19, 16, -24), bar(-50, 6, 98), line('M-52 34H8', 4, INK), ...cite(15, -38, 62), bar(-12, 56, 60), bar(-12, 74, 36)];
const tile = around(6, a => `${n2(96 * Math.sin(a))} ${n2(-96 * Math.cos(a))}`), hex = 'M' + tile.join('L') + 'Z';
const token = [path(hex, ORANGE), path(`M${tile[2]}L${tile[3]}L${tile[4]}L0 78L${n2(83.14 * 0.82)} ${n2(48 * 0.82)}V${n2(-48 * 0.82)}L${tile[1]}Z`, shade(0.2)), disc(55, shade(0.26), 4, 5), disc(55, CREAM), text(9, 66, 0, 17), ...[-18, -6, 6, 18].map(x => disc(4.3, INK, x, 34))];
// cinema seats from above: a round cushion with its back behind it
const seat = (x, y, on) => group([line('M-25 8A27 27 0 1 1 25 8', 8, INK), disc(20, on ? RED : CREAM, 0, 1), dark(20, on ? 0.24 : 0.2, 0, 1), ...(on ? [disc(2.8, '#fff', -8, -8, 0.85)] : [])], 0, '', x, y), seats = [[-34, -56], [34, -56], [-66, 4], [0, 4, 1], [66, 4], [-34, 64], [34, 64]].map(q => seat(...q));
const star = 'M0 -28L8 -9L28 -7.5L12.5 5L18 25L0 13.5L-18 25L-12.5 5L-28 -7.5L-8 -9Z', medal = [path('M-52 -98H-14L20 -20H-18Z', BLUE), path('M52 -98H14L-20 -20H18Z', BLUE), path('M52 -98H14L-20 -20H18Z', shade(0.24)), disc(60, GOLD, 0, 36), dark(60, 0.24, 0, 36), ring(45, 4, shade(0.3), 0, 36), path(star, CREAM, 0, 36), disc(6, '#fff', -37, 0, 0.85)];
const cricket = [disc(96, RED), dark(96, 0.24), group([...[-5, 5].map(x => line(`M${x} -95V95`, 3, CREAM, 'butt')), ...Array.from({ length: 15 }, (_, i) => -84 + i * 12).map(y => line(`M-19 ${y}H-11M11 ${y}H19`, 4.5, CREAM))], 28), glint(96)];
const OBJECTS = { lecturelens: player, formforge: radio, commonplace: notes, hexathlon: token, teawindcss: chai, 'stellar-tickets': seats, Education: medal, 'Super selector': cricket }, FROM = { trace: 1, ConnectWise: 2, Chess: 5 };
export const object = name => FROM[name] ? become(FROM[name]) : name in OBJECTS ? `<svg class="thing" viewBox="-100 -100 200 200" aria-hidden="true">${svg(OBJECTS[name])}</svg>` : '';

/* ---------- the ball on its way ---------- */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, soft = x => x * x * (3 - 2 * x), SPOT = 0.56, DEEP = Math.sqrt(1 - SPOT * SPOT);
const circle = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }, oval = (g, x, w, h, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, 0, Math.max(w, 0.001), h, 0, 0, TAU); g.fill(); };
function number(g, n) { g.save(); g.scale(0.01, 0.01); g.font = `800 90.2px ${FONT}`; g.textAlign = 'center'; const m = g.measureText(n); g.fillStyle = INK; g.fillText(n, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); g.restore(); }
function light(g, w, a, n) { if (a <= 0) return; g.save(); g.scale(w, 1); g.fillStyle = shade((n === 8 ? 0.45 : 0.2) * a); g.fill(new Path2D(crescent(1))); g.globalAlpha = 0.85 * a; circle(g, -0.47, -0.52, 0.13, '#fff'); g.restore(); }
// A rolling ball, `a` radians before its number faces you. (dx, dy) is the way it is rolling.
function ball(g, n, a, dx, dy) {
  circle(g, 0, 0, 1, PAINT[n]);
  for (const s of [1, -1]) {
    const up = Math.cos(a) * s, out = -Math.sin(a) * s; g.beginPath();   // the disc's edge, point by point; what goes over the horizon stays on the outline
    for (let i = 0; i < 48; i++) { const p = i * TAU / 48, u = SPOT * Math.cos(p), v = SPOT * Math.sin(p), along = out * DEEP + u * up, z = up * DEEP - u * out; let x = along * dx - v * dy, y = along * dy + v * dx; if (z < 0) { const l = Math.hypot(x, y) || 1; x /= l; y /= l; } g.lineTo(x, y); }
    if (up < -SPOT) continue; g.fillStyle = CREAM; g.fill(); if (up < 0.12) continue;
    g.save(); g.clip(); g.translate(out * DEEP * dx, out * DEEP * dy); g.transform(1 + (up - 1) * dx * dx, (up - 1) * dx * dy, (up - 1) * dx * dy, 1 + (up - 1) * dy * dy, 0, 0); number(g, n); g.restore();
  }
  light(g, 1, 1, n); if (n === 8) { g.strokeStyle = 'rgba(255,247,230,.3)'; g.lineWidth = 0.03; g.beginPath(); g.arc(0, 0, 0.985, 0, TAU); g.stroke(); }   // or a black ball is lost on a black page
}
// Outline of a turned, rounded slab: for every direction, the point of its profile that reaches furthest.
function slab(g, bulge, square, c, s) {
  const prof = Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI / 2; return [Math.cos(a) ** (2 / square), bulge * Math.sin(a) ** (2 / square)]; }); g.beginPath();
  for (let i = 0; i < 96; i++) { const a = i * TAU / 96, x = Math.cos(a), y = Math.sin(a), q = Math.hypot(x * c, y) || 1e-6, side = Math.sign(x) * s, [w, h] = prof.reduce((m, p) => p[0] * q + p[1] * Math.abs(x * s) > m[0] * q + m[1] * Math.abs(x * s) ? p : m); g.lineTo(w * x * c * c / q + h * side, w * y / q); } g.closePath();
}
// The same ball pressed flat while it turns over: number on the way in, new face on the way out.
function flip(g, n, turn) {
  const c = Math.cos(turn), s = Math.sin(turn), m = soft(clamp(turn / (Math.PI * 0.44))), bulge = mix(1, 0.085, m), square = 2 + 30 * m * m, face = mix(SPOT, 0.98, m), thick = bulge * (1 - face ** square) ** (1 / square), w = Math.abs(c), near = c >= 0 ? -thick * s : thick * s, rim = rimOf(n), milled = n === 8 ? 'rgba(255,247,230,.5)' : shade(0.34), wide = Math.hypot(c, bulge * s);
  g.save(); slab(g, bulge, square, c, s); g.fillStyle = PAINT[n]; g.fill(); g.globalAlpha = m; g.fillStyle = rim; g.fill(); g.globalAlpha = 1; g.clip();
  if (m > 0.6) { g.globalAlpha = (m - 0.6) / 0.4; g.strokeStyle = milled; g.lineWidth = 0.014; for (let i = 1; i < 30; i++) { const p = (i / 30 - 0.5) * Math.PI, x = Math.cos(p) * c, y = Math.sin(p); g.beginPath(); g.moveTo(x - thick * s, y); g.lineTo(x + thick * s, y); g.stroke(); } g.globalAlpha = 1; }   // the milled edge
  if (w < 0.05) { g.restore(); return; }
  g.translate(near, 0); g.scale(w, 1); g.translate(LEAN[0] / EDGE * m, LEAN[1] / EDGE * m); if (m < 1) { g.globalAlpha = m; circle(g, 0, 0, face, rim); g.globalAlpha = 1; } circle(g, 0, 0, face * mix(1, FACE / EDGE / 0.98, m), PAINT[n]);
  if (c >= 0) { circle(g, 0, 0, mix(SPOT, 65 / EDGE, m), CREAM); g.scale(mix(1, 1.15, m), mix(1, 1.15, m)); number(g, n); } else { g.scale(1 / EDGE, 1 / EDGE); brush(g, BECOMES[n].face); }
  g.restore(); light(g, wide, 1 - m, n);
}
// k runs 0 to 1. The first half pops out of the pocket (or lifts off the table), grows and rolls; the second half turns over and lands.
// When the landing place is small, the ball swells on the way and shrinks into it, so the turn is always big enough to see.
function paint(g, n, k, a, b, potted) {
  const p = clamp(k / 0.52), go = 1 - (1 - p) ** 2.4, f = clamp((k - 0.52) / 0.48), turn = Math.PI * (1 - (1 - f) ** 1.7), lift = Math.sin(Math.PI * f), big = Math.max(b.r, 58), x = mix(a.x, b.x, go), y = mix(a.y, b.y, go), l = Math.hypot(b.x - a.x, b.y - a.y), r = mix(mix(a.r, big, go), b.r, soft(clamp((f - 0.3) / 0.7))) * (potted ? mix(0.35, 1, clamp(p / 0.12)) : 1) * (1 + 0.1 * lift);
  const dx = l ? (b.x - a.x) / l : 1, dy = l ? (b.y - a.y) / l : 0, wide = f ? Math.hypot(Math.cos(turn), 0.085 * Math.sin(turn)) : 1, drop = f ? (1 - f) ** 0.7 * 0.3 + lift * 0.12 : 0.3;
  g.save(); g.translate(x, y); g.scale(r, r); if (drop > 0.004) { g.save(); g.translate(drop * 0.85, drop); oval(g, 0, wide, 1, shade(0.16)); g.restore(); }
  if (f) flip(g, n, turn); else ball(g, n, (1 - go) * Math.min(l / (big * 0.62), Math.PI * 3), dx, dy); g.restore();
}
// `at` is where the ball was and its radius, `slot` the finished object waiting on the page. Never catches a tap. Returns a way to stop early.
export function fly(cv, n, at, slot, ms = 800) {
  const d = Math.min(2, devicePixelRatio || 1), g = cv.getContext('2d'), box = slot.viewBox.baseVal; cv.width = innerWidth * d; cv.height = innerHeight * d; cv.hidden = false; slot.style.visibility = 'hidden'; let live = true;
  const clock = cv.animate([{ opacity: 1 }, { opacity: 1 }], { duration: ms }), stop = () => { if (!live) return; live = false; clock.cancel(); cv.hidden = true; slot.style.visibility = ''; };
  const draw = () => { if (!live) return; const q = slot.getBoundingClientRect(), u = q.width / box.width; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, cv.width, cv.height); paint(g, n, clamp((clock.currentTime || 0) / ms), at, { x: q.left - box.x * u, y: q.top - box.y * u, r: u * EDGE }, at.potted); requestAnimationFrame(draw); };
  clock.onfinish = () => { stop(); settle(slot, n); };
  clock.pause(); requestAnimationFrame(() => { if (!live) return; try { clock.startTime = document.timeline.currentTime; } catch { clock.play(); } draw(); });   // counts from the first frame anyone can see; after that a slow device drops frames, it doesn't run late
  return stop;
}
// What the object does once it has landed: the clock winds back, the bolt tightens, the ribbon drops.
function settle(slot, n) {
  const { after = {}, ms } = BECOMES[n]; for (const [name, [from, to]] of Object.entries(after)) slot.querySelector('.' + name)?.animate([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${to}deg)` }], { duration: ms, easing: 'cubic-bezier(.45,0,.15,1)' });
  slot.querySelector('.back')?.animate([{ transform: 'translateY(90px) scaleY(.1)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
}
