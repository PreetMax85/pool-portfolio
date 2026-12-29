// Every sound is synthesised here, so there are no audio files. Each one is a few damped resonances
// (what the object rings at) plus a little shaped noise (what the surfaces do). Harder hits are brighter, not just louder.
const SR = 44100, TAU = Math.PI * 2, rnd = (a = 1) => (Math.random() * 2 - 1) * a;
const buf = s => new Float32Array(Math.round(s * SR));
const ring = (d, modes, at = 0, wob = 0.02) => { for (const [f, tau, amp] of modes) { const w = TAU * f * (1 + rnd(wob)) / SR, o = Math.round(at * SR); for (let i = o; i < d.length; i++) d[i] += amp * Math.sin(w * (i - o)) * Math.exp(-(i - o) / SR / tau); } };
const air = (d, env, cut, amp, at = 0) => { let a = 0, b = 0; const o = Math.round(at * SR); for (let i = o; i < d.length; i++) { const t = (i - o) / SR, k = 1 - Math.exp(-TAU * (typeof cut === 'function' ? cut(t) : cut) / SR); a += (rnd() - a) * k; b += (a - b) * k; d[i] += b * env(t) * amp; } };
const puff = (up, tau) => t => (1 - Math.exp(-t / up)) * Math.exp(-t / tau);
const done = d => { let m = 0, p = 0; const n = Math.min(d.length, 400); for (let i = 0; i < n; i++) d[d.length - 1 - i] *= i / n; for (const x of d) m += x / d.length; for (let i = 0; i < d.length; i++) { d[i] -= m * Math.min(1, i / 200, (d.length - 1 - i) / 200); p = Math.max(p, Math.abs(d[i])); } for (let i = 0; i < d.length; i++) d[i] /= p; return d; };

export function render() {
  const make = (n, f) => Array.from({ length: n }, f);
  return {
    hit: make(5, () => { const d = buf(0.08); ring(d, [[1150, 0.007, 0.3], [2150, 0.0055, 0.75], [3350, 0.004, 0.7], [5100, 0.0024, 0.35], [7400, 0.0014, 0.16]]); air(d, puff(0.0002, 0.0012), 6500, 0.5); return done(d); }),
    rail: make(3, () => { const d = buf(0.3); ring(d, [[92, 0.05, 0.8], [168, 0.034, 0.7], [335, 0.018, 0.45], [610, 0.008, 0.16]]); air(d, puff(0.0015, 0.02), 750, 2.2); return done(d); }),
    cue: make(3, () => { const d = buf(0.14); ring(d, [[270, 0.016, 0.5], [640, 0.01, 0.75], [1280, 0.006, 0.55], [2350, 0.003, 0.28]]); air(d, puff(0.0004, 0.004), 2600, 0.9); return done(d); }),
    pot: make(3, () => { const d = buf(0.95); ring(d, [[88, 0.075, 0.9], [150, 0.055, 0.8], [330, 0.026, 0.5], [560, 0.013, 0.22]]); air(d, puff(0.003, 0.05), 620, 2.6);
      ring(d, [[1050, 0.007, 0.1], [2100, 0.004, 0.09]], 0.115 + rnd(0.015)); ring(d, [[950, 0.007, 0.05], [1900, 0.004, 0.04]], 0.2 + rnd(0.02));   // knocks against the pocket on the way down
      air(d, t => Math.sin(Math.PI * Math.min(1, t / 0.75)) ** 2 * (0.75 + 0.25 * Math.sin(t * 58)), 330, 0.9, 0.16); return done(d); }),        // then rolls away under the table
    flood: make(1, () => { const d = buf(0.8); air(d, t => Math.sin(Math.PI * Math.min(1, t / 0.78)) ** 2, t => 250 + 1500 * Math.sin(Math.PI * Math.min(1, t / 0.78)), 1); return done(d); }),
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
      if (kind === 'hit') shot('hit', { gain: 0.7 * a ** 0.85, cut: 1700 + 11000 * a ** 0.8, rate: j, pan, at });
      if (kind === 'rail') shot('rail', { gain: 0.6 * a ** 0.9, cut: 350 + 2600 * a, rate: j, pan, send: 0.3, at });
      if (kind === 'cue') shot('cue', { gain: 0.16 + 0.46 * v, cut: 1300 + 6500 * v, rate: j * (1.06 - 0.1 * v), pan, at });
      if (kind === 'pot') shot('pot', { gain: 0.62, cut: 3800, rate: j, pan, send: 0.35, at });
      if (kind === 'flood') shot('flood', { gain: 0.16 * v, cut: 5000, send: 0.2, at });
      if (kind === 'note') shot('note', { gain: 0.15, cut: 3200, rate: v, pan, send: 0.8, at });
    },
    roll(s) { if (!rg) { if (!s) return; bed(); } const t = ac.currentTime; rg.gain.setTargetAtTime(Math.min(0.085, s * 0.022), t, 0.06); rf.frequency.setTargetAtTime(260 + Math.min(4, s) * 170, t, 0.08); },
  };
}

let ac = null, mix = null, bank = null, on = true, stamp = 0, count = 0; const ready = () => bank ||= render();
if (typeof window !== 'undefined') (window.requestIdleCallback || (f => setTimeout(f, 300)))(ready);
export const sound = { get on() { return on; }, set on(v) { on = v; if (mix) mix.out.gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, 0.02); } };
export function wake() {
  if (ac) { if (ac.state !== 'running') ac.resume().catch(() => {}); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); mix = mixer(ac, ready()); mix.out.gain.value = on ? 1 : 0; ac.resume().catch(() => {}); } catch (e) { console.error('No sound:', e); ac = mix = null; }
}
export function play(kind, v, pan) {
  if (!mix || !on || (ac.state !== 'running' && kind !== 'cue')) return; if ((kind === 'hit' || kind === 'rail') && v < 0.07) return;
  const now = ac.currentTime; if (now - stamp > 0.04) { stamp = now; count = 0; } if (++count > 6) return; mix.play(kind, v, pan);
}
export const roll = s => { if (mix && ac.state === 'running') mix.roll(on ? s : 0); };
