// Plays the songs in js/songs.js: bass, organ, electric piano, felt piano, nylon guitar and a soft horn, all made in code.
// No drums and no pool sounds. Nothing here wobbles in volume and nothing ticks: every note starts softly and loses its top end first.
import { SONGS, score } from './songs.js';
const SR = 32000, TAU = Math.PI * 2, hz = m => 440 * 2 ** ((m - 69) / 12);
// Each struck or plucked note is a handful of fading tones: [how high, how loud, how long it rings]. `up` is the soft start in seconds.
const MADE = {
  keys: { up: 0.02, secs: 3.2, tones: () => [[1, 1, 1.5], [2, 0.3, 0.7], [3, 0.13, 0.4], [4, 0.04, 0.22]] },
  piano: { up: 0.02, secs: 3.6, tones: f => Array.from({ length: 6 }, (_, i) => { const n = i + 1; return [n * Math.sqrt(1 + 0.0004 * n * n), 0.95 / n ** 1.7, 1.5 * (220 / f) ** 0.35 / n ** 0.8]; }) },
  guitar: { up: 0.014, secs: 2.6, tones: f => Array.from({ length: 8 }, (_, i) => { const n = i + 1; return [n, Math.abs(Math.sin(n * Math.PI * 0.27)) / n ** 1.25, 1.1 * (220 / f) ** 0.4 / (1 + 0.09 * n * n)]; }) },
  bass: { up: 0.018, secs: 2.6, tones: () => [[1, 1, 0.95], [2, 0.5, 0.6], [3, 0.2, 0.34], [4, 0.09, 0.2], [5, 0.04, 0.14]] },
};
const GAIN = { keys: 0.078, piano: 0.09, guitar: 0.1, bass: 0.18, horn: 0.045, pad: 0.012, organ: 0.021 }, PAN = { keys: 0.22, piano: -0.12, guitar: -0.3, bass: 0, horn: 0.1, pad: 0, organ: 0.24 }, SEND = { keys: 0.3, piano: 0.34, guitar: 0.3, bass: 0.05, horn: 0.5, pad: 0.4, organ: 0.45 };
export function pluck(on, m) {
  const { up, secs, tones } = MADE[on], f = hz(m), d = new Float32Array(Math.round(secs * SR));
  for (const [n, a, tau] of tones(f)) { if (f * n > 2500) continue; const w = TAU * f * n / SR, r = Math.exp(-1 / tau / SR), k = 2 * r * Math.cos(w), q = r * r; let y1 = 0, y2 = -a * Math.sin(w) / r; for (let i = 0; i < d.length; i++) { const y = k * y1 - q * y2; d[i] += y1; y2 = y1; y1 = y; } }
  const s = Math.round(up * SR), e = Math.round(0.25 * SR); for (let i = 0; i < s; i++) d[i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / s); for (let i = 0; i < e; i++) d[d.length - 1 - i] *= i / e; return d;
}

