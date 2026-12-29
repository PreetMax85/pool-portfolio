// Round things the balls turn into. Flat, two-tone, lit from the top left like the balls: one crisp shadow crescent, one small highlight.
// Every object is drawn in a box from -100 to 100. fly() turns the potted ball into the coin.
import { PAINT } from './balls.js';
const { 0: CREAM, 1: GOLD, 2: BLUE, 3: RED, 8: INK } = PAINT, TEA = '#c47a3c', FOAM = '#e3a368', TAU = Math.PI * 2, shade = a => `rgba(23,23,27,${a})`, FONT = '"Schibsted Grotesk",Arial,sans-serif';
const disc = (r, f, x = 0, y = 0, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`, ring = (r, w, c, x = 0, y = 0) => disc(r, 'none', x, y, `stroke="${c}" stroke-width="${w}"`), line = (d, w, c, cap = 'round') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
const text = (s, size, x, y, f = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Schibsted Grotesk,Arial,sans-serif" font-weight="800" font-size="${size}" fill="${f}">${s}</text>`;
// The part of a disc that a second, shifted disc doesn't reach. Same light as js/balls.js.
function crescent(r, ox = -0.3, oy = -0.34, k = 1.02) {
  const d = Math.hypot(ox, oy), a = (1 - k * k + d * d) / (2 * d), h = Math.sqrt(1 - a * a), at = s => `${(r * (a * ox - s * h * oy) / d).toFixed(2)} ${(r * (a * oy + s * h * ox) / d).toFixed(2)}`;
  return `M${at(1)}A${r} ${r} 0 ${a > 0 ? 1 : 0} 1 ${at(-1)}A${r * k} ${r * k} 0 ${a > d ? 1 : 0} 0 ${at(1)}Z`;
}
const dark = (r, a = 0.2, x = 0, y = 0) => `<path transform="translate(${x} ${y})" d="${crescent(r)}" fill="${shade(a)}"/>`, glint = (r, x = 0, y = 0) => disc(r * 0.13, '#fff', x - r * 0.47, y - r * 0.52, 'opacity=".85"');

/* ---------- the coin: these numbers are shared by the drawing and the transition ---------- */
const RUPEE = 'M-26 -38H28M-26 -19H28M-26 -38H-9C22 -38 22 0 -9 0H-26L13 40', SHINE = 'M-78 -39A87 87 0 0 1 -51 -70', RIM = 0.34, COIN = 96, FACE = 89.6, LEAN = [-3, -3.4], STAMP = 65, DOTS = Array.from({ length: 40 }, (_, i) => [79 * Math.cos(i * TAU / 40), 79 * Math.sin(i * TAU / 40)]);
const coin = disc(COIN, GOLD) + disc(COIN, shade(RIM)) + `<g transform="translate(${LEAN})">${disc(FACE, GOLD)}${DOTS.map(([x, y]) => disc(2.5, shade(0.3), x.toFixed(1), y.toFixed(1))).join('')}${disc(STAMP + 2, shade(RIM))}${disc(STAMP, CREAM, 1.6, 1.8)}<g transform="translate(1 1)">${line(RUPEE, 10.5, INK, 'butt')}</g>${line(SHINE, 6, '#fff')}</g>`;

const chai = disc(96, RED) + dark(96) + ring(74, 4, shade(0.16)) + line('M36 40L58 62', 18, shade(0.24)) + line('M34 34L58 58', 17, CREAM) + disc(60, shade(0.24), 6, 7) + disc(60, CREAM) + disc(51, TEA)
  + `<path d="${crescent(51, 0.15, 0.17, 0.99)}" fill="${shade(0.26)}"/>` + [[24, 30, 4.4], [33, 21, 3], [15, 37, 2.4], [35, 31, 2]].map(([x, y, r]) => disc(r, FOAM, x, y)).join('') + line('M-22 -14A27 27 0 0 1 -8 -24', 7, '#fff');
// a video's scrubber, two minutes and eight seconds in
const scrub = line('M-92 0H92', 14, shade(0.28)) + line('M-92 0H0', 14, INK) + disc(70, BLUE) + dark(70, 0.24) + disc(7, '#fff', -33, -40, 'opacity=".85"') + text('02:08', 37, 0, 13, CREAM);
const radio = disc(96, INK) + disc(78, CREAM) + `<path d="${crescent(78, 0.1, 0.113, 1)}" fill="${shade(0.2)}"/>` + disc(46, BLUE) + dark(46, 0.24) + glint(46);
const bar = (x, y, w, c = shade(0.24)) => line(`M${x} ${y}H${x + w}`, 11, c);
const note = disc(96, CREAM) + dark(96, 0.14) + bar(-44, -58, 78) + bar(-72, -32, 72) + bar(-74, 34, 118) + bar(-54, 60, 82) + bar(-80, 2, 52) + disc(43, INK, 34, -8) + disc(35, CREAM, 34, -8) + text(1, 54, 33, 11);
const token = disc(96, CREAM) + dark(96, 0.16) + ring(82, 4, INK) + text(9, 104, 0, 27) + [-27, -9, 9, 27].map(x => disc(6.4, INK, x, 53)).join('') + disc(7, '#fff', -47, -44);
// cinema seats from above: a round cushion with its back behind it
const seat = (x, y, on) => `<g transform="translate(${x} ${y})">${line('M-25 8A27 27 0 1 1 25 8', 8, INK)}${disc(20, on ? RED : CREAM, 0, 1)}${dark(20, on ? 0.24 : 0.2, 0, 1)}${on ? disc(2.8, '#fff', -8, -8, 'opacity=".85"') : ''}</g>`;
const seats = [[-34, -56], [34, -56], [-66, 4], [0, 4, 1], [66, 4], [-34, 64], [34, 64]].map(q => seat(...q)).join('');

const medal = `<path d="M-52 -98H-14L20 -20H-18Z" fill="${BLUE}"/><path d="M52 -98H14L-20 -20H18Z" fill="${BLUE}"/><path d="M52 -98H14L-20 -20H18Z" fill="${shade(0.24)}"/>` + disc(60, GOLD, 0, 36) + dark(60, 0.24, 0, 36) + ring(45, 4, shade(0.3), 0, 36) + `<path d="M0 8L8 27L28 28.5L12.5 41L18 61L0 49.5L-18 61L-12.5 41L-28 28.5L-8 27Z" fill="${CREAM}"/>` + disc(6, '#fff', -37, 0, 'opacity=".85"');
const cricket = disc(96, RED) + dark(96, 0.24) + `<g transform="rotate(28)">${[-5, 5].map(x => line(`M${x} -95V95`, 3, CREAM, 'butt')).join('')}${Array.from({ length: 15 }, (_, i) => -84 + i * 12).map(y => line(`M-19 ${y}H-11M11 ${y}H19`, 4.5, CREAM)).join('')}</g>` + glint(96);
const pawn = disc(96, CREAM) + `<path d="M0 -96A96 96 0 0 1 96 0H-96A96 96 0 0 0 0 96Z" fill="${shade(0.78)}"/>` + dark(96, 0.2) + disc(58, shade(0.3), 6, 7) + disc(58, CREAM) + dark(58, 0.24) + ring(43, 4, shade(0.24)) + disc(29, shade(0.24), 4, 5) + disc(29, CREAM) + dark(29, 0.24) + disc(4.5, '#fff', -13, -15);

const OBJECTS = { trace: coin, lecturelens: scrub, formforge: radio, commonplace: note, hexathlon: token, teawindcss: chai, 'stellar-tickets': seats, Education: medal, 'Super selector': cricket, Chess: pawn };
export const object = name => name in OBJECTS ? `<svg class="thing" viewBox="-100 -100 200 200" aria-hidden="true">${OBJECTS[name]}</svg>` : '';

/* ---------- ball to coin ---------- */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, soft = x => x * x * (3 - 2 * x), SPOT = 0.56, DEEP = Math.sqrt(1 - SPOT * SPOT);
const circle = (g, x, y, r, f) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }, oval = (g, x, w, h, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, 0, Math.max(w, 0.001), h, 0, 0, TAU); g.fill(); };
function one(g) { g.save(); g.scale(0.01, 0.01); g.font = `800 90.2px ${FONT}`; g.textAlign = 'center'; const m = g.measureText('1'); g.fillStyle = INK; g.fillText('1', 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); g.restore(); }
function light(g, w, a) { if (a <= 0) return; g.save(); g.scale(w, 1); g.fillStyle = shade(0.2 * a); g.fill(new Path2D(crescent(1))); g.globalAlpha = 0.85 * a; circle(g, -0.47, -0.52, 0.13, '#fff'); g.restore(); }
// A rolling ball, `a` radians before its number faces you. (dx, dy) is the way it is rolling.
function ball(g, a, dx, dy) {
  circle(g, 0, 0, 1, GOLD);
  for (const s of [1, -1]) {
    const up = Math.cos(a) * s, out = -Math.sin(a) * s; g.beginPath();   // the disc's edge, point by point; what goes over the horizon stays on the outline
    for (let i = 0, n = 0; i < 48; i++) { const p = i * TAU / 48, u = SPOT * Math.cos(p), v = SPOT * Math.sin(p), along = out * DEEP + u * up, z = up * DEEP - u * out; let x = along * dx - v * dy, y = along * dy + v * dx; if (z < 0) { const l = Math.hypot(x, y) || 1; x /= l; y /= l; } n++ ? g.lineTo(x, y) : g.moveTo(x, y); }
    if (up < -SPOT) continue; g.fillStyle = CREAM; g.fill(); if (up < 0.12) continue;
    g.save(); g.clip(); g.translate(out * DEEP * dx, out * DEEP * dy); g.transform(1 + (up - 1) * dx * dx, (up - 1) * dx * dy, (up - 1) * dx * dy, 1 + (up - 1) * dy * dy, 0, 0); one(g); g.restore();
  }
  light(g, 1, 1);
}
// Outline of a turned, rounded slab: for every direction, the point of its profile that reaches furthest.
function slab(g, bulge, square, c, s) {
  const prof = Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI / 2; return [Math.cos(a) ** (2 / square), bulge * Math.sin(a) ** (2 / square)]; }); g.beginPath();
  for (let i = 0; i < 96; i++) { const a = i * TAU / 96, x = Math.cos(a), y = Math.sin(a), q = Math.hypot(x * c, y) || 1e-6, side = Math.sign(x) * s, [w, h] = prof.reduce((m, p) => p[0] * q + p[1] * Math.abs(x * s) > m[0] * q + m[1] * Math.abs(x * s) ? p : m); g.lineTo(w * x * c * c / q + h * side, w * y / q); } g.closePath();
}
// The same ball pressed flat while it turns over: number on the way in, rupee on the way out.
function flip(g, turn) {
  const c = Math.cos(turn), s = Math.sin(turn), m = soft(clamp(turn / (Math.PI * 0.44))), bulge = mix(1, 0.085, m), square = 2 + 30 * m * m, face = mix(SPOT, 0.98, m), thick = bulge * (1 - face ** square) ** (1 / square), w = Math.abs(c), near = c >= 0 ? -thick * s : thick * s, rim = shade(RIM * m), wide = Math.hypot(c, bulge * s);
  g.save(); slab(g, bulge, square, c, s); g.fillStyle = GOLD; g.fill(); g.fillStyle = rim; g.fill(); g.clip();
  if (m > 0.6) { g.strokeStyle = shade(0.34 * (m - 0.6) / 0.4); g.lineWidth = 0.014; for (let i = 1; i < 30; i++) { const p = (i / 30 - 0.5) * Math.PI, x = Math.cos(p) * c, y = Math.sin(p); g.beginPath(); g.moveTo(x - thick * s, y); g.lineTo(x + thick * s, y); g.stroke(); } }   // the milled edge
  if (w < 0.05) { g.restore(); return; }
  g.translate(near, 0); g.scale(w, 1); g.translate(LEAN[0] / COIN * m, LEAN[1] / COIN * m); if (m < 1) circle(g, 0, 0, face, rim); circle(g, 0, 0, face * mix(1, FACE / COIN / 0.98, m), GOLD);
  if (c >= 0) { const q = mix(SPOT, STAMP / COIN, m); circle(g, 0, 0, q + 2 / COIN * m, rim); circle(g, 0, 0, q, CREAM); g.scale(mix(1, 1.15, m), mix(1, 1.15, m)); one(g); }
  else { g.scale(1 / COIN, 1 / COIN); for (const [x, y] of DOTS) circle(g, x, y, 2.5, shade(0.3)); circle(g, 0, 0, STAMP + 2, shade(RIM)); circle(g, 1.6, 1.8, STAMP, CREAM); g.strokeStyle = INK; g.lineWidth = 10.5; g.lineJoin = 'round'; g.translate(1, 1); g.stroke(new Path2D(RUPEE)); g.translate(-1, -1); g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.stroke(new Path2D(SHINE)); }
  g.restore(); light(g, wide, 1 - m);
}
// k runs 0 to 1. The first half pops out of the pocket, grows and rolls; the second half turns over and lands.
function paint(g, k, a, b) {
  const p = clamp(k / 0.52), go = 1 - (1 - p) ** 2.4, f = clamp((k - 0.52) / 0.48), turn = Math.PI * (1 - (1 - f) ** 1.7), lift = Math.sin(Math.PI * f), x = mix(a.x, b.x, go), y = mix(a.y, b.y, go), l = Math.hypot(b.x - a.x, b.y - a.y), r = mix(a.r, b.r, go) * mix(0.35, 1, clamp(p / 0.12)) * (1 + 0.1 * lift);
  const dx = l ? (b.x - a.x) / l : 1, dy = l ? (b.y - a.y) / l : 0, wide = f ? Math.hypot(Math.cos(turn), 0.085 * Math.sin(turn)) : 1, drop = f ? (1 - f) ** 0.7 * 0.3 + lift * 0.12 : 0.3;
  g.save(); g.translate(x, y); g.scale(r, r); if (drop > 0.004) { g.save(); g.translate(drop * 0.85, drop); oval(g, 0, wide, 1, shade(0.16)); g.restore(); }
  if (f) flip(g, turn); else ball(g, (1 - go) * Math.min(l / (b.r * 0.62), Math.PI * 3), dx, dy); g.restore();
}
// `at` is the pocket and the ball's radius, `slot` the coin waiting on the page. Never catches a tap. Returns a way to stop early.
export function fly(cv, at, slot, ms = 800) {
  const d = Math.min(2, devicePixelRatio || 1), g = cv.getContext('2d'); cv.width = innerWidth * d; cv.height = innerHeight * d; cv.hidden = false; slot.style.visibility = 'hidden'; let live = true;
  const clock = cv.animate([{ opacity: 1 }, { opacity: 1 }], { duration: ms }), stop = () => { if (!live) return; live = false; clock.cancel(); cv.hidden = true; slot.style.visibility = ''; };
  try { clock.startTime = document.timeline.currentTime; } catch { /* starts on the next frame instead */ }   // a slow device drops frames, it doesn't run late
  const draw = () => { if (!live) return; const q = slot.getBoundingClientRect(); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, cv.width, cv.height); paint(g, clamp((clock.currentTime || 0) / ms), at, { x: q.left + q.width / 2, y: q.top + q.height / 2, r: q.width / 200 * COIN }); requestAnimationFrame(draw); };
  clock.onfinish = stop; draw(); return stop;
}
