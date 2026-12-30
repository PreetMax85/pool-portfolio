// Every sound is synthesised here, so there are no audio files. Each one is a few damped resonances
// (what the object rings at) plus a little shaped noise (what the surfaces do). Harder hits are brighter, not just louder.
const SR = 44100, TAU = Math.PI * 2, rnd = (a = 1) => (Math.random() * 2 - 1) * a;
const buf = s => new Float32Array(Math.round(s * SR));
const ring = (d, modes, at = 0, wob = 0.02) => { for (const [f, tau, amp] of modes) { const w = TAU * f * (1 + rnd(wob)) / SR, o = Math.round(at * SR); for (let i = o; i < d.length; i++) d[i] += amp * Math.sin(w * (i - o)) * Math.exp(-(i - o) / SR / tau); } };
const air = (d, env, cut, amp, at = 0) => { let a = 0, b = 0; const o = Math.round(at * SR); for (let i = o; i < d.length; i++) { const t = (i - o) / SR, k = 1 - Math.exp(-TAU * (typeof cut === 'function' ? cut(t) : cut) / SR); a += (rnd() - a) * k; b += (a - b) * k; d[i] += b * env(t) * amp; } };
const puff = (up, tau) => t => (1 - Math.exp(-t / up)) * Math.exp(-t / tau);
const done = d => { let m = 0, p = 0; const n = Math.min(d.length, 400); for (let i = 0; i < n; i++) d[d.length - 1 - i] *= i / n; for (const x of d) m += x / d.length; for (let i = 0; i < d.length; i++) { d[i] -= m * Math.min(1, i / 200, (d.length - 1 - i) / 200); p = Math.max(p, Math.abs(d[i])); } for (let i = 0; i < d.length; i++) d[i] /= p; return d; };

const band = (d, f, q, env, amp, at = 0) => { const w = TAU * f / SR, al = Math.sin(w) / 2 / q, a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0, o = Math.round(at * SR); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = o; i < d.length; i++) { const x = rnd(), y = b0 * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; d[i] += y * env((i - o) / SR) * amp; } };
export function render() {
  const make = (n, f) => Array.from({ length: n }, f), tail = (tau, up = 0.0025) => puff(up, tau);
  // Two hard balls: a 2 ms click, then the room answering in the same range.
  const clack = (len, modes, f, k, tau) => { const d = buf(len); ring(d, modes, 0, 0.05); band(d, modes[1][0] * 1.05, 1.1, puff(0.0002, 0.0012), 1.1); band(d, f, 1.2, tail(tau), k); return done(d); };
  return {
    hit: make(5, () => clack(0.28, [[1650, 0.0024, 0.5], [2100, 0.0021, 1], [2550, 0.0017, 0.7]], 1900, 0.36, 0.042)),
    cue: make(3, () => clack(0.24, [[1500, 0.0022, 0.5], [2050, 0.0016, 1], [2600, 0.0015, 0.8]], 2100, 0.34, 0.034)),
    rail: make(3, () => { const d = buf(0.28); ring(d, [[230, 0.02, 0.8], [390, 0.014, 0.6]], 0, 0.04); band(d, 430, 0.7, puff(0.003, 0.02), 1.2); band(d, 1300, 0.8, puff(0.006, 0.02), 0.22); return done(d); }),   // rubber behind cloth: a thud with a soft edge
    pot: make(3, () => { const d = buf(0.42); ring(d, [[170, 0.05, 0.5], [310, 0.04, 0.8], [520, 0.022, 0.6], [980, 0.009, 0.35]]); band(d, 600, 0.8, puff(0.002, 0.034), 1.3);
      for (const [at, g] of [[0.11, 0.4], [0.18, 0.2]]) { const o = at + rnd(0.012); ring(d, [[1500, 0.004, g * 0.6], [2100, 0.0028, g]], o, 0.06); band(d, 1900, 1.2, tail(0.03), g * 0.3, o); } return done(d); }),   // the drop, then two knocks against the balls already down there. Over before the page opens.
    flood: make(1, () => { const d = buf(1.3), k = t => Math.sin(Math.PI * Math.min(1, t / 1.28)); air(d, t => k(t) ** 2, t => 200 + 800 * k(t), 1); return done(d); }),
    note: make(1, () => { const d = buf(1.6); ring(d, [[440, 0.42, 1], [880, 0.2, 0.16], [1764, 0.06, 0.1]], 0, 0); for (let i = 0; i < 260; i++) d[i] *= i / 260; return done(d); }),
    roll: make(1, () => { const n = SR * 2, x = Math.round(SR * 0.25), d = buf(2.25); air(d, () => 1, 420, 1); for (let i = 0; i < x; i++) { const k = i / x; d[i] = d[i] * Math.sqrt(k) + d[n + i] * Math.sqrt(1 - k); } const o = d.slice(0, n); let p = 0; for (const v of o) p = Math.max(p, Math.abs(v)); return o.map(v => v / p); }),
  };
}

