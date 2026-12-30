import { Table, R, TICK, trace, assist, pots, turnBalls } from './physics.js';
import { geometry, scatter } from './layout.js'; import { paintTable, drawTable, C } from './draw.js'; import { MOODS, byHour, after } from './mood.js'; import { newGame, begin, track, mark, turn, tally, paintPoster } from './poster.js'; import { PAINT } from './balls.js';
import { me, sections, alsoUsed } from './content.js'; import { hasLive, mount } from './live.js'; import { object, become, fly } from './objects.js'; import { play, wake, sound, roll , onWake } from './audio.js'; import { room } from './room.js'; import { trick } from './trick.js'; import { WebHaptics } from '../vendor/haptics.js';

const $ = id => document.getElementById(id), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const byBall = n => sections.find(s => s.n === n), byId = id => sections.find(s => s.id === id);
let haptics = null; try { haptics = new WebHaptics(); } catch { /* no vibration here */ }
const buzz = ms => { try { Promise.resolve(haptics?.trigger(ms)).catch(() => {}); } catch { /* optional */ } };

let v = null, t = null, phase = 'idle', aim = null, drag = null, fx = [], queue = [], touched = false, awake = 0, demo = 0, scratch = false, keys = 0, page = null, moved = 0, game = null, seen = false, letters = [], fact = 0, beat = 0, land = null;
const side = x => x / v.geo.hx, NOTE = { 1: 0.75, 2: 0.8909, 3: 1, 5: 1.1225, 8: 1.4983 };   // each section has its own soft note
const poke = (ms = 700) => { awake = Math.max(awake, performance.now() + ms); };

/* ---------- table ---------- */
function layout() {
  const w = innerWidth, h = innerHeight, rim = Math.min(w, h) < 520 ? 22 : 34, { ppm, geo } = geometry(w, h, rim);
  if (v && v.w === w && v.h === h) return; const turned = t && t.geo.tall !== geo.tall; v = { w, h, d: Math.min(3, devicePixelRatio || 1), ppm, geo, rim };
  if (!t || (!touched && !set)) { t = new Table(geo, scatter(geo)); game = newGame(geo); }
  else if (turned) { turn(game, geo); for (const b of t.balls) [b.x, b.y] = [b.y / t.geo.hy * t.geo.hx, b.x / t.geo.hx * t.geo.hy]; t.resize(geo); } else t.resize(geo);
  document.body.style.setProperty('--h', h + 'px'); document.body.style.setProperty('--rim', (w / 2 - geo.hx * ppm) + 'px'); document.body.style.setProperty('--rimy', (h / 2 - geo.hy * ppm) + 'px'); document.body.dataset.tall = geo.tall;
  paintTable($('table'), v); letters = [...document.querySelectorAll('h1 span')].map(e => ({ e, r: e.getBoundingClientRect() })); readInk(); if (drag) cancel(); names(); poke(1500); if (set) { ready5 = null; if (!touched) again(); }
}
function rack(balls) { set = balls || null; t = new Table(v.geo, set ? set() : scatter(v.geo)); game = newGame(v.geo); seen = false; phase = 'idle'; queue = []; fx = []; touched = false; demo = performance.now() + 500; say(); names(); press(); poke(); }
// After a cleared table the next rack is the trick: one shot can pot all five. A miss sets it up again. It is worked out while the visitor reads.
let set = null, ready5 = null; const prepare = () => { ready5 = trick(v.geo).then(f => f && { f, geo: v.geo }).catch(() => null); }, again = async () => { if (!ready5) prepare(); const k = won ? null : await Promise.race([ready5, new Promise(r => setTimeout(r, 1500))]); won = false; rack(k?.geo === v.geo ? k.f : null); };
let won = false; const one = () => t.targets.length === 0 && game.shots.length === 1;
const say = text => { const e = $('say'); if (text === undefined) text = t.targets.length === 0 ? '' : set ? 'One shot can clear this' : touched ? 'Drag anywhere to shoot' : beat ? `Your friend took ${beat}. Drag to shoot` : 'Drag anywhere to shoot'; if (e.textContent !== text) { e.textContent = text; if (phase === 'idle' && !drag) queueMicrotask(names); } $('end').hidden = t.targets.length > 0 || phase !== 'idle' || queue.length > 0 || (one() && !seen); };

