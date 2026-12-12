// audio.js — every sound is synthesized with WebAudio; no audio files.
// A low sea-drone under soft lantern chimes, plus short percussive hits.

let ctx = null;
let master = null;
let muted = false;
let droneStarted = false;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function setMuted(value) { muted = value; if (master) master.gain.value = muted ? 0 : 0.5; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ensure() || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol = 0.18, freq = 900, delay = 0) {
  if (!ensure() || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.8;
  const gain = ctx.createGain(); gain.gain.value = vol;
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(t0);
}

/** Start the ambient sea drone (once, after the first user gesture). */
export function startAmbience() {
  if (!ensure() || droneStarted) return;
  droneStarted = true;
  const gain = ctx.createGain(); gain.gain.value = 0.035; gain.connect(master);
  [55, 82.4, 110].forEach((f, i) => {
    const osc = ctx.createOscillator(); osc.type = i ? 'sine' : 'triangle'; osc.frequency.value = f;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07 + i * 0.05;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain); lfoGain.connect(gain.gain);
    osc.connect(gain); osc.start(); lfo.start();
  });
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.12); },
  draw() { noise(0.09, 0.06, 2400); },
  playCard() { noise(0.12, 0.1, 1600); tone(520, 0.1, 'triangle', 0.08, 780); },
  hit(big = false) { noise(big ? 0.3 : 0.16, big ? 0.3 : 0.2, big ? 420 : 700); tone(big ? 110 : 150, 0.22, 'sine', 0.28, 55); },
  block() { tone(320, 0.14, 'square', 0.07, 240); noise(0.08, 0.07, 3000); },
  hurt() { tone(220, 0.28, 'sawtooth', 0.14, 110); noise(0.18, 0.14, 500); },
  brine() { tone(880, 0.2, 'sine', 0.1, 440); noise(0.14, 0.05, 3600); },
  buff() { tone(523, 0.16, 'triangle', 0.12); tone(784, 0.22, 'triangle', 0.12, null, 0.09); },
  debuff() { tone(392, 0.2, 'triangle', 0.12, 262); },
  gold() { tone(1318, 0.12, 'sine', 0.12); tone(1760, 0.18, 'sine', 0.1, null, 0.07); },
  heal() { tone(659, 0.2, 'sine', 0.12); tone(988, 0.3, 'sine', 0.1, null, 0.1); },
  death() { tone(330, 0.5, 'sawtooth', 0.12, 66); noise(0.4, 0.12, 300); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.14, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.42, 'triangle', 0.14, null, i * 0.17)); },
  bell() { tone(196, 1.1, 'sine', 0.22); tone(294, 0.9, 'sine', 0.1); tone(98, 1.3, 'sine', 0.18); },
  turn() { tone(440, 0.1, 'triangle', 0.09); tone(587, 0.14, 'triangle', 0.09, null, 0.07); },
};
