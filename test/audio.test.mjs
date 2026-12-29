import test from 'node:test'; import assert from 'node:assert/strict'; import { render } from '../js/audio.js';
test('every sound starts and ends in silence, never clips, and is balanced', () => {
  for (const [k, takes] of Object.entries(render())) for (const d of takes) {
    let p = 0, m = 0; for (const x of d) { assert.ok(Number.isFinite(x)); p = Math.max(p, Math.abs(x)); m += x / d.length; } assert.ok(p <= 1.0001 && Math.abs(m) < 0.02, `${k} ${p} ${m}`);
    if (k !== 'roll') assert.ok(Math.abs(d[0]) < 0.05 && Math.abs(d[d.length - 1]) < 0.01, `${k} edge ${d[0]} ${d[d.length - 1]}`); else assert.ok(Math.abs(d[0] - d[d.length - 1]) < 0.1, 'loop seam');
  }
});