export function room(ac, out, { songs = SONGS, first = 0, wait = 2.4, hall = true } = {}) {
  const node = (k, set = {}, to) => { const n = ac['create' + k](); for (const p in set) n[p].value !== undefined ? n[p].value = set[p] : n[p] = set[p]; if (to) n.connect(to); return n; };
  const OPEN = hall ? 4200 : 5200, door = node('BiquadFilter', { type: 'lowpass', frequency: OPEN, Q: 0.4 }, out), dip = node('Gain', { gain: 1 }, door), bus = node('Gain', { gain: 0 }, dip), space = node('Convolver', {}, bus), rate = ac.sampleRate, ir = ac.createBuffer(2, Math.round(rate * (hall ? 2.4 : 1.5)), rate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c), k = 1 - Math.exp(-TAU * (hall ? 1500 : 2400) / rate); let s = 0; for (let i = 0; i < d.length; i++) { s += (Math.random() * 2 - 1 - s) * k; d[i] = s * Math.min(1, i / rate / 0.012) * Math.exp(-i / rate / (hall ? 0.52 : 0.34)); } } space.buffer = ir;   // the hall is a bigger, darker room than the lounge
  const seat = Object.fromEntries(Object.keys(GAIN).map(k => { const g = node('Gain'), dry = ac.createStereoPanner ? node('StereoPanner', { pan: PAN[k] }, bus) : bus; g.connect(dry); g.connect(node('Gain', { gain: SEND[k] * (hall ? 1.25 : 1) }, space)); return [k, g]; }));
  const brass = ac.createPeriodicWave(new Float32Array(7), new Float32Array([0, 1, 0.5, 0.28, 0.12, 0.05, 0.02])), drawbars = ac.createPeriodicWave(new Float32Array(7), new Float32Array([0, 0.7, 1, 0.55, 0.22, 0, 0.1])), kept = {};
  // One recording every three semitones, pitched up or down by at most one.
  const take = (on, m) => { const k = Math.round(m / 3) * 3, id = on + k; if (!kept[id]) { const d = pluck(on, k), b = ac.createBuffer(1, d.length, SR); b.copyToChannel(d, 0); kept[id] = b; } return [kept[id], 2 ** ((m - k) / 12)]; };
  let live = new Set();
  function sound({ on, m, v, len }, at) {
    const f = node('BiquadFilter', { type: 'lowpass', Q: 0.2 }, seat[on]), g = node('Gain', { gain: 0 }, f), peak = GAIN[on] * v * (songs[n].gain || 1) * (hall && on === 'bass' ? 1.2 : 1); let s;
    if (MADE[on]) { const [b, r] = take(on, m); s = node('BufferSource', { playbackRate: r }, g); s.buffer = b; f.frequency.value = on === 'bass' ? 650 + 350 * v : 750 + 1500 * v * v; g.gain.setValueAtTime(peak, at); g.gain.setTargetAtTime(0, at + Math.max(0.12, len), on === 'bass' ? 0.06 : 0.16); s.start(at); s.stop(at + len + 1.3); }
    else if (on === 'organ') { const off = Math.max(0.2, len); s = node('Oscillator', { frequency: hz(m - 12) }, g); s.setPeriodicWave(drawbars); f.frequency.value = 700 + 900 * v; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak, at + 0.045); g.gain.setTargetAtTime(0, at + off, 0.09); s.start(at); s.stop(at + off + 0.8); }   // no spinning speaker: that is a wobble
    else { const pad = on === 'pad', up = pad ? 0.5 : 0.075, off = Math.max(up + 0.05, len), high = 600 + 900 * v; s = node('Oscillator', { frequency: hz(m) }, g); pad ? s.type = 'triangle' : s.setPeriodicWave(brass); f.frequency.setValueAtTime(pad ? 900 : high * 0.6, at); if (!pad) f.frequency.setTargetAtTime(high, at, 0.12); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak, at + up); if (!pad) g.gain.setTargetAtTime(peak * 0.75, at + up, 0.5); g.gain.setTargetAtTime(0, at + off, pad ? 0.3 : 0.07); s.start(at); s.stop(at + off + (pad ? 1.8 : 0.6)); }
    live.add(s); s.onended = () => { live.delete(s); f.disconnect(); };
  }
  let timer = 0, n = first, tune = score(songs[n], Math.random, hall), i = 0, zero = null, held = 0;   // `zero` is when the song began; `held` how far in it was when it stopped
  const turn = k => { n = (k + songs.length) % songs.length; tune = score(songs[n], Math.random, hall); i = 0; };
  const tick = () => {
    const now = ac.currentTime; if (zero === null) zero = now + 0.08 - held; if (now - zero - (tune.notes[i]?.t ?? 1e9) > 0.5) while (tune.notes[i] && zero + tune.notes[i].t < now) i++;   // the browser fell asleep: skip what was missed
    while (tune.notes[i] && zero + tune.notes[i].t < now + 0.45) { const e = tune.notes[i++]; sound(e, Math.max(now, zero + e.t)); }
    let made = 0; for (let k = i; tune.notes[k] && tune.notes[k].t < now - zero + 6 && made < 2; k++) { const { on, m } = tune.notes[k]; if (MADE[on] && !kept[on + Math.round(m / 3) * 3]) { take(on, m); made++; } }   // the next few seconds are made ahead of time, two notes at a go
    if (now - zero > tune.len - 7 + 4.5 + wait) { turn(n + 1); zero = now + 0.05; }
  };
  const stop = () => { for (const s of live) try { s.stop(ac.currentTime + 0.35); } catch { /* already over */ } };
  const api = {
    get now() { return { song: n, name: songs[n].name, at: zero === null ? held : Math.max(0, ac.currentTime - zero), len: tune.len, marks: tune.marks }; },
    play(on) { clearInterval(timer); timer = 0; bus.gain.cancelScheduledValues(ac.currentTime); bus.gain.setTargetAtTime(on ? 1 : 0, ac.currentTime, on ? 0.5 : 0.1); if (on) { tick(); timer = setInterval(tick, 90); } else if (zero !== null) { held = Math.max(0, ac.currentTime - zero); zero = null; stop(); while (i && tune.notes[i - 1].t > held) i--; } },
    behind(shut) { door.frequency.setTargetAtTime(shut ? 750 : OPEN, ac.currentTime, 0.25); },   // reading a page: the band plays on in the next room
    duck(s) { const t = ac.currentTime; dip.gain.cancelScheduledValues(t); dip.gain.setTargetAtTime(0.35, t, 0.05); dip.gain.setTargetAtTime(1, t + s, 0.5); },   // steps back while a ball drops and its page opens
    seek(song, at = 0) { stop(); turn(song); held = at; zero = null; while (tune.notes[i] && tune.notes[i].t < at) i++; if (timer) tick(); },   // for the listening page
  };
  api.play(typeof document === 'undefined' || !document.hidden); return api;
}