// Section names sit beside their balls when nothing is happening, on whichever side has room.
function names() {
  document.body.classList.toggle('aiming', !!drag || !!keys); document.body.classList.toggle('playing', phase !== 'idle');   // the page steps back while a shot is on
  const show = phase === 'idle' && !drag, box = $('names'); box.classList.toggle('off', !show || !!set); if (!show) return;
  const X = x => v.w / 2 + x * v.ppm, Y = y => v.h / 2 + y * v.ppm, r = R * v.ppm, m = v.rim + 5, disc = (x, y, q) => [x - q, y - q, x + q, y + q], live = t.balls.filter(b => b.on), balls = live.map(b => disc(X(b.x), Y(b.y), r + 1));
  const over = (p, k) => Math.max(0, Math.min(p[2], k[2]) - Math.max(p[0], k[0])) * Math.max(0, Math.min(p[3], k[3]) - Math.max(p[1], k[1]));
  // A control never sits on a ball: it slides along until its spot is clear. Offsets ignore the slide, so this is stable mid-animation.
  const ends = [...document.querySelectorAll('#end:not([hidden]) button')].map(e => { const q = e.getBoundingClientRect(); return [q.left - 4, q.top - 4, q.right + 4, q.bottom + 4]; }), controls = []; for (const [id, way] of [['cloth', 1], ['index', -1], ['sound', -1], ['say', -1]]) {
    const e = $(id); if (!e.textContent) continue; const k = document.createRange(); k.selectNodeContents(e); const w = k.getBoundingClientRect().width, right = getComputedStyle(e).textAlign === 'right'; let l = 0, q = 0; for (let o = e; o; o = o.offsetParent) { l += o.offsetLeft; q += o.offsetTop; }
    const x0 = right ? l + e.offsetWidth - 12 - w : l + (e.offsetWidth - w) / 2, mid = q + e.offsetHeight / 2; let best = null;
    for (let n = 0; n < 13; n++) { const y = mid + way * n * 17, p = [x0 - 5, y - 12, x0 + w + 5, y + 12], hit = [...balls, ...controls, ...ends, ...ink].reduce((a, k) => a + over(p, k), 0); if (!best || hit < best.hit) best = { hit, p, n }; if (!hit) break; }
    e.style.transform = best.n ? `translateY(${way * best.n * 17}px)` : ''; controls.push(best.p);
  } spots = controls;
  const taken = [...controls, ...balls, ...v.geo.pockets.map(p => disc(X(p.x), Y(p.y), p.r * v.ppm + 2))];
  const path = []; if (!touched) { const h = trace(t, aimAt()), [[x0, y0], [x1, y1]] = h.path, b = h.ball || t.cue; for (let i = 0; i <= 15; i++) { path.push(disc(X(x0 + (x1 - x0) * i / 15), Y(y0 + (y1 - y0) * i / 15), i > 13 ? r : 6)); taken.push(path.at(-1)); if (h.ball && i < 12) taken.push(disc(X(b.x + h.ox * i * 0.03), Y(b.y + h.oy * i * 0.03), 6), disc(X(x1 + h.cx * i * 0.02), Y(y1 + h.cy * i * 0.02), 6)); } }
  // Try 16 directions at growing distances and take the first with nothing in the way. If a ball is truly boxed in, its name goes on a plate in the ball's own colour.
  for (const s of sections) {
    const e = box.querySelector(`[data-n="${s.n}"]`), b = live.find(b => b.n === s.n); e.hidden = !b; if (!b) continue; const w = e.offsetWidth, h = e.offsetHeight, x = X(b.x), y = Y(b.y); let best = null;
    for (const gap of [4, 9, 15, 22, 30, 42, 58]) for (const [dx, dy, pref] of SIDES) {
      const k = r + gap, px = x + dx * (w / 2 + k * (Math.abs(dx) > 0.9 ? 1 : 0.72)) - w / 2, py = y + dy * (h / 2 + k * (Math.abs(dy) > 0.9 ? 0.86 : 0.72)) - h / 2, p = [px, py, px + w, py + h];
      const out = Math.max(0, m - p[0], m - p[1], p[2] - v.w + m, p[3] - v.h + m), wide = [p[0] - 4, p[1] - 2, p[2] + 4, p[3] + 2], hard = taken.reduce((n, q) => n + over(wide, q), 0), hit = hard + ink.reduce((n, q) => n + over(p, q), 0), cx = px + w / 2, cy = py + h / 2, own = Math.hypot(cx - x, cy - y), lost = live.some(c => c !== b && Math.hypot(cx - X(c.x), cy - Y(c.y)) < own) ? 14 : 0;   // closer to someone else's ball
      const cost = out * 1e5 + hard * 400 + hit * 10 + lost + pref + gap; if (!best || cost < best.cost) best = { cost, p, hit };
    }
    e.classList.toggle('plate', best.hit > 0); e.style.setProperty('--c', PAINT[s.n]); e.style.setProperty('--t', s.n === 1 || s.n === 5 ? '#17171b' : '#fff7e6'); e.style.transform = `translate(${best.p[0].toFixed(1)}px,${best.p[1].toFixed(1)}px)`; taken.push(best.p);
  }
  if (!touched && !set) clearSpot([...controls, ...ink, ...[...box.children].map(e => { const m = new DOMMatrix(e.style.transform); return [m.e, m.f, m.e + e.offsetWidth, m.f + e.offsetHeight]; })], path);
}
const SIDES = Array.from({ length: 16 }, (_, i) => { const a = Math.PI / 2 - i * Math.PI / 8, x = Math.cos(a), y = Math.sin(a), k = Math.max(Math.abs(x), Math.abs(y)); return [x / k, y / k, [0, 3, 4, 3, 1, 3, 4, 3, 2, 3, 4, 3, 1, 3, 4, 3][i]]; });
// Where the printed name really has ink: one box per letter, not one box around everything, so names can use the gaps.
let ink = [], spots = []; function readInk() {
  const g = document.createElement('canvas').getContext('2d'), h = document.querySelector('h1'), cs = getComputedStyle(h); g.font = `800 ${cs.fontSize} "Schibsted Grotesk", Arial, sans-serif`; ink = [];
  for (const { e, r } of letters) { const k = g.measureText(e.textContent), base = r.top + (r.height - k.fontBoundingBoxAscent - k.fontBoundingBoxDescent) / 2 + k.fontBoundingBoxAscent; ink.push([r.left - k.actualBoundingBoxLeft - 3, base - k.actualBoundingBoxAscent - 3, r.left + k.actualBoundingBoxRight + 3, base + k.actualBoundingBoxDescent + 3]); }
  const p = document.createRange(); p.selectNodeContents(document.querySelector('#name p')); for (const q of p.getClientRects()) if (q.width) ink.push([q.left - 3, q.top, q.right + 3, q.bottom]);
}
const aimAt = () => { const b = t.targets.sort((a, b) => a.n - b.n)[0] || { x: 0, y: 0 }; const p = !touched && pots(t).find(p => p.b === b); return p ? p.angle : Math.atan2(b.y - t.cue.y, b.x - t.cue.x); };

