// Pool by post, on the Contact page: the small table, its controls, and replaying the other person's shot.
import { R, TICK, Table, makeGeo, makeBall, trace, assist, turnBalls } from './physics.js'; import { paintTable, drawTable } from './draw.js'; import { PAINT } from './balls.js'; import { play, wake, roll } from './audio.js';
import { GEO, START, VISITOR, LAST_TURN, toTable, score, over, whoShoots, result, run, snapShot, encode } from './post.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, DEAD = 16, UPRIGHT = makeGeo(GEO.hy, GEO.hx), MINE = 'pool.post';
const mine = () => { try { const a = JSON.parse(localStorage.getItem(MINE)); return Array.isArray(a) ? a : []; } catch { return []; } };
const keep = code => { try { localStorage.setItem(MINE, JSON.stringify([code, ...mine()].slice(0, 20))); } catch { /* private mode */ } };

export const POST = `<section class="post" data-post><h3>Pool by post</h3>
  <div class="rules"><p>One shot each, sent as a link. Most balls potted wins. If the cue ball drops, it goes back on its spot.</p><p data-reply>[Preet: how fast you’ll reply]</p></div>
  <div class="turn" role="status"><p></p><p></p></div>
  <div class="felt" tabindex="0" role="application" aria-label="Small pool table. Left and right arrows aim, up and down set power, space shoots."><canvas></canvas><canvas></canvas></div>
  <div class="acts links"></div></section>`;

