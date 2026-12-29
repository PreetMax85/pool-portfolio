import { Table, R, DT, predict, findShot, spinBalls } from './physics.js';
import { me, balls as info, perks } from './content.js';
import { Run, tables } from './run.js';
import { icon, resetGlyphs, raster } from './balls.js';
import { Look2D } from './look-2d.js';
import { LookPixel } from './look-pixel.js';
import { play, wake, sound } from './audio.js';

const $ = id => document.getElementById(id), body = document.body;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('pool.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('pool.' + k, JSON.stringify(v)); } catch { /* private mode */ } } };
const ALL = Array.from({ length: 15 }, (_, i) => i + 1);
const LOOKS = ['3d', '2d', 'pixel'];

const S = {                                                // the whole app state
  look: '', mode: 'table', angle: 0, power: 0.55, pull: 0, top: 0, side: 0, drag: null, rolling: false,
  found: new Set(store.get('found', [])), queue: [], pots: [], scratch: false, fx: [], before: [], t: null, run: null, card: 0, shots: 0,
};
const home = new Table(); let runTable = null;
const rackHome = () => { home.rack([1, 9, 2, 10, 8, 3, 4, 11, 5, 12, 13, 6, 14, 7, 15]); S.shots = 0; twist(); };

/* ---------- looks ---------- */
const looks = {}; let look = null;
const makers = { '2d': async () => new Look2D($('c-2d')), pixel: async () => new LookPixel($('c-pixel')), '3d': async () => new (await import('./look-3d.js')).Look3D($('c-3d')) };
async function setLook(name) {
  if (name === S.look) return; let ok = name;
  if (!looks[name]) try { looks[name] = await makers[name](); } catch (e) { console.warn('3D is not available here', e); ok = '2d'; looks[ok] ||= await makers[ok](); $('b-3d').disabled = true; $('b-3d').title = 'This browser has no WebGL'; }
  S.look = ok; look = looks[ok]; body.dataset.look = ok; store.set('look', ok);
  for (const l of LOOKS) { $('c-' + l).hidden = l !== ok; $('b-' + l).setAttribute('aria-pressed', l === ok); }
  layout(); poke();
}
const UPRIGHT = { flat: [0, 0, 0, 1], turned: [0, -Math.SQRT1_2, 0, Math.SQRT1_2], lean: [0.2, 0, 0, 0.98] };
const face = () => look?.rot ? UPRIGHT.turned : S.look === '3d' ? UPRIGHT.lean : UPRIGHT.flat;
function twist() { for (const t of [home, runTable]) if (t) for (const b of t.balls) { b.rest = 0; if (b.n) b.q = face().slice(); } }
function layout() {
  if (!look) return; const w = innerWidth, h = innerHeight, tall = h > w * 1.05, wide = w > 900 && !tall, side = tall ? 60 : 92, gap = tall ? 8 : 16;
  $('read').style.paddingTop = $('top').offsetHeight + 'px';
  const pad = { t: $('top').offsetHeight + gap, b: $('foot').offsetHeight + gap + ($('hint').hidden ? 0 : 6), l: side, r: tall ? 14 : side };
  if (S.card && wide) pad.r = Math.min(430, w * 0.36) + 34;
  const was = look.rot; look.resize(w, h, pad); if (was !== look.rot) twist(); poke();
}
let awake = 0; const poke = (ms = 900) => { awake = Math.max(awake, performance.now() + ms); };

/* ---------- aiming and shooting ---------- */
const canAim = () => S.t && !S.rolling && S.mode !== 'read' && $('modal').hidden && S.t.cue?.on;
function shoot(p = S.pull) {
  if (!canAim()) return; S.pull = 0; if (p < 0.04) { poke(); return; }
  wake(); S.before = S.t.balls.filter(b => b.on && b.kind === 'ball').map(b => b.n); S.pots = []; S.scratch = false; S.shots++;
  S.t.shoot(S.angle, p, S.top, S.side); S.rolling = true; S.speed = 1; play('cue', p, S.look === 'pixel'); $('hint').hidden = true; label(); setSpin(0, 0); meter(0);
}
function auto() {
  if (!canAim()) return; const fresh = S.t.balls.filter(b => b.on).length === 16 && !S.shots;
  const s = fresh ? { angle: (Math.random() - 0.5) * 0.02, power: 0.95, top: 0 } : findShot(S.t); if (!s) return;
  S.autoing = { from: S.angle, to: S.angle + Math.atan2(Math.sin(s.angle - S.angle), Math.cos(s.angle - S.angle)), s, k: 0 }; poke(2000);
}
function pointers() {
  const stage = $('stage'), at = e => look.unproject(e.clientX, e.clientY), ang = p => Math.atan2(p[1] - S.t.cue.y, p[0] - S.t.cue.x);
  stage.addEventListener('pointermove', e => {
    if (!canAim() || S.autoing) return; const p = at(e);
    if (!S.drag) { if (e.pointerType === 'mouse') { S.angle = ang(p); poke(); } return; }
    if (S.drag.touch) { const a = ang(p), d = Math.atan2(Math.sin(a - S.drag.a), Math.cos(a - S.drag.a)); S.angle += d; S.drag.a = a; S.drag.moved += Math.hypot(e.clientX - S.drag.x, e.clientY - S.drag.y); S.drag.x = e.clientX; S.drag.y = e.clientY; }
    else { const back = -((p[0] - S.drag.p[0]) * Math.cos(S.angle) + (p[1] - S.drag.p[1]) * Math.sin(S.angle)); S.pull = Math.max(0, Math.min(1, back / 0.5)); meter(S.pull); }
    poke();
  });
  stage.addEventListener('pointerdown', e => {
    if (e.button || !canAim() || S.autoing) return; wake(); const p = at(e), touch = e.pointerType !== 'mouse';
    S.drag = { p, touch, a: ang(p), x: e.clientX, y: e.clientY, moved: 0 }; if (!touch) S.angle = ang(p); try { stage.setPointerCapture(e.pointerId); } catch { /* synthetic */ } poke();
  });
  const up = e => { const d = S.drag; S.drag = null; if (!d || !canAim()) return; if (d.touch) { if (d.moved < 8) S.angle = ang(at(e)); } else { const p = S.pull; shoot(p); meter(0); } poke(); };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', () => cancel());
  // power slider: pull down, let go
  const bar = $('power'); let y0 = null; const set = e => { S.pull = Math.max(0, Math.min(1, (e.clientY - y0) / (bar.clientHeight * 0.72))); meter(S.pull); poke(); };
  bar.addEventListener('pointerdown', e => { if (!canAim()) return; wake(); y0 = e.clientY; try { bar.setPointerCapture(e.pointerId); } catch { /* synthetic */ } });
  bar.addEventListener('pointermove', e => { if (y0 !== null) set(e); }); bar.addEventListener('pointerup', () => { if (y0 === null) return; y0 = null; shoot(S.pull); meter(0); });
  bar.addEventListener('pointercancel', () => { y0 = null; cancel(); });
  const spin = $('spin'); let sp = false; const sset = e => { const r = spin.getBoundingClientRect(); let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1; const l = Math.hypot(x, y); if (l > 0.72) { x *= 0.72 / l; y *= 0.72 / l; } setSpin(-y / 0.72, x / 0.72); };
  spin.addEventListener('pointerdown', e => { sp = true; try { spin.setPointerCapture(e.pointerId); } catch { /* synthetic */ } sset(e); }); spin.addEventListener('pointermove', e => sp && sset(e)); spin.addEventListener('pointerup', () => { sp = false; }); spin.addEventListener('dblclick', () => setSpin(0, 0));
}
const cancel = () => { S.drag = null; S.pull = 0; meter(0); poke(); };
const meter = v => { $('power').style.setProperty('--p', v); };
function setSpin(top, side) { S.top = top; S.side = side; $('dot').style.transform = `translate(${side * 17}px,${-top * 17}px)`; }
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (S.drag || S.pull) return cancel(); if (S.card) return closeCard(); }
  if (e.target !== $('stage') || !canAim()) return; const f = e.shiftKey ? 0.002 : 0.02;
  if (e.key === 'ArrowLeft') S.angle -= f; else if (e.key === 'ArrowRight') S.angle += f;
  else if (e.key === 'ArrowUp') S.power = Math.min(1, S.power + 0.05); else if (e.key === 'ArrowDown') S.power = Math.max(0.05, S.power - 0.05);
  else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) shoot(S.power); return; } else return;
  e.preventDefault(); if (/Up|Down/.test(e.key)) meter(S.power); poke();
});