/* ---------- one control for thumb and mouse: drag anywhere, let go ---------- */
const FULL = () => Math.max(120, Math.min(210, Math.min(v.w, v.h) * 0.36)), DEAD = 22, coarse = matchMedia('(pointer:coarse)').matches;
const stage = $('stage'), ready = () => phase === 'idle' && !page && !queue.length && t.targets.length > 0;
// What a tap at this point would open: the nearest ball or name. Balls are only 20px wide on a phone, so a finger gets a wider target. The cue ball counts too, and opens nothing.
function under(x, y, touch) {
  const r = R * v.ppm, near = t.balls.filter(b => b.on).map(b => ({ b, d: Math.hypot(v.w / 2 + b.x * v.ppm - x, v.h / 2 + b.y * v.ppm - y) - r, reach: touch ? Math.max(4, 22 - r) : 2 }));
  if (!set) for (const e of $('names').children) { const b = t.targets.find(b => b.n === +e.dataset.n), q = e.getBoundingClientRect(); if (b) near.push({ b, d: Math.hypot(Math.max(q.left - x, 0, x - q.right), Math.max(q.top - y, 0, y - q.bottom)), reach: touch ? 10 : 2 }); }
  const hit = near.filter(k => k.d <= k.reach).sort((a, b) => a.d - b.d)[0]; return hit?.b.n ? hit.b : null;
}
// A tap reads the section; the ball stays and no shot is counted. The second half of a double-click lands on the page, so pointer clicks there wait half a second. Keyboard clicks have no detail and always work.
let settle = 0; const read = b => { settle = performance.now() + 500; open(byBall(b.n), [v.w / 2 + b.x * v.ppm, v.h / 2 + b.y * v.ppm], !calm, false, 'tapped'); };
for (const k of ['mousedown', 'click']) $('page').addEventListener(k, e => { if (e.detail && performance.now() < settle) { e.preventDefault(); e.stopPropagation(); } }, true);
// A control is bigger than its word. Where that spare edge covers a ball or a name, the ball or name wins.
$('home').addEventListener('click', e => {
  if (!e.detail || !e.target.closest('#cloth,#index,#sound') || !ready() || queue.length || spots.some(k => e.clientX > k[0] && e.clientX < k[2] && e.clientY > k[1] && e.clientY < k[3])) return;
  const b = under(e.clientX, e.clientY, false); if (b) { e.preventDefault(); e.stopPropagation(); wake(); cancel(); read(b); }
}, true);
stage.addEventListener('pointerdown', e => {
  wake(); if (drag) { cancel(); return; } if (e.button || !ready()) return; drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch', log: [], full: false, far: false, tap: queue.length ? null : under(e.clientX, e.clientY, e.pointerType === 'touch') }; aim = null; stage.style.cursor = ''; try { stage.setPointerCapture(e.pointerId); } catch { /* synthetic event */ } names(); poke();
});
stage.addEventListener('pointermove', e => {
  if (!drag && e.pointerType === 'mouse') stage.style.cursor = ready() && under(e.clientX, e.clientY, false) ? 'pointer' : '';
  if (!drag || e.pointerId !== drag.id) return; const all = e.getCoalescedEvents?.() || []; for (const p of all.length ? all : [e]) { drag.x = p.clientX; drag.y = p.clientY; }
  const dx = drag.x0 - drag.x, dy = drag.y0 - drag.y, l = Math.hypot(dx, dy); if (l < DEAD) { aim = null; drag.full = false; drag.log.length = 0; if (drag.far || !drag.tap) say('Let go here to cancel'); poke(); return; }
  drag.far = true; const pull = Math.min(1, (l - DEAD) / FULL()), raw = Math.atan2(dy, dx), angle = set ? raw : assist(t, raw); if (!aim) say(''); aim = { angle, pull }; drag.log.push({ at: performance.now(), angle, pull }); if (drag.log.length > 40) drag.log.shift();
  if (pull >= 1 && !drag.full) { drag.full = true; buzz(18); } else if (pull < 0.97) drag.full = false; poke();
});
stage.addEventListener('pointerup', e => {
  if (!drag || e.pointerId !== drag.id) return; wake(); const log = drag.log, now = performance.now(), last = aim, b = !drag.far && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < DEAD && ready() ? drag.tap : null; drag = null;
  if (!last) { cancel(); if (b) read(b); return; }
  // A thumb rolls as it lifts. Use the aim from just before that, unless the pull changed on purpose.
  const steady = [...log].reverse().find(p => now - p.at > 45) || last, use = Math.abs(steady.pull - last.pull) < 0.12 ? steady : last; strike(use.angle, use.pull);
});
stage.addEventListener('touchend', e => { if (page) e.preventDefault(); }, { passive: false });   // or the same tap would also click whatever the page put under the finger
stage.addEventListener('pointercancel', () => cancel()); stage.addEventListener('contextmenu', e => { e.preventDefault(); cancel(); });
function cancel() { drag = null; aim = null; keys = 0; say(); names(); poke(); }
function strike(angle, pull) { if (!ready()) return; touched = true; keys = 0; aim = { angle, pull, at: performance.now() }; phase = 'strike'; say(''); names(); poke(); }
stage.addEventListener('keydown', e => {
  if (!ready()) return; if (!keys) { aim = { angle: aimAt(), pull: 0.5 }; keys = 1; names(); } const f = e.shiftKey ? 0.004 : 0.03;
  if (e.key === 'ArrowLeft') aim.angle -= f; else if (e.key === 'ArrowRight') aim.angle += f; else if (e.key === 'ArrowUp') aim.pull = Math.min(1, aim.pull + 0.05); else if (e.key === 'ArrowDown') aim.pull = Math.max(0.05, aim.pull - 0.05); else if (e.key === ' ' || e.key === 'Enter') strike(aim.angle, aim.pull); else if (e.key === 'Escape') cancel(); else { return; } e.preventDefault(); poke();
});
stage.addEventListener('blur', () => { if (keys && phase === 'idle') cancel(); });

