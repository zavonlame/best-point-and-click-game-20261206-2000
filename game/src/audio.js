// Synthesized sound for the Dawn Ferry: no files, no network, WebAudio only.
// A soft pentatonic pluck for clicks, river noise under everything, a small
// arpeggio when a puzzle gives way. Starts on the first user gesture.

let ctx = null;
let muted = false;
let riverGain = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch { return; }
  startRiver();
}

export function toggleMute() {
  muted = !muted;
  if (riverGain) riverGain.gain.value = muted ? 0 : 0.035;
  return muted;
}

export function isMuted() { return muted; }

function startRiver() {
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.96 + white * 0.04;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 420;
  riverGain = ctx.createGain(); riverGain.gain.value = muted ? 0 : 0.035;
  src.connect(filter).connect(riverGain).connect(ctx.destination);
  src.start();
}

function pluck(freq, when, dur = 0.5, vol = 0.12) {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle'; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(vol, when + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(when); osc.stop(when + dur + 0.05);
}

const SCALE = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3, 587.3];
let step = 0;

export function clickSound() {
  if (!ctx) return;
  pluck(SCALE[step % SCALE.length], ctx.currentTime, 0.35, 0.07);
  step++;
}

export function talkSound() {
  if (!ctx) return;
  pluck(392, ctx.currentTime, 0.25, 0.06);
  pluck(329.6, ctx.currentTime + 0.09, 0.3, 0.06);
}

export function successSound() {
  if (!ctx) return;
  [0, 2, 4, 5].forEach((n, i) => pluck(SCALE[n], ctx.currentTime + i * 0.11, 0.7, 0.11));
}

export function splashSound() {
  if (!ctx || muted) return;
  const len = ctx.sampleRate * 0.4;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = 900;
  const gain = ctx.createGain(); gain.gain.value = 0.14;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start();
}