/* ---------- loop ---------- */
let prev = 0, acc = 0, slow = 0, frames = 0;
function frame(now) {
  requestAnimationFrame(frame); const raw = (now - prev) / 1000, dt = Math.min(0.05, raw); prev = now; if (!look || S.mode === 'read' || document.hidden) return;
  const t = S.t, retro = S.look === 'pixel'; let busy = false;
  if (S.look === '3d' && S.rolling && frames < 60) { frames++; slow += raw; if (frames === 60 && slow / 60 > 0.045) { look.r.setPixelRatio(1); look.r.setSize(innerWidth, innerHeight, false); } }
  if (S.autoing) {
    const a = S.autoing; a.k += dt / 0.95; const e = Math.min(1, a.k / 0.5), z = e * e * (3 - 2 * e); S.angle = a.from + (a.to - a.from) * z; S.pull = Math.max(0, Math.min(1, (a.k - 0.5) / 0.42)) * a.s.power; meter(S.pull);
    if (a.k >= 1) { S.autoing = null; S.angle = a.s.angle; setSpin(a.s.top, 0); shoot(a.s.power); } busy = true;
  }
  if (S.rolling) {
    busy = true; S.speed = t.time > 5 ? Math.min(2.5, S.speed + dt * 0.4) : 1; acc += dt * S.speed; let n = 0;
    while (acc >= DT && n++ < 80) { t.step(); acc -= DT; } if (n >= 80) acc = 0;
    for (const e of t.events) {
      play(e.t, e.v, retro);
      if (e.t === 'pot') { S.fx.push({ x: e.x, y: e.y, r: 0.2, k: 0 }); if (e.b.kind === 'ball') { S.pots.push({ n: e.b.n, p: e.p }); floater(e.x, e.y, S.mode === 'run' ? '+' + (10 + e.b.n) : info[e.b.n].name); } else if (e.b.kind === 'cue') { S.scratch = true; floater(e.x, e.y, 'Scratch'); } }
      if (e.t === 'blast') S.fx.push({ x: e.x, y: e.y, r: 0.34, k: 0 }); if (e.t === 'guard') { S.fx.push({ x: e.x, y: e.y, r: 0.1, k: 0 }); floater(e.x, e.y, 'Blocked'); }
      if (e.t === 'fork') S.fx.push({ x: e.x, y: e.y, r: 0.09, k: 0 });
    }
    t.events.length = 0; if (S.fx.length > 10) S.fx.splice(0, S.fx.length - 10);
    if (!t.moving()) { S.rolling = false; settle(); }
  }
  for (const b of t.balls) if (!b.on && b.sink > 0) { b.sink = Math.max(0, b.sink - dt * 4); const p = t.geo.pockets[b.pocket]; if (p) { b.x += (p.x - b.x) * Math.min(1, dt * 14); b.y += (p.y - b.y) * Math.min(1, dt * 14); } busy = true; }
  spinBalls(t, dt * (S.rolling ? S.speed : 1), !S.rolling, face());
  for (const f of S.fx) f.k += dt / 0.55; S.fx = S.fx.filter(f => f.k < 1); if (S.fx.length) busy = true;
  if (busy) poke(); if (now > awake && S.look !== 'pixel') return;
  let aim = null; if (canAim()) { const p = predict(t, S.angle); aim = { angle: S.angle, pull: S.pull, p, long: !!S.run && S.mode === 'run' && S.run.has('hyde') }; }
  label(aim); look.draw(t, aim, S.fx, now);
}
function label(aim) {
  const el = $('label'), b = aim?.p.hit; if (!b || b.kind !== 'ball' || S.mode !== 'table') { el.hidden = true; return; }
  const [x, y] = look.project(b.x, b.y), [gx, gy] = look.project(aim.p.x, aim.p.y), s = Math.abs(look.project(b.x, b.y + R)[look.rot ? 0 : 1] - (look.rot ? x : y)) || 14; el.hidden = false; if (el.dataset.n != b.n) { el.dataset.n = b.n; el.textContent = info[b.n].name; }
  el.style.transform = look.rot ? `translate(${Math.round(Math.min(innerWidth - 130, gx + s * 2))}px,${Math.round(gy + s)}px)` : `translate(${Math.round(Math.max(50, Math.min(innerWidth - 60, x)))}px,${Math.round(y - s - 12)}px) translate(-50%,-100%)`;
}
function floater(x, y, text) { const el = document.createElement('div'), [a, b] = look.project(x, y); el.className = 'floater'; el.textContent = text; el.style.left = Math.max(56, Math.min(innerWidth - 56, a)) + 'px'; el.style.top = Math.max(110, b) + 'px'; $('floats').append(el); setTimeout(() => el.remove(), 1500); }
let toastT; function toast(text) { const el = $('toast'); el.textContent = text; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2600); }