// One mixer: dry sound, a small dark room behind it, and a soft ceiling so a busy break never crackles.
// (The built-in compressor flattens clicks this short and adds a few ms of delay, so it isn't used.)
export function mixer(ac, bank) {
  const node = (k, set = {}) => { const n = ac['create' + k](); for (const p in set) n[p].value !== undefined ? n[p].value = set[p] : n[p] = set[p]; return n; };
  const wrap = d => { const b = ac.createBuffer(1, d.length, SR); b.copyToChannel(d, 0); return b; }, set = Object.fromEntries(Object.entries(bank).map(([k, v]) => [k, v.map(wrap)]));
  const out = node('Gain'), trim = node('Gain', { gain: 1 / 3 }), lim = ac.createWaveShaper(), room = ac.createConvolver(), wet = node('Gain', { gain: 0.3 });
  const rate = ac.sampleRate, ir = ac.createBuffer(2, Math.round(rate * 0.45), rate), damp = 1 - Math.pow(0.7, SR / rate);   // must match the device's own rate (usually 48 kHz) or the browser refuses it
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let s = 0; for (let i = 0; i < d.length; i++) { s += (rnd() - s) * damp; d[i] = i < rate * 0.006 ? 0 : s * Math.exp(-i / rate / 0.075); } } room.buffer = ir;
  lim.curve = Float32Array.from({ length: 2049 }, (_, i) => { const x = (i / 1024 - 1) * 3, a = Math.abs(x); return Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.35 * Math.tanh((a - 0.6) / 0.35)); });
  out.connect(trim).connect(lim).connect(ac.destination); room.connect(wet).connect(out); const last = {};
  function shot(kind, { gain, cut = 18000, rate = 1, pan = 0, send = 0.5, at = ac.currentTime }) {
    const b = set[kind]; let i = Math.floor(Math.random() * b.length); if (b.length > 1 && i === last[kind]) i = (i + 1) % b.length; last[kind] = i;   // never the same take twice running
    const s = node('BufferSource', { playbackRate: rate }), f = node('BiquadFilter', { frequency: cut, Q: 0.3 }), g = node('Gain', { gain }), w = node('Gain', { gain: send }); s.buffer = b[i]; s.connect(f).connect(g);
    if (ac.createStereoPanner) { const p = node('StereoPanner', { pan: pan * 0.55 }); g.connect(p).connect(out); } else g.connect(out); g.connect(w).connect(room); s.start(at);
  }
  let rg = null, rf = null; const bed = () => { const s = node('BufferSource', { loop: true }); s.buffer = set.roll[0]; rf = node('BiquadFilter', { frequency: 300, Q: 0.3 }); rg = node('Gain', { gain: 0 }); s.connect(rf).connect(rg).connect(out); s.start(); };
  return {
    out,
    play(kind, v = 1, pan = 0, at) {
      const a = Math.min(1, v / 4.2), j = 1 + rnd(0.03);
      if (kind === 'hit') shot('hit', { gain: 1.3 * a ** 0.8, cut: 2300 + 3600 * a, rate: j, pan, at });
      if (kind === 'rail') shot('rail', { gain: 1.35 * a ** 0.9, cut: 900 + 2600 * a, rate: j, pan, send: 0.3, at });
      if (kind === 'cue') shot('cue', { gain: 0.3 + 1.05 * v, cut: 2400 + 4200 * v, rate: j * (1.06 - 0.1 * v), pan, at });
      if (kind === 'pot') shot('pot', { gain: 1.15, cut: 6000, rate: j, pan, send: 0.35, at });
      if (kind === 'flood') shot('flood', { gain: 0.16 * v, cut: 5000, send: 0.2, at });
      if (kind === 'note') shot('note', { gain: 0.15, cut: 3200, rate: v, pan, send: 0.8, at });
    },
    roll(s) { if (!rg) { if (!s) return; bed(); } const t = ac.currentTime; rg.gain.setTargetAtTime(Math.min(0.085, s * 0.022), t, 0.06); rf.frequency.setTargetAtTime(260 + Math.min(4, s) * 170, t, 0.08); },
  };
}

let started = null; export const onWake = f => { started = f; };
let ac = null, mix = null, bank = null, on = true, stamp = 0, count = 0; const ready = () => bank ||= render();
if (typeof window !== 'undefined') (window.requestIdleCallback || (f => setTimeout(f, 300)))(ready);
export const sound = { get on() { return on; }, set on(v) { on = v; if (mix) mix.out.gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, 0.02); } };
export function wake() {
  if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); mix = mixer(ac, ready()); mix.out.gain.value = on ? 1 : 0; ac.resume().catch(() => {}); started?.(ac, mix.out); } catch (e) { console.error('No sound:', e); ac = mix = null; }
}
export function play(kind, v, pan) {
  if (!mix || !on || (ac.state !== 'running' && kind !== 'cue')) return; if ((kind === 'hit' || kind === 'rail') && v < 0.07) return;
  const now = ac.currentTime; if (now - stamp > 0.04) { stamp = now; count = 0; } if (++count > 6) return; mix.play(kind, v, pan);
}
export const roll = s => { if (mix && ac.state === 'running') mix.roll(on ? s : 0); };
