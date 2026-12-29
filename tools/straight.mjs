// How straight do real bank shots unfold? 4,000 random shots with the site's own physics, half from the opening layout, half scattered.
import { Table } from '../js/physics.js'; import { geometry, scatter } from '../js/layout.js'; import { watch, follow, settle, bend, good, best, STRAIGHT, ALMOST } from '../js/unfold.js';
let s = 7; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32, pc = (a, p) => (a[Math.floor(p * (a.length - 1))] * 100).toFixed(1) + '%';
for (const [name, w, h, rim] of [['phone', 390, 760, 22], ['laptop', 1440, 810, 34]]) {
  const { geo } = geometry(w, h, rim), runs = []; let shown = 0;
  for (let i = 0; i < 2000; i++) {
    const t = new Table(geo, scatter(geo)); if (i % 2) for (const b of t.balls) { b.x = (rnd() * 2 - 1) * (geo.hx - 0.15); b.y = (rnd() * 2 - 1) * (geo.hy - 0.15); }
    t.shoot(rnd() * 6.283, 0.15 + rnd() * 0.85); const o = watch(t); for (let n = 0; n < 9000 && t.moving() && o.runs.some(r => r.live); n++) { t.step(); follow(o, t); t.events.length = o.seen = 0; }
    settle(o); if (best(o)) shown++; runs.push(...o.runs.filter(r => r.rails.length > 1));
  }
  const b = runs.map(bend).sort((x, y) => x - y), n = f => (runs.filter(f).length / runs.length * 100).toFixed(0) + '%';
  console.log(`${name}: ${runs.length} stretches with 2+ cushions from 2000 shots. Stray from straight: best tenth ${pc(b, 0.1)}, middle ${pc(b, 0.5)}, worst tenth ${pc(b, 0.9)}. "Straight" ${n(r => bend(r) <= STRAIGHT)}, "almost" ${n(r => bend(r) > STRAIGHT && bend(r) <= ALMOST)}, over the limit ${n(r => bend(r) > ALMOST)}. Qualify after all rules ${n(good)}; ${shown} of 2000 shots have something to show.`);
  if (process.argv[2]) { const hits = []; for (let a = 0; a < 6.283; a += 0.01) { const t = new Table(geo, scatter(geo)); t.shoot(a, 0.9); const o = watch(t); for (let n = 0; n < 4000 && t.moving() && o.runs[0].live; n++) { t.step(); follow(o, t); } settle(o); o.runs.length = 1; if (best(o) && o.runs[0].rails.length === 3) hits.push([a.toFixed(2), (bend(o.runs[0]) * 100).toFixed(2), o.runs[0].rails.map(r => 'yx'[+r.x]).join(''), o.runs[0].met ? 'met' : '']); } console.log(hits.sort((a, b) => a[1] - b[1]).slice(0, 14).map(String).join(' | ')); }
}