function settle() {
  const t = S.t; t.balls = t.balls.filter(b => b.kind !== 'fork'); if (S.scratch) t.respotCue();
  const c = t.cue, near = t.balls.filter(b => b.on && b.kind === 'ball').sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0]; if (near) S.angle = Math.atan2(near.y - c.y, near.x - c.x);
  poke(2200); if (S.mode === 'run') return settleRun();
  if (S.pots.length) { play('good', 1, S.look === 'pixel'); find(S.pots.map(p => p.n)); }
  if (!near) toast('Table cleared. Rack up again any time.');
}
function find(ns) { for (const n of ns) S.found.add(n); store.set('found', [...S.found]); tray(); S.queue = ns.slice(1); openCard(ns[0]); }

/* ---------- cards ---------- */
const links = l => l.map(([t, u]) => `<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('');
const detail = b => `${b.role ? `<p class="meta">${esc(b.role)}${b.when ? `, ${esc(b.when)}` : ''}</p>` : ''}
  ${b.points.length ? `<ul>${b.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
  ${b.groups ? `<dl>${b.groups.map(([a, c]) => `<dt>${esc(a)}</dt><dd>${esc(c)}</dd>`).join('')}</dl>` : ''}
  ${b.stack.length ? `<p class="stack">${b.stack.map(s => `<span>${esc(s)}</span>`).join('')}</p>` : ''}
  ${b.contact ? mail() : ''}${b.links.length ? `<p class="links">${links(b.links)}</p>` : ''}`;
const mail = () => `<p class="mail"><a href="mailto:${esc(me.email)}">${esc(me.email)}</a><button class="btn" data-copy>Copy email</button></p>`;
function openCard(n) {
  const b = info[n]; S.card = n; const more = S.queue.length;
  $('card-body').innerHTML = `<div class="ball"></div><p class="kind">${esc(b.kind)}</p><h2 id="card-t" tabindex="-1">${esc(b.name)}</h2><p class="line">${esc(b.line)}</p>${detail(b)}`;
  $('card-body').querySelector('.ball').append(icon(n, 144)); $('card-body').scrollTop = 0;
  $('card-next').textContent = more ? `Next: ${info[S.queue[0]].name}` : 'Back to the table'; $('card').hidden = false; $('card-t').focus({ preventScroll: true }); tray(); layout();
}
function closeCard() { S.card = 0; S.queue = []; $('card').hidden = true; tray(); layout(); $('stage').focus({ preventScroll: true }); }
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-copy]'); if (!b) return;
  try { await navigator.clipboard.writeText(me.email); b.textContent = 'Copied'; } catch { b.textContent = 'Select it above'; } setTimeout(() => { b.textContent = 'Copy email'; }, 1800);
});
function tray() {
  for (const b of $('tray').children) { const n = +b.dataset.n, f = S.found.has(n); b.classList.toggle('found', f); b.setAttribute('aria-current', S.card === n); b.setAttribute('aria-label', `${n}, ${info[n].name}${f ? ', opened' : ''}`); }
  $('count').textContent = `${S.found.size} of 15 opened`;
}