/* ---------- loop ---------- */
let prev = 0, acc = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (now - prev) / 1000); prev = now; if (document.hidden) return;
  if (phase === 'strike' && now - aim.at > (calm ? 0 : 75)) { play('cue', aim.pull, side(t.cue.x)); buzz(8 + aim.pull * 14); begin(game, t); t.shoot(aim.angle, aim.pull); phase = 'roll'; aim = null; scratch = false; acc = 0; }
  if (phase === 'roll') {
    acc += dt * (t.time > 5 ? 2 : 1); while (acc >= TICK) { t.step(); track(game, t); acc -= TICK; }
    for (const e of t.events) { mark(game, e); if (e.t === 'rail' && e.v > 0.25) light(e); if (e.t === 'pot') pot(e); else if (!page && !queue.length) play(e.t, e.v, side(e.x)); if (e.t === 'hit' && e.v > 1.6 && now - moved > 90) { moved = now; buzz(6); } } t.events.length = 0; roll(t.balls.reduce((n, b) => n + (b.on ? Math.hypot(b.vx, b.vy) : 0), 0)); poke(); if (!t.moving()) rest(); press();
  }
  for (const b of t.balls) if (!b.on && b.sink > 0) { b.sink = Math.max(0, b.sink - dt * 4.5); b.x += (b.p.x - b.x) * Math.min(1, dt * 16); b.y += (b.p.y - b.y) * Math.min(1, dt * 16); poke(); }
  turnBalls(t, phase === 'roll' && t.time > 5 ? dt * 2 : dt, phase !== 'roll'); for (const f of fx) f.k += dt / 0.5; fx = fx.filter(f => f.k < 1);
  const hint = phase === 'idle' && !touched && !drag && !keys && !page && !set; if (now > awake && !hint) return; if (page && page.full) return;
  drawTable($('balls'), v, t, { aim: look(now, hint), fx, grip: gripNow(now, dt, hint) });
}
function reach(a, pull) {                                   // room behind the cue ball before the nearest control
  const x = v.w / 2 + t.cue.x * v.ppm, y = v.h / 2 + t.cue.y * v.ppm, r = R * v.ppm; let d = Math.max(v.w, v.h) * 0.62; for (let q = r * 6; q < d; q += 4) { const px = x - Math.cos(a) * q, py = y - Math.sin(a) * q; if (spots.some(k => px > k[0] - 8 && px < k[2] + 8 && py > k[1] - 8 && py < k[3] + 8)) { d = q; break; } } return Math.max(r * 3, d - r * (6 + pull * 3.2));
}
function look(now, hint) {                                  // what the aiming overlay shows this frame
  if (!t.cue.on || !t.targets.length) return null;
  if (phase === 'strike') { return { ...trace(t, aim.angle), angle: aim.angle, pull: aim.pull, stick: 1, lunge: true }; }
  if (phase !== 'idle') return null;
  if (drag) { if (!aim) return null; const flow = (now / 420) % 1; return { ...trace(t, aim.angle), ...aim, flow: calm ? 0 : flow, stick: 1 }; }
  if (keys) return { ...trace(t, aim.angle), ...aim, stick: 1 };
  if (hint) {                                               // looped demonstration of the exact gesture
    const a = aimAt(), k = calm ? 0.6 : Math.max(0, (now - demo) / 3400) % 1, e = x => x * x * (3 - 2 * x), pull = 0.72 * (k < 0.12 ? 0 : k < 0.55 ? e((k - 0.12) / 0.43) : k < 0.8 ? 1 : 1 - e((k - 0.8) / 0.2)), al = k < 0.12 ? k / 0.12 : k > 0.8 ? 1 - (k - 0.8) / 0.2 : 1;
    show = { a, pull, al }; return { ...trace(t, a), angle: a, pull, stick: 1, fade: reach(a, pull) };
  }
  return null;
}
// Where the demo's drag starts: as near as possible to a good spot, and never over a word, a ball, the cue or the aiming line at any point of the pull.
let clear = [0, 0]; function clearSpot(words, line) {
  const a = aimAt(), l = 0.72 * FULL() * 0.72, size = coarse ? 30 : 20, r = R * v.ppm, dx = Math.cos(a), dy = Math.sin(a), X = x => v.w / 2 + x * v.ppm, Y = y => v.h / 2 + y * v.ppm, cx = X(t.cue.x), cy = Y(t.cue.y);
  const home = [X((v.geo.tall ? 0.7 : -0.02) * v.geo.hx), Y((v.geo.tall ? 0.44 : 0.5) * v.geo.hy)], box = (p, x, y) => Math.hypot(Math.max(p[0] - x, 0, x - p[2]), Math.max(p[1] - y, 0, y - p[3]));
  const things = [...words, ...line, ...t.balls.filter(b => b.on).map(b => [X(b.x) - r, Y(b.y) - r, X(b.x) + r, Y(b.y) + r]), [cx - r * 2.2, cy - r * 2.2, cx + r * 2.2, cy + r * 2.2]]; for (let q = r * 2; q < Math.min(reach(a, 0.72) + r * 6, l + r * 14); q += r) things.push([cx - dx * q - 4, cy - dy * q - 4, cx - dx * q + 4, cy - dy * q + 4]);
  const spots = []; for (let y = v.rim + 24; y < v.h - v.rim - 24; y += 8) for (let x = v.rim + 24; x < v.w - v.rim - 24; x += 8) spots.push([Math.hypot(x - home[0], y - home[1]), x, y]); spots.sort((a, b) => a[0] - b[0]);
  let best = null; for (const [, x, y] of spots) {
    const ex = x - dx * l, ey = y - dy * l; let hit = Math.max(0, v.rim + size - ex, ex - v.w + v.rim + size, v.rim + size - ey, ey - v.h + v.rim + size);
    for (let i = 0; i <= 5; i++) { const px = x - dx * l * i / 5, py = y - dy * l * i / 5, need = (i ? size : 24) + 5; for (const p of things) hit += Math.max(0, need - box(p, px, py)); }
    if (!best || hit < best.hit) best = { hit, x, y }; if (!hit) break;
  } clear = [best.x, best.y];
}
// The marker under the thumb (drawn by grip() in draw.js), for a real drag and for the demo. The middle of the band is a weight on a spring.
let band = null, show = null; function gripNow(now, dt, hint) {
  if (hint && show) { const { a, pull, al } = show, l = pull * FULL() * 0.72; const [x0, y0] = clear, x = x0 - Math.cos(a) * l, y = y0 - Math.sin(a) * l; return { x0, y0, x, y, cx: (x + x0) / 2, cy: (y + y0) / 2, pull, al: al * 0.9, age: 1, spin: calm ? 0 : now / 1600, size: coarse ? 30 : 20, calm }; }
  if (drag && (drag.far || !drag.tap) && band?.of !== drag) band = { of: drag, x0: drag.x0, y0: drag.y0, cx: drag.x, cy: drag.y, vx: 0, vy: 0, age: calm ? 1 : 0, spin: 0, al: 1, pull: 0, size: drag.touch ? 30 : 20, calm };
  const h = band; if (!h) return null; const s = Math.min(0.03, dt); h.age += dt; poke();
  if (h.of === drag) { h.x = drag.x; h.y = drag.y; h.pull = aim?.pull || 0; h.spin += calm ? 0 : s * (0.6 + h.pull * 4); }
  else { if (h.out === undefined) { h.out = 0; h.shot = phase !== 'idle'; } h.out += calm ? 1 : dt / (h.shot ? 0.34 : 0.2); if (h.out >= 1) { band = null; return null; } }
  const mx = (h.x + h.x0) / 2, my = (h.y + h.y0) / 2; if (calm) { h.cx = mx; h.cy = my; } else { h.vx += ((mx - h.cx) * 620 - h.vx * 15) * s; h.vy += ((my - h.cy) * 620 - h.vy * 15) * s; h.cx += h.vx * s; h.cy += h.vy * s; }
  return h;
}
function pot(e) {
  play('pot', 1, side(e.x)); buzz(e.b.n ? [30, 40, 30] : 12); fx.push({ x: e.x, y: e.y, r: 0.16, k: 0, c: PAINT[e.b.n] }); if (!e.b.n) { scratch = true; return; } music?.duck(2.2); if (t.targets.length === 0) prepare(); if (set && !one()) return;
  queue.push({ s: byBall(e.b.n), at: [v.w / 2 + e.x * v.ppm, v.h / 2 + e.y * v.ppm], ball: 'potted' }); if (!page) { if (queue.length === 1) first = performance.now(); due(750); }
}
const FACTS = ['Cue chalk has no chalk in it.', 'Old celluloid balls could explode.', 'Cloth is green to look like grass.', 'The tip touches for 1/1000 of a second.'];
// The name gives way under a ball: letters go light and faint while it is there, then recover. Nothing moves. The white ball would vanish on them otherwise.
function press() { for (const { e, r } of letters) { const over = t.balls.some(b => { if (!b.on) return false; const x = v.w / 2 + b.x * v.ppm, y = v.h / 2 + b.y * v.ppm, q = R * v.ppm * 1.4; return x > r.left - q && x < r.right + q && y > r.top - q && y < r.bottom + q; }); e.classList.toggle('lit', over); } }
function light(e) { const x = v.w / 2 + e.x * v.ppm, y = v.h / 2 + e.y * v.ppm; fx.push({ k: 0, sight: v.sights.reduce((a, s) => Math.hypot(s[0] - x, s[1] - y) < Math.hypot(a[0] - x, a[1] - y) ? s : a) }); }   // the nearest diamond answers
// Nothing left to pot, but the cue ball is still rolling: play the rest of the shot out at once, so the poster is complete.
function finish() { if (phase !== 'roll') return; for (let n = 0; n < 60000 && t.moving(); n++) { t.step(); track(game, t); } for (const e of t.events) { mark(game, e); if (e.t === 'pot' && !e.b.n) scratch = true; } t.events.length = 0; rest(); }
function rest() {
  phase = 'idle'; roll(0); if (set && t.targets.length) { const n = 5 - t.targets.length, mine = t; if (scratch) t.spotCue(0, t.geo.hy * 0.3); say(`${n} of 5. Again`); setTimeout(() => { if (t === mine && !page) rack(set); }, 1600); poke(1800); return; } if (scratch) { t.spotCue(0, t.geo.hy * 0.3); if (!page && t.targets.length) say('Scratch. ' + FACTS[fact++ % FACTS.length]); else say(); setTimeout(() => { if (phase === 'idle' && !drag) say(); }, 4200); } else say(); names(); press(); poke(1800);
}

