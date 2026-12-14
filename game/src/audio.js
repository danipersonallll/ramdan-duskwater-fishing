// audio.js — tiny WebAudio synth: splashes, plops, reel clicks, coin chimes.
// No audio files; every sound is generated. Starts on first user gesture.

let ctx = null;
export function unlockAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
function noise(dur, gain = 0.1, freq = 900) {
  if (!ctx) return;
  const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(ctx.destination); src.start();
}
export const sfx = {
  cast:   () => noise(0.35, 0.05, 1600),
  plop:   () => { tone(320, 0.16, 'sine', 0.14, -220); noise(0.12, 0.06, 700); },
  nibble: () => tone(520, 0.07, 'sine', 0.05, -140),
  bite:   () => { tone(880, 0.12, 'triangle', 0.16, 240); noise(0.2, 0.12, 1100); },
  hook:   () => tone(660, 0.1, 'triangle', 0.14, 330),
  splash: () => noise(0.3, 0.13, 800),
  reel:   () => tone(1900, 0.03, 'square', 0.02),
  snap:   () => { tone(1400, 0.09, 'sawtooth', 0.1, -1100); },
  coin:   () => { tone(1180, 0.09, 'triangle', 0.12); setTimeout(() => tone(1560, 0.14, 'triangle', 0.12), 70); },
  buy:    () => { tone(740, 0.1, 'triangle', 0.12); setTimeout(() => tone(990, 0.16, 'triangle', 0.12), 80); },
  deny:   () => tone(180, 0.16, 'square', 0.06, -40),
};
