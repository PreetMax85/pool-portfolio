// Background music, made in code like every other sound: a slow lounge trio of bass, electric piano and vibraphone.
// No drums and no pool sounds. It is never the same twice. E minor, the same key as the note each section plays when it opens.
const hz = m => 440 * 2 ** ((m - 69) / 12), pick = a => a[Math.floor(Math.random() * a.length)], near = (x, d) => x + (Math.random() * 2 - 1) * d, odds = p => Math.random() < p;
const BARS = [[40, [55, 62, 66, 71]], [45, [55, 61, 66, 71]], [48, [52, 59, 62, 67]], [47, [57, 62, 66, 69]], [40, [55, 62, 66, 69]], [45, [55, 61, 64, 71]], [48, [55, 59, 64, 66]], [47, [57, 61, 64, 68]]];
const COMP = [[0, 3], [0, 5], [1, 4], [0, 3, 6], [0]], TUNE = [64, 67, 69, 71, 74, 76, 79], BEAT = 60 / 76 / 2;

export function room(ac, out) {
  const node = (k, set = {}, to) => { const n = ac['create' + k](); for (const p in set) n[p].value !== undefined ? n[p].value = set[p] : n[p] = set[p]; if (to) n.connect(to); return n; };
  const OPEN = 5200, door = node('BiquadFilter', { type: 'lowpass', frequency: OPEN, Q: 0.4 }, out), dip = node('Gain', { gain: 1 }, door), bus = node('Gain', { gain: 0 }, dip), warm = node('Gain', { gain: 1 }, bus), sway = node('Oscillator', { frequency: 4.6 }), depth = node('Gain', { gain: 0.13 }, warm.gain); sway.connect(depth); sway.start();
  const tone = (at, f, peak, up, len, { type = 'sine', to = bus, bend = 0 } = {}) => { const g = node('Gain', { gain: 0 }, to), o = node('Oscillator', { type, frequency: f }, g); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak, at + up); g.gain.setTargetAtTime(0, at + up, len); if (bend) { const m = node('Oscillator', { frequency: f }), d = node('Gain', { gain: 0 }, o.frequency); d.gain.setValueAtTime(f * bend, at); d.gain.setTargetAtTime(f * bend * 0.12, at, 0.22); m.connect(d); m.start(at); m.stop(at + up + len * 6); } o.start(at); o.stop(at + up + len * 6); };
  const keys = (at, m, v) => tone(at, hz(m), 0.05 * v, 0.012, 0.85, { to: warm, bend: 0.75 * v }), vibes = (at, m, v) => { tone(at, hz(m), 0.042 * v, 0.006, 0.6, { to: warm }); tone(at, hz(m + 24), 0.005 * v, 0.003, 0.05); };
  const bass = (at, m, v) => { tone(at, hz(m), 0.17 * v, 0.014, 0.26); tone(at, hz(m), 0.075 * v, 0.01, 0.17, { type: 'triangle' }); tone(at, hz(m + 12), 0.03 * v, 0.008, 0.12); };
  let timer = 0, next = 0, step = 0, bar = 0, comp = COMP[0], voice = 3;
  function eighth(at, i) {
    const [root, chord] = BARS[bar % BARS.length], then = BARS[(bar + 1) % BARS.length][0]; if (!i) comp = pick(COMP);
    if (i === 0) bass(at, root, 1); if (i === 3 && odds(0.55)) bass(at, root + 7, 0.6); if (i === 4) bass(at, root + pick([0, 7]), 0.8); if (i === 7 && odds(0.6)) bass(at, then + pick([-1, 1, 2]), 0.55);
    if (comp.includes(i)) chord.forEach((m, k) => keys(at + k * 0.014, m, near(i ? 0.6 : 0.85, 0.1)));
    if (odds(i % 2 ? 0.16 : 0.24)) { voice = Math.max(0, Math.min(TUNE.length - 1, voice + pick([-2, -1, -1, 1, 1, 2]))); vibes(at, TUNE[voice], near(0.8, 0.2)); }
  }
  const tick = () => { const now = ac.currentTime; if (next < now) next = now + 0.06; while (next < now + 0.4) { eighth(next + (step % 2 ? BEAT * 0.22 : 0), step); next += BEAT; if (++step === 8) { step = 0; bar++; } } };
  const play = on => { clearInterval(timer); bus.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, on ? 0.9 : 0.12); if (on) { next = 0; tick(); timer = setInterval(tick, 90); } }; play(!document.hidden);
  return {
    play,
    behind(shut) { door.frequency.setTargetAtTime(shut ? 750 : OPEN, ac.currentTime, 0.25); },   // reading a page: the trio plays on in the next room
    duck(s) { const t = ac.currentTime; dip.gain.cancelScheduledValues(t); dip.gain.setTargetAtTime(0.35, t, 0.05); dip.gain.setTargetAtTime(1, t + s, 0.5); },   // steps back while a ball drops and its page opens
  };
}