/* ---------- run mode ---------- */
function newTable() { runTable = new Table(S.run.opts()); runTable.rack(S.run.nums()); twist(); S.t = runTable; S.angle = 0; S.shots = 0; S.rolling = false; S.fx = []; hud(); layout(); poke(); }
function startRun() { S.run = new Run(); modal(null); newTable(); }
function settleRun() {
  const r = S.run, o = r.settle(S.pots, S.scratch, S.before), retro = S.look === 'pixel'; S.t.opts = r.opts(); if (r.table.outage) S.t.regeo();
  if (o.gain) { play('good', 1, retro); toast(`${o.points} × ${o.mult} = ${o.gain}${o.lines.length ? '. ' + o.lines.join(', ') : ''}`); } else if (o.lines.length) toast(o.lines.join(', '));
  if (S.scratch) play('bad', 1, retro); hud(); if (r.state === 'play') return;
  setTimeout(() => { if (S.run !== r || S.mode !== 'run') return; r.state === 'draft' ? draft() : ending(); }, 900);
}
function hud() {
  const r = S.run; if (!r) return; const lost = r.table.target - r.score;
  $('hud').innerHTML = `<div class="where"><b>${esc(r.table.name)}</b><span>Table ${r.level + 1} of 3. ${esc(r.table.note)}</span></div>
    <div class="score"><b>${r.score}</b><span>${lost > 0 ? `${lost} more to pass` : 'Passed'}</span><i style="--w:${Math.min(100, r.score / r.table.target * 100)}%"></i></div>
    <div class="shots"><b>${r.shots}</b><span>${r.shots === 1 ? 'shot left' : 'shots left'}</span></div>
    <div class="perks">${r.perks.map(id => { const p = perks.find(p => p.id === id); return `<span title="${esc(p.text)}">${glyph(p.icon)}${esc(p.name)}</span>`; }).join('') || '<em>Pass this table to pick a power-up</em>'}</div>`;
}
const PATHS = {
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', fork: 'M6 20V13l6-4V4M18 20v-7l-6-4', ledger: 'M4 5h16v14H4zM12 5v14M4 10h16M4 15h16', plus: 'M12 4v16M4 12h16', target: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
  magnet: 'M5 4v8a7 7 0 0 0 14 0V4h-5v8a2 2 0 0 1-4 0V4zM5 8h5M14 8h5', line: 'M3 21L21 3M21 3h-7M21 3v7', wide: 'M3 12h18M7 7l-4 5 4 5M17 7l4 5-4 5', retry: 'M20 12a8 8 0 1 1-3-6.2M20 3v5h-5', bolt: 'M13 2L5 14h6l-1 8 9-13h-7z', burst: 'M12 2v6M12 16v6M2 12h6M16 12h6M5 5l4 4M15 15l4 4M19 5l-4 4M9 15l-4 4' };
