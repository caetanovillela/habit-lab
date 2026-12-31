// Sons sintetizados na hora: metal, pulso e sirene distante. Nenhum arquivo de áudio.
import { local } from '../core/store.js';
let ctx, out, hiss;
export const soundOn = () => local.get('sound', true);

/** Saída com eco de sala vazia. */
function room() {
  ctx = new AudioContext();
  const n = ctx.sampleRate, ir = ctx.createBuffer(2, n * 1.8, n), rev = ctx.createConvolver(), wet = ctx.createGain();
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2; }
  rev.buffer = ir;
  wet.gain.value = 0.32;
  out = ctx.createGain();
  out.connect(ctx.destination);
  out.connect(rev).connect(wet).connect(ctx.destination);
  hiss = ctx.createBuffer(1, n, n);
  const d = hiss.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
}
function envelope(at, len, vol, attack) {
  const g = ctx.createGain(), t = ctx.currentTime + at;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  g.connect(out);
  return [g, t];
}
function tone(freq, at, len, { type = 'sine', to = freq, vol = 0.16, attack = 0.012 } = {}) {
  const [g, t] = envelope(at, len, vol, attack), o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
  o.connect(g);
  o.start(t); o.stop(t + len + 0.02);
}
function noise(at, len, { freq = 900, to = freq, q = 1, type = 'bandpass', vol = 0.2, attack = 0.004 } = {}) {
  const [g, t] = envelope(at, len, vol, attack), s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
  s.buffer = hiss; s.loop = true;
  f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  f.frequency.exponentialRampToValueAtTime(to, t + len);
  s.connect(f).connect(g);
  s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02);
}
/** Metal batido: parciais que não combinam entre si. */
const clang = (at, base, vol, len) => [1, 1.47, 2.09, 2.56, 3.39].forEach((k, i) => tone(base * k, at, len / (1 + i * 0.35), { vol: vol / (1 + i * 0.7), attack: 0.002 }));
const beat = (at, vol) => { tone(74, at, 0.2, { to: 38, vol }); noise(at, 0.09, { freq: 190, vol: vol * 0.5, type: 'lowpass' }); };

const SOUNDS = {
  pulse: () => { beat(0, 0.5); beat(0.24, 0.34); noise(0, 0.16, { freq: 2600, to: 700, q: 4, vol: 0.05 }); },
  undo: () => tone(150, 0, 0.5, { to: 46, type: 'triangle', vol: 0.2 }),
  zap: () => { for (let i = 0; i < 7; i++) noise(i * 0.06 + Math.random() * 0.03, 0.07, { freq: 1400 + Math.random() * 3600, q: 2, vol: 0.2 }); tone(58, 0, 0.7, { type: 'sawtooth', to: 52, vol: 0.09 }); beat(0.55, 0.45); },
  win: () => { [55, 82.4, 110, 130.8].forEach((f, i) => tone(f, i * 0.12, 3.2, { type: i ? 'triangle' : 'sawtooth', vol: 0.11, attack: 0.7 })); clang(0, 196, 0.12, 2.4); beat(0.9, 0.4); beat(1.14, 0.28); },
  bell: () => { tone(220, 0, 2.6, { type: 'sawtooth', to: 392, vol: 0.05, attack: 1.1 }); tone(222, 0, 2.6, { type: 'triangle', to: 396, vol: 0.14, attack: 1.1 }); clang(0.1, 311, 0.2, 2.2); clang(1.3, 311, 0.2, 2.6); },
  /** Resmungo grave, uma sílaba atrás da outra. */
  voz: () => { for (let i = 0; i < 6; i++) { const f = 78 + Math.random() * 34, at = i * 0.13 + Math.random() * 0.03; tone(f, at, 0.15, { type: 'sawtooth', to: f * 0.82, vol: 0.05, attack: 0.03 }); noise(at, 0.12, { freq: 420 + Math.random() * 380, q: 5, vol: 0.06, attack: 0.03 }); } },
  lever: () => { noise(0, 0.06, { freq: 1900, q: 3, vol: 0.3 }); clang(0.05, 138, 0.13, 0.6); noise(0.05, 0.3, { freq: 420, to: 160, vol: 0.12 }); },
};
export function play(name) {
  if (!soundOn() || navigator.userActivation?.hasBeenActive === false) return; // antes do primeiro toque o navegador não deixa
  try { if (!ctx) room(); if (ctx.state === 'suspended') ctx.resume(); SOUNDS[name]?.(); } catch { /* sem áudio neste aparelho */ }
}