// `link` is a decoded game or null. `code` is its text. `scroller` is the page that scrolls behind the table.
export function mountPost(el, { link, code, email, scroller, buzz, setHash, wait = 700 }) {
  const $ = q => el.querySelector(q), felt = $('.felt'), [base, top] = felt.children, [line1, line2] = $('.turn').children, acts = $('.acts');
  let v = null, tall = false, sim = toTable(link ? link.before : START), show = null;
  let g = link, me = VISITOR, state = link ? link.before : START, turn = 1, reopened = false;       // `state` is the table as it stands, `g` the last shot
  let phase = 'idle', live = false, aim = null, drag = null, keys = false, armed = false, touch = matchMedia('(pointer: coarse)').matches, fx = [], path = null, settle = null, awake = 0, acc = 0, prev = 0, moved = 0, timer = 0;
  const them = () => me === VISITOR ? 'Preet' : 'visitor', poke = (ms = 900) => { awake = Math.max(awake, performance.now() + ms); };
  const myTurn = () => !over(state) && whoShoots(turn) === me && turn <= LAST_TURN, ready = () => phase === 'idle' && myTurn();

  /* ---------- one table, turned to fit ---------- */
  const turnTo = (x, y) => tall ? [y, -x] : [x, y];         // stored position to picture, and the same for directions
  function sync() {
    for (let i = 0; i < sim.balls.length; i++) { const a = sim.balls[i], b = show.balls[i]; [b.x, b.y] = turnTo(a.x, a.y); [b.vx, b.vy] = turnTo(a.vx, a.vy); if (tall) { b.wx = a.wz; b.wz = -a.wx; } else { b.wx = a.wx; b.wz = a.wz; } b.wy = a.wy; b.on = a.on; b.sink = a.sink; }
  }
  function layout() {
    const room = el.clientWidth; if (!room) return; const up = room < 640, most = up ? Math.min(room, 420) : Math.min(room * 0.62, 720), rim = room < 720 || innerHeight < 480 ? 18 : 26, [long, short] = [GEO.hx * 2, GEO.hy * 2];
    const ppm = up ? (most - 2 * rim) / short : Math.min((most - 2 * rim) / long, (Math.min(520, innerHeight - 48) - 2 * rim) / short), w = Math.floor((up ? short : long) * ppm + 2 * rim), h = Math.floor((up ? long : short) * ppm + 2 * rim);
    if (v && v.w === w && v.h === h) return; if (drag) cancel(); tall = up; aim = null; keys = false; el.classList.toggle('upright', up); felt.style.width = w + 'px'; felt.style.height = h + 'px';
    v = { w, h, d: Math.min(3, devicePixelRatio || 1), ppm, rim, geo: up ? UPRIGHT : GEO }; const old = show; show = new Table(v.geo, sim.balls.map((b, i) => Object.assign(makeBall(b.n, 0, 0), old && { q: old.balls[i].q }))); sync(); paintTable(base, v); poke();
  }

  /* ---------- words ---------- */
  const hint = () => !touch ? 'Drag back on the table, then let go.' : armed ? 'Drag back anywhere, then let go.' : 'Tap the table first.';
  function words(note) {
    const at = phase === 'idle' ? state : g?.before || state, tally = `You ${score(at, me)}, ${them()} ${score(at, 3 - me)}.`, fresh = turn === 1 && phase === 'idle';
    let a = fresh ? 'Your shot.' : tally, b = note ?? '';
    if (note === undefined && phase === 'idle') {
      if (over(state)) { const won = score(state, me) > score(state, 3 - me); a = `${won ? 'You win' : me === VISITOR ? 'Preet wins' : 'The visitor wins'}, ${Math.max(score(state, 1), score(state, 2))} to ${Math.min(score(state, 1), score(state, 2))}.`; }
      if (myTurn()) b = (fresh || armed ? '' : 'Your shot. ') + hint(); else if (g?.who === me) b = (g.scratch ? 'Scratch. ' : '') + (me === VISITOR ? 'Now send it to Preet.' : 'Paste the link into your reply.');
    } else if (note === undefined && !live && g) b = g.who === me ? 'Your last shot.' : me === VISITOR ? 'Watch Preet’s shot.' : 'Watch the visitor’s shot.';
    if (line1.textContent !== a) line1.textContent = a; if (line2.textContent !== b) line2.textContent = b;
  }
  const url = () => location.href.split('#')[0] + '#post-' + code;
  function buttons() {                                      // built from fixed text. Nothing from the link is ever written as HTML
    acts.textContent = ''; if (phase !== 'idle' || !g) return; const add = (tag, text, fn) => { const b = document.createElement(tag); b.textContent = text; if (fn) b.addEventListener('click', fn); acts.append(b); return b; };
    if (g.who === me) {
      if (me === VISITOR) add('a', 'Send it to Preet').href = `mailto:${email}?subject=${encodeURIComponent('Pool: your shot')}&body=${encodeURIComponent('\r\n\r\nMy shot: ' + url())}`;
      add('button', 'Copy link', async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText(url()); b.textContent = 'Copied'; } catch { const i = document.createElement('input'); i.readOnly = true; i.value = url(); i.setAttribute('aria-label', 'Link to this game'); b.replaceWith(i); i.focus(); i.select(); } });
    }
    if (!calm) add('button', 'Watch again', () => { wake(); watch(); });
    if (reopened && g.who === me && !over(state)) add('button', me === VISITOR ? 'Take Preet’s shot' : 'Take the visitor’s shot', () => { reopened = false; me = 3 - me; path = null; settled(); });
    if (over(state) && me === VISITOR) add('button', 'New game', () => { g = null; code = ''; turn = 1; path = null; reopened = false; place(START); setHash('#contact'); settled(); });
  }
  function place(s) { state = s; sim = toTable(s); show.balls.forEach((b, i) => { b.q = makeBall(b.n, 0, 0).q; }); sync(); poke(); }
  function settled() { phase = 'idle'; armed = false; felt.classList.remove('armed'); words(); buttons(); poke(1800); }

  /* ---------- the same drag as the home table, plus one tap first on a touch screen ----------
     A swipe has to scroll the page, and pulling straight down is the most natural shot, so the two can't be told apart
     by direction. A finger therefore taps to pick up the cue. Until then the table scrolls like the rest of the page. */
  const full = () => Math.max(120, Math.min(210, Math.min(v.w, v.h) * 0.36)), local = e => { const r = felt.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function arm(on) { if (armed === on) return; armed = on; felt.classList.toggle('armed', on); if (phase === 'idle') words(); poke(); }
  const cancel = () => { drag = null; aim = null; keys = false; if (phase === 'idle') words(); poke(); };
  felt.addEventListener('pointerdown', e => {
    wake(); touch = e.pointerType !== 'mouse'; if (drag) { cancel(); return; } if (e.button || !ready()) return; if (keys) cancel(); if (touch && !armed) { words(); return; }
    const [x, y] = local(e); drag = { id: e.pointerId, x0: x, y0: y, x, y, log: [], full: false }; aim = null; path = null; try { felt.setPointerCapture(e.pointerId); } catch { /* synthetic event */ } poke();
  });
  felt.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return; [drag.x, drag.y] = local(e); const dx = drag.x0 - drag.x, dy = drag.y0 - drag.y, l = Math.hypot(dx, dy);
    if (l < DEAD) { aim = null; drag.full = false; drag.log.length = 0; words('Let go here to cancel.'); poke(); return; }
    const pull = Math.min(1, (l - DEAD) / full()), angle = assist(show, Math.atan2(dy, dx)); if (!aim) words(''); aim = { angle, pull }; drag.log.push({ at: performance.now(), angle, pull }); if (drag.log.length > 40) drag.log.shift();
    if (pull >= 1 && !drag.full) { drag.full = true; buzz(18); } else if (pull < 0.97) drag.full = false; poke();
  });
  felt.addEventListener('pointerup', e => {
    if (!drag || e.pointerId !== drag.id) return; const { log } = drag, now = performance.now(), last = aim; drag = null; if (!last) { cancel(); return; }
    const steady = [...log].reverse().find(p => now - p.at > 45) || last, use = Math.abs(steady.pull - last.pull) < 0.12 ? steady : last; shoot(use.angle, use.pull);   // thumbs roll as they lift
  });
  felt.addEventListener('pointercancel', cancel); felt.addEventListener('contextmenu', e => { e.preventDefault(); cancel(); });
  felt.addEventListener('click', () => { if (touch && ready() && !armed) { path = null; arm(true); } });   // browsers only send this for a real tap, never for a swipe
  felt.addEventListener('touchmove', e => { if (armed && e.cancelable) e.preventDefault(); }, { passive: false });
  const aimAt = () => { const c = show.cue, b = show.targets[0]; return Math.atan2(b.y - c.y, b.x - c.x); };
  felt.addEventListener('keydown', e => {
    if (!ready()) return; const k = e.key, f = e.shiftKey ? 0.004 : 0.03; if (k === 'Escape') { if (keys || drag) { e.stopPropagation(); cancel(); } return; }
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter'].includes(k)) return; e.preventDefault(); if (!keys) { aim = { angle: aimAt(), pull: 0.5 }; keys = true; path = null; words(''); }
    if (k === 'ArrowLeft') aim.angle -= f; else if (k === 'ArrowRight') aim.angle += f; else if (k === 'ArrowUp') aim.pull = Math.min(1, aim.pull + 0.05); else if (k === 'ArrowDown') aim.pull = Math.max(0.05, aim.pull - 0.05); else { wake(); shoot(aim.angle, aim.pull); } poke();
  });
  felt.addEventListener('blur', () => { if (keys && phase === 'idle') cancel(); });

  /* ---------- playing and replaying ---------- */
  function shoot(angle, pull) {
    if (!ready()) return; g = { turn, who: me, scratch: false, ...snapShot(angle + (tall ? Math.PI / 2 : 0), pull), before: state, after: null }; live = true; start();
  }
  function start() { phase = 'strike'; path = null; settle = null; keys = false; drag = null; sim = toTable(g.before); sync(); aim = { angle: g.angle - (tall ? Math.PI / 2 : 0), pull: g.power, at: performance.now() + (live ? 0 : 450) }; words(); buttons(); poke(2000); }
  function watch() { live = false; if (calm) { skip(); return; } start(); }
  const drawn = () => { path = NUMS.map(() => []); const add = t => t.balls.forEach((b, i) => { const p = path[i], q = p[p.length - 1]; if ((b.on || b.p) && !b.done && !g.before[i].by) { const [x, y] = b.on ? [b.x, b.y] : [b.p.x, b.p.y]; if (!q || Math.hypot(q[0] - x, q[1] - y) > 0.008) p.push([x, y]); if (!b.on) b.done = true; } }); add(toTable(g.before)); run(g.before, g, add); };
  function skip() { drawn(); turn = g.turn + 1; place(g.after); settled(); }      // less motion: straight to the result, with the lines the balls took
  function rest() {
    if (live) { const end = result(sim, g.before, me); g.scratch = end.scratch; g.after = end.after; }
    // The link has the last word. If this device's maths ended up somewhere else, the balls glide the difference.
    const from = sim.balls.map(b => ({ x: b.x, y: b.y, on: b.on })), far = from.reduce((m, b, i) => { const a = g.after[i]; return b.on !== !a.by ? Math.max(m, 0.1) : b.on ? Math.max(m, Math.hypot(a.x - b.x, a.y - b.y)) : m; }, 0);
    phase = 'settle'; settle = { from, k: 0, time: far < 5e-5 ? 0 : 0.25 + Math.min(0.9, far * 2) };
  }
  function glide(dt) {
    settle.k = settle.time ? Math.min(1, settle.k + dt / settle.time) : 1; const e = settle.k * settle.k * (3 - 2 * settle.k);
    sim.balls.forEach((b, i) => {
      const a = g.after[i], f = settle.from[i]; if (a.by) { if (f.on) { b.on = false; b.sink = 1 - e; } return; }
      if (!f.on) { b.x = a.x; b.y = a.y; b.sink = e; b.on = e >= 1; return; }
      const x = f.x + (a.x - f.x) * e, y = f.y + (a.y - f.y) * e; b.wx = (y - b.y) / dt / R; b.wz = -(x - b.x) / dt / R; b.x = x; b.y = y;
    });
    if (settle.k < 1) return; sim.balls.forEach((b, i) => { const a = g.after[i]; if (!a.by) Object.assign(b, { x: a.x, y: a.y, on: true, sink: 1 }); b.wx = b.wy = b.wz = 0; });
    settle = null; state = g.after; turn = g.turn + 1; if (live) { code = encode(g); keep(code); setHash('#post-' + code); if (calm) drawn(); } settled();
    if (live) { const r = acts.getBoundingClientRect(); if (r.bottom > innerHeight || r.top < 0) acts.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }
  }
  function event(e, now) {
    const [x, y] = turnTo(e.x, e.y), pan = x / v.geo.hx; if (e.t === 'pot') { play('pot', 1, pan); if (live) buzz(e.b.n ? [30, 40, 30] : 12); fx.push({ x, y, r: 0.16, k: 0, c: PAINT[e.b.n] }); return; } play(e.t, e.v, pan);
    if (e.t === 'rail' && e.v > 0.25) { const px = v.w / 2 + x * v.ppm, py = v.h / 2 + y * v.ppm; fx.push({ k: 0, sight: v.sights.reduce((a, s) => Math.hypot(s[0] - px, s[1] - py) < Math.hypot(a[0] - px, a[1] - py) ? s : a) }); }
    if (live && e.t === 'hit' && e.v > 1.6 && now - moved > 90) { moved = now; buzz(6); }
  }

  /* ---------- loop: stops by itself when the page closes ---------- */
  function look(now) {
    if (phase === 'strike') return { ...trace(show, aim.angle), angle: aim.angle, pull: aim.pull, stick: 1, lunge: now >= aim.at }; if (phase !== 'idle') return null;
    if (aim) return { ...trace(show, aim.angle), ...aim, stick: 1, ...(drag && { flow: calm ? 0 : (now / 420) % 1, finger: [drag.x, drag.y, drag.x0, drag.y0, 0.8] }) };
    if (armed && !drag) { const a = aimAt(); return { ...trace(show, a), angle: a, pull: 0, stick: 1 }; } return null;
  }
  function lines() {                                        // drawn under the balls that are already there
    const c = top.getContext('2d'); c.globalCompositeOperation = 'destination-over'; c.lineJoin = c.lineCap = 'round';
    path.forEach((p, i) => { if (p.length < 2) return; const at = ([x, y]) => { const [a, b] = turnTo(x, y); return [v.w / 2 + a * v.ppm, v.h / 2 + b * v.ppm]; }; c.strokeStyle = i ? PAINT[NUMS[i]] : PAINT[0]; c.globalAlpha = 0.9; c.lineWidth = 2.5; c.beginPath(); p.forEach((q, k) => k ? c.lineTo(...at(q)) : c.moveTo(...at(q))); c.stroke(); c.beginPath(); c.arc(...at(p[0]), R * v.ppm - 1, 0, Math.PI * 2); c.stroke(); }); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  function frame(now) {
    if (!el.isConnected || !el.getClientRects().length) { stop(); return; } timer = requestAnimationFrame(frame); const dt = Math.max(0.001, Math.min(0.05, (now - prev) / 1000)); prev = now; if (document.hidden) return;
    if (phase === 'strike' && now - aim.at > (calm ? 0 : 75)) { play('cue', aim.pull, 0); if (live) buzz(8 + aim.pull * 14); sim.shoot(g.angle, g.power); phase = 'roll'; aim = null; acc = 0; }
    if (phase === 'roll') {
      acc += dt * (sim.time > 5 ? 2 : 1); while (acc >= TICK && sim.moving()) { sim.step(); acc -= TICK; } for (const e of sim.events) event(e, now); sim.events.length = 0; roll(sim.balls.reduce((n, b) => n + (b.on ? Math.hypot(b.vx, b.vy) : 0), 0));
      if (!sim.moving() && sim.balls.every(b => b.on || !b.sink)) { roll(0); rest(); }
    } else if (phase === 'settle') glide(dt);
    if (phase !== 'settle') for (const b of sim.balls) if (!b.on && b.sink > 0) { b.sink = Math.max(0, b.sink - dt * 4.5); b.x += (b.p.x - b.x) * Math.min(1, dt * 16); b.y += (b.p.y - b.y) * Math.min(1, dt * 16); }
    if (phase !== 'idle') poke(); sync(); turnBalls(show, dt * (phase === 'roll' && sim.time > 5 ? 2 : 1), phase === 'idle'); for (const f of fx) f.k += dt / 0.5; fx = fx.filter(f => f.k < 1);
    if (now > awake && !armed) return; drawTable(top, v, show, { aim: look(now), fx }); if (path) lines();
  }
  const ends = new AbortController(), on = (t, k, f) => t.addEventListener(k, f, { signal: ends.signal, passive: true });
  const stop = () => { ends.abort(); cancelAnimationFrame(timer); if (phase === 'roll') roll(0); };
  on(window, 'resize', layout); on(scroller, 'scroll', () => { if (!drag) arm(false); }); on(document, 'pointerdown', e => { if (!felt.contains(e.target)) arm(false); });
  el.inert = false; layout();

  if (link) {
    reopened = mine().includes(code); me = reopened ? link.who : 3 - link.who; const goal = tall ? $('.turn') : felt; scroller.scrollTop += goal.getBoundingClientRect().top - 16;
    if (reopened || calm) { if (calm) skip(); else { turn = g.turn + 1; place(g.after); settled(); } } else { phase = 'wait'; words(); buttons(); setTimeout(() => { if (phase === 'wait') { live = false; start(); } }, wait); }
  } else settled();
  $('[data-reply]').hidden = me !== VISITOR; timer = requestAnimationFrame(frame);
  return { get s() { return { phase, me, turn, state, armed, touch, tall, code, g, v, at: sim.balls.map(b => b.on ? [b.x, b.y] : null), picture: show.balls.map(b => [b.x, b.y]) }; } };
}
const NUMS = START.map(b => b.n);