const glyph = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[n]}"/></svg>`;
function modal(html) { const m = $('modal'); m.hidden = !html; if (html) { $('toast').hidden = true; $('modal-in').innerHTML = html; $('modal-in').querySelector('button')?.focus({ preventScroll: true }); } poke(); }
function draft() {
  const r = S.run, next = tables[r.level + 1]; play('win', 1, S.look === 'pixel');
  modal(`<h2>${esc(r.table.name)} passed</h2><p>Pick one power-up. Next table: ${esc(next.name)}, ${next.target} points. ${esc(next.note)}</p>
    <div class="draft">${r.offer().map(p => `<button data-perk="${p.id}">${glyph(p.icon)}<b>${esc(p.name)}</b><span>${esc(p.text)}</span><small>From ${esc(p.from)}</small></button>`).join('')}</div>`);
}
function ending() {
  const r = S.run, won = r.state === 'won', best = Math.max(store.get('best', 0), r.total), record = r.total > store.get('best', 0); store.set('best', best); play(won ? 'win' : 'bad', 1, S.look === 'pixel');
  modal(`<h2>${won ? 'Shipped to production' : `${esc(r.table.name)} got you`}</h2><p>${won ? 'Three tables, no rollback.' : `You needed ${r.table.target - r.score > 0 ? r.table.target - r.score : 0} more points.`} Run score ${r.total}. ${record ? 'New best on this device.' : `Best on this device: ${best}.`}</p>
    ${r.perks.length ? `<p>Your build: ${r.perks.map(id => { const p = perks.find(p => p.id === id); return `${esc(p.name)} (${esc(p.from)})`; }).join(', ')}.</p>` : ''}
    <p class="links"><button class="btn main" data-act="again">Run it back</button><button class="btn" data-act="table">See the portfolio</button></p>`);
}
$('modal').addEventListener('click', e => {
  const p = e.target.closest('[data-perk]'), a = e.target.closest('[data-act]')?.dataset.act; if (p) { S.run.take(p.dataset.perk); modal(null); newTable(); toast(`${S.run.table.name}: ${S.run.table.note}`); }
  if (a === 'again') startRun(); if (a === 'table') { S.run = null; modal(null); go('table'); }
});

