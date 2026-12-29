// All sounds are synthesised, so there are no audio files to load.
let ac, out, noise; export const sound = { on: true };
export function wake() {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 0.4, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch { ac = null; }
}
function tone(f, f2, dur, vol, type = 'sine', at = 0) {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur);
}
function hiss(f, q, dur, vol) {
  const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b).connect(g).connect(out); s.start(t); s.stop(t + dur);
}
let last = 0, count = 0;
export function play(kind, v = 1, retro = false) {
  if (!ac || !sound.on) return; const now = ac.currentTime; if (now - last > 0.05) { last = now; count = 0; } if (++count > 6) return;
  const a = Math.min(1, v / 3), w = retro ? 'square' : 'sine', m = retro ? 0.35 : 1;
  if (kind === 'hit') { if (a < 0.01) return; tone(retro ? 1100 : 2300 + Math.random() * 300, retro ? 700 : 1700, 0.045, (0.05 + a * 0.5) * m, w); if (!retro) hiss(4200, 1.2, 0.022, 0.04 + a * 0.45); }
  if (kind === 'rail') { if (a < 0.02) return; tone(150, 70, 0.11, (0.05 + a * 0.5) * m, w); if (!retro) hiss(420, 1, 0.07, a * 0.3); }
  if (kind === 'cue') { hiss(1500, 0.9, 0.04, 0.12 + v * 0.4); tone(420, 210, 0.06, (0.1 + v * 0.3) * m, w); }
  if (kind === 'pot') { tone(190, 62, 0.24, 0.5 * m, w); if (!retro) { hiss(260, 0.8, 0.2, 0.35); setTimeout(() => ac && sound.on && hiss(700, 1, 0.09, 0.14), 130); } }
  if (kind === 'good') [523, 659, 784].forEach((f, i) => tone(f, f, 0.16, 0.12 * m, retro ? 'square' : 'triangle', i * 0.07));
  if (kind === 'win') [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.26, 0.13 * m, retro ? 'square' : 'triangle', i * 0.1));
  if (kind === 'bad') tone(240, 90, 0.4, 0.2 * m, retro ? 'square' : 'triangle');
  if (kind === 'blast') { tone(120, 35, 0.35, 0.6 * m, w); hiss(300, 0.5, 0.3, 0.5); }
}