/* ---------- pages: the potted ball floods the screen with its colour ---------- */
// Let the drop be seen and heard before its page comes, and give other balls still on the move their chance to drop too.
let timer = 0, first = 0; const due = ms => { clearTimeout(timer); timer = setTimeout(() => { if (page) return; if (phase === 'roll' && performance.now() - first < 3200 && t.targets.some(b => Math.hypot(b.vx, b.vy) > 0.35)) due(200); else next(); }, ms); };
// Several balls in one shot: their pages come one after another, in the order they dropped. All five in one shot: straight to the prize.
const next = () => { if (one()) { queue = []; finish(); won = true; black = true; try { localStorage.setItem('pool.black', '1'); } catch { /* private mode */ } picked = true; setMood('black'); open(GAME); return; } const q = queue.shift(); if (q) open(q.s, q.at, !calm, false, q.ball); };
const link = ([a, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(a)}</a>`;
const body = b => `${b.role ? `<p class="when">${esc(b.role)}. ${esc(b.when || '')}</p>` : ''}<ul>${b.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>${b.stack.length ? `<p class="stack">${b.stack.map(esc).join(', ')}</p>` : ''}${b.links.length ? `<p class="links">${b.links.map(link).join('')}</p>` : ''}`;
const some = (n, one, many) => `${n} ${n === 1 ? one : many}`, subject = () => { const q = tally(game); return touched && q.n ? '?subject=' + encodeURIComponent(`Your table: ${some(q.n, 'shot', 'shots')}, ${some(q.miss, 'miss', 'misses')}`) : ''; };   // only for someone who has played
const asks = (b, i) => { const [first, ...rest] = b.answer.split(/(?<=\.) /); return `<div class="qa"><p class="who"><b>${esc(b.name)}</b> <span>${esc(b.line)}</span></p><h4 class="ask" id="q${i}">${esc(b.question)}</h4><button class="tell" aria-expanded="false" aria-controls="a${i}" aria-describedby="q${i}">Answer</button><div class="a" id="a${i}"><div><p class="first">${esc(first)}</p>${rest.length ? `<p class="rest">${esc(rest.join(' '))}</p>` : ''}</div></div></div>`; };
// Where a skill was used: only what the `stack` lists and `alsoUsed` in content.js say.
const usedBy = skill => { const k = skill.replace(/ \(.*/, '').toLowerCase(), at = sections.flatMap(s => s.items || []).filter(b => b.stack.some(x => x.toLowerCase() === k) || alsoUsed[skill]?.includes(b.name)).map(b => b.name); return at.length ? `<small>${at.map(esc).join(', ')}</small>` : ''; };
function html(s) {
  if (s.poster) { const q = tally(game), top = self === self.top, files = !!(navigator.canShare && top); return `<h2 id="pt" tabindex="-1">${one() ? 'One shot' : 'Your game'}</h2><p class="intro">${one() ? 'All five balls. You have unlocked the black cloth: it now comes round when you tap the cloth’s name. ' : ''}Drawn the way a coach would. Numbers are where you shot from. Dots are cushions.</p><img id="sheet" alt="Poster of your game: ${q.n} shots, ${q.miss} without a pot, ${q.rails} cushions."><p class="links">${files ? '<button data-share>Share</button>' : ''}${top ? '<a data-save download="my-game.png">Save</a>' : ''}<button data-rack>Rack again</button></p><p class="tip">${top ? '' : 'Press and hold the poster, or right-click it, to save.'}</p>`; }
  if (s.index) return `<h2 id="pt" tabindex="-1" class="small">Everything on the table</h2><nav class="big">${sections.map(q => `<a href="#${q.id}" style="--c:${PAINT[q.n]}"><i></i><b>${esc(q.name)}</b><small>${esc(q.note)}</small></a>`).join('')}</nav><p class="links">${me.links.filter(([, u]) => !u.includes('//preetjain.com')).map(link).join('')}<button data-rack>Try the trick shot</button></p>`;
  if (s.fold) return `<h2 id="pt" tabindex="-1" class="small">${esc(s.title)}</h2><div class="things">${s.items.map((b, i) => `<h3><button data-open="${i}" aria-expanded="false" aria-controls="made${i}">${object(b.name)}<b>${esc(b.name)}</b>${b.kind === 'Hackathon winner' ? `<small>${esc(b.kind)}</small>` : ''}<span>${esc(b.line)}</span></button></h3><section id="made${i}" aria-label="${esc(b.name)}" hidden>${asks(b, i)}${hasLive(b.name) ? `<figure data-live="${esc(b.name)}"></figure>` : ''}<details><summary>How it works</summary>${body(b)}</details></section>`).join('')}</div>`;
  const small = s.items ? ' class="small"' : '', head = `<h2 id="pt" tabindex="-1"${small}>${esc(s.title)}</h2>`, [me1, me2] = me.email.split('@');
  return `${head}${s.intro && !s.items ? `<p class="intro">${esc(s.intro)}</p>` : ''}
    ${s.contact ? `<p class="mail"><a href="mailto:${esc(me.email)}${subject()}" aria-label="${esc(me.email)}">${esc(me1)}<i><u>@</u>${become(s.n)}</i>${esc(me2)}</a></p><p class="links"><button data-copy>Copy email</button>${me.links.map(link).join('')}</p>` : ''}
    ${s.groups ? `<dl>${s.groups.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${b.split(/, (?![^(]*\))/).map(x => `<span>${esc(x)}${usedBy(x)}</span>`).join('')}</dd></div>`).join('')}</dl>` : ''}
    ${s.items ? s.items.map((b, i) => `<article><div>${object(b.name)}<h3>${esc(b.name)}</h3><p>${esc(b.line)}</p></div><div>${body(b)}</div></article>${s.intro && !i ? `<p class="intro bio">${esc(s.intro)}</p>` : ''}`).join('') : ''}`;
}
const GAME = { poster: true, id: 'game', n: 'game' }, INDEX = { index: true, id: 'index', n: 0 };
// `read` marks a visit that began at the Index: its sections lead on to each other and never to the table.
const onward = () => page?.read && !page.s.index ? sections[sections.indexOf(page.s) + 1] || INDEX : null;
function open(s, at = [v.w / 2, v.h / 2], animate = !calm, read = !!s.index, ball = null) { music?.behind(true);
  land?.(); const p = $('page'), was = page; page = { s, at, read }; const on = onward(); p.dataset.n = s.n; $('page-in').innerHTML = html(s); mount($('page-in')); if (s.poster) poster(); $('back').textContent = on ? on.index ? 'Back to the Index' : `Next: ${on.name}` : queue.length ? `Next: ${queue[0].s.name}` : finale() ? 'See your game' : 'Back to the table'; p.hidden = false; p.scrollTop = 0; $('home').inert = true;
  const r = Math.hypot(Math.max(at[0], v.w - at[0]), Math.max(at[1], v.h - at[1])), done = () => { if (page?.s === s) page.full = true; }; hash('#' + s.id); $('pt').focus({ preventScroll: true }); if (!was) names();
  const pace = ball === 'potted' ? 800 : 700; $('x').setAttribute('aria-label', queue.length ? `Close, then open ${queue[0].s.name}` : 'Close and go back to the table'); if (calm && !was) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' }); if (calm && ball) { play('flood', 0.7); if (s.n) setTimeout(() => { if (page?.s === s) play('note', NOTE[s.n]); }, 500); }   // less motion still means a fade, the pause and the sounds
  if (animate) { p.animate([{ clipPath: `circle(${R * v.ppm}px at ${at[0]}px ${at[1]}px)` }, { clipPath: `circle(${r + 10}px at ${at[0]}px ${at[1]}px)` }], { duration: pace, easing: 'cubic-bezier(.6,0,.25,1)' }).onfinish = done; const slot = ball && document.querySelector('[data-land]'); play('flood', 0.7); if (s.n) setTimeout(() => { if (page?.s === s) play('note', NOTE[s.n]); }, slot ? pace + 110 : pace * 0.8); if (slot) land = fly($('fly'), s.n, { x: at[0], y: at[1], r: R * v.ppm, potted: ball === 'potted' }, slot, pace + 150); } else done();
}
// Where the × would sit on the text, a plain strip slides in behind it as soon as the page scrolls.
const strip = () => parseFloat(getComputedStyle($('page')).getPropertyValue('--strip')) || 0;
$('page').addEventListener('scroll', () => $('page').classList.toggle('down', $('page').scrollTop > 3), { passive: true });
// One project open at a time. On wide screens all seven line up as a shelf with the panel right below; elsewhere it opens under its own row.
function unfold(b) {
  const p = $('page'), box = b.closest('.things'), on = b.getAttribute('aria-expanded') !== 'true', shelf = innerWidth > 1000, things = [...box.querySelectorAll('.thing')], was = things.map(e => e.getBoundingClientRect()), top = b.getBoundingClientRect().top;
  for (const e of box.querySelectorAll('[data-open]')) { const me = on && e === b; e.setAttribute('aria-expanded', me); $(e.getAttribute('aria-controls')).hidden = !me; } box.classList.toggle('shelf', on);
  if (shelf) { p.scrollTop = 0; if (!calm) things.forEach((e, i) => { const a = was[i], q = e.getBoundingClientRect(); e.animate([{ transformOrigin: '0 0', transform: `translate(${a.left - q.left}px,${a.top - q.top}px) scale(${a.width / q.width})` }, { transformOrigin: '0 0', transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,.9,.3,1)' }); }); return; }
  p.scrollTop += b.getBoundingClientRect().top - top; if (!on) return;
  // Scroll only as far as it must: the object stays in view, below the × strip, with its panel under it.
  const end = $(b.getAttribute('aria-controls')).getBoundingClientRect().bottom, y = b.getBoundingClientRect().top - strip() - 8, by = Math.min(Math.max(end - v.h + 20, Math.min(0, y)), y); if (Math.abs(by) > 1) p.scrollBy({ top: by, behavior: calm ? 'auto' : 'smooth' });
}
// The question goes light and the answer arrives heavy. Lines break where the heavy weight breaks them and stay there, so no word jumps.
function hold(e) {
  const text = e.textContent.trim(); e.style.cssText = 'transition:none;font-weight:800'; e.textContent = text; const n = e.firstChild, lines = []; let top = null;
  for (const m of text.matchAll(/\S+/g)) { const k = document.createRange(); k.setStart(n, m.index); k.setEnd(n, m.index + m[0].length); const y = k.getClientRects()[0].top; if (top === null || Math.abs(y - top) > 4) { lines.push([]); top = y; } lines.at(-1).push(m[0]); }
  e.innerHTML = lines.map(l => `<span>${esc(l.join(' '))} </span>`).join(''); e.dataset.held = innerWidth; e.style.fontWeight = ''; e.offsetWidth; e.style.cssText = '';
}
const loosen = () => { for (const e of document.querySelectorAll('[data-held]')) if (+e.dataset.held !== innerWidth) { e.textContent = e.textContent.trim(); delete e.dataset.held; } };
function tell(b) {
  const q = b.closest('.qa'), on = !q.classList.contains('told'), h = q.querySelector('.ask'), a = q.querySelector('.a'); hold(h); hold(a.querySelector('.first')); q.offsetWidth; q.classList.toggle('told', on); b.setAttribute('aria-expanded', on); b.textContent = on ? 'Hide answer' : 'Answer'; if (!on) return;
  const k = b.getBoundingClientRect(), over = k.bottom + a.firstElementChild.scrollHeight + 24 - v.h; if (over > 0) $('page').scrollBy({ top: Math.min(over, h.getBoundingClientRect().top - strip() - 12), behavior: calm ? 'auto' : 'smooth' });
}
const finale = () => !seen && t.targets.length === 0;
function poster() {
  seen = true; const cv = document.createElement('canvas'), site = self === self.top && /\./.test(location.hostname) ? location.host : ''; paintPoster(cv, game, { mood: MOODS[mood], when: new Date(), host: site }); const u = cv.toDataURL('image/png'); $('sheet').src = u; const a = document.querySelector('[data-save]'); if (a) a.href = u; page.cv = cv;
}
async function share(b) {
  const n = tally(game).n, text = `I cleared Preet Jain's pool table in ${some(n, 'shot', 'shots')}. Your turn.`, url = location.href.split('#')[0] + '#beat-' + n;
  try { const blob = await new Promise(r => page.cv.toBlob(r)), files = [new File([blob], 'my-game.png', { type: 'image/png' })]; await navigator.share(navigator.canShare({ files }) ? { files, text: `${text} ${url}` } : { text, url }); } catch (e) { if (e.name !== 'AbortError') b.textContent = 'Press and hold the poster to save'; }
}
function close(force) {
  if (!page) return; land?.(); if (queue.length && !force) { next(); return; } if (finale() && !force) { finish(); open(GAME); return; } const p = $('page'), at = page.at, r = Math.hypot(v.w, v.h); queue = []; page = null; music?.behind(false); play('flood', 0.6); hash(''); $('home').inert = false; poke(1500); say(); names();
  const end = () => { if (!page) { p.hidden = true; stage.focus({ preventScroll: true }); } }; if (calm) { p.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).onfinish = e => { end(); e.target.cancel(); }; return; }
  p.animate([{ clipPath: `circle(${r}px at ${at[0]}px ${at[1]}px)` }, { clipPath: `circle(0px at ${at[0]}px ${at[1]}px)` }], { duration: 420, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' }).onfinish = e => { end(); e.target.cancel(); };
}
// Every page opened adds one step to the browser's history. Closing goes back over all of them, so the next Back leaves the site.
let own = '', leaving = false, held = null; const deep = () => { try { return history.state?.deep || 0; } catch { return 0; } }, plain = () => { try { history.replaceState(null, '', location.pathname + location.search); } catch { /* sandboxed */ } };
const hash = h => {
  own = h; if (leaving) { held = h; return; } if (location.hash === h) return;
  if (!h) { const n = deep(); if (n) { leaving = true; history.go(-n); } else plain(); return; }
  try { history.pushState({ deep: deep() + 1 }, '', h); } catch { try { location.hash = h; } catch { /* sandboxed */ } }
};
addEventListener('popstate', () => { if (!leaving) return; leaving = false; plain(); const h = held; held = null; if (h) hash(h); });
function route(animate) { const id = location.hash.slice(1), dare = id.match(/^beat-(\d{1,3})$/); if (dare) { beat = +dare[1]; own = location.hash; say(); return; } if (location.hash === own) return; own = location.hash; const s = id === 'index' ? INDEX : byId(id); if (s) { queue = []; open(s, undefined, animate, !!s.index || !!page?.read); } else if (page) { const left = queue; close(true); if (left.length) { queue = left; due(600); } } }

const middle = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
$('back').addEventListener('click', e => { const on = onward(); if (on) open(on, middle(e.currentTarget), !calm, true); else close(); }); $('x').addEventListener('click', () => close(!queue.length));
$('index').addEventListener('click', e => { e.preventDefault(); wake(); if (drag) cancel(); open(INDEX, middle(e.currentTarget)); });
$('page-in').addEventListener('click', async e => {
  const a = e.target.closest('.big a'), c = e.target.closest('[data-copy]'); if (a) { e.preventDefault(); open(byId(a.hash.slice(1)), middle(a.querySelector('i')), !calm, true); }
  const o = e.target.closest('[data-open]'); if (o) unfold(o); const tl = e.target.closest('.tell'); if (tl) tell(tl); if (e.target.closest('[data-rack]')) { close(true); again(); } const sh = e.target.closest('[data-share]'); if (sh) share(sh);
  if (c) { try { await navigator.clipboard.writeText(me.email); c.textContent = 'Copied'; } catch { c.textContent = 'Press and hold the address to copy'; } }
});
$('again').addEventListener('click', again); $('game').addEventListener('click', () => open(GAME)); addEventListener('keydown', e => { if (e.key === 'Escape' && page) close(!queue.length); });
const setSound = on => { sound.on = on; $('sound').innerHTML = `<svg viewBox="0 0 20 16" aria-hidden="true"><path d="M1 5.2h3.4L9 1.4v13.2L4.4 10.8H1z"/><path d="${on ? 'M12 5.2a4 4 0 0 1 0 5.6M14.6 2.6a7.6 7.6 0 0 1 0 10.8' : 'M12.6 5.4l5.2 5.2M17.8 5.4l-5.2 5.2'}"/></svg>${on ? 'Sound on' : 'Sound off'}`; $('sound').setAttribute('aria-pressed', on); try { localStorage.setItem('pool.sound', JSON.stringify(on)); } catch { /* private mode */ } };
$('sound').addEventListener('click', () => { wake(); setSound(!sound.on); names(); }); let quiet = false; try { quiet = localStorage.getItem('pool.sound') === 'false'; } catch { /* private mode */ } setSound(!quiet);

// the cloth follows the clock until someone taps its name
let mood = '', picked = false, black = false; try { black = localStorage.getItem('pool.black') === '1'; } catch { /* private mode */ } function setMood(k) {
  if (k === mood) return; mood = k; const m = MOODS[k]; Object.assign(C, m); document.body.dataset.mood = k; document.body.style.setProperty('--cloth', m.cloth); document.querySelector('meta[name=theme-color]').content = m.frame; $('cloth').textContent = m.name; $('cloth').setAttribute('aria-label', `Cloth: ${m.name}. Change it`); if (v) { paintTable($('table'), v); names(); poke(); }
}
$('cloth').addEventListener('click', () => { picked = true; setMood(after(mood, black)); }); setMood(byHour(new Date().getHours())); setInterval(() => { if (!picked && phase === 'idle' && !page) setMood(byHour(new Date().getHours())); }, 60000);
// the lounge starts with the first touch, because browsers allow no sound before it. "Sound off" stops it too.
let music = null; onWake((ac, out) => { music = room(ac, out); if (page) music.behind(true); });
// split the name into letters, keeping the spacing the font gave it
function split() { const h = document.querySelector('h1'), size = parseFloat(getComputedStyle(h).fontSize); h.setAttribute('aria-label', 'Preet Jain'); for (const n of [...h.childNodes]) if (n.nodeType === 3) { const s = n.textContent, x = [...s].map((_, i) => { const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); return r.getBoundingClientRect(); }), f = document.createDocumentFragment(); [...s].forEach((c, i) => { const e = document.createElement('span'); e.textContent = c; e.ariaHidden = 'true'; e.style.width = ((x[i + 1]?.left ?? x[i].right) - x[i].left) / size + 'em'; f.append(e); }); n.replaceWith(f); } }

$('names').innerHTML = sections.map(s => `<span data-n="${s.n}">${esc(s.name)}</span>`).join('');
try { await Promise.race([document.fonts.load('800 40px "Schibsted Grotesk"'), new Promise(r => setTimeout(r, 1200))]); } catch { /* fallback font */ }
layout(); split(); v.w = 0; layout(); demo = performance.now() + 700; say(); addEventListener('resize', () => { layout(); loosen(); }); document.addEventListener('visibilitychange', () => { roll(0); music?.play(!document.hidden); }); addEventListener('hashchange', () => route(!calm)); route(false); requestAnimationFrame(frame); document.body.classList.add('ready');
window.pool = { names, get s() { return { clear, line: aimAt(), full: FULL(), coarse,  game, mood, phase, page: page?.s.id, aim, touched, left: t.targets.map(b => b.n), t, v }; }, strike, again };