/* ---------- read mode ---------- */
function readPage() {
  const sec = (id, title, ns, cls) => `<section id="r-${id}" class="${cls}"><h2>${title}</h2><div class="items">${ns.map(n => { const b = info[n]; return `<article><div class="ball" data-n="${n}"></div><div><h3>${esc(b.name)}</h3><p class="line">${esc(b.line)}</p>${detail(b)}</div></article>`; }).join('')}</div></section>`;
  $('read').innerHTML = `<section class="hero"><div><h2>${esc(me.role)}</h2><p>${esc(me.intro)}</p><p class="links">${links(me.links)}</p></div><div class="pyramid" aria-hidden="true"></div></section>
    ${sec('work', 'Work', [9, 10, 11], 'one')}${sec('built', 'Things I built', [1, 2, 3, 4, 5, 6, 7], 'two')}${sec('life', 'Skills and life', [13, 12, 14, 15], 'two')}
    <section class="end"><h2>Let’s talk</h2>${mail()}<p class="links">${links(me.links)}</p></section>`;
  for (const row of [[1], [9, 2], [10, 8, 3], [4, 11, 5, 12], [13, 6, 14, 7, 15]].reverse()) { const r = document.createElement('div'); for (const n of row) r.append(icon(n, 160)); $('read').querySelector('.pyramid').append(r); }
  for (const d of $('read').querySelectorAll('.ball')) d.append(icon(+d.dataset.n, 112));
}

/* ---------- navigation ---------- */
function go(mode, push = true) {
  cancel(); S.autoing = null; if (S.rolling) { let k = 0; while (S.t.moving() && k++ < 20000) S.t.step(); for (const e of S.t.events) if (e.t === 'pot') { if (e.b.kind === 'ball') S.pots.push({ n: e.b.n, p: e.p }); else if (e.b.kind === 'cue') S.scratch = true; } S.t.events.length = 0; S.rolling = false; for (const b of S.t.balls) if (!b.on) b.sink = 0; if (S.mode === 'run') { S.run && settleRun(); } else { S.t.balls = S.t.balls.filter(b => b.kind !== 'fork'); if (S.scratch) S.t.respotCue(); for (const p of S.pots) S.found.add(p.n); store.set('found', [...S.found]); } }
  S.mode = mode; body.dataset.mode = mode; S.card = 0; S.queue = []; $('card').hidden = true; $('modal').hidden = true; for (const m of ['table', 'run', 'read']) $('m-' + m).setAttribute('aria-current', m === mode ? 'page' : 'false');
  $('read').hidden = mode !== 'read'; $('hud').hidden = mode !== 'run'; $('rack').hidden = mode !== 'table'; $('stage').hidden = $('controls').hidden = $('foot').hidden = mode === 'read'; $('hint').hidden = mode === 'read' || S.shots > 0;
  if (mode === 'read') { $('read').scrollTop = 0; $('label').hidden = true; } if (mode === 'table') S.t = home;
  if (mode === 'run') { if (!S.run) startRun(); else { S.t = runTable; hud(); if (S.run.state === 'draft') draft(); else if (S.run.state !== 'play') ending(); } }
  tray(); layout(); const h = mode === 'table' ? '' : '#' + mode; if (push && location.hash !== h) { try { h ? location.hash = h : history.replaceState(null, '', location.pathname + location.search); } catch { /* sandbox */ } }
}
const fromHash = () => ({ '#run': 'run', '#read': 'read' }[location.hash] || 'table');

/* ---------- boot ---------- */
$('tray').innerHTML = ALL.map(n => `<button data-n="${n}" title="${esc(info[n].name)}"></button>`).join('');
$('tray').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || S.rolling || S.autoing) return; const n = +b.dataset.n; if (S.card === n) return closeCard(); find([n]); });
$('card-next').addEventListener('click', () => { if (S.queue.length) openCard(S.queue.shift()); else closeCard(); }); $('card-x').addEventListener('click', closeCard);
for (const l of LOOKS) $('b-' + l).addEventListener('click', () => { wake(); setLook(l); });
for (const m of ['table', 'run', 'read']) $('m-' + m).addEventListener('click', e => { e.preventDefault(); wake(); go(m); });
$('auto').addEventListener('click', () => { wake(); if (S.card) closeCard(); auto(); });
$('rerack').addEventListener('click', () => { if (S.rolling || S.autoing) return; if (S.card) closeCard(); rackHome(); S.angle = 0; $('hint').hidden = false; layout(); });
const setSound = v => { sound.on = v; $('sound').setAttribute('aria-pressed', v); $('sound').textContent = v ? 'Sound on' : 'Sound off'; store.set('sound', v); };
$('sound').addEventListener('click', () => { wake(); setSound(!sound.on); }); setSound(store.get('sound', true));
addEventListener('resize', layout); addEventListener('hashchange', () => { const m = fromHash(); if (m !== S.mode) go(m, false); }); $('stage').addEventListener('contextmenu', e => { e.preventDefault(); cancel(); });
rackHome(); S.t = home; pointers();
try { await Promise.race([document.fonts.load('800 40px "Schibsted Grotesk"', '0123456789'), new Promise(r => setTimeout(r, 1500))]); } catch { /* fallback font */ } resetGlyphs();
for (const b of $('tray').children) b.append(icon(+b.dataset.n, 80));
{ const c = document.createElement('canvas'); c.width = c.height = 112; const g = c.getContext('2d'), im = g.createImageData(112, 112); raster(im, 0, [0.35, 0.2, 0.3, 0.86], false); g.putImageData(im, 0, 0); $('spin').prepend(c); }
readPage(); const want = store.get('look', '3d'); await setLook(LOOKS.includes(want) ? want : '3d'); go(fromHash(), false); twist(); body.classList.add('ready'); requestAnimationFrame(frame);
window.pool = { S, home, get look() { return look; }, setLook, auto, shoot, go };   // handy in the console and in tests
